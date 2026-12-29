-- Add AI lead capture fields to ai_conversations
ALTER TABLE "ai_conversations"
  ADD COLUMN IF NOT EXISTS "visitor_name" TEXT,
  ADD COLUMN IF NOT EXISTS "visitor_phone" TEXT;

CREATE INDEX IF NOT EXISTS "ai_conversations_visitor_lead_idx"
  ON "ai_conversations"("is_playground", "visitor_name", "created_at");
