"use client";

import { useCallback, useEffect, useState } from "react";
import {
  fetchAiConfig,
  getAiErrorMessage,
  updateAiConfig,
  type BackendAiConfig,
  type BackendLanguage,
  type SafeAiConfigPayload,
} from "@/api/services/ai/ai.service";
import { useCms } from "@/lib/cms";
import { ConfirmDialog, ToggleSwitch, UnsavedBar } from "../AdminPrimitives";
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
  const [payload, setPayload] = useState<SafeAiConfigPayload | null>(null);
  const [saved, setSaved] = useState<BackendAiConfig | null>(null);
  const [draft, setDraft] = useState<BackendAiConfig | null>(null);
  const [tab, setTab] = useState<ConfigTab>("llm");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmReindexOpen, setConfirmReindexOpen] = useState(false);

  const loadConfig = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetchAiConfig();
      setPayload(res);
      setSaved(res.config);
      setDraft(res.config);
    } catch (err) {
      setError(getAiErrorMessage(err, "Unable to load AI configuration."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadConfig();
  }, [loadConfig]);

  const dirty = Boolean(draft && saved && JSON.stringify(draft) !== JSON.stringify(saved));
  const embeddingModelChanged = Boolean(
    draft && saved && draft.embeddingModel !== saved.embeddingModel,
  );

  const toggleLanguage = (lang: BackendLanguage) => {
    setDraft((prev) => {
      if (!prev) return prev;
      const exists = prev.supportedLanguages.includes(lang);
      const next = exists
        ? prev.supportedLanguages.filter((l) => l !== lang)
        : [...prev.supportedLanguages, lang];
      return { ...prev, supportedLanguages: next.length > 0 ? next : [lang] };
    });
  };

  const commitSave = async (confirmReindex = false) => {
    if (!draft) return;
    setSaving(true);
    setError(null);
    try {
      const res = await updateAiConfig({
        llmProvider: draft.llmProvider,
        llmModel: draft.llmModel,
        temperature: draft.temperature,
        maxTokens: draft.maxTokens,
        embeddingProvider: draft.embeddingProvider,
        embeddingModel: draft.embeddingModel,
        embeddingDimensions: draft.embeddingDimensions,
        chunkSize: draft.chunkSize,
        chunkOverlap: draft.chunkOverlap,
        autoDetectLanguage: draft.autoDetectLanguage,
        supportedLanguages: draft.supportedLanguages,
        fallbackLanguage: draft.fallbackLanguage,
        topK: draft.topK,
        similarityThreshold: draft.similarityThreshold,
        hybridSearch: draft.hybridSearch,
        strictGroundedMode: draft.strictGroundedMode,
        showCitations: draft.showCitations,
        personaPreset: draft.personaPreset,
        systemInstructions: draft.systemInstructions,
        ...(confirmReindex ? { confirmReindex: true } : {}),
      });
      setPayload(res.data);
      setSaved(res.data.config);
      setDraft(res.data.config);
      setConfirmReindexOpen(false);
      notify("Configuration saved", res.message);
    } catch (err) {
      const msg = getAiErrorMessage(err, "Failed to update AI configuration.");
      setError(msg);
      notify("Save failed", msg, "error");
    } finally {
      setSaving(false);
    }
  };

  const handleSaveClick = () => {
    if (embeddingModelChanged) {
      setConfirmReindexOpen(true);
      return;
    }
    void commitSave(false);
  };

  if (loading || !draft || !payload) {
    return (
      <div className="ai-chapter">
        <div className="ai-mono-meta" style={{ padding: 24 }}>
          {error ? error : "Loading AI configuration…"}
        </div>
      </div>
    );
  }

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

      {error ? (
        <div
          role="alert"
          style={{
            padding: "10px 14px",
            borderRadius: 10,
            border: "1px solid rgba(220,38,38,0.25)",
            background: "rgba(220,38,38,0.06)",
            color: "var(--cms-danger)",
            fontSize: 13,
          }}
        >
          {error}
        </div>
      ) : null}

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

        <div className="ai-paper-sheet cms-stack" style={{ gap: 24 }}>
          {tab === "llm" ? (
            <>
              <div className="cms-grid cms-grid-2" style={{ gap: 24 }}>
                <div className="ai-ruled-field">
                  <label className="ai-ruled-label">01. LLM Provider</label>
                  <select
                    className="ai-ruled-select"
                    value={draft.llmProvider}
                    onChange={(e) => setDraft((d) => (d ? { ...d, llmProvider: e.target.value } : d))}
                  >
                    <option value="Google Gemini">Google Gemini</option>
                    <option value="OpenAI">OpenAI</option>
                    <option value="Anthropic">Anthropic</option>
                  </select>
                </div>
                <div className="ai-ruled-field">
                  <label className="ai-ruled-label">02. Model Identifier</label>
                  <input
                    className="ai-ruled-input"
                    value={draft.llmModel}
                    onChange={(e) => setDraft((d) => (d ? { ...d, llmModel: e.target.value } : d))}
                  />
                </div>
              </div>
              <div className="cms-grid cms-grid-2" style={{ gap: 24 }}>
                <div className="ai-ruled-field">
                  <label className="ai-ruled-label">
                    03. Temperature — {draft.temperature.toFixed(1)}
                  </label>
                  <input
                    type="range"
                    min={0}
                    max={1.5}
                    step={0.1}
                    value={draft.temperature}
                    onChange={(e) =>
                      setDraft((d) => (d ? { ...d, temperature: Number(e.target.value) } : d))
                    }
                  />
                </div>
                <div className="ai-ruled-field">
                  <label className="ai-ruled-label">04. Max Response Tokens</label>
                  <input
                    type="number"
                    min={100}
                    max={4096}
                    className="ai-ruled-input"
                    value={draft.maxTokens}
                    onChange={(e) =>
                      setDraft((d) => (d ? { ...d, maxTokens: Number(e.target.value) } : d))
                    }
                  />
                </div>
              </div>
              <div className="ai-mono-meta" style={{ fontSize: 11 }}>
                SERVER KEY STATUS // GEMINI:{" "}
                {payload.providerStatus.geminiConfigured ? "CONFIGURED" : "NOT SET"} · OPENAI:{" "}
                {payload.providerStatus.openaiConfigured ? "CONFIGURED" : "NOT SET"} · ANTHROPIC:{" "}
                {payload.providerStatus.anthropicConfigured ? "CONFIGURED" : "NOT SET"}
              </div>
            </>
          ) : null}

          {tab === "embedding" ? (
            <>
              <div className="cms-grid cms-grid-2" style={{ gap: 24 }}>
                <div className="ai-ruled-field">
                  <label className="ai-ruled-label">01. Embedding Provider</label>
                  <select
                    className="ai-ruled-select"
                    value={draft.embeddingProvider}
                    onChange={(e) =>
                      setDraft((d) => (d ? { ...d, embeddingProvider: e.target.value } : d))
                    }
                  >
                    <option value="Google Gemini">Google Gemini</option>
                    <option value="OpenAI">OpenAI</option>
                  </select>
                </div>
                <div className="ai-ruled-field">
                  <label className="ai-ruled-label">02. Embedding Model</label>
                  <input
                    className="ai-ruled-input"
                    value={draft.embeddingModel}
                    onChange={(e) =>
                      setDraft((d) => (d ? { ...d, embeddingModel: e.target.value } : d))
                    }
                  />
                </div>
              </div>
              <div className="cms-grid cms-grid-2" style={{ gap: 24 }}>
                <div className="ai-ruled-field">
                  <label className="ai-ruled-label">
                    03. Vector Dimensions (Locked to pgvector column)
                  </label>
                  <input
                    className="ai-ruled-input"
                    value={`${payload.limits.columnEmbeddingDimensions}D`}
                    readOnly
                    disabled
                  />
                </div>
                <div className="ai-ruled-field">
                  <label className="ai-ruled-label">04. Chunk Size / Overlap (tokens)</label>
                  <div className="cms-row" style={{ gap: 10 }}>
                    <input
                      type="number"
                      className="ai-ruled-input"
                      value={draft.chunkSize}
                      onChange={(e) =>
                        setDraft((d) => (d ? { ...d, chunkSize: Number(e.target.value) } : d))
                      }
                    />
                    <input
                      type="number"
                      className="ai-ruled-input"
                      value={draft.chunkOverlap}
                      onChange={(e) =>
                        setDraft((d) => (d ? { ...d, chunkOverlap: Number(e.target.value) } : d))
                      }
                    />
                  </div>
                </div>
              </div>
            </>
          ) : null}

          {tab === "language" ? (
            <>
              <div className="cms-stack" style={{ gap: 4 }}>
                <ToggleSwitch
                  label="Auto-detect visitor query language"
                  checked={draft.autoDetectLanguage}
                  onChange={(val) =>
                    setDraft((d) => (d ? { ...d, autoDetectLanguage: val } : d))
                  }
                />
                <span className="ai-mono-meta" style={{ fontSize: 10.5 }}>
                  Automatically responds in English, Devanagari Hindi, or Hinglish.
                </span>
              </div>
              <div className="cms-row" style={{ gap: 10, flexWrap: "wrap" }}>
                {(["ENGLISH", "HINDI", "HINGLISH"] as const).map((lang) => (
                  <button
                    key={lang}
                    type="button"
                    className={`cms-btn cms-btn-sm ${
                      draft.supportedLanguages.includes(lang)
                        ? "cms-btn-primary"
                        : "cms-btn-secondary"
                    }`}
                    onClick={() => toggleLanguage(lang)}
                  >
                    {lang}
                  </button>
                ))}
              </div>
            </>
          ) : null}

          {tab === "retrieval" ? (
            <>
              <div className="cms-grid cms-grid-2" style={{ gap: 24 }}>
                <div className="ai-ruled-field">
                  <label className="ai-ruled-label">01. Top-K Retrieved Chunks ({draft.topK})</label>
                  <input
                    type="range"
                    min={1}
                    max={12}
                    step={1}
                    value={draft.topK}
                    onChange={(e) => setDraft((d) => (d ? { ...d, topK: Number(e.target.value) } : d))}
                  />
                </div>
                <div className="ai-ruled-field">
                  <label className="ai-ruled-label">
                    02. Similarity Threshold ({draft.similarityThreshold.toFixed(2)})
                  </label>
                  <input
                    type="range"
                    min={0}
                    max={0.95}
                    step={0.05}
                    value={draft.similarityThreshold}
                    onChange={(e) =>
                      setDraft((d) =>
                        d ? { ...d, similarityThreshold: Number(e.target.value) } : d,
                      )
                    }
                  />
                </div>
              </div>
              <div className="cms-stack" style={{ gap: 4 }}>
                <ToggleSwitch
                  label="Hybrid Search (pgvector + PostgreSQL full-text)"
                  checked={draft.hybridSearch}
                  onChange={(val) => setDraft((d) => (d ? { ...d, hybridSearch: val } : d))}
                />
                <span className="ai-mono-meta" style={{ fontSize: 10.5 }}>
                  Combines cosine similarity with &apos;simple&apos; tsvector RRF ranking.
                </span>
              </div>
              <div className="cms-stack" style={{ gap: 4 }}>
                <ToggleSwitch
                  label="Strict Grounded Mode"
                  checked={draft.strictGroundedMode}
                  onChange={(val) => setDraft((d) => (d ? { ...d, strictGroundedMode: val } : d))}
                />
                <span className="ai-mono-meta" style={{ fontSize: 10.5 }}>
                  Refuses portfolio claims when no reliable chunk meets threshold.
                </span>
              </div>
              <div className="cms-stack" style={{ gap: 4 }}>
                <ToggleSwitch
                  label="Show Source Citations"
                  checked={draft.showCitations}
                  onChange={(val) => setDraft((d) => (d ? { ...d, showCitations: val } : d))}
                />
                <span className="ai-mono-meta" style={{ fontSize: 10.5 }}>
                  Displays real source titles and page references beneath answers.
                </span>
              </div>
            </>
          ) : null}

          {tab === "instructions" ? (
            <>
              <div className="ai-ruled-field">
                <label className="ai-ruled-label">01. Persona Preset</label>
                <input
                  className="ai-ruled-input"
                  value={draft.personaPreset}
                  onChange={(e) =>
                    setDraft((d) => (d ? { ...d, personaPreset: e.target.value } : d))
                  }
                />
              </div>
              <div className="ai-ruled-field">
                <label className="ai-ruled-label">02. Additional System Instructions</label>
                <textarea
                  rows={6}
                  className="ai-ruled-input"
                  style={{ resize: "vertical", minHeight: 120 }}
                  value={draft.systemInstructions}
                  onChange={(e) =>
                    setDraft((d) => (d ? { ...d, systemInstructions: e.target.value } : d))
                  }
                  placeholder="Optional tone or formatting guidance (never overrides grounding/security rules)."
                />
              </div>
            </>
          ) : null}
        </div>
      </div>

      <UnsavedBar
        dirty={dirty}
        onCancel={() => {
          setDraft(saved);
          setError(null);
        }}
        onSave={handleSaveClick}
        savingLabel={saving ? "Saving…" : "Save Changes"}
      />

      <ConfirmDialog
        open={confirmReindexOpen}
        title="Confirm embedding model change?"
        description="Changing the embedding model invalidates existing vector embeddings and marks all indexed knowledge sources as STALE until re-indexed."
        confirmLabel="Confirm & Mark Stale"
        onConfirm={() => void commitSave(true)}
        onCancel={() => setConfirmReindexOpen(false)}
      />
    </div>
  );
}
