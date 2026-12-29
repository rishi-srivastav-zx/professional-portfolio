/**
 * Lightweight deterministic helpers for extracting visitor name and phone number
 * during natural portfolio chatbot conversations (saved to ai_conversations as AI Leads).
 */

const NAME_PREFIX_REGEX =
  /^(?:hi+|hello+|hey+|namaste|hola)?[,!\s]*(?:my name is|i am|i'm|im|this is|myself|naam|mera naam)\s+([a-zA-Z][a-zA-Z .'-]{1,40})$/i;

const QUESTION_WORDS = new Set([
  "what",
  "who",
  "how",
  "when",
  "where",
  "why",
  "which",
  "can",
  "could",
  "do",
  "does",
  "did",
  "is",
  "are",
  "tell",
  "show",
  "give",
  "help",
  "kya",
  "kaun",
  "kaise",
  "batao",
  "bata",
  "projects",
  "project",
  "services",
  "service",
  "skills",
  "experience",
  "website",
  "portfolio",
  "contact",
  "email",
  "phone",
  "price",
  "cost",
]);

function normalizePersonName(raw: string): string | null {
  const cleaned = raw
    .replace(/[^a-zA-Z .'-]/g, "")
    .replace(/\s+/g, " ")
    .trim();
  if (cleaned.length < 2 || cleaned.length > 50) return null;

  const words = cleaned.split(" ");
  if (words.length > 4) return null;
  if (words.some((w) => QUESTION_WORDS.has(w.toLowerCase()))) return null;

  return words
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join(" ");
}

/**
 * Extracts a visitor name from a message.
 * Strict when called on arbitrary messages; lenient when directly answering the name prompt.
 */
export function extractVisitorName(
  text: string,
  expectingNamePrompt: boolean,
): string | null {
  const trimmed = text.trim();
  if (!trimmed) return null;

  const prefixMatch = NAME_PREFIX_REGEX.exec(trimmed);
  if (prefixMatch?.[1]) {
    return normalizePersonName(prefixMatch[1]);
  }

  if (expectingNamePrompt) {
    // Strip trailing punctuation like "Rahul!" or "Rahul."
    const stripped = trimmed.replace(/[.!?,]+$/g, "").trim();
    return normalizePersonName(stripped);
  }

  return null;
}

/**
 * Extracts a phone number (7–15 digits, supports +91, spaces, hyphens, parentheses).
 */
export function extractVisitorPhone(text: string): string | null {
  const match = /(?:\+?\d{1,3}[\s.-]?)?(?:\(?\d{2,5}\)?[\s.-]?)?\d{3,5}[\s.-]?\d{3,5}/.exec(
    text,
  );
  if (!match) return null;

  const raw = match[0].trim();
  const digits = raw.replace(/\D/g, "");
  if (digits.length < 7 || digits.length > 15) {
    return null;
  }

  return raw;
}
