# GridPulse — Modern Civic Bento Outage Monitor

A fast, responsive civic utility and transit outage tracker built with **React**, **Vite**, **Tailwind CSS v4**, **Framer Motion**, and **Lucide Icons**.

## Features

- **Modern Civic Bento Aesthetic** — Layered glassmorphism (`backdrop-blur`), soft `1px` borders, light/dark polarity toggle (deep obsidian `#0B0F19` default), tabular numbers (`tabular-nums`), and semantic accents (`Power` amber, `Water` cyan, `Transit` indigo, `Fixed` emerald).
- **3-Second Hero Pulse** — Live Neighborhood Health card (with inline zone selector), Active vs. Fixed Today (with SVG sparkline & progress bar), Fastest Official Update (live ticking ETR countdown), and Neighbors Checking In counter.
- **Visual Confidence Meter** — Intuitive 3-bar signal indicator (`Rumor` / `Verified` / `Official`).
- **Interactive District Map** — Zones A–F with CSS radar pulse rings scaled to neighbor confirmations and bidirectional hover/click sync with the report feed.
- **Story-Style Filter Pills** — Swipeable category chips with live counts and Framer Motion `layoutId` gliding highlight.
- **Live Corroboration Upgrade** — Tapping **"I'm affected too (+1)"** increments the count with micro-bounce + `+1` animation and live-upgrades Tier 1 Rumor cards to Tier 2 Community Verified at 5 confirmations with a toast notification.
- **Animated Detail Drawer** — Vertical resolution timeline stepper, pulsing current stage dot, live ETR countdown progress bar, share update button, and zone alerts toggle.
- **Empty States & Mobile Action Bar** — Celebratory green shield empty state (try selecting **Zone A**!), report issue modal, shimmer skeleton refresh, and sticky frosted-glass bottom action bar on mobile.

## Run Locally

```bash
npm install
npm run dev
```

## Build for Production

```bash
npm run build
npm run preview
```

## Deploy to GitHub & Host Online

### Option 1: Vercel (Easiest, Free)
1. Upload/push this project folder to a new GitHub repository (do **not** upload `node_modules`).
2. Go to [vercel.com](https://vercel.com) → **Add New Project** → import your GitHub repo.
3. Keep the detected **Vite** settings (`npm run build`, output folder `dist`) and click **Deploy**.

### Option 2: Netlify (Free)
1. Push this project folder to GitHub.
2. Go to [netlify.com](https://netlify.com) → **Add new site** → **Import from Git**.
3. Build command: `npm run build` • Publish directory: `dist` → **Deploy**.

### Option 3: GitHub Pages (Automated)
1. Push this repo to GitHub (`main` branch).
2. In your repo go to **Settings → Pages → Build and deployment → Source** and pick **GitHub Actions**.
3. Push to `main` — the included `.github/workflows/deploy.yml` builds and publishes your site automatically.
