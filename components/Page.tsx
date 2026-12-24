import type { ReactNode } from "react";
import { getPosts } from "@/lib/posts";
import { CommandPalette } from "./CommandPalette";
import { ThemeToggle } from "./ThemeToggle";
import styles from "./Page.module.css";

/** The column and the header row that every page shares. */
export async function Page({ header, skipTo, children }: { header: ReactNode; skipTo: string; children: ReactNode }) {
  const posts = (await getPosts()).map(({ slug, title }) => ({ slug, title }));
  return (
    <div className={styles.page}>
      <a className={styles.skip} href={skipTo}>
        Skip to content
      </a>
      <header className={styles.header}>
        <div>{header}</div>
        <div className={styles.controls}>
          <CommandPalette posts={posts} />
          <ThemeToggle />
        </div>
      </header>
      {children}
    </div>
  );
}
