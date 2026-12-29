import type { AiLanguage } from "@prisma/client";

export const MAX_QUERY_LENGTH = 1000;

const DEVANAGARI_REGEX = /[\u0900-\u097F]/;

// Common romanized Hindi / Hinglish markers (word-boundary matched, lowercase)
const HINGLISH_MARKERS = new Set([
  "kya",
  "hai",
  "hain",
  "batao",
  "bata",
  "bataiye",
  "mein",
  "me",
  "kaun",
  "kaunse",
  "kaunsi",
  "kaise",
  "kaisa",
  "kaisi",
  "kahan",
  "kab",
  "kitna",
  "kitne",
  "banaya",
  "banaye",
  "banai",
  "chahiye",
  "karna",
  "karte",
  "karta",
  "karti",
  "aur",
  "nahi",
  "nhi",
  "mera",
  "mere",
  "meri",
  "tum",
  "aap",
  "unka",
  "unke",
  "unki",
  "unka",
  "iska",
  "iske",
  "iski",
  "ke",
  "ki",
  "ka",
  "ko",
  "se",
  "par",
  "pe",
  "ho",
  "hua",
  "hui",
  "huye",
  "thoda",
  "zyada",
  "bahut",
  "accha",
  "acha",
  "theek",
  "sakta",
  "sakte",
  "mil",
  "baare",
  "bare",
  "wala",
  "wali",
  "wale",
]);

export function normalizeQueryText(raw: string): string {
  return raw
    .replace(/\r\n/g, " ")
    .replace(/\r/g, " ")
    .replace(/[\x00-\x1f\x7f]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Deterministic lightweight language classifier for analytics and prompt guidance.
 * Distinguishes English, Devanagari Hindi, and romanized Hinglish.
 */
export function detectQueryLanguage(query: string): AiLanguage {
  const normalized = normalizeQueryText(query);
  if (!normalized) {
    return "ENGLISH";
  }

  if (DEVANAGARI_REGEX.test(normalized)) {
    return "HINDI";
  }

  const tokens = normalized
    .toLowerCase()
    .split(/[^a-z0-9']+/)
    .filter(Boolean);

  if (tokens.length === 0) {
    return "ENGLISH";
  }

  let markerHits = 0;
  for (const token of tokens) {
    if (HINGLISH_MARKERS.has(token)) {
      markerHits += 1;
    }
  }

  if (markerHits >= 2 || (tokens.length <= 4 && markerHits >= 1)) {
    return "HINGLISH";
  }

  return "ENGLISH";
}

export function getUnavailableFallbackMessage(language: AiLanguage): string {
  if (language === "HINDI") {
    return "माफ़ कीजिए, यह जानकारी अभी मेरे पोर्टफोलियो नॉलेज बेस में उपलब्ध नहीं है। आप मुझसे ऋषि के प्रोजेक्ट्स, स्किल्स, अनुभव या सर्विसेज़ के बारे में पूछ सकते हैं।";
  }
  if (language === "HINGLISH") {
    return "Sorry, yeh jaankari abhi mere portfolio knowledge base mein available nahi hai. Aap mujhse Rishi ke projects, skills, experience ya services ke baare mein pooch sakte hain.";
  }
  return "I don't have that information in my current portfolio knowledge base. Feel free to ask about Rishi's projects, technical skills, work experience, or services.";
}
