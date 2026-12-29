-- Add smart phone prompt state and explicit consent timestamp to ai_conversations
ALTER TABLE "ai_conversations"
  ADD COLUMN IF NOT EXISTS "phone_prompt_sent" BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS "phone_declined" BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS "phone_consent_at" TIMESTAMP(3);
