# Kabi Money

Deep, multi-source daily market research that surfaces **investment ideas to evaluate — not blind buy signals.** You set your budget; Kabi Money scans newspapers, social media, and the wider web, then returns the 4–5 safest, source-backed ideas — each with a confidence score. You make every final call.

> **Research & education, not financial advice.** Markets are uncertain and nothing here is guaranteed. Never invest money you can't afford to lose.

## How it works

1. **You answer a short form** on the page — budget, risk tolerance, time horizon, asset classes, regions, and anything to exclude.
2. **The server calls the Anthropic Messages API** (`claude-sonnet-4-6`) with the **`web_search`** tool enabled. The model runs many separate, specific queries (macro, 24–48h news, sector rotation, and per-candidate price action / fundamentals / catalysts / sentiment / risks).
3. **Search queries stream live** to the browser so you can watch the research happen.
4. **The model returns a structured report** via a tool call: at least 5 ranked opportunities matched to your profile, each with a thesis, cited data points, risk level + biggest risk, an "I was wrong" invalidation signal, a suggested position size (% and amount), and a clearly-labelled *illustrative* entry/stop. A summary header shows allocated vs. budget and reserve.

Each card has an expandable **Sources & reasoning** section so you can verify rather than just trust.

## Tech

- **Next.js (App Router) + Tailwind CSS**, TypeScript.
- Single backend route: [`app/api/research/route.ts`](app/api/research/route.ts) streams Server-Sent Events to the single-page UI in [`app/page.tsx`](app/page.tsx).
- The Anthropic API key lives only in an environment variable and is read **server-side only** — it is never sent to the browser.

## Setup

```bash
cd daily-edge
npm install
cp .env.example .env.local      # then paste your key into .env.local
npm run dev
```

Open http://localhost:3000.

### Environment

Set your key in `.env.local` (gitignored):

```
ANTHROPIC_API_KEY=sk-ant-...
```

Get a key at <https://console.anthropic.com/>. Your account must have **web search** enabled for the server `web_search` tool — it is a billed server-side tool (separate from token usage). A full research run typically makes 15–25 searches and takes 1–3 minutes.

## Notes & honesty by design

- Nothing is presented as guaranteed or "the best" with certainty; the UI keeps a permanent disclaimer on screen and an uncertainty note in the summary.
- **Conservative** profiles never get leveraged, illiquid, or high-risk ideas, and get a larger cash reserve.
- Every factual claim is asked to carry a real source URL from the model's searches. If the model can't confirm something, it flags it (per-card *Data freshness* and a report-level *Data caveat*).
- Entry zones and stops are **illustrative**, clearly labelled, and not calls to act.

## Deploy to Render

This repo ships a [`render.yaml`](render.yaml) blueprint, so deployment is a few clicks.

1. **Put this folder on GitHub or GitLab** (the repo root must be this folder, the one containing `package.json` and `render.yaml`):
   ```bash
   git init
   git add -A
   git commit -m "Kabi Money"
   git branch -M main
   git remote add origin https://github.com/<you>/kabi-money.git
   git push -u origin main
   ```
2. **In the Render dashboard** → **New +** → **Blueprint** → select the repo. Render reads `render.yaml` automatically (a free Node web service in Frankfurt).
3. When prompted, paste your **`ANTHROPIC_API_KEY`** (stored as a Render secret — never in the repo), then **Apply**.
4. First build takes a few minutes; you'll get a public `https://kabi-money.onrender.com` URL.

Notes:
- The server streams Server-Sent Events and keeps the connection warm with pings, so the long (1–3 min) research request works fine on Render — no serverless request-timeout to worry about.
- Render's **free** web services sleep after ~15 min idle and cold-start on the next visit. Upgrade the plan in `render.yaml` (`plan: starter`) if you want it always-on.
- A run uses Anthropic's billed `web_search` tool, so make sure the key's account has web search enabled and some credit.

Run a production build locally first if you want: `npm run build && npm run start`.
