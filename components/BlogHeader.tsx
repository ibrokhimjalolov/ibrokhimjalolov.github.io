import Link from "next/link";
import { site } from "@/lib/content";

/** Name goes home, "Blog" goes to the list: the header is the breadcrumb. */
export function BlogHeader({ current = false }: { current?: boolean }) {
  return (
    <>
      <p style={{ color: "var(--ink)", fontWeight: 500 }}>
        <Link className="quiet" href="/">
          {site.name}
        </Link>
      </p>
      {current ? (
        <h1 style={{ color: "var(--muted)", fontWeight: 400 }}>Blog</h1>
      ) : (
        <p>
          <Link className="quiet" href="/blog/">
            Blog
          </Link>
        </p>
      )}
    </>
  );
}
