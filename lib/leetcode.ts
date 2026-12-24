import snapshot from "./leetcode-snapshot.json";
import { site } from "./content";

export interface LeetCodeData {
  synced_at: string;
  solved: { all: number; easy: number; medium: number; hard: number };
  streak: number;
  active_days: number;
  contest_rating: number | null;
  recent: { title: string; slug: string; timestamp: number }[];
}

/** Rendered into the HTML at build time, then replaced by the hourly sync in the browser. */
export const leetcodeSnapshot: LeetCodeData = snapshot;

/** The newest data this visit has seen, for code outside React state (the shell). */
export const latest = { data: leetcodeSnapshot };

export async function fetchLeetCode(signal: AbortSignal): Promise<LeetCodeData | null> {
  const res = await fetch(`${site.url}/data/leetcode.json`, { cache: "no-cache", signal });
  if (!res.ok) return null;
  const data = (await res.json()) as Partial<LeetCodeData>;
  if (!data.solved || !data.recent || !data.synced_at) return null;
  latest.data = data as LeetCodeData;
  return latest.data;
}

const dayMonth = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "Asia/Tashkent",
});

export const formatDate = (value: string | number) => dayMonth.format(new Date(value));
