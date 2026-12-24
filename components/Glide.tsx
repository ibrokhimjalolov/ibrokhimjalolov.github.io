"use client";

import { useRef, type PointerEvent, type ReactNode } from "react";
import styles from "./Glide.module.css";

/** One highlight for a whole list: it travels between `[data-glide]` children instead of blinking per row. */
export function Glide({ children, className = "" }: { children: ReactNode; className?: string }) {
  const pill = useRef<HTMLSpanElement>(null);

  const hide = () => delete pill.current?.dataset.on;

  const onPointerOver = (e: PointerEvent) => {
    const el = pill.current;
    const row = (e.target as Element).closest<HTMLElement>("[data-glide]");
    if (!el || e.pointerType === "touch") return;
    if (!row) {
      hide();
      return;
    }
    const place = () => {
      el.style.translate = `${row.offsetLeft}px ${row.offsetTop}px`;
      el.style.width = `${row.offsetWidth}px`;
      el.style.height = `${row.offsetHeight}px`;
    };
    if (el.dataset.on === undefined) {
      // Coming from outside: appear in place, do not fly in from the last row.
      el.style.transition = "none";
      place();
      void el.offsetWidth;
      el.style.transition = "";
      el.dataset.on = "";
    } else {
      place();
    }
  };

  return (
    <div className={`${styles.glide} ${className}`} onPointerOver={onPointerOver} onPointerLeave={hide}>
      <span ref={pill} className={styles.pill} aria-hidden="true" />
      {children}
    </div>
  );
}
