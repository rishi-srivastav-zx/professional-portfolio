import assert from "node:assert/strict";
import { after, describe, it } from "node:test";
import { prisma } from "../src/config/database.js";
import { RagChatService } from "../src/services/ai/chat/chat.service.js";
import { DocumentIngestionService } from "../src/services/ai/ingestion/pipeline.service.js";
import { l2NormalizeVector } from "../src/services/ai/providers/gemini-embedding.provider.js";
import { RagRetrievalService } from "../src/services/ai/retrieval/retriever.service.js";
import type { EmbeddingProvider, LlmProvider } from "../src/services/ai/types.js";
import { PgVectorStore } from "../src/services/ai/vector/pgvector.store.js";

function deterministicVector(seed: number, dims = 768): number[] {
  return l2NormalizeVector(
    Array.from({ length: dims }, (_, i) => Math.sin(seed * 11.1 + i * 0.19) + 0.01),
  );
}

function buildMinimalPdfBuffer(text: string): Buffer {
  const escaped = text.replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)");
  const contentStream = `BT /F1 12 Tf 72 720 Td (${escaped}) Tj ET`;
  const objects = [
    "1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj\n",
    "2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj\n",
    "3 0 obj << /Type /Page /Parent 2 0 R /Resources << /Font << /F1 4 0 R >> >> /MediaBox [0 0 612 792] /Contents 5 0 R >> endobj\n",
    "4 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj\n",
    `5 0 obj << /Length ${Buffer.byteLength(contentStream, "ascii")} >> stream\n${contentStream}\nendstream endobj\n`,
  ];
  let pdf = "%PDF-1.4\n";
  const offsets: number[] = [0];
  for (const obj of objects) {
    offsets.push(Buffer.byteLength(pdf, "ascii"));
    pdf += obj;
  }
  const xrefStart = Buffer.byteLength(pdf, "ascii");
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (let i = 1; i <= objects.length; i += 1) {
    pdf += `${String(offsets[i]).padStart(10, "0")} 00000 n \n`;
  }
  pdf += `trailer << /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF\n`;
  return Buffer.from(pdf, "ascii");
}

describe("Step 04C Integration — Hybrid Retrieval, Persistence, Isolation & Abort", () => {
  const docIds: string[] = [];
  const convIds: string[] = [];

  after(async () => {
    for (const id of convIds) {
      await prisma.conversation.deleteMany({ where: { id } }).catch(() => undefined);
    }
    for (const id of docIds) {
      await prisma.aiDocument.deleteMany({ where: { id } }).catch(() => undefined);
    }
    await prisma.$disconnect();
  });

  it("runs grounded RAG chat over pgvector, persists completed messages, isolates sessions, skips aborted saves, and falls back when empty", async () => {
    const suffix = Date.now();
    const mockEmbedder: EmbeddingProvider = {
      providerName: "MockGemini",
      modelName: "gemini-embedding-001",
      dimensions: 768,
      async embedDocuments(texts) {
        return texts.map(() => deterministicVector(42, 768));
      },
      async embedQuery(query) {
        if (query.toLowerCase().includes("mars")) {
          return deterministicVector(999, 768);
        }
        return deterministicVector(42, 768);
      },
    };

    const vectorStore = new PgVectorStore({ prisma, dimensions: 768 });
    const ingestion = new DocumentIngestionService({
      prisma,
      embeddingProvider: mockEmbedder,
      vectorStore,
    });

    const ingested = await ingestion.ingestUploadedDocument({
      buffer: buildMinimalPdfBuffer(
        `RishiChatDoc${suffix}: Rishi Srivastav specializes in Next.js, Node.js, and PostgreSQL.`,
      ),
      originalName: `chat-int-${suffix}.pdf`,
      declaredMimeType: "application/pdf",
      category: "Projects",
    });
    docIds.push(ingested.document.id);

    const retriever = new RagRetrievalService({
      prisma,
      embeddingProvider: mockEmbedder,
      vectorStore,
    });

    const mockLlm: LlmProvider = {
      providerName: "MockGemini",
      modelName: "gemini-2.5-flash",
      async *generateStream({ signal }) {
        yield { type: "delta", text: "Rishi builds " };
        if (signal?.aborted) return;
        yield { type: "delta", text: "Next.js & PostgreSQL apps." };
        yield { type: "usage", promptTokens: 150, completionTokens: 12 };
      },
    };

    const chat = new RagChatService({
      prisma,
      retrievalService: retriever,
      llmProvider: mockLlm,
    });

    // 1. Grounded streamed chat + citations + persistence
    let convId = "";
    let assistantMsgId = "";
    let deltaText = "";
    let sourcesCount = 0;

    await chat.streamChat({
      message: "What does Rishi specialize in?",
      sessionId: `sess-owner-${suffix}`,
      callbacks: {
        onMeta: (m) => {
          convId = m.conversationId;
        },
        onSources: (sources) => {
          sourcesCount = sources.length;
        },
        onDelta: (t) => {
          deltaText += t;
        },
        onDone: (d) => {
          assistantMsgId = d.messageId;
          assert.equal(d.unanswered, false);
        },
      },
    });
    convIds.push(convId);

    assert.ok(convId);
    assert.ok(assistantMsgId);
    assert.ok(sourcesCount >= 1);
    assert.equal(deltaText, "Rishi builds Next.js & PostgreSQL apps.");

    // 2. Session ownership isolation: wrong session cannot read/delete/feedback
    await assert.rejects(
      () => chat.getConversationHistory(convId, `sess-other-${suffix}`),
      (err: Error & { statusCode?: number }) => err.statusCode === 404,
    );

    const ownHistory = await chat.getConversationHistory(convId, `sess-owner-${suffix}`);
    assert.equal(ownHistory.messages.length, 2);

    // 3. Feedback works for owner session
    const fb = await chat.submitMessageFeedback({
      messageId: assistantMsgId,
      sessionId: `sess-owner-${suffix}`,
      feedback: "up",
      note: "Helpful!",
    });
    assert.equal(fb.feedback, "up");

    // 4. Aborted stream must NOT persist incomplete assistant message
    const abortController = new AbortController();
    await chat.streamChat({
      message: "Follow up question",
      sessionId: `sess-owner-${suffix}`,
      conversationId: convId,
      signal: abortController.signal,
      callbacks: {
        onMeta: () => undefined,
        onSources: () => undefined,
        onDelta: () => {
          abortController.abort();
        },
        onDone: () => {
          assert.fail("onDone must not fire on aborted stream");
        },
      },
    });

    const afterAbort = await chat.getConversationHistory(convId, `sess-owner-${suffix}`);
    // Only the new USER message was added (3 total), NO incomplete ASSISTANT message
    assert.equal(afterAbort.messages.length, 3);

    // 5. Empty/unrelated retrieval triggers honest grounded fallback (UNANSWERED)
    let fallbackConvId = "";
    let fallbackDone = false;
    await chat.streamChat({
      message: "What is the population of Mars?",
      sessionId: `sess-owner-${suffix}`,
      callbacks: {
        onMeta: (m) => {
          fallbackConvId = m.conversationId;
        },
        onSources: (s) => {
          assert.equal(s.length, 0);
        },
        onDelta: () => undefined,
        onDone: (d) => {
          fallbackDone = true;
          assert.equal(d.unanswered, true);
        },
      },
    });
    convIds.push(fallbackConvId);
    assert.equal(fallbackDone, true);

    // 6. Owner deletes conversation cleanly
    const delRes = await chat.deleteConversation(convId, `sess-owner-${suffix}`);
    assert.equal(delRes.deleted, true);
  });
});
