"use client";

import { useEffect, useState } from "react";
import styles from "./Contents.module.css";

/** A ruler in the margin: one tick per heading. It opens into titles when the pointer comes near. */
export function Contents({ headings }: { headings: { id: string; text: string }[] }) {
  const [active, setActive] = useState("");

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const atEnd = innerHeight + scrollY >= document.documentElement.scrollHeight - 4;
      const passed = headings.filter(({ id }) => document.getElementById(id)!.getBoundingClientRect().top < 140);
      const current = atEnd && scrollY > 0 ? headings.at(-1) : passed.at(-1);
      setActive(current?.id ?? "");
    };
    const schedule = () => {
      frame ||= requestAnimationFrame(update);
    };
    schedule();
    addEventListener("scroll", schedule, { passive: true });
    addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener("scroll", schedule);
      removeEventListener("resize", schedule);
    };
  }, [headings]);

  return (
    <nav className={styles.contents} aria-label="On this page">
      {headings.map((h) => (
        <a key={h.id} href={`#${h.id}`} aria-current={h.id === active ? "location" : undefined}>
          <span>{h.text}</span>
        </a>
      ))}
    </nav>
  );
}
