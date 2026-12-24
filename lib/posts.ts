import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import type { ComponentType } from "react";
import { slugify } from "./slug";

interface Meta {
  title: string;
  description: string;
  /** YYYY-MM-DD */
  date: string;
  /** Placeholder text: labelled on the page, kept out of search engines and the sitemap. */
  sample?: boolean;
}

export interface Post extends Meta {
  slug: string;
  minutes: number;
  headings: { id: string; text: string }[];
  Content: ComponentType;
}

/** What client components need to link to a post. */
export type PostLink = Pick<Post, "slug" | "title">;

const DIR = path.join(process.cwd(), "content/blog");
const WORDS_PER_MINUTE = 200;

async function load(slug: string): Promise<Post> {
  const [source, file] = await Promise.all([
    readFile(path.join(DIR, `${slug}.mdx`), "utf8"),
    import(`@/content/blog/${slug}.mdx`) as Promise<{ default: ComponentType; meta: Meta }>,
  ]);
  const body = source.replace(/^export const meta = \{[\s\S]*?\n\};/, "");
  const prose = body.replace(/^```[\s\S]*?^```/gm, "");
  return {
    ...file.meta,
    slug,
    minutes: Math.max(1, Math.round(body.trim().split(/\s+/).length / WORDS_PER_MINUTE)),
    headings: [...prose.matchAll(/^## (.+)$/gm)].map(([, text]) => ({ id: slugify(text), text })),
    Content: file.default,
  };
}

/** Every post, samples included: a static export needs at least one post page. */
export async function getAllPosts(): Promise<Post[]> {
  const files = (await readdir(DIR)).filter((f) => f.endsWith(".mdx"));
  const posts = await Promise.all(files.map((f) => load(f.replace(/\.mdx$/, ""))));
  return posts.sort((a, b) => b.date.localeCompare(a.date));
}

/** Posts to list, newest first. Samples are listed in `npm run dev` only. */
export async function getPosts(): Promise<Post[]> {
  return (await getAllPosts()).filter((p) => !p.sample || process.env.NODE_ENV !== "production");
}

const format = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
export const formatPostDate = (date: string) => format.format(new Date(date));
