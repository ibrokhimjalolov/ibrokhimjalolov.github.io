# ibrokh.im

Personal site of Ibrokhim Jalolov.

- **Zero build to deploy.** Plain HTML, CSS and JS; the two bundles in `assets/` are committed. Cloudflare Pages serves the repo root as-is.
- **3D hero** (three.js): a graph that keeps solving its own shortest path — Dijkstra explores, then the answer is traced in saffron. Pauses off-screen; one static frame with reduced motion.
- **Scroll motion** (GSAP ScrollTrigger): the career rail draws as you read, and the hero camera pulls back as you scroll away.
- **Interactive shell** (`help`, `whoami`, `ls projects`, `cat now.md`, `leetcode`, `contact`, …) with tap-to-run chips for mobile.
- **⌘K / Ctrl+K command palette** for jumping between sections.
- **LeetCode activity** synced hourly by GitHub Actions into `data/leetcode.json`.

## Structure

```
index.html                         page markup (works without JS)
assets/style.css                   styles
assets/app.js                      shell, palette, LeetCode rendering
assets/scene.js, assets/motion.js  built bundles (do not edit)
src/scene.js                       three.js hero source
src/motion.js                      GSAP entrance + scroll source
data/leetcode.json                 last good LeetCode snapshot
scripts/sync_leetcode.py           fetches public stats (stdlib only)
.github/workflows/leetcode-sync.yml  hourly cron → commits the snapshot
.github/workflows/deploy-pages.yml   GitHub Pages deploy
_headers                           Cloudflare Pages headers
```

## Run locally

```bash
npm install && npm run build   # only after editing src/
python3 -m http.server 8000
# open http://localhost:8000
```

## LeetCode sync

```bash
python3 scripts/sync_leetcode.py            # writes data/leetcode.json
LEETCODE_USERNAME=someone python3 scripts/sync_leetcode.py
```

The script uses LeetCode's public, unofficial GraphQL endpoint. If a fetch fails,
it keeps the previous snapshot, so the site never breaks. The workflow can also be
started by hand from the **Actions** tab (`workflow_dispatch`).

## Deploy

### GitHub Pages (current)

`.github/workflows/deploy-pages.yml` deploys on every push to `main` and after each
LeetCode sync. One-time setup: **Settings → Pages → Source: GitHub Actions**.
Live at `https://ibrokhimjalolov.github.io/ibrokh.im/`.

### Cloudflare Pages (later, with the custom domain)

1. Cloudflare dashboard → Workers & Pages → Create → Pages → **Connect to Git** → this repo.
2. Framework preset: **None**. Build command: *(empty)*. Build output directory: `/`.
3. Custom domains → add `ibrokh.im`.

Every push to `main` — including the hourly data commits — redeploys the site.
