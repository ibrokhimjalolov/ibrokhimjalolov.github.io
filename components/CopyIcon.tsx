"use client";

import { useEffect, useState } from "react";
import styles from "./CopyIcon.module.css";

export type CopyStatus = "idle" | "copied" | "failed";

export function useCopy(onFail?: () => void) {
  const [status, setStatus] = useState<CopyStatus>("idle");

  useEffect(() => {
    if (status === "idle") return;
    const timer = setTimeout(() => setStatus("idle"), 1800);
    return () => clearTimeout(timer);
  }, [status]);

  const copy = (text: string) =>
    navigator.clipboard.writeText(text).then(
      () => setStatus("copied"),
      () => {
        onFail?.();
        setStatus("failed");
      },
    );

  return [status, copy] as const;
}

/** Two sheets that turn into a check mark being drawn. */
export function CopyIcon({ status }: { status: CopyStatus }) {
  return (
    <svg className={styles.icon} data-status={status} viewBox="0 0 16 16" aria-hidden="true">
      <g className={styles.sheets}>
        <rect x="5.5" y="5.5" width="8" height="8" rx="2" />
        <path d="M10.5 3.2a1.8 1.8 0 0 0-1.7-.7H4.3a1.8 1.8 0 0 0-1.8 1.8v4.5c0 .8.3 1.4.7 1.7" />
      </g>
      <path className={styles.check} d="m3.5 8.5 3 3 6-6.5" pathLength="1" />
    </svg>
  );
}

/** Labels that share one place, so the button never changes its width. */
export function CopyLabel({ status, labels }: { status: CopyStatus; labels: Record<CopyStatus, string> }) {
  return (
    <span className={styles.labels}>
      {(Object.keys(labels) as CopyStatus[]).map((key) => (
        <span key={key} data-on={key === status || undefined}>
          {labels[key]}
        </span>
      ))}
    </span>
  );
}
