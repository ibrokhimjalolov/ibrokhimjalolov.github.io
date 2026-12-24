"use client";

import { CopyIcon, useCopy } from "./CopyIcon";

export function CopyCode({ code }: { code: string }) {
  const [status, copy] = useCopy();
  return (
    <button type="button" onClick={() => copy(code)} data-status={status} aria-label="Copy code">
      <CopyIcon status={status} />
      <span className="sr-only" role="status">
        {status === "copied" ? "Code copied" : status === "failed" ? "Copying was blocked" : ""}
      </span>
    </button>
  );
}
