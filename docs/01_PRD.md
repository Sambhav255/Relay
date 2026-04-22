# Relay — Product Requirements Document

**Version 1.1** · 22 Apr 2026
**Owner:** Sambhav Lamichhane
**Status:** Committed

> **Changes from v1.0 (21 Apr):** Visual design is now locked via four HTML reference files in `/docs/design-reference/`. Corrected the Modo-green token (was `#1DB954`, now `#1FAB62`). Replaced "Inter or Modo-matching" with specific fonts: DM Sans + JetBrains Mono. Codified the additions the designer made beyond the original spec (top metric strip, breadcrumbs, editorial footer, etc.) as in-scope so they don't get stripped during porting.

---

## 0. Design source of truth

The visual design — tokens, layouts, component patterns, interactions — is **locked** in four HTML reference files:

- `docs/design-reference/Relay_Design_System.html` — tokens, typography, color, primitives
- `docs/design-reference/Relay_Market_Pulse.html` — the `/pulse` route
- `docs/design-reference/Relay_Account_Radar.html` — the `/radar` route
- `docs/design-reference/Relay_Launch_Playbook.html` — the `/playbook` route

These are the visual contract. Every spacing decision, font weight, color value, border treatment, and interaction state comes from them. When Cursor asks whether to style something a particular way, the answer is whatever the reference file does.

The only changes allowed during porting are (a) swap inline SVG icons for `lucide-react` imports, (b) move the inline `:root` CSS variables into `globals.css` + Tailwind config, and (c) one explicit tweak — make the Account Radar detail-panel header sticky so it stays visible while scrolling to Draft Outreach. Everything else ports as-is.

A supporting rationale doc lives at `docs/design-principles.md` — useful context, not a replacement for the reference files.

---

## 1. One-line summary

Relay is a Growth Associate's operating system for entering a new energy market. It is a real MCP server exposing four tools to any AI client, plus a web dashboard that orchestrates three agents on top of those tools, pre-populated with NYISO — Modo Energy's most recently launched market.

## 2. Why this exists

Modo Energy just launched NYISO (7 April 2026), just raised a $30M Series B, and is hiring its first dedicated Growth Associate to run campaigns when markets launch. Their company principles explicitly demand AI-native hiring: people who direct agents and orchestrate tools rather than doing everything manually.

Relay is what that person should ship in their first two weeks of month one. It's a compressed version of the real job, built before the job.

The strategic bet: **Ko is a product; Relay is a protocol.** Modo sells the analytical answer inside its Terminal. Relay demonstrates that the same infrastructure a Growth Associate needs to *find, qualify, and reach* customers can live at the protocol layer — portable across any AI client an analyst or marketer already uses.

## 3. Who it's for

**Demo audience:** Quentin Scrimshire (CEO), Alex Done (Head of Research), Imrith Sangha (TPM), Brandt Vermillion (ERCOT Lead), Charlotte Owen (Head of Ops).

**Hypothetical end user:** a Growth Associate at Modo, in the first 30 days of a new-market launch, who needs to know who to reach, what to say, and what to publish — without a team.

## 4. The core thesis (tell this to Q in one breath)

> An AI-native Growth Associate at Modo shouldn't be a human with a ChatGPT tab open. They should orchestrate specialist agents that already have the right tools, the right context, and the right voice. Relay is the substrate. The three agents are what a GA would have shipped in their second week on the job.

## 5. Scope

### In scope

- **Four MCP tools**, deployed as Vercel serverless functions, exposed as a real Model Context Protocol server.
- **Three agent views**, each an interactive web screen backed by the MCP tools.
- **One ISO focus: NYISO.** Pre-populated with real, public, cited data from Modo's 7 April 2026 launch.
- **Visual execution as specified in `docs/design-reference/`.** Editorial financial-data-product aesthetic: white background, Modo green (`#1FAB62`) as the sole accent, DM Sans body + JetBrains Mono data, 1px borders (no shadows), 6px radius on cards, 4px on pills, overline labels at 11px uppercase with 0.08em tracking.
- **Public URL** deployed on Vercel, shareable like Beacon.
- **Manual "refresh" button** on each screen that proves the data is live, not hardcoded. The button updates the `Last refreshed: N min ago` timestamp in the top nav and briefly flips the page's data-state dot from `cached` to `live`.
- **Source-cited data throughout** — every number or signal on screen traces to a public URL via the locked `SourceChip` primitive.

### Out of scope

- No Ko data, no Terminal access, no scraping behind logins — ever.
- No other ISOs. NYISO only.
- No Claude Desktop integration as part of the primary demo (web app only; Claude Desktop video is a bonus artefact).
- No authentication or user accounts. Public by design.
- No paid APIs requiring a credit card. Everything free-tier.
- No mobile-optimised views.
- No analytics dashboards for Relay's own usage.

## 6. The four MCP tools

Full contracts in `03_MCP_SPEC.md`. Named here for PRD completeness.

1. **`get_market_signals`** — pulls recent public signals (NYISO interconnection queue updates, FERC filings, press releases) for a given ISO and time window. Returns a ranked list of developers, asset owners, and financiers with active signals.

2. **`get_public_content`** — fetches Modo's public research and news on a topic, plus matching coverage from Aurora Energy Research and LCP Delta. Returns normalised article objects with title, summary, author, date, url.

3. **`score_account_fit`** — takes an account name and a target market, returns a fit score (0–100) against one of Modo's four ICP archetypes (developer, financier, optimizer, asset owner). Includes the reasoning trace.

4. **`draft_outreach`** — takes an account, an angle, and a trigger signal, returns a short personalised outreach email in Modo's voice. LLM-generated via Groq, human-reviewed in the UI.

## 7. The three agents

Full visual specification in the locked HTML reference files. The following codifies the page elements that must be preserved during porting — these exist in the design files and are in-scope, not decorative.

### 7.1 Market Pulse (`/pulse`)

Reference: `docs/design-reference/Relay_Market_Pulse.html`.

Must include:
- Breadcrumb: `relay / market-pulse / nyiso`
- Page header with title, subtitle, `cached` / `live` / `seed` data-state dot
- **Top metric strip** — 5 tiles showing Signals captured (N, last 30d), Zones affected (N/11), New MW in queue, Capital deployed, Capital zone RT TB4 (with YoY delta chip). This is the single strongest visual moment in the product; it must not be stripped.
- Two-column body: signals feed left (with filter pill row: ALL / QUEUE / REGULATORY / PRESS / FINANCING / COD), "What Modo & competitors said" article cards right (Modo cards get a green left border, competitors get a neutral grey left border)
- **Themes of the week** panel at the bottom — 3 narrative blocks numbered `01 / 02 / 03` with a green accent bar
- Editorial footer: `relay / market-pulse / nyiso · week 15 · 2026` left-aligned, `Next refresh Monday 07:00 ET` right-aligned, Design system / sibling-page links further right

### 7.2 Account Radar (`/radar`)

Reference: `docs/design-reference/Relay_Account_Radar.html`.

Must include:
- Sticky left sidebar (~320px) with search input, `Sort by score / Sort by name` toggles, scrollable account list with archetype badge + score badge per row, selected row gets a soft background + 2px green left border
- Custom company name input at the bottom of the sidebar with helper text "Preset accounts have deeper data."
- Main detail panel (independently scrollable, header sticky — see porting note below) with:
  - Account header: name, archetype badge, description, website link, data-state dot
  - **Score breakdown card** — 4 components (Market presence / Portfolio size / Recent activity / Modo relevance), each showing `N/25` in mono with a thin progress bar (green ≥20, amber ≥12, grey otherwise) and one-line help text
  - Rationale paragraph below the score grid
  - Evidence section labelled "All claims traceable" — 3-column rows: component overline / claim text / source chip
  - Known Assets table (Project / MW / Duration / Zone / Status pill)
  - Draft Outreach section with `Groq · llama-3.3-70b-versatile` chrome label, 4 angle pills (Launch announcement / Signal follow-up / Research hook / Peer proof), subject line with "SUBJECT" overline, body with paragraph breaks, "GROUNDED IN" source chips, Copy + Regenerate buttons, word count on the right

**Porting note:** the account name header should be made sticky within the scrollable panel so it stays visible when reading the Draft Outreach below. This is the one tweak beyond the design reference.

### 7.3 Launch Playbook (`/playbook`)

Reference: `docs/design-reference/Relay_Launch_Playbook.html`.

Must include:
- Breadcrumb: `relay / launch-playbook / nyiso`
- Header: title, status line (`NYISO · launched 7 Apr 2026`), data-state dot, subtitle
- **Top 10 accounts table** — ranked rows numbered `01` through `10` in mono, each row: account name + archetype badge below, score badge, one-line rationale, "Draft outreach" button (icon + label) on the right. Row dividers are 1px light border.
- "Ranked by a deterministic four-component formula …" caption beneath the table linking to the scoring methodology
- **Three LinkedIn angles** in a 3-column grid — Angle A/B/C cards with label, title, body, green CTA link, source chips
- Two side-by-side panels at the bottom:
  - Podcast guest pitch (GUEST / HOOK / CONVERSATION ARCS numbered `01 / 02 / 03`)
  - Research question for Alex's team (title, body, green "GAP IDENTIFIED" callout panel, source chips)
- Editorial footer with cross-page navigation links

## 8. Requirements by surface

### 8.1 MCP server

- Written in **TypeScript**, using Anthropic's official `@modelcontextprotocol/sdk` package.
- Deployed to **Vercel** as serverless functions via `@vercel/mcp-adapter`.
- Stateless tools — all state lives in Vercel KV (Redis) or shipped JSON.
- Respond to `tools/list` and `tools/call` per MCP spec.
- Every tool returns structured JSON with an explicit `citations` array.
- Public endpoint at `https://relay-[hash].vercel.app/api/mcp` or similar.

### 8.2 Web application

- **Next.js 15**, App Router, TypeScript, Tailwind v4.
- Three primary routes: `/pulse`, `/radar`, `/playbook`.
- **Visual execution must match `docs/design-reference/` exactly.** Tokens:
  - Colors: `--green: #1FAB62`, `--green-dark: #168449`, `--green-soft: #E8F8EF`, `--bg: #FFFFFF`, `--bg-soft: #FAFBFC`, `--text: #0A0A0F`, `--text-sec: #5F6472`, `--text-muted: #8A90A0`, `--border: #E8EAF0`, `--border-med: #D0D4DC`, `--red: #D94E4E`, `--amber: #E8A23B`.
  - Fonts: DM Sans (400/500/600/700) for UI, JetBrains Mono (400/500/600) for all numeric data with `tabular-nums`.
  - Radius: 6px on cards and buttons, 4px on pills.
  - Icons: `lucide-react` at 12–14px, 1.5 stroke.
- Six shared primitives live at `apps/web/components/ui/` and match the reference exactly: `SourceChip`, `StateDot`, `ArchetypeBadge`, `ScoreBadge`, `TypeBadge`, `StatusPill`. One deviation from the reference: the Optimizer archetype badge uses a neutral slate-blue palette (`#F0F4F9` bg / `#3F5270` fg) instead of the reference's red, which reads as warning.
- All three screens consume the MCP via an internal orchestration layer that calls the same HTTP endpoints the MCP exposes.
- Each screen has a **"Refresh data"** button that hits the live endpoints. It updates the nav timestamp and briefly flips the data-state dot.
- Each data point has a **source chip** linking to its public URL. Hover to preview, click to open.
- Loading states on every async call — never freeze the UI.
- Error states on every async call — if a source is down, show what's cached with a "last refreshed" timestamp.

### 8.3 Data layer

- **Pre-seeded JSON** for NYISO signals, Modo content, target accounts, and scoring outputs. Committed in `/data/seed`.
- **Vercel KV** as the live cache, refreshed daily by cron.
- **Refresh flow:** cron (daily) and manual (button) both hit the same `/api/refresh/[source]` route.
- Full source list in `04_DATA_PLAN.md`.

### 8.4 LLM layer

- **Groq** free tier. `llama-3.3-70b-versatile` for `draft_outreach`. `llama-3.1-8b-instant` for `score_account_fit`.
- LLM calls abstracted through a `packages/llm` module so the provider is a one-line swap.
- Every LLM output is accompanied by its input context — show the user what the model saw.

## 9. Non-functional requirements

- **Demo-safe:** the full flow must work offline against seed data if any external source is down.
- **Performance budget:** Market Pulse first paint under 1.5s, Account Radar signal lookup under 2s, Launch Playbook full generation under 20s.
- **Code quality:** aggressive. Clean file layout, typed end-to-end, no `any` types, documented tool contracts. Assume Alex Done will clone the repo and read it.
- **Visual fidelity:** match `docs/design-reference/` at 1440px viewport. Any deliberate deviation requires a one-line code comment explaining why.
- **Accessibility:** semantic HTML, keyboard navigation on every interactive element.
- **Mobile:** degrades gracefully but not a target.

## 10. Success criteria

### Hard (has to happen)

- Four MCP tools callable from the deployed URL, returning valid MCP-spec responses.
- Three agent views working end-to-end with seeded data.
- Every on-screen number traces to a public citation.
- Public Vercel URL works without login.
- Repo is clean enough that a senior engineer could clone it and understand it in 10 minutes.
- Deployed pages match `docs/design-reference/` at a glance — layout, spacing, typography, color all readable as "the same product" when placed side by side.

### Soft (aim for)

- A short (~30 second) recorded video of the MCP running in Claude Desktop, embedded in the memo and linkable in the interview if asked.
- One flourish that shows taste: keyboard shortcuts, a subtle animation, a well-designed empty state.

## 11. What this is NOT

- Not a product. Not a commercial offering. Not intended for public users.
- Not a replacement for Ko. Ko answers analytical questions inside Modo's Terminal. Relay helps a human outside Modo do growth work.
- Not a competitor to anything Modo ships. It's a sketch of a workflow layer *beneath* what a Modo Growth Associate would use.
- Not intended to scrape or circumvent any Modo paid content.
- **Not a redesign opportunity.** Visual tokens, layouts, component patterns, and interaction details are locked in `docs/design-reference/`. If the implementation disagrees with the reference, the reference wins.

## 12. Open questions that don't block a start

- Should the "refresh" button trigger a full re-scrape or just the visible panel? (Default: visible panel only.)
- Should Account Radar let you input arbitrary company names or only a preset list? (Default: preset list with a free-text input fallback that warns "preset companies have deeper data".)
- Should the outreach drafts save history? (Default: no. Stateless.)

## 13. Interview moment the build is designed for

When Q says *"walk me through it,"* the 90-second version is:

1. *"Modo launched NYISO two weeks ago. Here's what I'd have shipped in my second week if I already had the job."*
2. Open Launch Playbook. Hit refresh. Show the top 10 accounts populating live.
3. *"Each account is scored against the ICP. Click one — here's the reasoning."* Open one.
4. *"Here's a draft outreach in your voice. Click a different account — different angle, same voice."*
5. *"Three LinkedIn angles for the launch, one podcast guest pitch, one research question for Alex's team."*
6. *"And none of this lives in the app. It's an MCP server. Any AI client can call these tools — Cursor, Claude Desktop, a future Modo agent. The app is just one client."*

That's the shape of the interview moment.
