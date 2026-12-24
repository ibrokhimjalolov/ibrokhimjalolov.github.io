# ibrokh.im

Portfolio of Ibrokhim Jalolov. Next.js (App Router), TypeScript, CSS Modules, no UI or animation dependencies. Posts are MDX, highlighted by Shiki at build time.

```bash
npm install
npm run dev
npm run build   # static site in ./out
```

- `lib/content.ts`: all copy, jobs, awards, links
- `lib/leetcode-snapshot.json`: LeetCode data baked into the HTML; the browser then loads the hourly sync
- `content/blog/*.mdx`: blog posts, one file each
- `DESIGN.md`: design brief

## Writing a post

Add `content/blog/my-post.mdx`. The file name is the address: `/blog/my-post/`.

```mdx
export const meta = {
  title: "My post",
  description: "One line for the list and for search results.",
  date: "2027-01-15",
};

Text in Markdown. `## Headings` become the ruler in the margin.
```

The list, the home page, the command menu and the sitemap pick it up. Posts with `sample: true` are placeholders: they are labelled, marked `noindex`, and listed in `npm run dev` only. Delete them once there is a real post; the static export needs at least one file here.

## Deploy

`.github/workflows/deploy-pages.yml` builds and deploys `out/` on every push to `main` and after each LeetCode sync. **Settings → Pages → Source** must be **GitHub Actions**.

`.github/workflows/leetcode-sync.yml` refreshes `public/data/leetcode.json` hourly.
