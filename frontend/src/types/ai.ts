export type KnowledgeCategory =
  | "Projects"
  | "Skills"
  | "Services"
  | "Experience"
  | "Education"
  | "Achievements"
  | "Custom";

export type KnowledgeOrigin = "CMS Sync" | "Manual";
export type PublishStatus = "published" | "draft";
export type IndexStatus = "indexed" | "pending" | "stale" | "processing" | "error";
export type DetectedLanguage = "English" | "Hindi" | "Hinglish";

export interface KnowledgeSource {
  id: string;
  title: string;
  category: KnowledgeCategory;
  origin: KnowledgeOrigin;
  publishStatus: PublishStatus;
  indexStatus: IndexStatus;
  summary: string;
  content: string;
  structuredFields: Array<{ key: string; value: string }>;
  tags: string[];
  sourceUrl?: string;
  chunks: number;
  estimatedTokens: number;
  embeddingModel: string;
  lastIndexedAt?: string;
  errorMessage?: string;
  updatedAt: string;
}

export type DocumentFileType = "PDF" | "DOCX" | "TXT" | "MD";

export interface AiDocument {
  id: string;
  fileName: string;
  fileType: DocumentFileType;
  size: string;
  category: string;
  status: "uploaded" | "processing" | "indexed" | "failed";
  pages: number;
  chunks: number;
  tokens: number;
  checksum: string;
  uploadedAt: string;
  extractedText: string;
  chunkPreviews: Array<{ id: string; text: string; tokens: number }>;
  errorMessage?: string;
}

export type JobStage = "ingest" | "chunk" | "embed" | "index";

export interface ProcessingJob {
  id: string;
  sourceTitle: string;
  sourceType: "Knowledge" | "Document";
  stage: JobStage;
  status: "queued" | "running" | "completed" | "failed";
  triggeredBy: "Manual" | "Auto-sync";
  duration: string;
  attempts: number;
  createdAt: string;
  log: string;
  errorSummary?: string;
}

export interface AiConfig {
  llmProvider: "OpenAI" | "Anthropic" | "Google Gemini" | "OpenRouter";
  llmModel: string;
  temperature: number;
  maxTokens: number;
  embeddingProvider: "OpenAI" | "Google Gemini" | "Cohere";
  embeddingModel: string;
  embeddingDimensions: number;
  chunkSize: number;
  chunkOverlap: number;
  autoDetectLanguage: boolean;
  supportedLanguages: DetectedLanguage[];
  fallbackLanguage: DetectedLanguage;
  topK: number;
  similarityThreshold: number;
  hybridSearch: boolean;
  strictGroundedMode: boolean;
  showCitations: boolean;
  personaPreset: "Concise Recruiter Guide" | "Technical Peer" | "Friendly Editorial";
  systemInstructions: string;
}

export interface RetrievedChunk {
  id: string;
  sourceTitle: string;
  category: KnowledgeCategory;
  score: number;
  tokens: number;
  snippet: string;
  url?: string;
}

export interface ChatCitation {
  index: number;
  title: string;
  href: string;
  category: KnowledgeCategory;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  createdAt: string;
  language?: DetectedLanguage;
  citations?: ChatCitation[];
  feedback?: "up" | "down";
  feedbackNote?: string;
  latencyMs?: number;
  tokens?: number;
  estimatedCost?: number;
  retrievedChunks?: RetrievedChunk[];
  isError?: boolean;
}

export interface ConversationThread {
  id: string;
  firstQuestion: string;
  language: DetectedLanguage;
  status: "answered" | "unanswered" | "flagged";
  feedback?: "up" | "down";
  messageCount: number;
  createdAt: string;
  messages: ChatMessage[];
}

export interface AiActivityItem {
  id: string;
  action: string;
  target: string;
  timestamp: string;
  type: "index" | "upload" | "config" | "error";
}
