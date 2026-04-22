# Relay — Architecture

**Companion to:** `01_PRD.md`

---

## 1. High-level shape

```
┌──────────────────────────────────────────────────────────────────┐
│                        RELAY (Vercel project)                    │
│                                                                  │
│  ┌────────────────────────┐    ┌─────────────────────────────┐  │
│  │ apps/web               │    │ apps/mcp                    │  │
│  │ Next.js 15 App Router  │    │ TypeScript MCP server       │  │
│  │ /pulse /radar /playbook│    │ via @vercel/mcp-adapter     │  │
│  └───────────┬────────────┘    └──────────────┬──────────────┘  │
│              │                                 │                 │
│              └────────────┬────────────────────┘                 │
│                           │                                      │
│                    ┌──────┴───────┐                              │
│                    │ packages/    │                              │
│                    │  ├ core      │ ← shared tool implementations│
│                    │  ├ llm       │ ← Groq client, model configs │
│                    │  ├ data      │ ← fetchers, parsers, cache   │
│                    │  └ types     │ ← zod schemas, TS types      │
│                    └──────┬───────┘                              │
│                           │                                      │
│       ┌───────────────────┼────────────────────┐                 │
│       │                   │                    │                 │
│  ┌────┴──────┐   ┌────────┴────────┐   ┌──────┴──────┐           │
│  │ Vercel KV │   │ /data/seed/*.json│   │ External   │           │
│  │ (Redis)   │   │ (committed)      │   │ APIs       │           │
│  └───────────┘   └──────────────────┘   └────────────┘           │
└──────────────────────────────────────────────────────────────────┘
                            │
                            ▼
              https://relay-[hash].vercel.app
```

## 2. Repo layout (pnpm workspaces monorepo)

```
relay/
├── pnpm-workspace.yaml
├── package.json
├── turbo.json
├── tsconfig.base.json
├── .env.example
├── .env.local                  # gitignored
├── README.md
├── apps/
│   ├── web/                    # Next.js dashboard
│   │   ├── package.json
│   │   ├── next.config.ts
│   │   ├── app/
│   │   │   ├── layout.tsx
│   │   │   ├── page.tsx        # landing / intro
│   │   │   ├── pulse/page.tsx
│   │   │   ├── radar/page.tsx
│   │   │   ├── playbook/page.tsx
│   │   │   └── api/
│   │   │       ├── tools/[tool]/route.ts     # internal tool proxy
│   │   │       └── refresh/[source]/route.ts # manual refresh + cron target
│   │   ├── components/
│   │   │   ├── ui/             # shadcn primitives
│   │   │   ├── SourceChip.tsx
│   │   │   ├── SignalCard.tsx
│   │   │   ├── AccountCard.tsx
│   │   │   ├── ScoreBadge.tsx
│   │   │   ├── OutreachEditor.tsx
│   │   │   └── RefreshButton.tsx
│   │   └── lib/
│   │       └── callTool.ts     # typed wrapper around /api/tools
│   └── mcp/                    # MCP server
│       ├── package.json
│       ├── app/
│       │   └── api/
│       │       └── mcp/route.ts   # @vercel/mcp-adapter entry
│       └── lib/
│           └── registerTools.ts   # wires tools into MCP
├── packages/
│   ├── core/
│   │   ├── package.json
│   │   ├── tools/
│   │   │   ├── getMarketSignals.ts
│   │   │   ├── getPublicContent.ts
│   │   │   ├── scoreAccountFit.ts
│   │   │   └── draftOutreach.ts
│   │   └── index.ts
│   ├── data/
│   │   ├── package.json
│   │   ├── fetchers/
│   │   │   ├── nyisoQueue.ts
│   │   │   ├── modoRss.ts
│   │   │   ├── ferc.ts
│   │   │   ├── newsapi.ts
│   │   │   └── eia860.ts
│   │   ├── parsers/
│   │   │   └── normalize.ts
│   │   ├── cache/
│   │   │   └── kv.ts
│   │   └── seed/
│   │       ├── signals.nyiso.json
│   │       ├── content.modo.json
│   │       ├── content.competitors.json
│   │       ├── accounts.nyiso.json
│   │       └── scores.nyiso.json
│   ├── llm/
│   │   ├── package.json
│   │   └── src/
│   │       ├── groq.ts
│   │       ├── prompts.ts
│   │       └── index.ts
│   └── types/
│       ├── package.json
│       └── src/
│           ├── tools.ts        # zod schemas, tool IO types
│           ├── entities.ts     # Account, Signal, Article, etc.
│           └── index.ts
└── cron/
    └── refresh.ts              # Vercel cron job entry
```

### Why monorepo

One import graph. Change a type in `@relay/types`, every consumer sees it. Change a tool's logic in `@relay/core`, both the MCP server and the web app pick it up. No copy-paste between the two deployable apps.

### Why pnpm

Faster than npm, better workspace semantics than npm workspaces, smaller `node_modules`. Standard for monorepos.

### Why Turbo

Caches builds. `turbo build` only rebuilds what changed. Makes Vercel deploys faster and local dev smoother.

## 3. Data flow

### 3.1 A tool call from the web app

```
User clicks "refresh" on Market Pulse
   ↓
apps/web → POST /api/tools/get_market_signals { iso: "NYISO", window: "7d" }
   ↓
app/api/tools/[tool]/route.ts calls @relay/core.getMarketSignals(...)
   ↓
getMarketSignals asks @relay/data for fresh signals:
   1. kv.get("signals:nyiso:7d") — hit? return.
   2. miss? fetchers/nyisoQueue + fetchers/ferc + fetchers/newsapi
   3. parsers/normalize → deduplicate, rank
   4. kv.set with 24h TTL
   ↓
Return to web; render SignalCards
```

### 3.2 A tool call from an MCP client

```
Claude Desktop connects to https://relay-xxx.vercel.app/api/mcp
   ↓
Claude calls tools/list → gets 4 tools with schemas
   ↓
User asks: "What's happening in NYISO this week?"
   ↓
Claude calls tools/call { name: "get_market_signals", args: {...} }
   ↓
apps/mcp/app/api/mcp/route.ts → @relay/core.getMarketSignals(...)
   ↓
Same path as 3.1 — returns identical JSON
   ↓
Claude renders conversationally
```

The **core insight**: both apps route to the same `@relay/core` functions. The tool logic lives once. The MCP server and the web API are just two presentation layers over the same primitives. This is the architectural point you articulate in the interview.

## 4. Data freshness strategy

Three layers, in order of preference when a tool runs:

1. **Vercel KV hot cache** — populated by cron and by manual refreshes. 24h TTL per key.
2. **`/data/seed` fallback** — committed JSON. Always works. Used when KV misses.
3. **Live fetch** — only when explicitly requested by `?fresh=1` query param (the refresh button).

This means:

- First-time load after deploy: KV is empty → seed is used → instant render.
- Subsequent loads after cron has run: KV hits → slightly fresher data.
- Demo-time click on "refresh": bypasses KV, hits sources live, writes through to KV.

If a live fetch fails, fall back to whatever KV or seed has, and show a "source unavailable — showing cached from [date]" banner. **Never show a broken state.**

## 5. Deployment on Vercel

### Single project, two apps

Vercel supports monorepo projects. Set up:

- **Project root:** `relay/` (the monorepo root).
- **Framework preset:** Next.js for `apps/web` with `--cwd apps/web` in build.
- **Two output targets:**
  - `apps/web` → default routes (`/pulse`, `/radar`, `/playbook`, `/api/tools/*`, `/api/refresh/*`)
  - `apps/mcp` → `/api/mcp` route via `@vercel/mcp-adapter`

In practice, run both as the same Next.js deployment with separate API routes. The `/api/mcp` route in `apps/mcp` can just be mounted at the same Vercel project. Simpler: put the MCP route inside `apps/web/app/api/mcp/route.ts` and skip the second app. We'll keep them logically separated in the package structure but ship as one deployment to keep Vercel simple.

**Revised, simpler layout:** one Next.js app at `apps/web`, the MCP mount lives inside it at `/api/mcp`, and `apps/mcp` in the tree above is conceptual — it becomes `apps/web/app/api/mcp/route.ts`. The `@relay/core` package still separates the two.

This is the version to build. It keeps one Vercel project, one deployment, one URL.

### Environment variables

```
GROQ_API_KEY=
NEWSAPI_KEY=
KV_URL=                  # auto-set by Vercel KV integration
KV_REST_API_URL=
KV_REST_API_TOKEN=
CRON_SECRET=             # for authenticating the cron endpoint
```

All set in Vercel dashboard. `.env.example` in repo lists them.

### Cron

Vercel cron job in `vercel.json`:

```json
{
  "crons": [
    { "path": "/api/refresh/all", "schedule": "0 4 * * *" }
  ]
}
```

4 AM UTC, nightly, refreshes all cached sources. Authenticates via `CRON_SECRET`.

## 6. Design tokens (Modo-matching)

Modo's site uses a clean white background, a distinctive green as the primary accent, and sans-serif typography (looks like Inter or a close sibling). Tokens:

```css
--background: 0 0% 100%;         /* white */
--foreground: 222 15% 12%;       /* near-black */

--primary: 154 60% 36%;          /* Modo green ~#257B52 approximation */
--primary-foreground: 0 0% 100%;

--muted: 220 14% 96%;            /* subtle grey panels */
--muted-foreground: 220 8% 40%;

--border: 220 13% 91%;
--ring: 154 60% 36%;

--card: 0 0% 100%;
--card-foreground: 222 15% 12%;

--destructive: 0 72% 45%;
--success: 154 60% 36%;          /* same as primary, reused for positive deltas */
--warning: 38 92% 50%;
```

**Font:** Inter via `next/font`. Weights 400, 500, 600. No italics for data.

**Grid:** 8px base. Card padding 16/24. Max content width 1200px.

**Data viz colours:** green for positive deltas, red only for explicitly negative, grey for neutral. No blues, no oranges — keep the palette quiet so the data speaks.

**Source chips:** a small outlined pill with the source name and a link icon. Hover reveals the full URL.

Full Tailwind config in the Cursor prompts.

## 7. Observability (just enough)

- Log every tool call with name, input, duration, and cache hit/miss.
- Use `console.log` in Vercel — available in the Vercel dashboard.
- No Sentry, no external tooling. Two weeks.

## 8. What you can skip, cleanly

If you're running out of time at the end of week two:

- Skip the `apps/mcp` separation — keep the MCP route inside `apps/web`. (Default in the simpler layout above.)
- Skip Turbo. Vercel's default Next.js build is fine for this project size.
- Skip the separate `@relay/data` and `@relay/llm` packages — merge them into `@relay/core`. Hurts architecture slightly, saves ~2 hours.

What you **cannot** skip:

- `@relay/types` as a shared package. It's how both sides agree on tool schemas.
- Zod schemas on every tool input and output. This is the contract.
- The seed JSON. Without it, the demo breaks.

## 9. Security & ethics

- **Never ship API keys to the client.** All LLM and fetch calls happen on the server.
- **Rate-limit the public `/api/tools/*` routes** (Vercel's default edge protections, plus a simple per-IP limit in code).
- **Respect `robots.txt`** on everything you fetch.
- **Attribute every piece of content** to its source via `citations`.
- **Do not scrape modoenergy.com beyond RSS and publicly rendered research pages.** No headless browser, no login simulation, no rate-limit dodging.
