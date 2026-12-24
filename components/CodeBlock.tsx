import { createCssVariablesTheme } from "shiki/core";
import { codeToTokens } from "shiki";
import { CopyCode } from "./CopyCode";
import styles from "./CodeBlock.module.css";

// Colours are the page's own inks (--code-* in CodeBlock.module.css), so both themes come for free.
const theme = createCssVariablesTheme({ name: "ink", variablePrefix: "--code-", fontStyle: false });

/** Highlighted while the page is built: no highlighter reaches the browser. */
export async function CodeBlock({ code, lang }: { code: string; lang: string }) {
  const { tokens } = await codeToTokens(code, { lang: lang as "text", theme });
  return (
    <div className={styles.block}>
      <pre tabIndex={0}>
        <code>
          {tokens.map((line, i) => (
            <span key={i} className={styles.line}>
              {line.map((token, j) => (
                <span key={j} style={{ color: token.color }}>
                  {token.content}
                </span>
              ))}
              {"\n"}
            </span>
          ))}
        </code>
      </pre>
      <CopyCode code={code} />
    </div>
  );
}
