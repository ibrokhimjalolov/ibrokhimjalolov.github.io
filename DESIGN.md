# Design brief

**Direction:** calm and precise. The page is a quiet frame around the work: one narrow column, one typeface, ink on paper, no decoration.

**Reader:** a recruiter or tech lead. In five seconds they should know who this is, what they build and how to write to them.

## Principles and where they come from

All seen in a browser on 2026-12-24.

| Principle | Observed on | Here |
| --- | --- | --- |
| One narrow column, 16px text, headings no bigger than the text | emilkowal.ski (644px, 16/24) | 640px column, 16/26, hierarchy from weight and colour only |
| An opening sentence that dims everything except the facts | jakub.kr (24px) | 22px intro, key facts in full ink |
| Name, muted detail, date on the right; stacked on phones | benji.org | Work and award rows |
| A soft fill behind the hovered row, wider than the text | emilkowal.ski | Every interactive row |
| Links marked by a pale underline that darkens on hover | shud.in, paco.me | All text links |
| Command menu instead of a navigation bar | paco.me, chanhdai.com | Menu / Cmd+K |

## Rules

- Two inks (text, muted), one hairline, one fill. No accent colour, gradients, shadows on the page, icons or illustrations.
- Instrument Sans for everything; the system monospace only inside the shell.
- Spacing does the separating: 72px between sections, 16px under a heading.
- Few things, each one answers. Every control reacts to hover, press and focus; feedback stays under 300ms and only the theme change is longer (650ms).
- Theme: follows the system until the visitor picks one. The new theme opens as a circle from the toggle (`lib/theme.ts`, View Transitions API; browsers without it switch at once).
- One highlight glides through a list (`components/Glide.tsx`) instead of blinking per row.
- `[data-swap]` + `.swap` rolls a second text in on hover: local time, length of a job, share of problems.
- Nothing moves with reduced motion.

## Blog

- Same column and header; the header is the breadcrumb. Posts are read at 17/29, title 30px, the only larger type on the site.
- A post title travels from the list to its page (React `<ViewTransition>`).
- Headings are ticks in the left margin that open into titles on hover (seen on jakub.kr), from 1180px up.
- Code uses the page's inks plus two quiet hues, for strings and constants, because there colour carries meaning.
- Job details open in place; the current job starts open.
