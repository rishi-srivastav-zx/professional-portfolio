"use client";

import type { IndexStatus } from "@/types/ai";

const LABEL_MAP: Record<IndexStatus, string> = {
  indexed: "Indexed",
  pending: "Pending",
  stale: "Stale",
  processing: "Processing",
  error: "Error",
};

const CLASS_MAP: Record<IndexStatus, string> = {
  indexed: "cms-badge-success",
  pending: "cms-badge-info",
  stale: "cms-badge-warning",
  processing: "cms-badge-info",
  error: "cms-badge-danger",
};

export function IndexStatusBadge({ status }: { status: IndexStatus }) {
  return (
    <span className={`cms-badge ${CLASS_MAP[status]}`}>
      <span
        className={`ai-status-dot is-${status}`}
        aria-hidden="true"
      />
      {LABEL_MAP[status]}
    </span>
  );
}
