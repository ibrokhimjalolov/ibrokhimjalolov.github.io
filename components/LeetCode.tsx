"use client";

import { useEffect, useState } from "react";
import { profiles } from "@/lib/content";
import { fetchLeetCode, formatDate, leetcodeSnapshot } from "@/lib/leetcode";
import { Glide } from "./Glide";
import styles from "./LeetCode.module.css";

const LEVELS = ["easy", "medium", "hard"] as const;
type Level = (typeof LEVELS)[number];

export function LeetCode() {
  const [data, setData] = useState(leetcodeSnapshot);
  const [active, setActive] = useState<Level | null>(null);

  useEffect(() => {
    const abort = new AbortController();
    fetchLeetCode(abort.signal)
      .then((fresh) => fresh && setData(fresh))
      .catch(() => {
        // Offline or blocked: the build-time snapshot stays, with its own sync date.
      });
    return () => abort.abort();
  }, []);

  const { solved } = data;
  const profile = profiles.find((p) => p.label === "LeetCode")!;

  return (
    <>
      <p className={styles.lead}>
        <a className="link" href={profile.href}>
          {solved.all} problems solved
        </a>
        {data.contest_rating !== null && <>, contest rating {Math.round(data.contest_rating)}</>}.
      </p>

      <div className={styles.levels} data-active={active ?? undefined} onPointerLeave={() => setActive(null)}>
        <div className={styles.bar} aria-hidden="true">
          {LEVELS.map((level) => (
            <i
              key={level}
              data-level={level}
              data-on={level === active || undefined}
              style={{ flexGrow: solved[level] }}
              onPointerEnter={() => setActive(level)}
            />
          ))}
        </div>
        <dl className={styles.legend}>
          {LEVELS.map((level) => (
            <div
              key={level}
              data-level={level}
              data-swap
              data-on={level === active || undefined}
              onPointerEnter={() => setActive(level)}
            >
              <dt>{level}</dt>
              <dd className="swap">
                <span>{solved[level]}</span>
                <span aria-hidden="true">{Math.round((solved[level] / solved.all) * 100)}%</span>
              </dd>
            </div>
          ))}
        </dl>
      </div>

      <h3 className="sr-only">Recently accepted</h3>
      <Glide className={styles.recent}>
        <ul>
          {data.recent.slice(0, 4).map((r) => (
            <li key={`${r.slug}-${r.timestamp}`}>
              <a href={`https://leetcode.com/problems/${encodeURIComponent(r.slug)}/`} data-glide>
                <span>{r.title}</span>
                <time dateTime={new Date(r.timestamp * 1000).toISOString()}>{formatDate(r.timestamp * 1000)}</time>
              </a>
            </li>
          ))}
        </ul>
      </Glide>
    </>
  );
}
