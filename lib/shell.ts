import { site } from "./content";
import type { LeetCodeData } from "./leetcode";
import { formatDate } from "./leetcode";

export type Tone = "plain" | "muted" | "accent" | "warn";
export interface Line {
  text: string;
  tone?: Tone;
}
export interface Result {
  lines: Line[];
  /** URL to open once the output has been read. */
  open?: string;
}

export const SHELL_EVENT = "shell:run";
export const suggestions = ["whoami", "ls projects", "cat now.md", "leetcode", "contact", "sudo hire ibrokhim"];

/** Lets the command palette run something in the shell. */
export function runInShell(command: string) {
  window.dispatchEvent(new CustomEvent<string>(SHELL_EVENT, { detail: command }));
}

export function execute(command: string, leetcode: LeetCodeData): Result {
  const { solved } = leetcode;
  switch (command) {
    case "":
      return { lines: [] };
    case "help":
      return {
        lines: [
          { text: "whoami · ls projects · cat now.md · leetcode · contact · resume · clear", tone: "muted" },
          { text: "psst: sudo hire ibrokhim", tone: "muted" },
        ],
      };
    case "whoami":
      return {
        lines: [
          { text: "Ibrokhim Jalolov, software engineer, Tashkent" },
          { text: "LLM infrastructure · production ML · backend systems" },
          { text: "ICPC Champion of Uzbekistan (2022)", tone: "warn" },
        ],
      };
    case "ls":
    case "ls projects":
      return { lines: [{ text: "mcp-gateway/  support-rag/  faceid-sdk/  k8s-10k-rps/  uzbek-nlp/", tone: "accent" }] };
    case "now":
    case "cat now.md":
      return { lines: [{ text: "Currently building a unicorn company with DOMO." }] };
    case "leetcode":
      return {
        lines: [
          { text: `solved ${solved.all} · easy ${solved.easy} · medium ${solved.medium} · hard ${solved.hard}` },
          { text: `synced ${formatDate(leetcode.synced_at)}`, tone: "muted" },
        ],
      };
    case "contact":
      return {
        lines: [
          { text: `mail     ${site.email}` },
          { text: "github   ibrokhimjalolov" },
          { text: "telegram @ibrohimjalolov" },
          { text: "linkedin ibrokhimjalolov" },
        ],
      };
    case "resume":
      return { lines: [{ text: "opening Ibrokhim_Jalolov_Resume.pdf…", tone: "accent" }], open: site.resume };
    case "sudo hire ibrokhim":
      return {
        lines: [
          { text: "[sudo] password for recruiter: ********", tone: "muted" },
          { text: "access granted, opening mail draft…", tone: "accent" },
        ],
        open: `mailto:${site.email}?subject=${encodeURIComponent("Let’s work together")}`,
      };
  }
  if (command.startsWith("gunicorn")) {
    return {
      lines: [
        { text: "[INFO] Starting gunicorn", tone: "muted" },
        { text: "[INFO] Listening at: https://domo.uz", tone: "muted" },
        { text: "[INFO] Booting worker with pid: 2000000", tone: "accent" },
      ],
    };
  }
  if (command.startsWith("sudo")) {
    return { lines: [{ text: "nice try. only `sudo hire ibrokhim` is allowed here.", tone: "warn" }] };
  }
  return { lines: [{ text: `zsh: command not found: ${command}. try 'help'`, tone: "warn" }] };
}
