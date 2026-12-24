import type { MDXComponents } from "mdx/types";
import { isValidElement, type ReactNode } from "react";
import { CodeBlock } from "@/components/CodeBlock";
import { slugify } from "@/lib/slug";

function textOf(node: ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(textOf).join("");
  return isValidElement<{ children?: ReactNode }>(node) ? textOf(node.props.children) : "";
}

const components: MDXComponents = {
  h2: ({ children }) => {
    const id = slugify(textOf(children));
    return (
      <h2 id={id}>
        <a href={`#${id}`}>{children}</a>
      </h2>
    );
  },
  a: ({ href = "", children }) => (
    <a className={href.startsWith("http") ? "link out" : "link"} href={href}>
      {children}
    </a>
  ),
  pre: ({ children }) => {
    const code = isValidElement<{ className?: string; children?: ReactNode }>(children) ? children.props : {};
    return (
      <CodeBlock code={textOf(code.children).trimEnd()} lang={code.className?.replace("language-", "") ?? "text"} />
    );
  },
};

export const useMDXComponents = () => components;
