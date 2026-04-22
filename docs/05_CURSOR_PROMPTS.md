# Relay — Cursor Prompts (sequenced)

**How to use:** paste each prompt into Cursor's chat in order, wait for the step to finish, verify it works, then move on. Each prompt assumes the previous one succeeded. Do not paste them out of order.

Every prompt assumes you have Cursor pointed at an empty directory you want to become the Relay repo.

---

## PROMPT 0 — Set context (paste once at the start of every session)

```
You are helping me build Relay — a monorepo containing a Next.js 15 (App Router) web dashboard and a TypeScript MCP (Model Context Protocol) server. They share types and core tool logic via pnpm workspace packages.

Stack:
- pnpm workspaces
- Next.js 15 App Router + TypeScript (strict)
- Tailwind CSS + shadcn/ui
- @modelcontextprotocol/sdk for the MCP server
- @vercel/mcp-adapter to run MCP as Vercel serverless
- Zod for all runtime validation
- Groq SDK for LLM calls (models: llama-3.3-70b-versatile and llama-3.1-8b-instant)
- Vercel KV for caching
- Deployed on Vercel

Code quality bar: strict TypeScript (no any, no ts-ignore), clean file structure, typed end-to-end, every external call wrapped in try/catch with explicit error types, JSDoc on every public function.

Design language: Modo Energy-inspired. White background, green primary accent, clean sans-serif. Data-dense but breathable. Source citations on every data point.

Scope: 4 MCP tools (get_market_signals, get_public_content, score_account_fit, draft_outreach), 3 web dashboard agents (Market Pulse, Account Radar, Launch Playbook), focused on NYISO.

Follow the PRD in /docs/01_PRD.md, architecture in /docs/02_ARCHITECTURE.md, MCP spec in /docs/03_MCP_SPEC.md, data plan in /docs/04_DATA_PLAN.md.

Always confirm file structure before creating new files. Never silently overwrite existing logic. When in doubt, ask.
```

---

## PROMPT 1 — Scaffold the monorepo

```
Scaffold a pnpm workspace monorepo named "relay" with this structure:

relay/
├── pnpm-workspace.yaml
├── package.json (root)
├── tsconfig.base.json
├── .gitignore
├── .env.example
├── .editorconfig
├── README.md
├── vercel.json
├── apps/
│   └── web/                  # Next.js 15 app (create-next-app style, but manual)
├── packages/
│   ├── core/                 # Tool implementations
│   ├── data/                 # Fetchers, parsers, cache
│   ├── llm/                  # Groq client
│   └── types/                # Zod schemas + TS types
├── docs/                     # Where I'll drop PRD + architecture
└── data/
    └── seed/                 # JSON fallback data

Requirements:
- TypeScript strict mode everywhere
- Node 20+
- pnpm 9+
- Tailwind 4 configured in apps/web
- shadcn/ui initialised in apps/web (slate base colour)
- A root script "pnpm dev" that starts apps/web on port 3000
- A root script "pnpm typecheck" that runs tsc --noEmit across all packages

Set up each package's package.json with:
- "type": "module"
- Proper "main"/"types" exports
- Workspace references via "workspace:*" protocol

Install these base deps in the relevant packages:
- @relay/types depends on: zod
- @relay/llm depends on: groq-sdk, @relay/types
- @relay/data depends on: @vercel/kv, @relay/types
- @relay/core depends on: @relay/types, @relay/llm, @relay/data
- apps/web depends on: next@15, react@19, react-dom@19, tailwindcss@4, @modelcontextprotocol/sdk, @vercel/mcp-adapter, all @relay/* packages

Stop after scaffolding. Show me the tree. Do not write tool logic yet.
```

---

## PROMPT 2 — Design tokens + shadcn setup

```
Configure apps/web with Modo-inspired design tokens.

1. Set up Inter font via next/font in apps/web/app/layout.tsx.

2. In apps/web/app/globals.css, configure Tailwind v4 with these CSS variables (use HSL, not hex):
   --background: 0 0% 100%;
   --foreground: 222 15% 12%;
   --primary: 154 60% 36%;           /* Modo-like green */
   --primary-foreground: 0 0% 100%;
   --muted: 220 14% 96%;
   --muted-foreground: 220 8% 40%;
   --border: 220 13% 91%;
   --ring: 154 60% 36%;
   --card: 0 0% 100%;
   --card-foreground: 222 15% 12%;
   --destructive: 0 72% 45%;
   --success: 154 60% 36%;
   --warning: 38 92% 50%;
   --radius: 0.5rem;

3. Install these shadcn components: button, card, badge, input, textarea, dialog, tooltip, tabs, skeleton, scroll-area, separator.

4. Create these custom components in apps/web/components/:
   - SourceChip.tsx — a small outlined pill with a source name + external link icon; takes {label, url, publishedAt?} props; hover shows full URL.
   - SignalCard.tsx — displays a MarketSignal object; shows headline, summary, entity chips, capacity/duration badges, zone badge, date, sourceChip. Compact by default, expandable.
   - AccountCard.tsx — displays a curated account; name, archetype badge, portfolio summary, score badge, CTA buttons.
   - ScoreBadge.tsx — displays a 0–100 score with a colour gradient (red <50, amber 50–70, green >70).
   - RefreshButton.tsx — small icon button that triggers a data refresh; shows loading spinner + "last refreshed N minutes ago" subtext.

5. Create a basic apps/web/app/layout.tsx with a sticky top navigation: "Relay" logo-text on the left, links to /pulse, /radar, /playbook on the right, and a "Refresh all" button on the far right.

6. Create apps/web/app/page.tsx as a landing page with:
   - A hero section explaining Relay in 2 sentences
   - Three cards linking to each agent
   - A footer crediting Sambhav Lamichhane and noting "built for Modo Energy's Growth Associate interview, April 2026"

Show me the styled landing page.
```

---

## PROMPT 3 — Shared types package (@relay/types)

```
Implement @relay/types with Zod schemas and inferred TypeScript types per the spec in docs/03_MCP_SPEC.md.

Create packages/types/src/:

1. tools.ts — all four tool input/output Zod schemas:
   - GetMarketSignalsInput, GetMarketSignalsOutput
   - GetPublicContentInput, GetPublicContentOutput
   - ScoreAccountFitInput, ScoreAccountFitOutput
   - DraftOutreachInput, DraftOutreachOutput
   - ToolResponse<T> generic envelope type
   - MarketSignal, Article, FitScore, OutreachDraft entity types

2. entities.ts — supporting types:
   - CuratedAccount
   - Citation
   - ISO enum
   - Archetype enum
   - SignalType enum

3. index.ts — re-exports everything.

Use z.object(...).strict() where appropriate.
Export both the schemas (for runtime validation) and inferred TypeScript types (z.infer<>).
Add JSDoc on every public type explaining what it represents.

No implementation logic. Only types and schemas.
```

---

## PROMPT 4 — Seed data loader + core tool skeletons

```
Before writing tool logic, set up the seed data infrastructure.

1. Create packages/data/src/seed.ts that loads JSON seed files from /data/seed/ (project root) and returns typed objects. Use dynamic imports so the seed only loads when needed. Functions:
   - loadSeedSignals(iso: ISO): MarketSignal[]
   - loadSeedContent(source: 'modo' | 'aurora' | 'lcp_delta'): Article[]
   - loadSeedAccounts(iso: ISO): CuratedAccount[]
   - loadSeedScores(): Record<string, FitScore>  (keyed by accountId)

2. Create packages/data/src/cache.ts wrapping @vercel/kv with typed helpers:
   - getCached<T>(key: string): Promise<T | null>
   - setCached<T>(key: string, value: T, ttlSeconds: number): Promise<void>
   - invalidate(pattern: string): Promise<void>
   Handle the case where KV is not configured (return null) for local dev without Vercel KV.

3. Create packages/core/src/tools/ skeletons for all four tools:
   - getMarketSignals.ts — for now, returns loadSeedSignals() wrapped in a ToolResponse.
   - getPublicContent.ts — returns loadSeedContent() wrapped in a ToolResponse.
   - scoreAccountFit.ts — returns loadSeedScores()[accountId] wrapped in a ToolResponse.
   - draftOutreach.ts — returns a stub OutreachDraft (we'll implement LLM later).

Each tool function signature should match the Zod output type. Use the Zod schema to validate its own output before returning.

4. Copy the seed JSON files I'll provide from docs/06_CONTENT_PACK.json into /data/seed/ as separate files:
   - /data/seed/signals.nyiso.json
   - /data/seed/content.modo.json
   - /data/seed/content.competitors.json
   - /data/seed/accounts.nyiso.json
   - /data/seed/scores.nyiso.json

Confirm that loadSeed* returns typed objects end-to-end.
```

---

## PROMPT 5 — Internal tool API routes + callTool helper

```
Create the internal HTTP layer that both the web UI and the MCP server call into.

1. In apps/web/app/api/tools/[tool]/route.ts:
   - POST handler that reads {tool} from params, parses body with the correct Zod input schema, calls the matching @relay/core tool function, returns the typed output as JSON.
   - Rate limit per IP (simple in-memory, fine for a demo): 60 requests per minute.
   - Errors return 400 with Zod error details.

2. In apps/web/lib/callTool.ts:
   - A typed wrapper: `callTool<T extends ToolName>(name: T, args: ToolInput<T>): Promise<ToolOutput<T>>`.
   - Uses fetch to POST to /api/tools/[name].
   - Throws typed errors on non-200 responses.

3. Add a ?fresh=1 query param on the POST route:
   - If fresh=1, bypass cache and force a live refetch.
   - Otherwise, use the cache-then-seed fallback.

Test by hitting the endpoint from the browser console:
  `fetch('/api/tools/get_market_signals', { method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify({ iso: 'NYISO', window: '30d' })}).then(r=>r.json())`

Show me the response.
```

---

## PROMPT 6 — MCP route registration

```
Register the MCP server at /api/mcp using @vercel/mcp-adapter.

1. Install @vercel/mcp-adapter and @modelcontextprotocol/sdk in apps/web.

2. Create apps/web/app/api/mcp/route.ts:
   - Import createMcpHandler from @vercel/mcp-adapter.
   - Register all four tools with their Zod schemas (use .shape, not the full schema) and route each to the matching @relay/core function.
   - Each tool's response wraps the core function output in the MCP content format: { content: [{ type: 'text', text: JSON.stringify(result) }] }.
   - Export handler as both GET and POST.

3. Add a tool description for each registered tool. Keep descriptions under 120 chars, action-first:
   - get_market_signals: "Public signals (queue updates, financings, press releases, regulatory) for a specified ISO."
   - get_public_content: "Recent public research and news from Modo Energy and its competitors on a topic."
   - score_account_fit: "Score a named account's fit against Modo's ICP in a specified market. Includes reasoning."
   - draft_outreach: "Draft a short, personalised outreach email in Modo's voice for a target account."

4. Test using the MCP Inspector (or manual curl):
   curl -X POST https://localhost:3000/api/mcp -d '{"method": "tools/list"}'
   should return all four tools with valid schemas.

Show me the list-tools response.
```

---

## PROMPT 7 — Market Pulse agent UI

```
Build /pulse (Market Pulse) — the Monday-morning market-scan view.

Layout (one page, three zones stacked vertically on narrow, 2-column on wide):

1. Top bar:
   - Page title "Market Pulse" left
   - ISO selector (dropdown, default NYISO) 
   - Window selector (7d / 30d / 90d, default 30d)
   - RefreshButton right

2. Left zone: "Signals"
   - Calls get_market_signals on mount and on refresh.
   - Renders up to 15 SignalCards in a vertical scroll list.
   - Each SignalCard shows: type badge, headline, summary, entity chips, capacity/duration if present, zone if present, date, SourceChip.
   - Empty state: "No signals in this window. Try expanding to 90d."
   - Loading state: 5 skeleton SignalCards.

3. Right zone: "What Modo said"
   - Calls get_public_content with a topic derived from the signals' top themes.
   - Renders up to 8 article cards in a grid.
   - Each card shows: source badge (Modo / Aurora / LCP Delta), title, date, author, summary, SourceChip.
   - Modo articles get the green accent border. Competitors get grey.

4. Bottom zone (full width): "Themes of the week"
   - Renders the narratives[] array from get_market_signals response.
   - Each narrative is a bolded 1-liner followed by 1-2 sentences of context.
   - Plain prose. No icons.

Use proper loading states, error states, and typed data throughout.
Avoid over-fetching — deduplicate calls on rerender using useEffect with proper deps.
```

---

## PROMPT 8 — Account Radar agent UI

```
Build /radar (Account Radar) — the pre-email intelligence view.

Layout:

1. Top bar: title "Account Radar", ISO selector, RefreshButton.

2. Left sidebar (narrow, ~280px): Account picker.
   - Loads the curated account list for the selected ISO on mount.
   - Displays each as a clickable row: name, archetype badge, small score badge.
   - Sort by score desc by default; add a toggle for "sort by portfolio size".
   - A search input at the top filters by name.
   - A "free text" input at the bottom with helper text "Or enter any company name — less complete data.".

3. Main panel (wide): Selected account view. When no account selected, show a polite empty state.
   When an account is selected:
   - Header: account name, archetype badge, website link, LinkedIn link.
   - 4-column breakdown of the fit score: marketPresence, portfolioSize, recentActivity, modoRelevance. Each shows the 0-25 value and a one-line component rationale.
   - "Evidence" section: a vertical list of {component, claim, sourceUrl} rows, grouped by component, with SourceChips.
   - "Known assets" section: table of assets (if any) from the curated data.
   - "Recent signals" section: signal cards filtered to this account.
   - "Draft outreach" section: an OutreachEditor component (build next).

Be generous with white space. This page is data-dense and needs breathing room.

Use the URL's search params so ?account=nextera deep-links.
```

---

## PROMPT 9 — OutreachEditor component + draft_outreach tool

```
Build the OutreachEditor component and wire up draft_outreach.

1. Implement draft_outreach in @relay/core. System prompt must encode Modo's voice:
   - Lead with a specific number or fact, not a greeting
   - One idea per paragraph
   - Never use: leverage, unlock, empower, robust, holistic, synergy, journey, partner (verb)
   - Yes to: benchmark, index, revenue stack, ISC, TB4, CAF, arbitrage, queue, capacity factor
   - End with a specific, small ask (a call, a feedback on a specific piece)
   - Keep under 120 words for "short" length

2. Implement the LLM call in @relay/llm using groq-sdk. Model: llama-3.3-70b-versatile. Temperature: 0.4 (factual-ish with a bit of voice). Max tokens: 400.

3. Build apps/web/components/OutreachEditor.tsx:
   - Accepts props: {account, market, availableSignals, availableContent}.
   - Angle picker as a tab row: launch_announcement, signal_follow_up, research_hook, peer_proof.
   - Length picker: short / medium.
   - "Generate" button triggers callTool('draft_outreach', ...).
   - While loading, shows skeleton. On response, shows subject + body + CTA as editable plaintext.
   - Below the body: "Warnings" section if the warnings[] array is non-empty.
   - Below warnings: the usedSignalIds and usedContentIds rendered as small source chips, so the reader can see what grounded the draft.
   - "Copy to clipboard" and "Regenerate" buttons.

4. Integrate OutreachEditor into /radar.

Test: pick an account, generate a draft, verify the voice feels right.
If any voice rules fire (e.g., "leverage" appears), log a warning and regenerate with a stronger prompt.
```

---

## PROMPT 10 — Launch Playbook agent UI

```
Build /playbook (Launch Playbook) — the headline agent, the centrepiece of the demo.

This page orchestrates multiple tool calls into a single "first week of a market launch" artefact.

Layout:

1. Top bar: title "Launch Playbook — NYISO (launched 7 Apr 2026)", RefreshButton, "Export as brief" button (opens a print-friendly /playbook/print route).

2. Intro banner (dismissable): explains what the Playbook is — "a week-one plan for a Growth Associate, generated from public signals, Modo's own published research, and fit scoring."

3. Section 1: "Top 10 accounts to reach"
   - Calls get_market_signals → aggregate by entity → for the top 10 unique companies, call score_account_fit in parallel.
   - Renders 10 AccountCards in a ranked numbered list.
   - Each card has an inline "Draft outreach" button that deep-links to /radar?account=<id>&autoGenerate=1.
   - A small "Why these 10?" text explaining the ranking method.

4. Section 2: "Three LinkedIn angles for the launch"
   - A single LLM call (Groq, via draft_outreach's underlying function but a different prompt) that takes the top narratives + recent Modo content and produces three LinkedIn post drafts.
   - Each in the Modo voice: lead with a number, one-idea paragraphs, no buzzwords.
   - Different angles: (a) "the numbers that make NYISO interesting", (b) "what most people miss about NYISO", (c) "for the operators: how NYISO differs from ERCOT".

5. Section 3: "One podcast guest pitch"
   - One LLM-generated pitch for a Transmission podcast episode.
   - Name a potential guest (from the account list, archetype filter to "operator" or "developer"), state the hook, sketch 3 conversation topics.

6. Section 4: "One research question for Alex's team"
   - One LLM-generated proposal for a research piece Modo could write on NYISO, grounded in a real gap (from get_public_content's gapAnalysis).

The whole page should feel like a deliverable, not a UI. Use a subtle off-white background for the intro banner. Keep all four sections clearly delineated with horizontal separators.
```

---

## PROMPT 11 — Scoring model, properly

```
Upgrade score_account_fit from seed-stub to the real deterministic model described in docs/03_MCP_SPEC.md.

1. In packages/core/src/tools/scoreAccountFit.ts, implement the four component calculations deterministically:
   - marketPresence: 25 if the account has an operational asset in the ISO (per EIA-860 seed), 15 if queue position, 8 if public intent, 0 otherwise.
   - portfolioSize: Math.min(25, Math.round(5 * Math.log10(totalMW + 10))).
   - recentActivity: 25 if 3+ signals in 90d, 15 if 1-2, 5 if any signal in 180d, 0 otherwise.
   - modoRelevance: per-archetype logic (see spec).

2. Add JSDoc to every formula explaining the weight. These must be defensible to someone who thinks about data for a living.

3. After computing the four components, overall = sum of components (0-100).

4. Then — and only then — call the LLM (llama-3.1-8b-instant on Groq, temperature 0.2) to generate the rationale string. Pass it the computed component values and tell it to explain the scoring in 3-5 sentences. It must NOT change the numbers.

5. Build the evidence[] array by collecting the specific facts that fed each component (e.g., "Has 150 MW operational in NYISO Zone J per EIA-860 2024" with a source URL).

6. Wire the Vercel KV cache: key = `score:${accountId}:${iso}`, TTL 24h.

Test: score three different companies. Verify the numbers match the formula by hand. Verify the rationale is coherent.
```

---

## PROMPT 12 — Live data fetchers

```
Upgrade the tools from seed-only to seed + cache + live, per docs/04_DATA_PLAN.md.

1. Implement packages/data/src/fetchers/:
   - nyisoQueue.ts: download the latest NYISO queue CSV, diff against the previous snapshot in KV, emit queue_update signals for new rows, status changes, and removals.
   - modoRss.ts: parse modoenergy.com/research listing page HTML (cheerio) for recent articles. Store title, url, publishedAt, author, first-300-char summary. NEVER store full article body.
   - newsapi.ts: query NewsAPI for recent NYISO BESS articles. Cap to 50 per refresh.
   - ferc.ts: best-effort query to FERC eLibrary for recent NY storage filings. If FERC is flaky, log warning and skip.
   - Each fetcher returns its raw results normalised to the relevant entity type.

2. Update each tool to follow the three-layer pattern:
   - If ?fresh=1, skip cache and call fetcher directly.
   - Otherwise: check KV → use seed → fall back.
   - After any live fetch, write through to KV with a 24h TTL.

3. Build /api/refresh/[source]/route.ts — a POST route that triggers a refresh for a single source and returns the count of new items. Auth via CRON_SECRET in production.

4. Build /api/refresh/all/route.ts — triggers all refreshes in parallel. Hit by the Vercel cron job nightly at 4 AM UTC.

5. Add vercel.json with the cron config.

6. Every fetcher must set a clear User-Agent: "relay-demo/1.0 (github.com/sambhav-lamichhane/relay)".

Test by clicking the RefreshButton in the UI. Verify the panel shows "live" source chip after refresh.
```

---

## PROMPT 13 — Source citations on every data point

```
Go through every component and ensure every user-visible datum is attached to a SourceChip linking to its public URL.

Checklist per screen:
- Market Pulse signals: each signal shows SourceChip at bottom-right.
- Market Pulse content: each article card shows SourceChip with the publication URL.
- Account Radar assets: each known asset has a "source" field — render as SourceChip.
- Account Radar evidence: each evidence row has its own SourceChip.
- Account Radar outreach: the usedSignalIds and usedContentIds resolve to citations shown below the body.
- Launch Playbook accounts: score components each link to evidence citations.
- Launch Playbook LinkedIn drafts: below each draft, list the citations that grounded it.
- Launch Playbook podcast pitch: cite the public material you drew from.
- Launch Playbook research question: cite the gap signal from get_public_content.

If a datum has no citation, either find one or remove the datum. Non-negotiable.

Add a "Citations" modal accessible from the footer of each page that lists every citation on the current page in one unified list.
```

---

## PROMPT 14 — Polish pass

```
Final polish before the interview.

1. Loading states:
   - Every async panel has a SkeletonLoader that matches its final shape.
   - No flashes of unstyled content.

2. Error states:
   - Every async panel has a graceful error fallback showing cached data with a "source unavailable" banner.
   - No red error cards; keep it professional.

3. Empty states:
   - Every panel has an intentional empty state with a useful next action.

4. Keyboard:
   - Cmd/Ctrl+K opens a command palette that navigates between /pulse, /radar, /playbook.
   - Escape closes modals.
   - Arrow keys navigate the account list on /radar.

5. Accessibility:
   - Every interactive element has focus ring and aria-label.
   - Run axe-core: zero errors.

6. Performance:
   - Lighthouse desktop score: target 95+ on Performance.
   - Lazy-load SignalCard's expand panel.
   - Vercel Analytics on, but no external analytics.

7. SEO/sharing:
   - Proper <title> and <meta description> per page.
   - OG image: simple Modo-green card with "Relay" and a short tagline.

8. Footer on every page:
   - "Built by Sambhav Lamichhane for Modo Energy's Growth Associate interview, April 2026."
   - Link to GitHub repo.
   - "All data from public sources. No Modo paid-product data used."

9. README.md at the repo root:
   - What Relay is
   - How to run locally
   - How to deploy to Vercel
   - The thesis (from the PRD's section 4)
   - Credit / sources

Show me the final deploy URL and the repo. Walk me through one full end-to-end demo flow.
```

---

## PROMPT 15 — Claude Desktop MCP verification (optional)

```
Verify Relay's MCP server works in Claude Desktop for the optional 30-second demo video.

1. Generate a Claude Desktop config snippet users can paste:
   ```
   {
     "mcpServers": {
       "relay": {
         "url": "https://[my-deployed-url]/api/mcp"
       }
     }
   }
   ```

2. Test each tool from Claude Desktop:
   - "Use relay to get market signals for NYISO in the last 30 days"
   - "Use relay to score NextEra's fit for NYISO"
   - "Use relay to draft an outreach email to Key Capture Energy about the NYISO launch"

3. Record a 30-second video of one of these working.

4. Upload unlisted to YouTube. Drop the link in the Relay README and the interview memo.

If it works, this is the strongest single artefact I have for Quentin.
```

---

## If something goes wrong

- **MCP won't register.** Double-check `@vercel/mcp-adapter` version and that `tools/list` returns tools. The SDK's error messages are cryptic; `console.log` the server registration inside `createMcpHandler`.
- **Groq is rate-limiting.** Free tier is generous but not infinite. If you hit limits, cache LLM outputs in KV keyed by input hash.
- **Vercel KV not working locally.** `@vercel/kv` requires env vars. Check `.env.local`. If still stuck, have the cache layer no-op gracefully when KV is unavailable — the seed layer will cover it.
- **Deploy failing on Vercel.** First check the build logs for TypeScript errors in one of the packages. Next.js won't surface package-level type errors cleanly. Run `pnpm typecheck` locally first.

---

## Don't do this

- Don't let Cursor "improve" the scoring weights. You wrote those on purpose.
- Don't let Cursor add analytics, observability stacks, auth, or user accounts. Scope-locked.
- Don't let Cursor rewrite the Modo voice system prompt to be more "helpful" or "professional". The voice rules are load-bearing.
- Don't accept code you don't understand. Read every file before you ship.
