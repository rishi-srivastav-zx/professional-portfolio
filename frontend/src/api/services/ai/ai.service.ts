import { axiosClient } from "../../client/axiosClient";
import { API_CONFIG } from "../../config/api.config";
import { API_ENDPOINTS } from "../../constants/apiEndpoints";
import { parseApiError } from "../../utils/errorHandler";
import { SseStreamParser } from "./sseParser";

export type BackendLanguage = "ENGLISH" | "HINDI" | "HINGLISH";
export type BackendKnowledgeCategory =
  | "PROJECTS"
  | "SKILLS"
  | "SERVICES"
  | "EXPERIENCE"
  | "EDUCATION"
  | "ACHIEVEMENTS"
  | "CUSTOM";
export type BackendIndexStatus =
  | "INDEXED"
  | "PENDING"
  | "STALE"
  | "PROCESSING"
  | "ERROR";
export type BackendDocumentStatus =
  | "UPLOADED"
  | "PROCESSING"
  | "INDEXED"
  | "FAILED";
export type BackendJobStatus = "QUEUED" | "RUNNING" | "COMPLETED" | "FAILED";
export type BackendIngestionStage = "INGEST" | "CHUNK" | "EMBED" | "INDEX";

export interface BackendCitation {
  index: number;
  sourceId: string;
  sourceType: "DOCUMENT" | "KNOWLEDGE";
  title: string;
  category: string;
  pageNumber?: number;
  heading?: string;
  href?: string | null;
  score: number;
}

export interface BackendConversationMessage {
  id: string;
  role: "USER" | "ASSISTANT";
  content: string;
  language: BackendLanguage;
  citations?: BackendCitation[] | null;
  feedback?: "up" | "down" | null;
  createdAt: string;
}

export interface BackendConversation {
  id: string;
  firstQuestion: string;
  language: BackendLanguage;
  status: "ANSWERED" | "UNANSWERED" | "FLAGGED";
  messageCount: number;
  phoneSubmitted?: boolean;
  showPhonePrompt?: boolean;
  createdAt: string;
  updatedAt: string;
  messages: BackendConversationMessage[];
}

export interface BackendKnowledgeSource {
  id: string;
  title: string;
  category: BackendKnowledgeCategory;
  origin: "CMS_SYNC" | "MANUAL";
  publishStatus: "PUBLISHED" | "DRAFT";
  indexStatus: BackendIndexStatus;
  summary: string;
  content: string;
  tags: string[];
  sourceUrl: string | null;
  externalEntityType: string | null;
  externalEntityId: string | null;
  contentHash: string;
  chunksCount: number;
  estimatedTokens: number;
  embeddingModel: string | null;
  lastIndexedAt: string | null;
  errorMessage: string | null;
  createdAt: string;
  updatedAt: string;
  chunks?: Array<{
    id: string;
    chunkIndex: number;
    content: string;
    tokenCount: number;
    metadata: Record<string, unknown>;
    embeddingModel: string;
    embeddingDimensions: number;
    isActive: boolean;
    createdAt: string;
  }>;
  jobs?: BackendIngestionJob[];
}

export interface BackendAiDocument {
  id: string;
  fileName: string;
  fileType: "PDF" | "DOCX" | "TXT" | "MD";
  mimeType: string;
  sizeBytes: number;
  category: string;
  status: BackendDocumentStatus;
  pages: number;
  chunksCount: number;
  tokens: number;
  checksum: string;
  errorMessage: string | null;
  createdAt: string;
  updatedAt: string;
  chunks?: Array<{
    id: string;
    chunkIndex: number;
    content: string;
    tokenCount: number;
    metadata: Record<string, unknown>;
    embeddingModel: string;
    embeddingDimensions: number;
    isActive: boolean;
    createdAt: string;
  }>;
  jobs?: BackendIngestionJob[];
}

export interface BackendIngestionJob {
  id: string;
  sourceTitle: string;
  sourceType: "DOCUMENT" | "KNOWLEDGE";
  knowledgeSourceId: string | null;
  documentId: string | null;
  stage: BackendIngestionStage;
  status: BackendJobStatus;
  triggeredBy: string;
  durationMs: number | null;
  attempts: number;
  maxAttempts: number;
  log: string;
  errorSummary: string | null;
  startedAt: string | null;
  completedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface BackendKnowledgeBaseStats {
  sources: {
    total: number;
    published: number;
    unpublished: number;
    indexed: number;
    stale: number;
    error: number;
  };
  documents: {
    total: number;
    indexed: number;
    failed: number;
  };
  chunks: {
    total: number;
    active: number;
  };
  jobs: {
    completed: number;
    failed: number;
    pending: number;
    running: number;
    lastSuccessfulSyncAt: string | null;
    lastSuccessfulSource: string | null;
  };
}

export interface BackendAiConfig {
  id: string;
  llmProvider: string;
  llmModel: string;
  temperature: number;
  maxTokens: number;
  embeddingProvider: string;
  embeddingModel: string;
  embeddingDimensions: number;
  chunkSize: number;
  chunkOverlap: number;
  autoDetectLanguage: boolean;
  supportedLanguages: BackendLanguage[];
  fallbackLanguage: BackendLanguage;
  topK: number;
  similarityThreshold: number;
  hybridSearch: boolean;
  strictGroundedMode: boolean;
  showCitations: boolean;
  personaPreset: string;
  systemInstructions: string;
  updatedAt: string;
}

export interface SafeAiConfigPayload {
  config: BackendAiConfig;
  providerStatus: {
    geminiConfigured: boolean;
    openaiConfigured: boolean;
    anthropicConfigured: boolean;
    activeLlmAvailable: boolean;
    activeEmbeddingAvailable: boolean;
  };
  limits: {
    chatRateLimitWindowMs: number;
    chatRateLimitMax: number;
    maxUploadBytes: number;
    columnEmbeddingDimensions: number;
  };
}

export interface StreamChatCallbacks {
  onMeta?: (meta: {
    conversationId: string;
    userMessageId: string;
    language: BackendLanguage;
  }) => void;
  onSources?: (sources: BackendCitation[]) => void;
  onDelta?: (text: string) => void;
  onDone?: (summary: {
    conversationId: string;
    messageId: string;
    language: BackendLanguage;
    latencyMs: number;
    promptTokens: number;
    completionTokens: number;
    unanswered: boolean;
    visitorMessageCount?: number;
    showPhonePrompt?: boolean;
  }) => void;
  onError?: (err: { code: string; message: string; status?: number }) => void;
}

const VISITOR_SESSION_KEY = "pai_visitor_session_id";
const VISITOR_CONVERSATION_KEY = "pai_active_conversation_id";

/**
 * Generates an anonymous visitor session ID scoped to sessionStorage (never auth tokens,
 * never localStorage) for conversation ownership isolation with the backend.
 */
export function getOrCreateVisitorSessionId(): string {
  if (typeof window === "undefined") {
    return "ssr-session";
  }
  try {
    const existing = window.sessionStorage.getItem(VISITOR_SESSION_KEY);
    if (existing && existing.length >= 8) {
      return existing;
    }
    const generated =
      typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
        ? `visitor-${crypto.randomUUID()}`
        : `visitor-${Date.now()}-${Math.random().toString(36).slice(2, 12)}`;
    window.sessionStorage.setItem(VISITOR_SESSION_KEY, generated);
    return generated;
  } catch {
    return `visitor-${Date.now()}-${Math.random().toString(36).slice(2, 12)}`;
  }
}

export function getSavedConversationId(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return window.sessionStorage.getItem(VISITOR_CONVERSATION_KEY);
  } catch {
    return null;
  }
}

export function saveConversationId(id: string | null): void {
  if (typeof window === "undefined") return;
  try {
    if (id) {
      window.sessionStorage.setItem(VISITOR_CONVERSATION_KEY, id);
    } else {
      window.sessionStorage.removeItem(VISITOR_CONVERSATION_KEY);
    }
  } catch {
    // ignore storage errors
  }
}

function buildFriendlyHttpError(status: number, fallbackMessage?: string): string {
  if (status === 429) {
    return "You've sent too many messages in a short time. Please wait a moment and try again.";
  }
  if (status === 503) {
    return "The AI assistant is temporarily unavailable right now. Please try again shortly.";
  }
  if (status === 404) {
    return "Your previous conversation session expired. Starting a fresh chat.";
  }
  if (status === 400) {
    return fallbackMessage || "Please enter a valid message under 1000 characters.";
  }
  return fallbackMessage || "Unable to connect to the assistant right now. Please try again.";
}

// ============================================================================
// Public Chat & Conversation APIs (Step 04C)
// ============================================================================

export async function fetchAiStatus(): Promise<boolean> {
  try {
    const res = await axiosClient.get<{ success: boolean; enabled: boolean }>(
      API_ENDPOINTS.AI.STATUS,
    );
    return Boolean(res.data?.enabled);
  } catch {
    return false;
  }
}

export async function streamRagChat(params: {
  message: string;
  sessionId: string;
  conversationId?: string | null;
  signal?: AbortSignal;
  callbacks: StreamChatCallbacks;
}): Promise<void> {
  const url = `${API_CONFIG.baseURL}${API_ENDPOINTS.AI.CHAT}`;
  let response: Response;

  try {
    response = await fetch(url, {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
        Accept: "text/event-stream",
      },
      body: JSON.stringify({
        message: params.message,
        sessionId: params.sessionId,
        ...(params.conversationId ? { conversationId: params.conversationId } : {}),
      }),
      signal: params.signal,
    });
  } catch (err) {
    if (params.signal?.aborted) {
      return;
    }
    const msg =
      err instanceof Error && err.name === "AbortError"
        ? "Generation stopped."
        : "Network error — please check your connection and try again.";
    params.callbacks.onError?.({ code: "NETWORK_ERROR", message: msg });
    return;
  }

  if (!response.ok) {
    let serverMessage: string | undefined;
    try {
      const json = (await response.json()) as { message?: string };
      serverMessage = json?.message;
    } catch {
      // non-JSON response
    }
    params.callbacks.onError?.({
      code: response.status === 429 ? "RATE_LIMITED" : "HTTP_ERROR",
      status: response.status,
      message: buildFriendlyHttpError(response.status, serverMessage),
    });
    return;
  }

  if (!response.body) {
    params.callbacks.onError?.({
      code: "EMPTY_STREAM",
      message: "Received an empty response stream from the server.",
    });
    return;
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  const parser = new SseStreamParser();
  let sawDone = false;

  const dispatch = (event: string, data: unknown) => {
    const payload = (data && typeof data === "object" ? data : {}) as Record<string, unknown>;
    if (event === "meta") {
      params.callbacks.onMeta?.({
        conversationId: String(payload.conversationId ?? ""),
        userMessageId: String(payload.userMessageId ?? ""),
        language: (payload.language as BackendLanguage) ?? "ENGLISH",
      });
    } else if (event === "sources") {
      const sources = Array.isArray(payload.sources)
        ? (payload.sources as BackendCitation[])
        : [];
      params.callbacks.onSources?.(sources);
    } else if (event === "delta") {
      if (typeof payload.text === "string" && payload.text.length > 0) {
        params.callbacks.onDelta?.(payload.text);
      }
    } else if (event === "done") {
      if (sawDone) return;
      sawDone = true;
      params.callbacks.onDone?.({
        conversationId: String(payload.conversationId ?? ""),
        messageId: String(payload.messageId ?? ""),
        language: (payload.language as BackendLanguage) ?? "ENGLISH",
        latencyMs: Number(payload.latencyMs ?? 0),
        promptTokens: Number(payload.promptTokens ?? 0),
        completionTokens: Number(payload.completionTokens ?? 0),
        unanswered: Boolean(payload.unanswered),
        visitorMessageCount:
          typeof payload.visitorMessageCount === "number"
            ? payload.visitorMessageCount
            : undefined,
        showPhonePrompt: Boolean(payload.showPhonePrompt),
      });
    } else if (event === "error") {
      params.callbacks.onError?.({
        code: String(payload.code ?? "STREAM_ERROR"),
        message:
          typeof payload.message === "string"
            ? payload.message
            : "Something went wrong while generating the response.",
      });
    }
  };

  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      const text = decoder.decode(value, { stream: true });
      for (const ev of parser.push(text)) {
        dispatch(ev.event, ev.data);
      }
    }
    const tail = decoder.decode();
    if (tail) {
      for (const ev of parser.push(tail)) {
        dispatch(ev.event, ev.data);
      }
    }
    for (const ev of parser.flush()) {
      dispatch(ev.event, ev.data);
    }
  } catch {
    if (!params.signal?.aborted) {
      params.callbacks.onError?.({
        code: "STREAM_INTERRUPTED",
        message: "The response stream was interrupted. Please try again.",
      });
    }
  } finally {
    reader.releaseLock();
  }
}

export async function fetchConversationHistory(
  conversationId: string,
  sessionId: string,
): Promise<BackendConversation> {
  const res = await axiosClient.get<{ success: boolean; data: BackendConversation }>(
    `${API_ENDPOINTS.AI.CONVERSATIONS}/${conversationId}`,
    { params: { sessionId } },
  );
  return res.data.data;
}

export async function deleteConversation(
  conversationId: string,
  sessionId: string,
): Promise<void> {
  await axiosClient.delete(`${API_ENDPOINTS.AI.CONVERSATIONS}/${conversationId}`, {
    params: { sessionId },
  });
}

export async function submitMessageFeedback(params: {
  messageId: string;
  sessionId: string;
  feedback: "up" | "down";
  note?: string;
}): Promise<void> {
  await axiosClient.post(`${API_ENDPOINTS.AI.MESSAGES}/${params.messageId}/feedback`, {
    sessionId: params.sessionId,
    feedback: params.feedback,
    ...(params.note ? { note: params.note } : {}),
  });
}

// ============================================================================
// Admin AI Intelligence Center APIs (Steps 04B & 04D)
// ============================================================================

export async function fetchKnowledgeBaseStats(): Promise<BackendKnowledgeBaseStats> {
  const res = await axiosClient.get<{ success: boolean; data: BackendKnowledgeBaseStats }>(
    API_ENDPOINTS.AI.ADMIN.STATS,
  );
  return res.data.data;
}

export async function fetchKnowledgeSources(params?: {
  page?: number;
  limit?: number;
  category?: BackendKnowledgeCategory;
  indexStatus?: BackendIndexStatus;
  search?: string;
}) {
  const res = await axiosClient.get<{
    success: boolean;
    data: BackendKnowledgeSource[];
    pagination: { page: number; limit: number; total: number; totalPages: number };
  }>(API_ENDPOINTS.AI.ADMIN.SOURCES, { params });
  return res.data;
}

export async function fetchKnowledgeSourceDetails(
  id: string,
): Promise<BackendKnowledgeSource> {
  const res = await axiosClient.get<{ success: boolean; data: BackendKnowledgeSource }>(
    `${API_ENDPOINTS.AI.ADMIN.SOURCES}/${id}`,
  );
  return res.data.data;
}

export async function triggerBulkCmsSync(forceReindex = false) {
  const res = await axiosClient.post<{
    success: boolean;
    message: string;
    data: {
      totalScanned: number;
      indexed: number;
      skipped: number;
      unpublished: number;
      deleted: number;
      failed: number;
      errors: Array<{ entityType: string; entityId: string; message: string }>;
    };
  }>(API_ENDPOINTS.AI.ADMIN.SYNC_CMS, { forceReindex });
  return res.data;
}

export async function triggerSingleSourceSync(id: string, forceReindex = true) {
  const res = await axiosClient.post<{
    success: boolean;
    message: string;
    data: { action: string; sourceId?: string; chunksCount?: number };
  }>(`${API_ENDPOINTS.AI.ADMIN.SOURCES}/${id}/sync`, { forceReindex });
  return res.data;
}

export async function deleteKnowledgeSourceById(id: string): Promise<void> {
  await axiosClient.delete(`${API_ENDPOINTS.AI.ADMIN.SOURCES}/${id}`);
}

export async function fetchAiDocuments(params?: {
  page?: number;
  limit?: number;
  status?: BackendDocumentStatus;
  category?: string;
  search?: string;
}) {
  const res = await axiosClient.get<{
    success: boolean;
    data: BackendAiDocument[];
    pagination: { page: number; limit: number; total: number; totalPages: number };
  }>(API_ENDPOINTS.AI.ADMIN.DOCUMENTS, { params });
  return res.data;
}

export async function fetchAiDocumentDetails(id: string): Promise<BackendAiDocument> {
  const res = await axiosClient.get<{ success: boolean; data: BackendAiDocument }>(
    `${API_ENDPOINTS.AI.ADMIN.DOCUMENTS}/${id}`,
  );
  return res.data.data;
}

export async function uploadAiDocument(params: {
  file: File;
  category?: string;
  forceReprocess?: boolean;
  onProgress?: (percent: number) => void;
}) {
  const formData = new FormData();
  formData.append("file", params.file);
  if (params.category) formData.append("category", params.category);
  if (params.forceReprocess) formData.append("forceReprocess", "true");

  const res = await axiosClient.post<{
    success: boolean;
    message: string;
    data: { document: BackendAiDocument; job: BackendIngestionJob; chunksCreated: number };
  }>(API_ENDPOINTS.AI.ADMIN.DOCUMENTS, formData, {
    headers: { "Content-Type": "multipart/form-data" },
    timeout: 60_000,
    onUploadProgress: (ev) => {
      if (ev.total && params.onProgress) {
        params.onProgress(Math.round((ev.loaded * 100) / ev.total));
      }
    },
  });
  return res.data;
}

export async function deleteAiDocumentById(id: string): Promise<void> {
  await axiosClient.delete(`${API_ENDPOINTS.AI.ADMIN.DOCUMENTS}/${id}`);
}

export async function fetchIngestionJobs(params?: {
  page?: number;
  limit?: number;
  status?: BackendJobStatus;
  sourceType?: "DOCUMENT" | "KNOWLEDGE";
}) {
  const res = await axiosClient.get<{
    success: boolean;
    data: BackendIngestionJob[];
    pagination: { page: number; limit: number; total: number; totalPages: number };
  }>(API_ENDPOINTS.AI.ADMIN.JOBS, { params });
  return res.data;
}

export async function retryIngestionJobById(jobId: string) {
  const res = await axiosClient.post<{ success: boolean; message: string }>(
    `${API_ENDPOINTS.AI.ADMIN.JOBS}/${jobId}/retry`,
  );
  return res.data;
}

export async function fetchAiConfig(): Promise<SafeAiConfigPayload> {
  const res = await axiosClient.get<{ success: boolean; data: SafeAiConfigPayload }>(
    API_ENDPOINTS.AI.ADMIN.CONFIG,
  );
  return res.data.data;
}

export async function updateAiConfig(
  payload: Partial<Omit<BackendAiConfig, "id" | "updatedAt">> & {
    confirmReindex?: boolean;
  },
) {
  const res = await axiosClient.put<{
    success: boolean;
    message: string;
    data: SafeAiConfigPayload;
    markedStaleCount: number;
  }>(API_ENDPOINTS.AI.ADMIN.CONFIG, payload);
  return res.data;
}

export function getAiErrorMessage(err: unknown, fallback: string): string {
  const parsed = parseApiError(err);
  if (parsed.status === 401) return "Session expired. Please sign in again.";
  if (parsed.status === 403) return "Administrator privileges required.";
  if (parsed.status === 429) return "Too many requests. Please wait a moment.";
  return parsed.message || fallback;
}

export interface BackendAiLead {
  id: string;
  visitorName: string | null;
  visitorPhone: string | null;
  firstQuestion: string;
  messageCount: number;
  status: string;
  createdAt: string;
  updatedAt: string;
}

export async function fetchAiLeads(params?: {
  page?: number;
  limit?: number;
  search?: string;
}) {
  const res = await axiosClient.get<{
    success: boolean;
    data: BackendAiLead[];
    pagination: { page: number; limit: number; total: number; totalPages: number };
  }>(API_ENDPOINTS.AI.ADMIN.LEADS, { params });
  return res.data;
}

export async function deleteAiLeadById(id: string): Promise<void> {
  await axiosClient.delete(`${API_ENDPOINTS.AI.ADMIN.LEADS}/${id}`);
}

export async function submitConversationLeadPhone(params: {
  conversationId: string;
  sessionId: string;
  countryCode: string;
  phone: string;
  consent: true;
}): Promise<{ success: boolean; message: string }> {
  const res = await axiosClient.post<{ success: boolean; message: string }>(
    `${API_ENDPOINTS.AI.CONVERSATIONS}/${params.conversationId}/lead-phone`,
    {
      sessionId: params.sessionId,
      countryCode: params.countryCode,
      phone: params.phone,
      consent: params.consent,
    },
  );
  return res.data;
}

export async function declineConversationLeadPhone(params: {
  conversationId: string;
  sessionId: string;
}): Promise<void> {
  await axiosClient.post(
    `${API_ENDPOINTS.AI.CONVERSATIONS}/${params.conversationId}/lead-decline`,
    { sessionId: params.sessionId },
  );
}

export interface BackendAdminConversation {
  id: string;
  visitorName: string | null;
  firstQuestion: string;
  language: BackendLanguage;
  status: "ANSWERED" | "UNANSWERED" | "FLAGGED";
  feedback: string | null;
  messageCount: number;
  createdAt: string;
  updatedAt: string;
  messages: Array<{
    id: string;
    role: "USER" | "ASSISTANT";
    content: string;
    language: BackendLanguage;
    citations?: BackendCitation[] | null;
    feedback?: string | null;
    latencyMs?: number | null;
    promptTokens?: number | null;
    completionTokens?: number | null;
    estimatedCostUsd?: number | null;
    createdAt: string;
  }>;
}

export interface BackendAdminAnalytics {
  conversations: {
    total: number;
    answered: number;
    unanswered: number;
  };
  feedback: {
    up: number;
    down: number;
  };
  languages: Array<{ language: BackendLanguage; count: number }>;
  usage: {
    promptTokens: number;
    completionTokens: number;
    estimatedCostUsd: number;
    avgLatencyMs: number;
  };
  topQuestions: Array<{ question: string; count: number }>;
}

export async function fetchAdminConversations(params?: {
  page?: number;
  limit?: number;
  status?: "ANSWERED" | "UNANSWERED" | "FLAGGED";
}) {
  const res = await axiosClient.get<{
    success: boolean;
    data: BackendAdminConversation[];
    pagination: { page: number; limit: number; total: number; totalPages: number };
  }>(API_ENDPOINTS.AI.ADMIN.CONVERSATIONS, { params });
  return res.data;
}

export async function fetchAdminAiAnalytics(): Promise<BackendAdminAnalytics> {
  const res = await axiosClient.get<{ success: boolean; data: BackendAdminAnalytics }>(
    API_ENDPOINTS.AI.ADMIN.ANALYTICS,
  );
  return res.data.data;
}
