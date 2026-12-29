export interface AiMetricsSnapshot {
  chatRequests: number;
  chatSuccesses: number;
  chatFailures: number;
  chatAborted: number;
  rateLimited: number;
  totalPromptTokens: number;
  totalCompletionTokens: number;
  avgChatLatencyMs: number;
  avgRetrievalLatencyMs: number;
  avgEmbeddingLatencyMs: number;
  outboxProcessed: number;
  outboxFailed: number;
  outboxDeadLettered: number;
  uptimeSeconds: number;
}

class AiMetricsCollector {
  private chatRequests = 0;
  private chatSuccesses = 0;
  private chatFailures = 0;
  private chatAborted = 0;
  private rateLimited = 0;
  private totalPromptTokens = 0;
  private totalCompletionTokens = 0;
  private chatLatencySum = 0;
  private chatLatencyCount = 0;
  private retrievalLatencySum = 0;
  private retrievalLatencyCount = 0;
  private embeddingLatencySum = 0;
  private embeddingLatencyCount = 0;
  private outboxProcessed = 0;
  private outboxFailed = 0;
  private outboxDeadLettered = 0;

  public recordChatRequest(): void {
    this.chatRequests += 1;
  }

  public recordChatSuccess(params: {
    latencyMs: number;
    promptTokens: number;
    completionTokens: number;
  }): void {
    this.chatSuccesses += 1;
    this.chatLatencySum += Math.max(0, params.latencyMs);
    this.chatLatencyCount += 1;
    this.totalPromptTokens += Math.max(0, params.promptTokens);
    this.totalCompletionTokens += Math.max(0, params.completionTokens);
  }

  public recordChatFailure(): void {
    this.chatFailures += 1;
  }

  public recordChatAborted(): void {
    this.chatAborted += 1;
  }

  public recordRateLimited(): void {
    this.rateLimited += 1;
  }

  public recordRetrievalLatency(latencyMs: number): void {
    this.retrievalLatencySum += Math.max(0, latencyMs);
    this.retrievalLatencyCount += 1;
  }

  public recordEmbeddingLatency(latencyMs: number): void {
    this.embeddingLatencySum += Math.max(0, latencyMs);
    this.embeddingLatencyCount += 1;
  }

  public recordOutboxResult(outcome: "completed" | "failed" | "dead_letter"): void {
    if (outcome === "completed") this.outboxProcessed += 1;
    else if (outcome === "dead_letter") this.outboxDeadLettered += 1;
    else this.outboxFailed += 1;
  }

  public snapshot(): AiMetricsSnapshot {
    return {
      chatRequests: this.chatRequests,
      chatSuccesses: this.chatSuccesses,
      chatFailures: this.chatFailures,
      chatAborted: this.chatAborted,
      rateLimited: this.rateLimited,
      totalPromptTokens: this.totalPromptTokens,
      totalCompletionTokens: this.totalCompletionTokens,
      avgChatLatencyMs:
        this.chatLatencyCount > 0
          ? Math.round(this.chatLatencySum / this.chatLatencyCount)
          : 0,
      avgRetrievalLatencyMs:
        this.retrievalLatencyCount > 0
          ? Math.round(this.retrievalLatencySum / this.retrievalLatencyCount)
          : 0,
      avgEmbeddingLatencyMs:
        this.embeddingLatencyCount > 0
          ? Math.round(this.embeddingLatencySum / this.embeddingLatencyCount)
          : 0,
      outboxProcessed: this.outboxProcessed,
      outboxFailed: this.outboxFailed,
      outboxDeadLettered: this.outboxDeadLettered,
      uptimeSeconds: Math.round(process.uptime()),
    };
  }
}

export const aiMetrics = new AiMetricsCollector();
