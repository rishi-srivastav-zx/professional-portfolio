import { z } from "zod";

export const uuidParamSchema = z.object({
  id: z.string().uuid("Invalid identifier format"),
});

export const listDocumentsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  status: z.enum(["UPLOADED", "PROCESSING", "INDEXED", "FAILED"]).optional(),
  category: z.string().trim().max(80).optional(),
  search: z.string().trim().max(120).optional(),
});

export const uploadDocumentMetaSchema = z.object({
  category: z.string().trim().min(1).max(80).default("Custom"),
  forceReprocess: z
    .union([z.boolean(), z.enum(["true", "false"])])
    .optional()
    .transform((val) => val === true || val === "true"),
});

export const chatRequestSchema = z.object({
  message: z
    .string()
    .trim()
    .min(1, "Message cannot be empty")
    .max(1000, "Message must not exceed 1000 characters"),
  sessionId: z
    .string()
    .trim()
    .min(16, "Invalid sessionId")
    .max(128, "Invalid sessionId"),
  conversationId: z.string().uuid("Invalid conversationId").optional(),
  sourceCategory: z.string().trim().max(80).optional(),
});

export const sessionIdQuerySchema = z.object({
  sessionId: z.string().trim().min(16, "Valid sessionId is required").max(128),
});

export const feedbackRequestSchema = z.object({
  sessionId: z.string().trim().min(16, "Valid sessionId is required").max(128),
  feedback: z.enum(["up", "down"]),
  note: z.string().trim().max(500).optional(),
});

export const submitLeadPhoneSchema = z.object({
  sessionId: z.string().trim().min(16, "Valid sessionId is required").max(128),
  countryCode: z
    .string()
    .trim()
    .regex(/^\+\d{1,4}$/, "Select a valid country code (e.g. +91)"),
  phone: z
    .string()
    .trim()
    .transform((val) => val.replace(/[\s\-()]/g, ""))
    .refine(
      (digits) => /^\d{10}$/.test(digits),
      "Please enter a valid 10-digit phone number",
    ),
  consent: z.literal(true, {
    errorMap: () => ({
      message: "Please confirm you consent to Rishi contacting you.",
    }),
  }),
});

export const declineLeadPhoneSchema = z.object({
  sessionId: z.string().trim().min(16, "Valid sessionId is required").max(128),
});

// ============================================================================
// Step 04D — Admin Knowledge Sources, Sync Jobs & AI Configuration Schemas
// ============================================================================

export const listSourcesQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  category: z
    .enum([
      "PROJECTS",
      "SKILLS",
      "SERVICES",
      "EXPERIENCE",
      "EDUCATION",
      "ACHIEVEMENTS",
      "CUSTOM",
    ])
    .optional(),
  publishStatus: z.enum(["PUBLISHED", "DRAFT"]).optional(),
  indexStatus: z
    .enum(["INDEXED", "PENDING", "STALE", "PROCESSING", "ERROR"])
    .optional(),
  search: z.string().trim().max(120).optional(),
});

export const listJobsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  status: z.enum(["QUEUED", "RUNNING", "COMPLETED", "FAILED"]).optional(),
  sourceType: z.enum(["DOCUMENT", "KNOWLEDGE"]).optional(),
});

export const syncRequestSchema = z
  .object({
    forceReindex: z.boolean().optional().default(false),
  })
  .optional()
  .transform((val) => val ?? { forceReindex: false });

export const updateAiConfigSchema = z
  .object({
    llmProvider: z.string().trim().min(1).max(60).optional(),
    llmModel: z.string().trim().min(1).max(80).optional(),
    temperature: z.number().min(0).max(1.5).optional(),
    maxTokens: z.number().int().min(100).max(4096).optional(),
    embeddingProvider: z.string().trim().min(1).max(60).optional(),
    embeddingModel: z.string().trim().min(1).max(80).optional(),
    embeddingDimensions: z
      .union([z.literal(768), z.literal(1536), z.literal(3072)])
      .optional(),
    chunkSize: z.number().int().min(100).max(2000).optional(),
    chunkOverlap: z.number().int().min(0).max(500).optional(),
    autoDetectLanguage: z.boolean().optional(),
    supportedLanguages: z
      .array(z.enum(["ENGLISH", "HINDI", "HINGLISH"]))
      .min(1)
      .optional(),
    fallbackLanguage: z.enum(["ENGLISH", "HINDI", "HINGLISH"]).optional(),
    topK: z.number().int().min(1).max(12).optional(),
    similarityThreshold: z.number().min(0).max(0.95).optional(),
    hybridSearch: z.boolean().optional(),
    strictGroundedMode: z.boolean().optional(),
    showCitations: z.boolean().optional(),
    personaPreset: z.string().trim().min(1).max(80).optional(),
    systemInstructions: z.string().trim().max(4000).optional(),
    confirmReindex: z.boolean().optional(),
  })
  .strict();
