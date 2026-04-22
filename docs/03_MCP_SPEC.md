# Relay — MCP Tool Specification

**Companion to:** `01_PRD.md`, `02_ARCHITECTURE.md`

---

## Conventions

Every tool:

- Is registered via `@modelcontextprotocol/sdk` in `apps/web/app/api/mcp/route.ts`.
- Has a strict Zod input schema in `packages/types/src/tools.ts`.
- Returns a typed object with three top-level keys: `data`, `meta`, `citations`.
- `data` is the payload the caller wants.
- `meta` contains `generatedAt`, `source` (`"cache" | "live" | "seed"`), and `latencyMs`.
- `citations` is an array of `{ label, url, publishedAt?, accessedAt }` objects. **Every factual claim in `data` must be attributable to one of these.**

Example response envelope:

```ts
type ToolResponse<T> = {
  data: T;
  meta: {
    generatedAt: string;         // ISO
    source: "cache" | "live" | "seed";
    latencyMs: number;
    freshness?: string;          // e.g., "24h"
  };
  citations: Array<{
    label: string;
    url: string;
    publishedAt?: string;
    accessedAt: string;
  }>;
};
```

---

## Tool 1: `get_market_signals`

**Purpose:** Return recent, rank-ordered public signals for a given ISO that a Growth Associate would care about.

**Input schema**

```ts
const GetMarketSignalsInput = z.object({
  iso: z.enum(["NYISO", "ERCOT", "CAISO", "PJM", "MISO", "ISONE", "SPP"]),
  window: z.enum(["7d", "30d", "90d"]).default("30d"),
  signalTypes: z
    .array(z.enum(["financing", "queue_update", "cod_announcement", "press_release", "regulatory"]))
    .optional(),
  limit: z.number().int().min(1).max(50).default(20),
});
```

**Output schema**

```ts
type MarketSignal = {
  id: string;                         // stable hash
  type: "financing" | "queue_update" | "cod_announcement" | "press_release" | "regulatory";
  headline: string;                   // <= 140 chars, declarative
  summary: string;                    // 2–3 sentences, no filler
  entities: Array<{
    name: string;                     // canonical company name
    role: "developer" | "owner" | "financier" | "optimizer" | "offtaker";
  }>;
  capacityMW?: number;
  durationHr?: number;
  projectName?: string;
  zone?: string;                      // NYISO zone etc.
  occurredAt: string;                 // ISO
  confidence: "high" | "medium" | "low";
  sourceUrl: string;
};

type Output = ToolResponse<{
  iso: string;
  window: string;
  signals: MarketSignal[];
  totalSignals: number;
  narratives: string[];               // 2–4 sentences describing the week's theme
}>;
```

**Behaviour**

- Pull from: NYISO interconnection queue CSV (weekly snapshot), NewsAPI (keyword-filtered), and the curated FERC filings list (`eLibrary` if reachable, else seed).
- Deduplicate by `(projectName, entities[0].name, type)` with fuzzy match on headline.
- Rank by: `confidence × recencyScore × relevanceScore`, where `recencyScore = exp(-daysAgo / 30)`.
- `narratives` is generated from the top 10 signals via the LLM layer, prompted to identify themes.

**Ranking reasoning trace**

On demand (via an internal helper), return the reasoning for why a signal appeared in the top 10. Used by the web app when a user clicks a signal card.

**Rate limit**

Live fetch max once per hour per (iso, window) key. Otherwise serve from KV or seed.

---

## Tool 2: `get_public_content`

**Purpose:** Return normalised articles from Modo Energy and its two public competitors, matched to a topic.

**Input schema**

```ts
const GetPublicContentInput = z.object({
  topic: z.string().min(3).max(200),
  sources: z
    .array(z.enum(["modo", "aurora", "lcp_delta", "all"]))
    .default(["all"]),
  since: z.string().optional(),       // ISO date, default 90 days ago
  limit: z.number().int().min(1).max(30).default(15),
});
```

**Output schema**

```ts
type Article = {
  id: string;
  source: "modo" | "aurora" | "lcp_delta";
  title: string;
  summary: string;                    // 1–3 sentences
  authorName?: string;
  publishedAt: string;                // ISO
  url: string;
  themes: string[];                   // extracted keywords
  mentionsModo: boolean;              // only meaningful for competitor content
};

type Output = ToolResponse<{
  topic: string;
  articles: Article[];
  coverageBySource: Record<string, number>;
  gapAnalysis?: {
    modoHasCovered: string[];
    competitorsHaveCovered: string[];
    uncovered: string[];              // themes neither has hit
  };
}>;
```

**Behaviour**

- Modo source: parse the public research RSS or the `modoenergy.com/research` listing page. Store canonical title, url, publishedAt, author, first 250 chars as summary.
- Aurora source: parse `auroraer.com` insights. Headline + date + url only (no content scraping).
- LCP Delta source: parse their public news/blog listing. Same depth as Aurora.
- `themes` are extracted with a lightweight keyword pass, not the LLM (cheap).
- `gapAnalysis` is generated only when `sources: ["all"]` and at least 3 articles are available across sources. LLM-generated with the full list of article titles as context.

**Important**

Only titles, summaries, URLs, and metadata. Never reproduce paragraphs of article bodies. This tool returns *pointers to public content*, not the content itself.

---

## Tool 3: `score_account_fit`

**Purpose:** Given a company name and a target market, score how good a fit it is for Modo's ICP.

**Input schema**

```ts
const ScoreAccountFitInput = z.object({
  accountName: z.string().min(2),
  market: z.enum(["NYISO", "ERCOT", "CAISO", "PJM", "MISO", "ISONE", "SPP"]),
  archetype: z
    .enum(["developer", "financier", "optimizer", "owner", "auto"])
    .default("auto"),
});
```

**Output schema**

```ts
type FitScore = {
  overall: number;                    // 0–100
  archetype: "developer" | "financier" | "optimizer" | "owner";
  components: {
    marketPresence: number;           // 0–25: does the account operate in the target market
    portfolioSize: number;            // 0–25: scale signal from public sources
    recentActivity: number;           // 0–25: signals in last 90 days
    modoRelevance: number;            // 0–25: alignment with Modo's ICP
  };
  rationale: string;                  // 3–5 sentences
  evidence: Array<{
    component: keyof FitScore["components"];
    claim: string;
    sourceUrl?: string;
  }>;
};

type Output = ToolResponse<FitScore>;
```

**Behaviour**

- Resolve `accountName` against the curated account list in `@relay/data/seed/accounts.nyiso.json`. If unknown, do a live lookup via NewsAPI + public web search and degrade confidence.
- `archetype: "auto"` — the tool infers from the account's recent signals.
- Each component is computed deterministically from the signal set, **then** the LLM writes the rationale. The LLM does not set the numbers — it explains them. This is the thing Alex will probe.
- `evidence` must tie each component score to at least one factual claim and ideally a citation.

**Defend-this-under-Alex notes**

- `marketPresence` is binary-ish: 25 if they have a commissioned asset in the market, 15 if they have a queue position, 8 if they have a public statement of intent, 0 otherwise.
- `portfolioSize` is logarithmic: `min(25, round(5 * log10(total_MW + 10)))`.
- `recentActivity` is bucketed: 25 for 3+ signals in 90d, 15 for 1–2, 5 for any signal in 180d, 0 otherwise.
- `modoRelevance` is manual per-archetype: developers get 25 if they're pre-financing; financiers get 25 if they finance storage specifically; etc.

Write these formulas in the code with comments. They will get read.

---

## Tool 4: `draft_outreach`

**Purpose:** Generate a short, personalised outreach email for a named account, grounded in a specific trigger signal.

**Input schema**

```ts
const DraftOutreachInput = z.object({
  accountName: z.string().min(2),
  market: z.enum(["NYISO", "ERCOT", "CAISO", "PJM", "MISO", "ISONE", "SPP"]),
  triggerSignalId: z.string().optional(),   // from get_market_signals
  angle: z.enum([
    "launch_announcement",                    // "Modo just launched NYISO"
    "signal_follow_up",                       // respond to a specific account signal
    "research_hook",                          // leads with a Modo research piece
    "peer_proof",                             // references a similar-profile customer
  ]),
  recipientRole: z.string().optional(),       // e.g., "Head of Asset Management"
  length: z.enum(["short", "medium"]).default("short"),
});
```

**Output schema**

```ts
type OutreachDraft = {
  subject: string;                    // <= 60 chars
  body: string;                       // plaintext, 3–6 short paragraphs max
  callToAction: string;               // the specific ask
  usedSignalIds: string[];
  usedContentIds: string[];
  wordCount: number;
  warnings: string[];                 // e.g., "no recent signals found for this account"
};

type Output = ToolResponse<OutreachDraft>;
```

**Behaviour**

- Pull: the account's recent signals, matched Modo research on the relevant topic, and one peer-proof case if `angle === "peer_proof"` (from Modo's case study list: Gore Street, Gresham House, Gridmatic, Hunt Energy).
- Prompt the LLM (`llama-3.3-70b-versatile` on Groq) with a detailed system prompt that encodes Modo's voice: direct, data-forward, never hype, no buzzwords, short paragraphs, one clear ask.
- Always include a specific citation in the body (a research piece, a signal, a number). This is the Modo voice tell.
- Return `warnings` if the grounding data is thin — the UI will surface them.

**Modo voice rules (encode in the system prompt)**

From reading Modo's actual content:

- Lead with a concrete fact or number, not a greeting.
- One idea per paragraph.
- No words: *leverage, unlock, empower, robust, solution-oriented, synergy, holistic, journey, partner*.
- Yes words: *benchmark, index, revenue stack, ISC, TB4, capacity factor, arbitrage, queue, CAF*.
- Final sentence is the ask, and the ask is specific and small (a call, a forward, a feedback on a specific piece).

---

## MCP registration

In `apps/web/app/api/mcp/route.ts`:

```ts
import { createMcpHandler } from "@vercel/mcp-adapter";
import {
  GetMarketSignalsInput,
  GetPublicContentInput,
  ScoreAccountFitInput,
  DraftOutreachInput,
} from "@relay/types";
import {
  getMarketSignals,
  getPublicContent,
  scoreAccountFit,
  draftOutreach,
} from "@relay/core";

const handler = createMcpHandler((server) => {
  server.tool(
    "get_market_signals",
    "Public signals (queue updates, financings, press releases, regulatory) for an ISO.",
    GetMarketSignalsInput.shape,
    async (args) => {
      const result = await getMarketSignals(args);
      return { content: [{ type: "text", text: JSON.stringify(result) }] };
    },
  );
  server.tool(
    "get_public_content",
    "Recent public research and news from Modo Energy and competitors.",
    GetPublicContentInput.shape,
    async (args) => {
      const result = await getPublicContent(args);
      return { content: [{ type: "text", text: JSON.stringify(result) }] };
    },
  );
  server.tool(
    "score_account_fit",
    "Score how well a named account fits Modo's ICP in a specific market.",
    ScoreAccountFitInput.shape,
    async (args) => {
      const result = await scoreAccountFit(args);
      return { content: [{ type: "text", text: JSON.stringify(result) }] };
    },
  );
  server.tool(
    "draft_outreach",
    "Generate a short personalised outreach email in Modo's voice.",
    DraftOutreachInput.shape,
    async (args) => {
      const result = await draftOutreach(args);
      return { content: [{ type: "text", text: JSON.stringify(result) }] };
    },
  );
});

export { handler as GET, handler as POST };
```

That's it. The SDK handles protocol framing.

---

## The "defend this to Alex" summary

If someone asks *"why these four tools and not others"*, the answer is:

> A Growth Associate at a market launch needs four primitives: **know the market** (`get_market_signals`), **know the domain** (`get_public_content`), **know the account** (`score_account_fit`), and **reach the account** (`draft_outreach`). Every growth action is some composition of those four. Exposing them at the MCP layer means any AI client — the dashboard, Claude Desktop, or a future Modo agent — gets the same grounded, cited view of the world.

That's the line.
