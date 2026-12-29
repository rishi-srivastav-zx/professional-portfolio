import type { AiLanguage, PrismaClient } from "@prisma/client";
import { prisma as defaultPrisma } from "../../../config/database.js";
import { env } from "../../../config/env.js";
import { AppError } from "../../../utils/appError.js";
import { logger, sanitizeErrorMessage } from "../../../utils/logger.js";
import { estimateTokenCount } from "../ingestion/chunker.js";
import { GeminiLlmProvider } from "../providers/gemini-llm.provider.js";
import {
  buildGroundedSystemPrompt,
  buildRetrievedContext,
  DEFAULT_MAX_CONTEXT_TOKENS,
  redactPotentialSecrets,
} from "../retrieval/context-builder.js";
import { aiMetrics } from "../metrics.js";
import {
  extractVisitorName,
  extractVisitorPhone,
} from "./lead-capture.js";
import {
  releaseDailyTokenReservation,
  settleDailyTokenReservation,
  tryReserveDailyTokens,
  type TokenReservation,
} from "./token-budget.service.js";
import {
  detectQueryLanguage,
  getUnavailableFallbackMessage,
  MAX_QUERY_LENGTH,
  normalizeQueryText,
} from "../retrieval/language.js";
import { RagRetrievalService } from "../retrieval/retriever.service.js";
import type {
  ChatCitation,
  LlmMessage,
  LlmProvider,
  RetrievedChunk,
} from "../types.js";

const MAX_HISTORY_MESSAGES = 6;
const MAX_TURNS_PER_CONVERSATION = 40;
export const PHONE_INVITE_VISITOR_MESSAGE_THRESHOLD = 6;

// Approximate Gemini 2.5 Flash pricing (USD per 1M tokens) for telemetry estimates
const INPUT_COST_PER_M = 0.3;
const OUTPUT_COST_PER_M = 2.5;

export function estimateChatCostUsd(
  promptTokens: number,
  completionTokens: number,
): number {
  const cost =
    (promptTokens / 1_000_000) * INPUT_COST_PER_M +
    (completionTokens / 1_000_000) * OUTPUT_COST_PER_M;
  return Number(cost.toFixed(6));
}

export interface ChatRuntimeConfig {
  llmModel: string;
  temperature: number;
  maxTokens: number;
  embeddingModel: string;
  embeddingDimensions: number;
  topK: number;
  similarityThreshold: number;
  hybridSearch: boolean;
  strictGroundedMode: boolean;
  showCitations: boolean;
  personaPreset: string;
  systemInstructions: string;
  autoDetectLanguage: boolean;
  fallbackLanguage: AiLanguage;
}

export interface ChatStreamCallbacks {
  onMeta: (meta: {
    conversationId: string;
    userMessageId: string;
    language: AiLanguage;
  }) => void;
  onSources: (sources: ChatCitation[]) => void;
  onDelta: (text: string) => void;
  onDone: (summary: {
    conversationId: string;
    messageId: string;
    language: AiLanguage;
    latencyMs: number;
    promptTokens: number;
    completionTokens: number;
    unanswered: boolean;
    visitorMessageCount?: number;
    showPhonePrompt?: boolean;
  }) => void;
}

export interface RagChatServiceDeps {
  prisma?: PrismaClient;
  retrievalService?: Pick<RagRetrievalService, "retrieve">;
  llmProvider?: LlmProvider;
  maxContextTokens?: number;
}

export class RagChatService {
  private readonly prisma: PrismaClient;
  private readonly retrievalService: Pick<RagRetrievalService, "retrieve">;
  private readonly llmProvider: LlmProvider;
  private readonly hasInjectedLlm: boolean;
  private readonly maxContextTokens: number;

  constructor(deps: RagChatServiceDeps = {}) {
    this.prisma = deps.prisma ?? defaultPrisma;
    this.retrievalService =
      deps.retrievalService ?? new RagRetrievalService({ prisma: this.prisma });
    this.llmProvider = deps.llmProvider ?? new GeminiLlmProvider();
    this.hasInjectedLlm = Boolean(deps.llmProvider);
    this.maxContextTokens = deps.maxContextTokens ?? DEFAULT_MAX_CONTEXT_TOKENS;
  }

  public isConfigured(): boolean {
    if (this.hasInjectedLlm) return true;
    return Boolean(env.GEMINI_API_KEY && env.GEMINI_API_KEY.trim().length > 0);
  }

  private async loadConfig(): Promise<ChatRuntimeConfig> {
    try {
      const cfg = await this.prisma.aiConfiguration.findUnique({
        where: { id: "default" },
      });
      if (cfg) {
        return {
          llmModel: cfg.llmModel,
          temperature: cfg.temperature,
          maxTokens: cfg.maxTokens,
          embeddingModel: cfg.embeddingModel,
          embeddingDimensions: cfg.embeddingDimensions,
          topK: cfg.topK,
          similarityThreshold: cfg.similarityThreshold,
          hybridSearch: cfg.hybridSearch,
          strictGroundedMode: cfg.strictGroundedMode,
          showCitations: cfg.showCitations,
          personaPreset: cfg.personaPreset,
          systemInstructions: cfg.systemInstructions,
          autoDetectLanguage: cfg.autoDetectLanguage,
          fallbackLanguage: cfg.fallbackLanguage,
        };
      }
    } catch {
      // Safe defaults if DB config row is temporarily unavailable
    }

    return {
      llmModel: "gemini-3.5-flash-lite",
      temperature: 0.3,
      maxTokens: 700,
      embeddingModel: "gemini-embedding-001",
      embeddingDimensions: env.AI_EMBEDDING_DIMENSIONS,
      topK: 5,
      similarityThreshold: 0.35,
      hybridSearch: true,
      strictGroundedMode: true,
      showCitations: true,
      personaPreset: "Friendly Editorial",
      systemInstructions: "",
      autoDetectLanguage: true,
      fallbackLanguage: "ENGLISH",
    };
  }

  public async streamChat(params: {
    message: string;
    sessionId: string;
    conversationId?: string;
    sourceCategory?: string;
    signal?: AbortSignal;
    callbacks: ChatStreamCallbacks;
  }): Promise<void> {
    const startedAt = Date.now();
    const query = normalizeQueryText(params.message);

    if (!query) {
      throw new AppError("Message cannot be empty.", 400);
    }
    if (query.length > MAX_QUERY_LENGTH) {
      throw new AppError(
        `Message exceeds maximum length of ${MAX_QUERY_LENGTH} characters.`,
        400,
      );
    }

    const sessionId = params.sessionId.trim();
    if (!sessionId || sessionId.length < 8) {
      throw new AppError("Valid sessionId is required.", 400);
    }

    const config = await this.loadConfig();

    // Atomic daily AI token reservation (prevents TOCTOU race across concurrent requests)
    const estimatedReserve = Math.min(
      env.AI_DAILY_TOKEN_LIMIT,
      Math.max(400, config.maxTokens + 600),
    );
    let tokenReservation: TokenReservation | null = null;
    if (!this.hasInjectedLlm) {
      tokenReservation = await tryReserveDailyTokens({
        prisma: this.prisma,
        reserveTokens: estimatedReserve,
        dailyLimit: env.AI_DAILY_TOKEN_LIMIT,
      });
      if (!tokenReservation) {
        throw new AppError(
          "AI assistant has reached its daily usage limit. Please try again tomorrow.",
          503,
        );
      }
    }

    const releaseReservation = async () => {
      if (tokenReservation) {
        await releaseDailyTokenReservation(tokenReservation, this.prisma).catch(
          () => undefined,
        );
      }
    };
    const language = config.autoDetectLanguage
      ? detectQueryLanguage(query)
      : config.fallbackLanguage;

    // 1. Validate or create session-isolated conversation
    let conversationId = params.conversationId;
    let historyMessages: LlmMessage[] = [];
    let visitorName: string | null = null;
    let visitorPhone: string | null = null;
    let phonePromptSent = false;
    let phoneDeclined = false;
    let priorUserMessages = 0;

    if (conversationId) {
      const existing = await this.prisma.conversation.findUnique({
        where: { id: conversationId },
        select: {
          id: true,
          sessionId: true,
          messageCount: true,
          visitorName: true,
          visitorPhone: true,
          phonePromptSent: true,
          phoneDeclined: true,
        },
      });

      if (!existing || existing.sessionId !== sessionId) {
        throw new AppError("Conversation not found.", 404);
      }

      visitorName = existing.visitorName;
      visitorPhone = existing.visitorPhone;
      phonePromptSent = existing.phonePromptSent;
      phoneDeclined = existing.phoneDeclined;

      if (existing.messageCount >= MAX_TURNS_PER_CONVERSATION * 2) {
        throw new AppError(
          "Conversation has reached its maximum length. Please start a new chat.",
          400,
        );
      }

      priorUserMessages = await this.prisma.conversationMessage.count({
        where: { conversationId, role: "USER" },
      });

      const recent = await this.prisma.conversationMessage.findMany({
        where: { conversationId, isError: false },
        orderBy: { createdAt: "desc" },
        take: MAX_HISTORY_MESSAGES,
        select: { role: true, content: true },
      });

      historyMessages = recent.reverse().map((m) => ({
        role: m.role === "USER" ? "user" : "model",
        content: m.content,
      }));
    } else {
      const created = await this.prisma.conversation.create({
        data: {
          sessionId,
          isPlayground: false,
          firstQuestion: query.slice(0, 240),
          language,
          status: "ANSWERED",
          messageCount: 0,
        },
        select: { id: true },
      });
      conversationId = created.id;
    }

    // Check if the user provided their name or phone number in this message
    const detectedName = !visitorName
      ? extractVisitorName(query, priorUserMessages >= 1)
      : null;
    const detectedPhone = !visitorPhone ? extractVisitorPhone(query) : null;

    if (detectedName || detectedPhone) {
      const updatedLead = await this.prisma.conversation.update({
        where: { id: conversationId },
        data: {
          ...(detectedName ? { visitorName: detectedName } : {}),
          ...(detectedPhone ? { visitorPhone: detectedPhone } : {}),
        },
        select: { visitorName: true, visitorPhone: true },
      });
      visitorName = updatedLead.visitorName;
      visitorPhone = updatedLead.visitorPhone;
    }

    // 2. Persist user message immediately inside a short transaction
    const userMessage = await this.prisma.$transaction(async (tx) => {
      const msg = await tx.conversationMessage.create({
        data: {
          conversationId,
          role: "USER",
          content: query,
          language,
          promptTokens: estimateTokenCount(query),
        },
        select: { id: true },
      });
      await tx.conversation.update({
        where: { id: conversationId },
        data: {
          messageCount: { increment: 1 },
          language,
        },
      });
      return msg;
    });

    params.callbacks.onMeta({
      conversationId,
      userMessageId: userMessage.id,
      language,
    });

    // Helper for short conversational lead-capture responses
    const sendDirectAssistantReply = async (replyText: string) => {
      params.callbacks.onSources([]);
      params.callbacks.onDelta(replyText);
      const latencyMs = Date.now() - startedAt;
      const saved = await this.prisma.$transaction(async (tx) => {
        const msg = await tx.conversationMessage.create({
          data: {
            conversationId,
            role: "ASSISTANT",
            content: replyText,
            language,
            citations: [],
            retrievedChunks: [],
            latencyMs,
            promptTokens: 0,
            completionTokens: estimateTokenCount(replyText),
            estimatedCostUsd: 0,
          },
          select: { id: true },
        });
        await tx.conversation.update({
          where: { id: conversationId },
          data: {
            status: "ANSWERED",
            messageCount: { increment: 1 },
          },
        });
        return msg;
      });
      params.callbacks.onDone({
        conversationId,
        messageId: saved.id,
        language,
        latencyMs,
        promptTokens: 0,
        completionTokens: estimateTokenCount(replyText),
        unanswered: false,
      });
    };

    // Lead Capture Step 1: On first message without a name, ask for their name
    if (!visitorName && priorUserMessages === 0 && !detectedName) {
      await releaseReservation();
      await sendDirectAssistantReply(
        "Hey! Before we dive in, what's your name?",
      );
      return;
    }

    // Lead Capture Step 1b: They just replied with their name
    if (detectedName && priorUserMessages >= 1) {
      await releaseReservation();
      await sendDirectAssistantReply(
        `Nice to meet you, ${detectedName}! How can I help you learn about Rishi's projects, skills, experience, or services?`,
      );
      return;
    }

    // Lead Capture Step 2b: They just shared their phone number
    if (detectedPhone && query.replace(/[^a-zA-Z]/g, "").length < 18) {
      await releaseReservation();
      const greetingName = visitorName ? `, ${visitorName}` : "";
      await sendDirectAssistantReply(
        `Thank you${greetingName}! I've saved your number (${detectedPhone}) for Rishi. Feel free to ask me anything else!`,
      );
      return;
    }

    // Atomically decide whether to show the inline phone invitation ONCE
    // after the 6th visitor message (never counts AI messages, survives refreshes & SSE retries).
    const currentVisitorMessageCount = priorUserMessages + 1;
    let triggerPhonePrompt = false;
    if (
      currentVisitorMessageCount >= PHONE_INVITE_VISITOR_MESSAGE_THRESHOLD &&
      !visitorPhone &&
      !phonePromptSent &&
      !phoneDeclined
    ) {
      const claimed = await this.prisma.conversation.updateMany({
        where: {
          id: conversationId,
          phonePromptSent: false,
          phoneDeclined: false,
          visitorPhone: null,
        },
        data: { phonePromptSent: true },
      });
      if (claimed.count === 1) {
        triggerPhonePrompt = true;
      }
    }

    // 3. Retrieve relevant context via hybrid vector + keyword search
    const retrievalStartedAt = Date.now();
    let retrieved: RetrievedChunk[] = [];
    try {
      retrieved = await this.retrievalService.retrieve({
        query,
        topK: config.topK,
        minScore: config.similarityThreshold,
        hybridSearch: config.hybridSearch,
        embeddingModel: config.embeddingModel,
        embeddingDimensions: config.embeddingDimensions,
        sourceCategory: params.sourceCategory,
        signal: params.signal,
      });
      aiMetrics.recordRetrievalLatency(Date.now() - retrievalStartedAt);
    } catch (error) {
      await releaseReservation();
      if (params.signal?.aborted) {
        return;
      }
      logger.warn(`Retrieval error during chat: ${sanitizeErrorMessage(error)}`);
      throw error;
    }

    if (params.signal?.aborted) {
      await releaseReservation();
      return;
    }

    const built = buildRetrievedContext(retrieved, {
      maxContextTokens: this.maxContextTokens,
    });

    const citationsToEmit = config.showCitations ? built.citations : [];
    params.callbacks.onSources(citationsToEmit);

    // 4. If strict grounded mode has zero matching context, stream honest localized fallback
    if (!built.hasSufficientContext && config.strictGroundedMode) {
      await releaseReservation();
      const fallbackText = getUnavailableFallbackMessage(language);
      params.callbacks.onDelta(fallbackText);

      const latencyMs = Date.now() - startedAt;
      const saved = await this.prisma.$transaction(async (tx) => {
        const msg = await tx.conversationMessage.create({
          data: {
            conversationId,
            role: "ASSISTANT",
            content: fallbackText,
            language,
            citations: [],
            retrievedChunks: [],
            latencyMs,
            promptTokens: 0,
            completionTokens: estimateTokenCount(fallbackText),
            estimatedCostUsd: 0,
          },
          select: { id: true },
        });
        await tx.conversation.update({
          where: { id: conversationId },
          data: {
            status: "UNANSWERED",
            messageCount: { increment: 1 },
          },
        });
        return msg;
      });

      params.callbacks.onDone({
        conversationId,
        messageId: saved.id,
        language,
        latencyMs,
        promptTokens: 0,
        completionTokens: estimateTokenCount(fallbackText),
        unanswered: true,
      });
      return;
    }

    // 5. Build grounded prompt & stream LLM response
    const systemPrompt = buildGroundedSystemPrompt({
      language,
      contextText: built.contextText,
      customInstructions: config.systemInstructions,
      personaPreset: config.personaPreset,
      strictGroundedMode: config.strictGroundedMode,
    });

    const llmMessages: LlmMessage[] = [
      ...historyMessages,
      { role: "user", content: query },
    ];

    let fullResponse = "";
    let promptTokens = estimateTokenCount(systemPrompt) + estimateTokenCount(query);
    let completionTokens = 0;

    try {
      for await (const event of this.llmProvider.generateStream({
        systemPrompt,
        messages: llmMessages,
        temperature: config.temperature,
        maxTokens: config.maxTokens,
        signal: params.signal,
      })) {
        if (params.signal?.aborted) {
          await releaseReservation();
          logger.info(`Chat stream aborted by client for conversation ${conversationId}.`);
          return;
        }

        if (event.type === "delta" && event.text) {
          fullResponse += event.text;
          params.callbacks.onDelta(event.text);
        } else if (event.type === "usage") {
          promptTokens = event.promptTokens || promptTokens;
          completionTokens = event.completionTokens || completionTokens;
        }
      }
    } catch (err) {
      await releaseReservation();
      throw err;
    }

    if (params.signal?.aborted) {
      await releaseReservation();
      return;
    }

    const finalContent = redactPotentialSecrets(fullResponse.trim());
    if (!finalContent) {
      await releaseReservation();
      throw new AppError("Assistant returned an empty response. Please try again.", 502);
    }

    if (completionTokens === 0) {
      completionTokens = estimateTokenCount(finalContent);
    }

    if (tokenReservation) {
      await settleDailyTokenReservation(
        tokenReservation,
        promptTokens + completionTokens,
        this.prisma,
      ).catch(() => undefined);
    }

    const latencyMs = Date.now() - startedAt;
    const estimatedCostUsd = estimateChatCostUsd(promptTokens, completionTokens);

    // 6. Save completed assistant response atomically (only after full stream succeeded)
    const savedAssistant = await this.prisma.$transaction(async (tx) => {
      const msg = await tx.conversationMessage.create({
        data: {
          conversationId,
          role: "ASSISTANT",
          content: finalContent,
          language,
          citations: citationsToEmit as unknown as object,
          retrievedChunks: built.usedChunks.map((c) => ({
            id: c.id,
            sourceTitle: c.sourceTitle,
            category: c.sourceCategory,
            score: Number(c.semanticScore.toFixed(4)),
            tokens: c.tokenCount,
            pageNumber: c.metadata?.pageNumber ?? null,
          })) as unknown as object,
          latencyMs,
          promptTokens,
          completionTokens,
          estimatedCostUsd,
        },
        select: { id: true },
      });

      await tx.conversation.update({
        where: { id: conversationId },
        data: {
          status: "ANSWERED",
          messageCount: { increment: 1 },
        },
      });

      return msg;
    });

    params.callbacks.onDone({
      conversationId,
      messageId: savedAssistant.id,
      language,
      latencyMs,
      promptTokens,
      completionTokens,
      unanswered: false,
      visitorMessageCount: currentVisitorMessageCount,
      showPhonePrompt: triggerPhonePrompt,
    });
  }

  public async getConversationHistory(conversationId: string, sessionId: string) {
    const conversation = await this.prisma.conversation.findUnique({
      where: { id: conversationId },
      select: {
        id: true,
        sessionId: true,
        firstQuestion: true,
        language: true,
        status: true,
        messageCount: true,
        phonePromptSent: true,
        phoneDeclined: true,
        visitorPhone: true,
        createdAt: true,
        updatedAt: true,
        messages: {
          orderBy: { createdAt: "asc" },
          select: {
            id: true,
            role: true,
            content: true,
            language: true,
            citations: true,
            feedback: true,
            createdAt: true,
          },
        },
      },
    });

    if (!conversation || conversation.sessionId !== sessionId) {
      throw new AppError("Conversation not found.", 404);
    }

    // Never expose raw phone number or sessionId on public API
    const {
      sessionId: _hiddenSession,
      visitorPhone,
      phonePromptSent,
      phoneDeclined,
      ...safeConversation
    } = conversation;
    return {
      ...safeConversation,
      phoneSubmitted: Boolean(visitorPhone),
      showPhonePrompt: phonePromptSent && !phoneDeclined && !visitorPhone,
    };
  }

  public async submitLeadPhone(params: {
    conversationId: string;
    sessionId: string;
    countryCode: string;
    phone: string;
  }) {
    const existing = await this.prisma.conversation.findUnique({
      where: { id: params.conversationId },
      select: { id: true, sessionId: true, visitorPhone: true },
    });

    if (!existing || existing.sessionId !== params.sessionId) {
      throw new AppError("Conversation not found.", 404);
    }

    if (existing.visitorPhone) {
      throw new AppError("A phone number has already been saved for this conversation.", 409);
    }

    const formattedPhone = `${params.countryCode} ${params.phone}`;
    // Note: Do NOT log phone numbers
    await this.prisma.conversation.update({
      where: { id: existing.id },
      data: {
        visitorPhone: formattedPhone,
        phonePromptSent: true,
        phoneDeclined: false,
        phoneConsentAt: new Date(),
      },
    });

    return { saved: true };
  }

  public async declineLeadPhone(params: {
    conversationId: string;
    sessionId: string;
  }) {
    const existing = await this.prisma.conversation.findUnique({
      where: { id: params.conversationId },
      select: { id: true, sessionId: true },
    });

    if (!existing || existing.sessionId !== params.sessionId) {
      throw new AppError("Conversation not found.", 404);
    }

    await this.prisma.conversation.update({
      where: { id: existing.id },
      data: {
        phonePromptSent: true,
        phoneDeclined: true,
      },
    });

    return { declined: true };
  }

  public async deleteConversation(conversationId: string, sessionId: string) {
    const existing = await this.prisma.conversation.findUnique({
      where: { id: conversationId },
      select: { id: true, sessionId: true },
    });

    if (!existing || existing.sessionId !== sessionId) {
      throw new AppError("Conversation not found.", 404);
    }

    await this.prisma.conversation.delete({ where: { id: conversationId } });
    return { deleted: true };
  }

  public async submitMessageFeedback(params: {
    messageId: string;
    sessionId: string;
    feedback: "up" | "down";
    note?: string;
  }) {
    const message = await this.prisma.conversationMessage.findUnique({
      where: { id: params.messageId },
      select: {
        id: true,
        role: true,
        conversationId: true,
        conversation: { select: { sessionId: true } },
      },
    });

    if (
      !message ||
      message.role !== "ASSISTANT" ||
      message.conversation.sessionId !== params.sessionId
    ) {
      throw new AppError("Message not found.", 404);
    }

    await this.prisma.$transaction(async (tx) => {
      await tx.conversationMessage.update({
        where: { id: message.id },
        data: {
          feedback: params.feedback,
          feedbackNote: params.note?.trim() || null,
        },
      });
      await tx.conversation.update({
        where: { id: message.conversationId },
        data: { feedback: params.feedback },
      });
    });

    return { messageId: message.id, feedback: params.feedback };
  }
}
