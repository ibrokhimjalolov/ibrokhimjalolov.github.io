"use client";

import { CopyIcon, CopyLabel, useCopy } from "./CopyIcon";

export function CopyLink() {
  const [status, copy] = useCopy();
  return (
    <button type="button" onClick={() => copy(location.origin + location.pathname)} data-status={status}>
      <CopyIcon status={status} />
      <CopyLabel status={status} labels={{ idle: "Copy link", copied: "Copied", failed: "Blocked" }} />
    </button>
  );
}
