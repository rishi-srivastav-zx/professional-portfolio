"use client";

import { useState } from "react";
import { useCms } from "@/lib/cms";
import { INITIAL_AI_CONFIG } from "@/lib/ai/mockData";
import type { AiConfig, DetectedLanguage } from "@/types/ai";
import { ToggleSwitch, UnsavedBar } from "../AdminPrimitives";
import "./ai-admin.css";

type ConfigTab = "llm" | "embedding" | "language" | "retrieval" | "instructions";

const TABS: Array<{ id: ConfigTab; num: string; label: string }> = [
  { id: "llm", num: "01", label: "LLM Provider" },
  { id: "embedding", num: "02", label: "Embeddings" },
  { id: "language", num: "03", label: "Languages" },
  { id: "retrieval", num: "04", label: "Retrieval" },
  { id: "instructions", num: "05", label: "System Prompt" },
];

export function AiConfigurationView() {
  const { notify } = useCms();
  const [saved, setSaved] = useState<AiConfig>(INITIAL_AI_CONFIG);
  const [draft, setDraft] = useState<AiConfig>(INITIAL_AI_CONFIG);
  const [tab, setTab] = useState<ConfigTab>("llm");

  const dirty = JSON.stringify(draft) !== JSON.stringify(saved);

  const toggleLanguage = (lang: DetectedLanguage) => {
    setDraft((prev) => {
      const exists = prev.supportedLanguages.includes(lang);
      const next = exists
        ? prev.supportedLanguages.filter((l) => l !== lang)
        : [...prev.supportedLanguages, lang];
      return { ...prev, supportedLanguages: next.length > 0 ? next : [lang] };
    });
  };

  return (
    <div className="ai-chapter" style={{ paddingBottom: 70 }}>
      <div className="ai-chapter-top">
        <div className="cms-stack" style={{ gap: 10 }}>
          <span className="ai-crop-tag">CH. 05 / NOTEBOOK SHEET</span>
          <h1 className="cms-page-title" style={{ fontSize: "clamp(1.6rem, 2.5vw, 2.1rem)" }}>
            AI Configuration
          </h1>
        </div>
        <span className="ai-mono-meta">
          {draft.llmProvider.toUpperCase()} // {draft.llmModel.toUpperCase()}
        </span>
      </div>

      <div className="ai-notebook-grid">
        <nav className="ai-notebook-rail" aria-label="AI settings chapters">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              className={`ai-notebook-tab ${tab === t.id ? "is-active" : ""}`}
              onClick={() => setTab(t.id)}
            >
              <span className="ai-mono-meta" style={{ fontSize: 10 }}>{t.num}</span>
              <span>{t.label}</span>
            </button>
          ))}
        </nav>

        {/* White Ruled Paper Sheet with Cobalt Bottom-Border Inputs */}
        <div className="ai-paper-sheet cms-stack" style={{ gap: 24 }}>
          {tab === "llm" ? (
            <>
              <div className="cms-grid cms-grid-2" style={{ gap: 24 }}>
                <div className="ai-ruled-field">
                  <label className="ai-ruled-label">01. LLM Provider</label>
                  <select
                    className="ai-ruled-select"
                    value={draft.llmProvider}
                    onChange={(e) =>
                      setDraft((d) => ({
                        ...d,
                        llmProvider: e.target.value as AiConfig["llmProvider"],
                      }))
                    }
                  >
                    <option value="OpenAI">OpenAI</option>
                    <option value="Anthropic">Anthropic</option>
                    <option value="Google Gemini">Google Gemini</option>
                    <option value="OpenRouter">OpenRouter</option>
                  </select>
                </div>
                <div className="ai-ruled-field">
                  <label className="ai-ruled-label">02. Model Identifier</label>
                  <input
                    className="ai-ruled-input"
                    value={draft.llmModel}
                    onChange={(e) => setDraft((d) => ({ ...d, llmModel: e.target.value }))}
                  />
                </div>
              </div>
              <div className="cms-grid cms-grid-2" style={{ gap: 24 }}>
                <div className="ai-ruled-field">
                  <label className="ai-ruled-label">
                    03. Temperature — {draft.temperature.toFixed(1)} (
                    {draft.temperature <= 0.3 ? "Factual" : draft.temperature <= 0.6 ? "Balanced" : "Creative"})
                  </label>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.1}
                    value={draft.temperature}
                    onChange={(e) =>
                      setDraft((d) => ({ ...d, temperature: Number(e.target.value) }))
                    }
                  />
                </div>
                <div className="ai-ruled-field">
                  <label className="ai-ruled-label">04. Max Response Tokens</label>
                  <input
                    type="number"
                    className="ai-ruled-input"
                    min={150}
                    max={4000}
                    value={draft.maxTokens}
                    onChange={(e) =>
                      setDraft((d) => ({ ...d, maxTokens: Number(e.target.value) }))
                    }
                  />
                </div>
              </div>
            </>
          ) : null}

          {tab === "embedding" ? (
            <>
              <div
                style={{
                  padding: "10px 14px",
                  borderLeft: "2px solid var(--cms-warning)",
                  background: "var(--cms-warning-soft)",
                  color: "var(--cms-warning)",
                  fontSize: 12.5,
                }}
              >
                Changing embedding model or dimensions requires re-indexing all knowledge sources.
              </div>
              <div className="cms-grid cms-grid-2" style={{ gap: 24 }}>
                <div className="ai-ruled-field">
                  <label className="ai-ruled-label">01. Embedding Provider</label>
                  <select
                    className="ai-ruled-select"
                    value={draft.embeddingProvider}
                    onChange={(e) =>
                      setDraft((d) => ({
                        ...d,
                        embeddingProvider: e.target.value as AiConfig["embeddingProvider"],
                      }))
                    }
                  >
                    <option value="OpenAI">OpenAI</option>
                    <option value="Google Gemini">Google Gemini</option>
                    <option value="Cohere">Cohere</option>
                  </select>
                </div>
                <div className="ai-ruled-field">
                  <label className="ai-ruled-label">02. Model</label>
                  <input
                    className="ai-ruled-input"
                    value={draft.embeddingModel}
                    onChange={(e) =>
                      setDraft((d) => ({ ...d, embeddingModel: e.target.value }))
                    }
                  />
                </div>
              </div>
              <div className="cms-grid cms-grid-3" style={{ gap: 20 }}>
                <div className="ai-ruled-field">
                  <label className="ai-ruled-label">Dimensions</label>
                  <input className="ai-ruled-input" value={draft.embeddingDimensions} readOnly />
                </div>
                <div className="ai-ruled-field">
                  <label className="ai-ruled-label">Chunk Size</label>
                  <input
                    type="number"
                    className="ai-ruled-input"
                    value={draft.chunkSize}
                    onChange={(e) => setDraft((d) => ({ ...d, chunkSize: Number(e.target.value) }))}
                  />
                </div>
                <div className="ai-ruled-field">
                  <label className="ai-ruled-label">Overlap</label>
                  <input
                    type="number"
                    className="ai-ruled-input"
                    value={draft.chunkOverlap}
                    onChange={(e) => setDraft((d) => ({ ...d, chunkOverlap: Number(e.target.value) }))}
                  />
                </div>
              </div>
            </>
          ) : null}

          {tab === "language" ? (
            <>
              <ToggleSwitch
                checked={draft.autoDetectLanguage}
                onChange={(autoDetectLanguage) => setDraft((d) => ({ ...d, autoDetectLanguage }))}
                label="Auto-detect visitor language and reply in English, Hindi, or Hinglish"
              />
              <div className="ai-ruled-field">
                <span className="ai-ruled-label">Supported Languages</span>
                <div className="cms-row" style={{ gap: 8, flexWrap: "wrap", paddingTop: 4 }}>
                  {(["English", "Hindi", "Hinglish"] as DetectedLanguage[]).map((lang) => {
                    const active = draft.supportedLanguages.includes(lang);
                    return (
                      <button
                        key={lang}
                        type="button"
                        className={`cms-btn cms-btn-sm ${active ? "cms-btn-primary" : "cms-btn-secondary"}`}
                        onClick={() => toggleLanguage(lang)}
                      >
                        {lang}
                      </button>
                    );
                  })}
                </div>
              </div>
              <div className="ai-ruled-field" style={{ maxWidth: 240 }}>
                <label className="ai-ruled-label">Fallback Language</label>
                <select
                  className="ai-ruled-select"
                  value={draft.fallbackLanguage}
                  onChange={(e) =>
                    setDraft((d) => ({
                      ...d,
                      fallbackLanguage: e.target.value as DetectedLanguage,
                    }))
                  }
                >
                  <option value="English">English</option>
                  <option value="Hindi">Hindi</option>
                  <option value="Hinglish">Hinglish</option>
                </select>
              </div>
            </>
          ) : null}

          {tab === "retrieval" ? (
            <>
              <div className="cms-grid cms-grid-2" style={{ gap: 24 }}>
                <div className="ai-ruled-field">
                  <label className="ai-ruled-label">01. Top-K Chunks — {draft.topK}</label>
                  <input
                    type="range"
                    min={3}
                    max={12}
                    step={1}
                    value={draft.topK}
                    onChange={(e) => setDraft((d) => ({ ...d, topK: Number(e.target.value) }))}
                  />
                </div>
                <div className="ai-ruled-field">
                  <label className="ai-ruled-label">
                    02. Threshold — {draft.similarityThreshold.toFixed(2)}
                  </label>
                  <input
                    type="range"
                    min={0.5}
                    max={0.95}
                    step={0.01}
                    value={draft.similarityThreshold}
                    onChange={(e) =>
                      setDraft((d) => ({ ...d, similarityThreshold: Number(e.target.value) }))
                    }
                  />
                </div>
              </div>
              <ToggleSwitch
                checked={draft.hybridSearch}
                onChange={(hybridSearch) => setDraft((d) => ({ ...d, hybridSearch }))}
                label="Hybrid search (semantic vector + keyword BM25)"
              />
              <ToggleSwitch
                checked={draft.strictGroundedMode}
                onChange={(strictGroundedMode) => setDraft((d) => ({ ...d, strictGroundedMode }))}
                label="Strict grounded mode (refuse answers missing from knowledge)"
              />
              <ToggleSwitch
                checked={draft.showCitations}
                onChange={(showCitations) => setDraft((d) => ({ ...d, showCitations }))}
                label="Display clickable source citations in replies"
              />
            </>
          ) : null}

          {tab === "instructions" ? (
            <>
              <div className="ai-ruled-field" style={{ maxWidth: 280 }}>
                <label className="ai-ruled-label">01. Persona Preset</label>
                <select
                  className="ai-ruled-select"
                  value={draft.personaPreset}
                  onChange={(e) =>
                    setDraft((d) => ({
                      ...d,
                      personaPreset: e.target.value as AiConfig["personaPreset"],
                    }))
                  }
                >
                  <option value="Concise Recruiter Guide">Concise Recruiter Guide</option>
                  <option value="Technical Peer">Technical Peer</option>
                  <option value="Friendly Editorial">Friendly Editorial</option>
                </select>
              </div>
              <div className="ai-ruled-field">
                <label className="ai-ruled-label">02. System Manuscript</label>
                <textarea
                  className="ai-ruled-textarea"
                  rows={8}
                  value={draft.systemInstructions}
                  onChange={(e) =>
                    setDraft((d) => ({ ...d, systemInstructions: e.target.value }))
                  }
                />
                <span className="ai-mono-meta" style={{ fontSize: 10 }}>
                  VARS: {"{owner_name}"} · {"{role}"} · {"{allowed_languages}"} · ~
                  {Math.round(draft.systemInstructions.length / 4)} TOKENS
                </span>
              </div>
            </>
          ) : null}
        </div>
      </div>

      <UnsavedBar
        dirty={dirty}
        onCancel={() => setDraft(saved)}
        onSave={() => {
          setSaved(draft);
          notify("Configuration saved", "Notebook settings updated (mock).");
        }}
      />
    </div>
  );
}
