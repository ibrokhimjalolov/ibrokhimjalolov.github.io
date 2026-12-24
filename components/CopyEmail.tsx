"use client";

import { site } from "@/lib/content";
import { CopyIcon, CopyLabel, useCopy } from "./CopyIcon";
import styles from "./CopyEmail.module.css";

export function CopyEmail() {
  // Clipboard blocked: select the address so that the keyboard shortcut works.
  const [status, copy] = useCopy(() => getSelection()?.selectAllChildren(document.getElementById("email")!));

  return (
    <p className={styles.row}>
      <a id="email" className="link" href={`mailto:${site.email}`}>
        {site.email}
      </a>
      <button type="button" onClick={() => copy(site.email)} data-status={status} aria-label="Copy email address">
        <CopyIcon status={status} />
        <span className={styles.label}>
          <CopyLabel status={status} labels={{ idle: "Copy", copied: "Copied", failed: "Selected" }} />
        </span>
      </button>
      <span className="sr-only" role="status">
        {status === "copied" ? "Email address copied" : status === "failed" ? "Address selected, copy it by hand" : ""}
      </span>
    </p>
  );
}
