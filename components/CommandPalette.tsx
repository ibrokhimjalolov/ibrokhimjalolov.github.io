"use client";

import { useEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { usePathname, useRouter } from "next/navigation";
import { profiles, sections, site } from "@/lib/content";
import type { PostLink } from "@/lib/posts";
import { runInShell } from "@/lib/shell";
import { toggleTheme } from "@/lib/theme";
import styles from "./CommandPalette.module.css";

interface Item {
  label: string;
  hint: string;
  href?: string;
  command?: string;
}

const itemsFor = (posts: PostLink[], home: boolean): Item[] => [
  ...(home ? [] : [{ label: "Home", hint: "page", href: "/" }]),
  { label: "Blog", hint: "page", href: "/blog/" },
  ...sections.map((s) => ({ label: s.label, hint: "section", href: `/#${s.id}` })),
  { label: "Shell", hint: "section", href: "/#shell" },
  { label: "Switch light or dark", hint: "theme" },
  // The shell only exists on the home page.
  ...(home
    ? [
        { label: "Run: whoami", hint: "shell", href: "/#shell", command: "whoami" },
        { label: "Run: sudo hire ibrokhim", hint: "shell", href: "/#shell", command: "sudo hire ibrokhim" },
      ]
    : []),
  ...posts.map((p) => ({ label: p.title, hint: "post", href: `/blog/${p.slug}/` })),
  { label: "Download resume", hint: "PDF", href: site.resume },
  { label: "Email Ibrokhim", hint: "email", href: `mailto:${site.email}` },
  ...profiles.map((p) => ({ label: `Open ${p.label}`, hint: p.host, href: p.href })),
];

export function CommandPalette({ posts }: { posts: PostLink[] }) {
  const router = useRouter();
  const home = usePathname() === "/";
  const dialog = useRef<HTMLDialogElement>(null);
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(0);

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    const items = itemsFor(posts, home);
    return q ? items.filter((item) => item.label.toLowerCase().includes(q)) : items;
  }, [query, posts, home]);

  const open = () => {
    setQuery("");
    setSelected(0);
    dialog.current?.showModal();
  };

  useEffect(() => {
    const onKey = (e: globalThis.KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (dialog.current?.open) dialog.current.close();
        else open();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const choose = (item: Item) => {
    dialog.current?.close();
    if (!item.href) {
      // Let the menu leave first, so the circle opens over a clean page.
      setTimeout(toggleTheme, 160);
      return;
    }
    // Pages move inside the app. Section links use the browser, which marks the :target.
    if (item.hint === "page" || item.hint === "post") router.push(item.href);
    else window.location.href = item.href;
    if (item.command) runInShell(item.command);
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      const next = Math.min(Math.max(selected + (e.key === "ArrowDown" ? 1 : -1), 0), shown.length - 1);
      setSelected(next);
      document.getElementById(`palette-${next}`)?.scrollIntoView({ block: "nearest" });
    } else if (e.key === "Enter" && shown[selected]) {
      e.preventDefault();
      choose(shown[selected]);
    }
  };

  return (
    <>
      <button type="button" className={styles.trigger} onClick={open} aria-haspopup="dialog" aria-keyshortcuts="Meta+K Control+K">
        Menu <kbd>⌘K</kbd>
      </button>
      <dialog
        ref={dialog}
        className={styles.dialog}
        aria-label="Command palette"
        onClick={(e) => e.target === e.currentTarget && dialog.current?.close()}
      >
        <div className={styles.body}>
          <div className={styles.top}>
            <input
              autoFocus
              type="text"
              role="combobox"
              aria-expanded="true"
              aria-controls="palette-list"
              aria-activedescendant={shown.length ? `palette-${selected}` : undefined}
              aria-label="Search sections and commands"
              autoComplete="off"
              spellCheck={false}
              placeholder="Search or run a command"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setSelected(0);
              }}
              onKeyDown={onKeyDown}
            />
            <button type="button" onClick={() => dialog.current?.close()}>
              Close
            </button>
          </div>
          <ul
            id="palette-list"
            role="listbox"
            aria-label="Results"
            className={styles.list}
            style={{ "--selected": selected } as CSSProperties}
          >
            {shown.length > 0 && <li role="presentation" className={styles.pill} />}
            {shown.map((item, i) => (
              <li
                key={item.label}
                className={styles.item}
                id={`palette-${i}`}
                role="option"
                aria-selected={i === selected}
                onPointerMove={() => i !== selected && setSelected(i)}
                onClick={() => choose(item)}
              >
                <span>{item.label}</span>
                <span className={styles.hint}>{item.hint}</span>
              </li>
            ))}
          </ul>
          {!shown.length && <p className={styles.empty}>Nothing matches. Try “work” or “hire”.</p>}
        </div>
      </dialog>
    </>
  );
}
