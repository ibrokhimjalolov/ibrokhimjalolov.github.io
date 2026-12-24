"use client";

import { useEffect } from "react";
import { TOGGLE_ID, toggleTheme, watchSystemTheme } from "@/lib/theme";
import styles from "./ThemeToggle.module.css";

export function ThemeToggle() {
  useEffect(watchSystemTheme, []);

  return (
    <button
      id={TOGGLE_ID}
      type="button"
      className={styles.toggle}
      onClick={toggleTheme}
      aria-label="Switch between light and dark"
    >
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <mask id="moon-bite">
          <rect width="24" height="24" fill="#fff" />
          <circle className={styles.bite} cx="17" cy="7" r="7" fill="#000" />
        </mask>
        <circle className={styles.disc} cx="12" cy="12" r="8" mask="url(#moon-bite)" />
        <g className={styles.rays}>
          {Array.from({ length: 8 }, (_, i) => (
            <path key={i} d="M12 2.5v2" transform={`rotate(${i * 45} 12 12)`} />
          ))}
        </g>
      </svg>
    </button>
  );
}
