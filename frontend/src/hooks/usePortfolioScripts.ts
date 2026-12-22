"use client";

import { useEffect } from "react";
import { PORTFOLIO_SCRIPTS } from "@/lib/constants";

function loadScriptSequentially(
  scripts: readonly string[],
  index: number,
): () => void {
  let cancelled = false;

  const loadNext = (i: number) => {
    if (cancelled || i >= scripts.length) return;
    const src = scripts[i];
    const existing = document.querySelector(
      `script[data-portfolio-script="${src}"]`,
    );
    if (existing) {
      loadNext(i + 1);
      return;
    }

    const script = document.createElement("script");
    script.src = src;
    script.async = false;
    script.setAttribute("data-portfolio-script", src);
    script.onload = () => loadNext(i + 1);
    script.onerror = () => loadNext(i + 1);
    document.body.appendChild(script);
  };

  loadNext(index);

  return () => {
    cancelled = true;
  };
}

export function usePortfolioScripts(): void {
  useEffect(() => {
    return loadScriptSequentially(PORTFOLIO_SCRIPTS, 0);
  }, []);
}
