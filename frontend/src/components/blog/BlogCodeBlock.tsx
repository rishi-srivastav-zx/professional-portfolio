"use client";

import { useState } from "react";

interface BlogCodeBlockProps {
  language: string;
  filename?: string;
  code: string;
}

export function BlogCodeBlock({
  language,
  filename,
  code,
}: BlogCodeBlockProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="blg-code-wrap">
      <div className="blg-code-bar">
        <span>{filename ? `${filename} · ${language}` : language}</span>
        <button
          type="button"
          className="blg-copy-btn"
          onClick={handleCopy}
          aria-label={copied ? "Code copied" : "Copy code to clipboard"}
        >
          <i
            className={copied ? "ph-bold ph-check" : "ph ph-copy"}
            aria-hidden="true"
          />
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <pre className="blg-code-pre">
        <code>{code}</code>
      </pre>
    </div>
  );
}
