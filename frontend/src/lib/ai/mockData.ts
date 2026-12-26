import type {
  AiActivityItem,
  AiConfig,
  AiDocument,
  ChatCitation,
  ConversationThread,
  DetectedLanguage,
  KnowledgeSource,
  ProcessingJob,
  RetrievedChunk,
} from "@/types/ai";

const ago = (minutes: number) =>
  new Date(Date.now() - minutes * 60_000).toISOString();

export const INITIAL_KNOWLEDGE_SOURCES: KnowledgeSource[] = [
  {
    id: "ks-1",
    title: "Anup Rawat Studio — Cinematography Portfolio",
    category: "Projects",
    origin: "CMS Sync",
    publishStatus: "published",
    indexStatus: "indexed",
    summary: "Full-stack cinematography portfolio and content platform with Next.js, TypeScript, Node.js, Express, and PostgreSQL.",
    content:
      "Built a custom cinematography portfolio and CMS platform for Anup Rawat Studio featuring responsive galleries, REST API backend, PostgreSQL persistence, and technical SEO optimization.",
    structuredFields: [
      { key: "Role", value: "Full Stack Developer" },
      { key: "Tech Stack", value: "Next.js, React, TypeScript, Node.js, Express, PostgreSQL" },
      { key: "Live URL", value: "https://rishisrivastav3d.vercel.app/" },
    ],
    tags: ["Next.js", "PostgreSQL", "TypeScript", "SEO"],
    sourceUrl: "/#portfolio",
    chunks: 14,
    estimatedTokens: 1680,
    embeddingModel: "text-embedding-3-small",
    lastIndexedAt: ago(115),
    updatedAt: ago(120),
  },
  {
    id: "ks-2",
    title: "Café de Piccolo — Restaurant Website",
    category: "Projects",
    origin: "CMS Sync",
    publishStatus: "published",
    indexStatus: "indexed",
    summary: "Editorial brand website for Café de Piccolo highlighting Italian dining in the Himalayas.",
    content:
      "Designed and developed a modern restaurant website using React and JavaScript with warm editorial photography, menu highlights, and responsive mobile-first presentation.",
    structuredFields: [
      { key: "Role", value: "Frontend Developer & UI/UX" },
      { key: "Tech Stack", value: "React, JavaScript, Responsive CSS" },
    ],
    tags: ["React", "UI/UX", "Brand"],
    sourceUrl: "/#portfolio",
    chunks: 9,
    estimatedTokens: 1020,
    embeddingModel: "text-embedding-3-small",
    lastIndexedAt: ago(360),
    updatedAt: ago(375),
  },
  {
    id: "ks-3",
    title: "Full Stack Development & REST APIs",
    category: "Services",
    origin: "CMS Sync",
    publishStatus: "published",
    indexStatus: "indexed",
    summary: "End-to-end web application development, enterprise dashboards, authentication, and REST API integration.",
    content:
      "Rishi offers full stack web development using React.js, Next.js, Node.js, Express.js, MongoDB, PostgreSQL, and TypeScript—including admin dashboards, CRUD workflows, JWT/cookie auth, activity logs, and technical SEO.",
    structuredFields: [
      { key: "Focus", value: "Full Stack & Backend APIs" },
      { key: "Deliverables", value: "Dashboards, Auth, REST APIs, SEO" },
    ],
    tags: ["Services", "Full Stack", "REST API"],
    sourceUrl: "/#services",
    chunks: 12,
    estimatedTokens: 1410,
    embeddingModel: "text-embedding-3-small",
    lastIndexedAt: ago(420),
    updatedAt: ago(440),
  },
  {
    id: "ks-4",
    title: "Adxventure India — Full Stack Engineer",
    category: "Experience",
    origin: "CMS Sync",
    publishStatus: "published",
    indexStatus: "indexed",
    summary: "Full Stack Engineer at Adxventure India (Jan 2026 – Present) in Dehradun, Uttarakhand.",
    content:
      "Developed scalable full-stack apps with React.js, Next.js, Node.js, and MongoDB. Built reusable UI components, User Management CRUD systems, Activity Logs dashboards with filtering/export, REST API integrations, authentication/authorization, and structured SEO metadata.",
    structuredFields: [
      { key: "Company", value: "Adxventure India" },
      { key: "Role", value: "Full Stack Engineer" },
      { key: "Duration", value: "January 2026 – Present" },
      { key: "Location", value: "Dehradun, Uttarakhand, India" },
    ],
    tags: ["Experience", "Adxventure India", "Full Stack"],
    sourceUrl: "/#experience",
    chunks: 11,
    estimatedTokens: 1290,
    embeddingModel: "text-embedding-3-small",
    lastIndexedAt: ago(1440),
    updatedAt: ago(1460),
  },
  {
    id: "ks-5",
    title: "Core Technical Skills & Stack",
    category: "Skills",
    origin: "CMS Sync",
    publishStatus: "published",
    indexStatus: "indexed",
    summary: "Frontend, backend, database, and DevOps tooling proficiency.",
    content:
      "Frontend: React.js, Next.js, TypeScript, JavaScript, Tailwind CSS. Backend & DB: Node.js, Express.js, MongoDB, MySQL, PostgreSQL. Tools & Platforms: Git, GitHub, Docker, Postman, AWS (Basic).",
    structuredFields: [
      { key: "Top Skills", value: "TypeScript, Docker Products, Postman API" },
      { key: "Databases", value: "MongoDB, PostgreSQL, MySQL" },
    ],
    tags: ["TypeScript", "React", "Node.js", "Docker"],
    sourceUrl: "/#about",
    chunks: 8,
    estimatedTokens: 860,
    embeddingModel: "text-embedding-3-small",
    lastIndexedAt: ago(900),
    updatedAt: ago(910),
  },
  {
    id: "ks-6",
    title: "HNBGU & DAV College Education",
    category: "Education",
    origin: "CMS Sync",
    publishStatus: "published",
    indexStatus: "indexed",
    summary: "Bachelor's degree from HNBGU (2023–2026) and B.Sc. Physics from DAV College.",
    content:
      "Hemvati Nandan Bahuguna Garhwal University (HNBGU): Bachelor's degree, July 2023 – May 2026. DAV College: Bachelor of Science in Physics.",
    structuredFields: [
      { key: "Primary", value: "HNBGU — Bachelor's degree (2023–2026)" },
      { key: "Secondary", value: "DAV College — B.Sc. Physics" },
    ],
    tags: ["Education", "HNBGU", "Physics"],
    sourceUrl: "/#experience",
    chunks: 4,
    estimatedTokens: 420,
    embeddingModel: "text-embedding-3-small",
    lastIndexedAt: ago(2880),
    updatedAt: ago(2900),
  },
  {
    id: "ks-7",
    title: "Pricing & Engagement FAQ",
    category: "Custom",
    origin: "Manual",
    publishStatus: "published",
    indexStatus: "stale",
    summary: "How freelance inquiries, timelines, and project collaboration work.",
    content:
      "Rishi accepts freelance full-stack web development, dashboard engineering, and API integration projects. Reach out via email (rishisrivastav4343@gmail.com) or phone (+91 9411775419) with scope and timeline.",
    structuredFields: [
      { key: "Email", value: "rishisrivastav4343@gmail.com" },
      { key: "Availability", value: "Open to freelance & full-time roles" },
    ],
    tags: ["FAQ", "Contact", "Freelance"],
    sourceUrl: "/#contact",
    chunks: 6,
    estimatedTokens: 640,
    embeddingModel: "text-embedding-3-small",
    lastIndexedAt: ago(4320),
    updatedAt: ago(45),
  },
  {
    id: "ks-8",
    title: "Deloitte Australia — Data Analytics Simulation",
    category: "Achievements",
    origin: "CMS Sync",
    publishStatus: "draft",
    indexStatus: "pending",
    summary: "Completed Deloitte Australia Data Analytics Job Simulation certification.",
    content:
      "Earned certification in Deloitte Australia's Data Analytics Job Simulation covering forensic technology, data modeling, and dashboard reporting insights.",
    structuredFields: [
      { key: "Provider", value: "Deloitte Australia" },
      { key: "Credential", value: "Data Analytics Job Simulation" },
    ],
    tags: ["Certification", "Deloitte", "Analytics"],
    sourceUrl: "/#experience",
    chunks: 0,
    estimatedTokens: 210,
    embeddingModel: "text-embedding-3-small",
    updatedAt: ago(180),
  },
  {
    id: "ks-9",
    title: "REST API Architecture Guide (Blog)",
    category: "Custom",
    origin: "CMS Sync",
    publishStatus: "published",
    indexStatus: "error",
    summary: "Engineering article on clean REST API structure in Node.js and Express.",
    content:
      "Detailed walkthrough of consistent status codes, predictable response shapes, Zod validation, and separating routes, controllers, and services cleanly.",
    structuredFields: [
      { key: "Category", value: "Backend Blog" },
      { key: "Read Time", value: "6 min read" },
    ],
    tags: ["Blog", "Node.js", "Express"],
    sourceUrl: "/blog",
    chunks: 0,
    estimatedTokens: 1540,
    embeddingModel: "text-embedding-3-small",
    errorMessage: "Embedding API rate limit (HTTP 429) during batch vectorization. Retry recommended.",
    updatedAt: ago(28),
  },
];

export const INITIAL_DOCUMENTS: AiDocument[] = [
  {
    id: "doc-1",
    fileName: "Rishi_Srivastav_Resume_2026.pdf",
    fileType: "PDF",
    size: "248 KB",
    category: "Resume",
    status: "indexed",
    pages: 2,
    chunks: 16,
    tokens: 1840,
    checksum: "sha256:9f8e…4a1b",
    uploadedAt: ago(130),
    extractedText:
      "RISHI SRIVASTAV — Full Stack Engineer & Software Developer\nDehradun, Uttarakhand, India | rishisrivastav4343@gmail.com | +91 9411775419\n\nEXPERIENCE\nAdxventure India — Full Stack Engineer (Jan 2026 – Present)\n• Built scalable React, Next.js, Node.js, and MongoDB applications.\n• Engineered User Management CRUD, Activity Logs, Auth & SEO.\n\nSKILLS\nTypeScript, React.js, Next.js, Node.js, Express.js, MongoDB, PostgreSQL, MySQL, Docker, Postman, Git, AWS (Basic).",
    chunkPreviews: [
      { id: "c1", tokens: 128, text: "Rishi Srivastav — Full Stack Engineer based in Dehradun, Uttarakhand. Specializes in React, Next.js, Node.js, TypeScript, and MongoDB." },
      { id: "c2", tokens: 142, text: "Adxventure India (Jan 2026 – Present): Developed reusable UI components, enterprise dashboards, Activity Logs, and REST API integrations." },
      { id: "c3", tokens: 96, text: "Education: Bachelor's degree from HNBGU (July 2023 – May 2026); B.Sc. Physics from DAV College." },
    ],
  },
  {
    id: "doc-2",
    fileName: "Architecture_Notes_Portfolio_CMS.md",
    fileType: "MD",
    size: "34 KB",
    category: "Technical Notes",
    status: "indexed",
    pages: 4,
    chunks: 11,
    tokens: 1320,
    checksum: "sha256:3b1d…8e2c",
    uploadedAt: ago(1440),
    extractedText:
      "# Portfolio CMS Architecture\n\nThe backend uses Express, TypeScript, Prisma ORM (PostgreSQL on Aiven), JWT HTTP-only cookie authentication, CSRF protection, and Sharp WebP compression synced with ImageKit.",
    chunkPreviews: [
      { id: "c1", tokens: 112, text: "Backend stack: Express + TypeScript + Prisma ORM connected to PostgreSQL with HTTP-only JWT cookies and CSRF protection." },
      { id: "c2", tokens: 104, text: "Media pipeline: Uploaded assets are compressed to WebP via Sharp before storing in ImageKit CDN." },
    ],
  },
  {
    id: "doc-3",
    fileName: "Client_Case_Study_Anup_Rawat.docx",
    fileType: "DOCX",
    size: "412 KB",
    category: "Case Study",
    status: "processing",
    pages: 6,
    chunks: 8,
    tokens: 2150,
    checksum: "sha256:7c2a…91f0",
    uploadedAt: ago(6),
    extractedText:
      "Case Study: Anup Rawat Studio\nObjective: Create a fast, visually striking cinematography showcase with an editorial CMS backend...",
    chunkPreviews: [
      { id: "c1", tokens: 134, text: "Objective: Build a cinematography portfolio combining editorial presentation with dynamic project management." },
    ],
  },
  {
    id: "doc-4",
    fileName: "API_Guidelines_Draft.txt",
    fileType: "TXT",
    size: "12 KB",
    category: "General",
    status: "failed",
    pages: 1,
    chunks: 0,
    tokens: 0,
    checksum: "sha256:1d4f…0b3e",
    uploadedAt: ago(42),
    extractedText: "",
    chunkPreviews: [],
    errorMessage: "UTF-8 decoding error on line 48. Re-save as UTF-8 and retry processing.",
  },
];

export const INITIAL_PROCESSING_JOBS: ProcessingJob[] = [
  {
    id: "J-1042",
    sourceTitle: "Client_Case_Study_Anup_Rawat.docx",
    sourceType: "Document",
    stage: "chunk",
    status: "running",
    triggeredBy: "Manual",
    duration: "14s",
    attempts: 1,
    createdAt: ago(6),
    log: "[16:28:10] Ingested DOCX (412 KB, 6 pages)\n[16:28:13] Extracted 2,150 tokens\n[16:28:16] Chunking segment 8/22 (size=500, overlap=80)...",
  },
  {
    id: "J-1041",
    sourceTitle: "REST API Architecture Guide (Blog)",
    sourceType: "Knowledge",
    stage: "embed",
    status: "failed",
    triggeredBy: "Auto-sync",
    duration: "8s",
    attempts: 2,
    createdAt: ago(28),
    errorSummary: "Embedding failed — HTTP 429 rate limit exceeded.",
    log: "[16:06:01] Ingested knowledge ks-9\n[16:06:02] Created 12 chunks\n[16:06:04] Calling text-embedding-3-small...\n[16:06:09] ERROR 429: Rate limit reached. Retry after backoff.",
  },
  {
    id: "J-1040",
    sourceTitle: "API_Guidelines_Draft.txt",
    sourceType: "Document",
    stage: "ingest",
    status: "failed",
    triggeredBy: "Manual",
    duration: "1s",
    attempts: 1,
    createdAt: ago(42),
    errorSummary: "UTF-8 decoding error on line 48.",
    log: "[15:52:10] Reading API_Guidelines_Draft.txt\n[15:52:11] ERROR: Invalid UTF-8 byte sequence at line 48 col 14.",
  },
  {
    id: "J-1039",
    sourceTitle: "Anup Rawat Studio — Cinematography Portfolio",
    sourceType: "Knowledge",
    stage: "index",
    status: "completed",
    triggeredBy: "Auto-sync",
    duration: "6s",
    attempts: 1,
    createdAt: ago(115),
    log: "[14:39:02] Ingested ks-1\n[14:39:04] Created 14 chunks (1,680 tokens)\n[14:39:06] Generated 14 embeddings\n[14:39:08] Upserted into vector index. Status: Indexed.",
  },
  {
    id: "J-1038",
    sourceTitle: "Rishi_Srivastav_Resume_2026.pdf",
    sourceType: "Document",
    stage: "index",
    status: "completed",
    triggeredBy: "Manual",
    duration: "9s",
    attempts: 1,
    createdAt: ago(130),
    log: "[14:24:01] Parsed PDF (2 pages)\n[14:24:04] Created 16 chunks (1,840 tokens)\n[14:24:07] Generated 16 embeddings\n[14:24:10] Indexed cleanly.",
  },
  {
    id: "J-1037",
    sourceTitle: "Deloitte Australia — Data Analytics Simulation",
    sourceType: "Knowledge",
    stage: "ingest",
    status: "queued",
    triggeredBy: "Auto-sync",
    duration: "—",
    attempts: 0,
    createdAt: ago(15),
    log: "[16:19:00] Waiting in ingestion queue (position #1).",
  },
];

export const INITIAL_AI_CONFIG: AiConfig = {
  llmProvider: "OpenAI",
  llmModel: "gpt-4.1-mini",
  temperature: 0.3,
  maxTokens: 700,
  embeddingProvider: "OpenAI",
  embeddingModel: "text-embedding-3-small",
  embeddingDimensions: 1536,
  chunkSize: 500,
  chunkOverlap: 80,
  autoDetectLanguage: true,
  supportedLanguages: ["English", "Hindi", "Hinglish"],
  fallbackLanguage: "English",
  topK: 5,
  similarityThreshold: 0.68,
  hybridSearch: true,
  strictGroundedMode: true,
  showCitations: true,
  personaPreset: "Concise Recruiter Guide",
  systemInstructions:
    "You are Rishi Srivastav's portfolio AI assistant. Answer clearly, concisely, and accurately using only verified portfolio knowledge. Automatically mirror the user's language (English, Hindi, or Hinglish). If information is missing from context, politely acknowledge it and suggest contacting Rishi directly.",
};

export const INITIAL_CONVERSATIONS: ConversationThread[] = [
  {
    id: "conv-1",
    firstQuestion: "Rishi ka tech stack aur Node.js projects batao",
    language: "Hinglish",
    status: "answered",
    feedback: "up",
    messageCount: 4,
    createdAt: ago(38),
    messages: [
      {
        id: "m1",
        role: "user",
        content: "Rishi ka tech stack aur Node.js projects batao",
        createdAt: ago(38),
        language: "Hinglish",
      },
      {
        id: "m2",
        role: "assistant",
        content:
          "Rishi ka primary stack **React.js, Next.js, TypeScript, Node.js, Express.js, MongoDB, aur PostgreSQL** hai.\n\nNode.js par unhone **Anup Rawat Studio** ka complete full-stack platform banaya hai jisme custom REST APIs, PostgreSQL database, aur CMS dashboard included hain.",
        createdAt: ago(37),
        language: "Hinglish",
        feedback: "up",
        latencyMs: 810,
        tokens: 392,
        citations: [
          { index: 1, title: "Core Technical Skills", href: "/#about", category: "Skills" },
          { index: 2, title: "Anup Rawat Studio", href: "/#portfolio", category: "Projects" },
        ],
      },
    ],
  },
  {
    id: "conv-2",
    firstQuestion: "What full-stack experience does Rishi currently have?",
    language: "English",
    status: "answered",
    feedback: "up",
    messageCount: 2,
    createdAt: ago(160),
    messages: [
      {
        id: "m3",
        role: "user",
        content: "What full-stack experience does Rishi currently have?",
        createdAt: ago(160),
        language: "English",
      },
      {
        id: "m4",
        role: "assistant",
        content:
          "Rishi is currently working as a **Full Stack Engineer at Adxventure India** (January 2026 – Present) in Dehradun. He builds scalable React/Next.js/Node.js applications, enterprise dashboards, User Management CRUD modules, Activity Logs, REST APIs, and authentication systems.",
        createdAt: ago(159),
        language: "English",
        feedback: "up",
        latencyMs: 740,
        tokens: 345,
        citations: [
          { index: 1, title: "Adxventure India Experience", href: "/#experience", category: "Experience" },
        ],
      },
    ],
  },
  {
    id: "conv-3",
    firstQuestion: "ऋषि की शिक्षा और सर्टिफिकेशन क्या हैं?",
    language: "Hindi",
    status: "answered",
    messageCount: 2,
    createdAt: ago(310),
    messages: [
      {
        id: "m5",
        role: "user",
        content: "ऋषि की शिक्षा और सर्टिफिकेशन क्या हैं?",
        createdAt: ago(310),
        language: "Hindi",
      },
      {
        id: "m6",
        role: "assistant",
        content:
          "ऋषि **हेमवती नंदन बहुगुणा गढ़वाल विश्वविद्यालय (HNBGU)** से बैचलर डिग्री (जुलाई 2023 – मई 2026) कर रहे हैं। इससे पहले उन्होंने **DAV कॉलेज** से B.Sc. (Physics) किया है।\n\nउन्होंने **Deloitte Australia** का *Data Analytics Job Simulation* भी पूरा किया है।",
        createdAt: ago(309),
        language: "Hindi",
        latencyMs: 920,
        tokens: 418,
        citations: [
          { index: 1, title: "HNBGU & DAV College Education", href: "/#experience", category: "Education" },
        ],
      },
    ],
  },
  {
    id: "conv-4",
    firstQuestion: "Does Rishi offer mobile app development with Flutter or React Native?",
    language: "English",
    status: "unanswered",
    feedback: "down",
    messageCount: 2,
    createdAt: ago(490),
    messages: [
      {
        id: "m7",
        role: "user",
        content: "Does Rishi offer mobile app development with Flutter or React Native?",
        createdAt: ago(490),
        language: "English",
      },
      {
        id: "m8",
        role: "assistant",
        content:
          "I don't have confirmed details about Flutter or React Native services in Rishi's portfolio. His documented focus is **full-stack web development** (React.js, Next.js, Node.js, TypeScript, REST APIs). Feel free to reach out directly via the Contact section to confirm!",
        createdAt: ago(489),
        language: "English",
        feedback: "down",
        feedbackNote: "Would be helpful to state clearly whether mobile apps are offered.",
        latencyMs: 680,
        tokens: 280,
      },
    ],
  },
];

export const INITIAL_AI_ACTIVITY: AiActivityItem[] = [
  { id: "act-1", action: "Embedding failed (HTTP 429)", target: "REST API Architecture Guide", timestamp: ago(28), type: "error" },
  { id: "act-2", action: "Uploaded document", target: "Client_Case_Study_Anup_Rawat.docx", timestamp: ago(6), type: "upload" },
  { id: "act-3", action: "Knowledge marked stale", target: "Pricing & Engagement FAQ", timestamp: ago(45), type: "index" },
  { id: "act-4", action: "Indexed 14 chunks", target: "Anup Rawat Studio", timestamp: ago(115), type: "index" },
  { id: "act-5", action: "Updated LLM temperature to 0.3", target: "AI Configuration", timestamp: ago(420), type: "config" },
];

export const ANALYTICS_TREND = [
  { day: "Dec 19", conversations: 14 },
  { day: "Dec 20", conversations: 19 },
  { day: "Dec 21", conversations: 17 },
  { day: "Dec 22", conversations: 25 },
  { day: "Dec 23", conversations: 21 },
  { day: "Dec 24", conversations: 28 },
  { day: "Dec 25", conversations: 24 },
];

export const TOP_QUESTIONS = [
  { question: "What full-stack projects has Rishi built?", count: 34, confidence: "0.91", language: "English" as DetectedLanguage },
  { question: "Rishi ka tech stack aur Node.js experience batao", count: 27, confidence: "0.89", language: "Hinglish" as DetectedLanguage },
  { question: "How can I contact Rishi for a freelance project?", count: 21, confidence: "0.94", language: "English" as DetectedLanguage },
  { question: "ऋषि की शिक्षा और अनुभव क्या है?", count: 14, confidence: "0.88", language: "Hindi" as DetectedLanguage },
  { question: "Does Rishi work with Next.js and PostgreSQL?", count: 12, confidence: "0.92", language: "English" as DetectedLanguage },
];

export const TOKEN_USAGE_ROWS = [
  { model: "gpt-4.1-mini", inputTokens: "148,200", outputTokens: "62,450", embeddingTokens: "—", cost: "$0.16" },
  { model: "text-embedding-3-small", inputTokens: "—", outputTokens: "—", embeddingTokens: "312,800", cost: "$0.01" },
];

/* ==========================================================================
   Lightweight Client-Side Language Detector & Mock RAG Responder
   (Used for interactive Phase 02 UI previews — swapped for real API later)
   ========================================================================== */
export function detectLanguage(text: string): DetectedLanguage {
  if (/[\u0900-\u097F]/.test(text)) return "Hindi";
  const hinglishHits =
    /\b(kya|hai|hain|batao|btao|kaise|kaun|kaha|bare|baare|mein|ka|ki|ke|aur|nahi|karo|bhai|chahiye|banaya|mera|tera|uska|unhone|project|projects\s+batao)\b/i;
  if (hinglishHits.test(text)) return "Hinglish";
  return "English";
}

export function generateMockRagResponse(query: string): {
  text: string;
  language: DetectedLanguage;
  citations: ChatCitation[];
  retrievedChunks: RetrievedChunk[];
  latencyMs: number;
  tokens: number;
  estimatedCost: number;
} {
  const q = query.toLowerCase();
  const language = detectLanguage(query);

  const isProjects = /project|work|portfolio|anup|cafe|café|piccolo|build|banaya/.test(q);
  const isSkills = /skill|stack|tech|react|next|node|typescript|mongo|postgres|docker/.test(q);
  const isExperience = /exp|job|work|company|adxventure|education|degree|hnbgu|college|cert|deloitte/.test(q);
  const isContact = /contact|hire|email|phone|call|freelance|price|cost|reach/.test(q);

  let text = "";
  let citations: ChatCitation[] = [];
  let retrievedChunks: RetrievedChunk[] = [];

  if (isProjects) {
    citations = [
      { index: 1, title: "Anup Rawat Studio", href: "/#portfolio", category: "Projects" },
      { index: 2, title: "Café de Piccolo", href: "/#portfolio", category: "Projects" },
    ];
    retrievedChunks = [
      {
        id: "rc-1",
        sourceTitle: "Anup Rawat Studio — Cinematography Portfolio",
        category: "Projects",
        score: 0.92,
        tokens: 148,
        snippet: "Full-stack cinematography portfolio and CMS platform built with Next.js, React, TypeScript, Node.js, Express, and PostgreSQL.",
        url: "/#portfolio",
      },
      {
        id: "rc-2",
        sourceTitle: "Café de Piccolo — Restaurant Website",
        category: "Projects",
        score: 0.84,
        tokens: 112,
        snippet: "Modern restaurant brand website built with React and JavaScript, focused on editorial presentation and mobile responsiveness.",
        url: "/#portfolio",
      },
    ];
    if (language === "Hindi") {
      text =
        "ऋषि के प्रमुख प्रोजेक्ट्स:\n\n- **Anup Rawat Studio** [1] — Next.js, TypeScript, Node.js, Express और PostgreSQL पर बना फुल-स्टैक सिनेमैटोग्राफी पोर्टफोलियो और CMS।\n- **Café de Piccolo** [2] — React और JavaScript से बनी मॉडर्न रेस्टोरेंट वेबसाइट।";
    } else if (language === "Hinglish") {
      text =
        "Rishi ke top projects ye hain:\n\n- **Anup Rawat Studio** [1] — Next.js, TypeScript, Node.js, Express aur PostgreSQL se bana full-stack cinematography portfolio & CMS platform.\n- **Café de Piccolo** [2] — React aur JavaScript par bani editorial restaurant website.";
    } else {
      text =
        "Here are Rishi's highlighted projects:\n\n- **Anup Rawat Studio** [1] — Full-stack cinematography portfolio and CMS platform built with Next.js, TypeScript, Node.js, Express, and PostgreSQL.\n- **Café de Piccolo** [2] — Editorial restaurant brand website engineered with React and JavaScript.";
    }
  } else if (isContact) {
    citations = [{ index: 1, title: "Contact Information", href: "/#contact", category: "Custom" }];
    retrievedChunks = [
      {
        id: "rc-c",
        sourceTitle: "Pricing & Engagement FAQ",
        category: "Custom",
        score: 0.94,
        tokens: 92,
        snippet: "Email: rishisrivastav4343@gmail.com · Phone: +91 9411775419 · Location: Dehradun, Uttarakhand, India.",
        url: "/#contact",
      },
    ];
    if (language === "Hindi") {
      text =
        "आप ऋषि से सीधे संपर्क कर सकते हैं [1]:\n\n- **Email:** rishisrivastav4343@gmail.com\n- **Phone:** +91 9411775419\n- **Location:** Dehradun, Uttarakhand, India";
    } else if (language === "Hinglish") {
      text =
        "Aap Rishi se directly contact kar sakte hain [1]:\n\n- **Email:** rishisrivastav4343@gmail.com\n- **Phone:** +91 9411775419\n- **Location:** Dehradun, India";
    } else {
      text =
        "You can reach Rishi directly for collaborations or roles [1]:\n\n- **Email:** rishisrivastav4343@gmail.com\n- **Phone:** +91 9411775419\n- **Location:** Dehradun, Uttarakhand, India";
    }
  } else if (isExperience) {
    citations = [
      { index: 1, title: "Adxventure India", href: "/#experience", category: "Experience" },
      { index: 2, title: "Education", href: "/#experience", category: "Education" },
    ];
    retrievedChunks = [
      {
        id: "rc-e",
        sourceTitle: "Adxventure India — Full Stack Engineer",
        category: "Experience",
        score: 0.91,
        tokens: 136,
        snippet: "Full Stack Engineer (Jan 2026 – Present), Dehradun. Builds scalable React/Next.js/Node.js apps, dashboards, CRUD systems, auth, and REST APIs.",
        url: "/#experience",
      },
      {
        id: "rc-ed",
        sourceTitle: "HNBGU & DAV College Education",
        category: "Education",
        score: 0.82,
        tokens: 84,
        snippet: "Bachelor's degree at HNBGU (2023–2026) and B.Sc. Physics at DAV College. Deloitte Australia Data Analytics simulation.",
        url: "/#experience",
      },
    ];
    if (language === "Hindi") {
      text =
        "ऋषि वर्तमान में **Adxventure India** (देहरादून) में **Full Stack Engineer** के रूप में कार्यरत हैं (जनवरी 2026 – वर्तमान) [1]।\n\nवे **HNBGU** से बैचलर डिग्री (2023–2026) कर रहे हैं और **DAV कॉलेज** से B.Sc. Physics कर चुके हैं [2]।";
    } else if (language === "Hinglish") {
      text =
        "Rishi abhi **Adxventure India** (Dehradun) mein **Full Stack Engineer** hain (Jan 2026 – Present) [1], jahan wo React, Next.js, Node.js aur MongoDB par enterprise dashboards aur REST APIs banate hain.\n\nEducation: **HNBGU** se Bachelor's (2023–2026) aur **DAV College** se B.Sc. Physics [2].";
    } else {
      text =
        "Rishi currently works as a **Full Stack Engineer at Adxventure India** (January 2026 – Present) in Dehradun, building scalable dashboards, CRUD systems, REST APIs, and authentication flows [1].\n\nHe is pursuing his **Bachelor's degree at HNBGU** (2023–2026), holds a **B.Sc. in Physics from DAV College**, and completed the **Deloitte Australia Data Analytics simulation** [2].";
    }
  } else if (isSkills) {
    citations = [{ index: 1, title: "Core Technical Skills", href: "/#about", category: "Skills" }];
    retrievedChunks = [
      {
        id: "rc-s",
        sourceTitle: "Core Technical Skills & Stack",
        category: "Skills",
        score: 0.93,
        tokens: 108,
        snippet: "Frontend: React.js, Next.js, TypeScript, JS, Tailwind. Backend: Node.js, Express, MongoDB, PostgreSQL, MySQL. Tools: Git, Docker, Postman, AWS (Basic).",
        url: "/#about",
      },
    ];
    if (language === "Hindi") {
      text =
        "ऋषि का मुख्य टेक स्टैक [1]:\n\n- **Frontend:** React.js, Next.js, TypeScript, JavaScript, Tailwind CSS\n- **Backend & DB:** Node.js, Express.js, MongoDB, PostgreSQL, MySQL\n- **Tools:** Git, GitHub, Docker, Postman, AWS (Basic)";
    } else if (language === "Hinglish") {
      text =
        "Rishi ka core tech stack [1]:\n\n- **Frontend:** React.js, Next.js, TypeScript, JavaScript, Tailwind CSS\n- **Backend & DB:** Node.js, Express.js, MongoDB, PostgreSQL, MySQL\n- **Tools:** Git, GitHub, Docker, Postman, AWS (Basic)";
    } else {
      text =
        "Rishi specializes in modern full-stack engineering [1]:\n\n- **Frontend:** React.js, Next.js, TypeScript, JavaScript, Tailwind CSS\n- **Backend & Databases:** Node.js, Express.js, MongoDB, PostgreSQL, MySQL\n- **Tools & Platforms:** Git, GitHub, Docker, Postman, AWS (Basic)";
    }
  } else {
    citations = [
      { index: 1, title: "Adxventure India", href: "/#experience", category: "Experience" },
      { index: 2, title: "Core Technical Skills", href: "/#about", category: "Skills" },
    ];
    retrievedChunks = [
      {
        id: "rc-g",
        sourceTitle: "Core Technical Skills & Stack",
        category: "Skills",
        score: 0.74,
        tokens: 108,
        snippet: "Full stack developer specializing in React.js, Next.js, Node.js, Express.js, MongoDB, PostgreSQL, and TypeScript.",
        url: "/#about",
      },
    ];
    if (language === "Hindi") {
      text =
        "मैं ऋषि श्रीवास्तव का पोर्टफोलियो AI असिस्टेंट हूँ। आप मुझसे उनके **प्रोजेक्ट्स**, **टेक स्टैक**, **अनुभव**, **सेवाओं** या **संपर्क जानकारी** के बारे में पूछ सकते हैं [1] [2]।";
    } else if (language === "Hinglish") {
      text =
        "Main Rishi Srivastav ka portfolio AI assistant hoon. Aap mujhse unke **projects**, **tech stack**, **experience**, **services**, ya **contact details** ke baare mein pooch sakte ho [1] [2]!";
    } else {
      text =
        "I'm Rishi Srivastav's portfolio AI assistant. I can answer questions about his **projects**, **technical stack**, **experience at Adxventure India**, **services**, or **how to contact him** [1] [2].";
    }
  }

  return {
    text,
    language,
    citations,
    retrievedChunks,
    latencyMs: 690 + Math.floor(Math.random() * 240),
    tokens: 290 + Math.floor(Math.random() * 140),
    estimatedCost: 0.0003,
  };
}
