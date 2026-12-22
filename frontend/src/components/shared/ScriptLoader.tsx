"use client";

import { usePortfolioScripts } from "@/hooks";

export function ScriptLoader() {
  usePortfolioScripts();
  return null;
}
