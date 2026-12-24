"use client";

import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from "react";
import { latest, leetcodeSnapshot } from "@/lib/leetcode";
import { execute, SHELL_EVENT, suggestions, type Line } from "@/lib/shell";
import { Glide } from "./Glide";
import styles from "./Shell.module.css";

interface Entry {
  id: number;
  command: string;
  lines: Line[];
}

const PROMPT = "guest@ibrokh.im";
const FIRST: Entry = { id: 0, command: "help", lines: execute("help", leetcodeSnapshot).lines };

export function Shell() {
  const [entries, setEntries] = useState<Entry[]>([FIRST]);
  const [value, setValue] = useState("");
  const output = useRef<HTMLDivElement>(null);
  const nextId = useRef(1);
  const history = useRef<string[]>([]);
  const cursor = useRef(-1);
  const input = useRef<HTMLInputElement>(null);
  const typing = useRef<ReturnType<typeof setTimeout>>(undefined);

  const run = useCallback((raw: string) => {
    const command = raw.trim().replace(/\s+/g, " ");
    cursor.current = -1;
    if (command) history.current = [command, ...history.current].slice(0, 20);
    if (command === "clear") {
      setEntries([]);
      return;
    }
    const { lines, open } = execute(command, latest.data);
    const entry = { id: nextId.current++, command, lines };
    setEntries((list) => [...list, entry].slice(-12));
    if (open) setTimeout(() => (window.location.href = open), 800);
  }, []);

  /** Types the command into the prompt, then runs it. Any key from the visitor takes over. */
  const typeAndRun = useCallback(
    (command: string) => {
      clearTimeout(typing.current);
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
        run(command);
        return;
      }
      const step = (length: number) => {
        setValue(command.slice(0, length));
        typing.current = setTimeout(
          () => {
            if (length < command.length) {
              step(length + 1);
            } else {
              setValue("");
              run(command);
            }
          },
          length < command.length ? 28 : 180,
        );
      };
      step(1);
    },
    [run],
  );

  useEffect(() => () => clearTimeout(typing.current), []);

  useEffect(() => {
    const onRun = (e: Event) => typeAndRun((e as CustomEvent<string>).detail);
    window.addEventListener(SHELL_EVENT, onRun);
    return () => window.removeEventListener(SHELL_EVENT, onRun);
  }, [typeAndRun]);

  useEffect(() => {
    if (output.current) output.current.scrollTop = output.current.scrollHeight;
  }, [entries]);

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    clearTimeout(typing.current);
    if (e.key !== "ArrowUp" && e.key !== "ArrowDown") return;
    e.preventDefault();
    const past = history.current;
    cursor.current = Math.max(-1, Math.min(cursor.current + (e.key === "ArrowUp" ? 1 : -1), past.length - 1));
    setValue(cursor.current < 0 ? "" : past[cursor.current]);
  };

  // Like a real terminal: a click anywhere puts the caret in the prompt, a selection stays a selection.
  const focusInput = () => {
    if (getSelection()?.isCollapsed) input.current?.focus({ preventScroll: true });
  };

  return (
    <div className={styles.shell}>
      <div className={styles.output} ref={output} role="log" aria-label="Shell output" tabIndex={0} onClick={focusInput}>
        {entries.map((entry) => (
          <div key={entry.id} className={styles.entry}>
            <p>
              <span className={styles.prompt}>{PROMPT}</span>:~$ {entry.command}
            </p>
            {entry.lines.map((line, i) => (
              <p key={i} data-tone={line.tone ?? "plain"} style={{ animationDelay: `${i * 45}ms` }}>
                {line.text}
              </p>
            ))}
          </div>
        ))}
      </div>
      <form
        className={styles.form}
        onSubmit={(e) => {
          e.preventDefault();
          clearTimeout(typing.current);
          run(value);
          setValue("");
        }}
      >
        <label htmlFor="shell-input">
          <span className={styles.prompt}>{PROMPT}</span>:~$
        </label>
        <input
          ref={input}
          id="shell-input"
          type="text"
          autoComplete="off"
          autoCapitalize="off"
          spellCheck={false}
          placeholder="help"
          aria-label="Shell command"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={onKeyDown}
        />
      </form>
      <Glide className={styles.chips}>
        {suggestions.map((command) => (
          <button key={command} type="button" data-glide onClick={() => typeAndRun(command)}>
            {command}
          </button>
        ))}
      </Glide>
    </div>
  );
}
