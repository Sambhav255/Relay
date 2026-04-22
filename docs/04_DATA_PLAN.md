# Relay — Data Plan

**Companion to:** `01_PRD.md`, `02_ARCHITECTURE.md`, `03_MCP_SPEC.md`

---

## Sources at a glance

| # | Source | Used by | Type | Access | Freshness | Risk |
|---|--------|---------|------|--------|-----------|------|
| 1 | NYISO Interconnection Queue | `get_market_signals` | Structured CSV | Public download | Weekly | Low |
| 2 | Modo Energy public research | `get_public_content` | Web (RSS + listing) | Public | Daily | Low, respect robots.txt |
| 3 | Aurora Energy Research insights | `get_public_content` | Web (listing) | Public | Daily | Low, titles only |
| 4 | LCP Delta news | `get_public_content` | Web (listing) | Public | Daily | Low, titles only |
| 5 | FERC eLibrary filings | `get_market_signals` | API | Public | Daily | Medium, API can be slow |
| 6 | NewsAPI | `get_market_signals` | REST | Free tier, 100/day | Daily | API key required |
| 7 | EIA-860 generator inventory | `score_account_fit` | Annual CSV | Public | Annual | Low |
| 8 | Curated target account list | `score_account_fit` | Hand-built JSON | In-repo | Built once | Low |

No source touches Modo's paid products. Everything is public or free-tier.

---

## 1. NYISO Interconnection Queue

**What it is:** A public weekly snapshot of all proposed projects seeking grid connection in New York. Includes project name, developer, technology, capacity, zone, status, dates.

**Where:** https://www.nyiso.com/interconnections — downloads as CSV or Excel.

**How to fetch:**

- A daily check for a new snapshot (NYISO posts Mondays typically).
- Parse into `Signal` objects where each new row, status change, or removed row is a `queue_update` signal.
- Compare the latest snapshot against the previous one to detect changes. Store both.

**Fallback:** ship the 14 April 2026 snapshot in `/data/seed/nyiso_queue.csv`.

**Gotchas:**

- Column headers shift slightly over time. Write a parser that tolerates minor header changes.
- Some projects have generic developer names like "LLC"; skip or flag those.

---

## 2. Modo Energy public research

**What it is:** Modo's published research articles, news posts, and product announcements. Free to read, indexed by topic and region.

**Where:**

- Primary listing: https://modoenergy.com/research
- NYISO-specific: https://modoenergy.com/research?regions=nyiso
- Product updates: https://modoenergy.com/releases
- Podcast listing: https://modoenergy.com/transmission-podcast

**How to fetch:**

- Parse the listing HTML for the most recent ~50 posts (titles, urls, publication dates, authors).
- For each post, fetch the page once and store: title, author, publishedAt, first ~300 chars of the post body as `summary`, url. **Do not store full body text.**
- Cache aggressively — 24h minimum.

**Fallback:** ship a pre-scraped pack of ~30 recent Modo posts in `/data/seed/content.modo.json`. This is the one in `06_CONTENT_PACK.json`.

**Respect:**

- Robots.txt (always check before deploying).
- Rate limit: no more than 5 requests per minute during a refresh.
- User-Agent: set to `relay-demo/1.0 (github.com/sambhav-lamichhane/relay)` or similar identifying string so Modo can block if they want.

**The "respect" angle matters in the interview.** If asked, you say:

> *"I only fetch public listing pages and public article pages, once a day, with a clear user-agent. I cache aggressively, I never replicate article bodies, and I only store pointers — title, URL, date, and summary. If Modo wanted to block Relay tomorrow, they'd have to add one line to their robots.txt and I'd comply."*

---

## 3. Aurora Energy Research insights

**Where:** https://auroraer.com/insights (and similar).

**What to grab:** title, published date, url. That's it.

**Why titles-only:** Aurora is a direct competitor. The goal isn't to reproduce their work — it's to let `gapAnalysis` in `get_public_content` flag when Aurora has covered something Modo hasn't, purely by title comparison.

**Fallback:** `/data/seed/content.competitors.json`.

---

## 4. LCP Delta news

**Where:** https://www.lcpdelta.com/news (and their energy storage page).

**What to grab:** same as Aurora — titles, dates, urls.

**Fallback:** same `/data/seed/content.competitors.json`.

---

## 5. FERC eLibrary

**What it is:** The Federal Energy Regulatory Commission's public document library. Contains filings by every regulated energy entity in the US.

**Where:** https://elibrary.ferc.gov — API endpoints exist but require navigating FERC's somewhat awkward schema.

**How to fetch:**

- Query filings tagged with NY-state utilities and energy storage keywords in the last 90 days.
- Parse filing title, filer name, filing date, docket number, url.
- Classify as `financing` if the filing type is securities or financing-related, `regulatory` otherwise.

**Realistic plan:** this one is the riskiest to automate. Ship a curated set in `/data/seed/ferc_signals.json` for the demo, and make the live fetch best-effort. If FERC is flaky, the cached version works.

---

## 6. NewsAPI

**What it is:** Aggregated news API with a free tier (100 requests/day).

**Where:** https://newsapi.org — sign up for free key.

**Query pattern:**

```
/v2/everything?
  q="NYISO battery storage" OR "New York BESS" OR "New York ISO interconnection"
  &from=<90 days ago>
  &sortBy=publishedAt
  &language=en
  &pageSize=50
```

**Budget:** one query per cached refresh. With daily cron and the occasional manual refresh, well under 100/day.

**Fallback:** `/data/seed/news.nyiso.json` with ~50 recent articles scraped once during build.

---

## 7. EIA-860

**What it is:** The US Energy Information Administration's annual inventory of every utility-scale generator in the country, including batteries. Ground truth.

**Where:** https://www.eia.gov/electricity/data/eia860/

**How to use:**

- Download the latest annual ZIP once. Parse the battery storage sheet.
- Filter to NYISO-region projects.
- Cross-reference against the queue (#1) to distinguish "announced" from "operational".
- Use for `portfolioSize` calculation in `score_account_fit`: sum of commissioned MW per company.

**Fallback:** shipped in `/data/seed/eia860_nyiso.json` (filtered subset).

---

## 8. Curated target account list (`accounts.nyiso.json`)

**The file that makes the demo great.** Hand-build this.

**What it is:** a JSON list of ~30 real companies active in NYISO BESS, each with:

```ts
type CuratedAccount = {
  id: string;
  name: string;
  archetype: "developer" | "financier" | "optimizer" | "owner";
  description: string;       // 1-sentence plain-English
  website?: string;
  linkedinUrl?: string;
  knownAssets?: Array<{
    projectName: string;
    capacityMW: number;
    durationHr: number;
    zone: string;
    status: "operational" | "construction" | "queue" | "planned";
    source: string;          // public URL attesting
  }>;
  publicSignals: string[];   // ids of known recent signals
  notes?: string;             // private notes for the scoring layer
};
```

**How to build it:**

1. Start from the NYISO queue — identify the top 30 developers by MW.
2. Cross-reference against EIA-860 for operational projects.
3. Look each up in public news — confirm they're a real entity, get their website.
4. Classify archetype manually (this is the hard judgement call, and it's legitimately yours).

**This list is the thing that makes Alex say *"huh, this kid did actual work."* It's also the defensibility layer — if he asks "why is [Company X] ranked first?", you can walk him through the curated data.

**Starter list to include** (30 real NYISO-adjacent BESS names, to research and verify during scraping):

- NextEra Energy Resources (developer, financier)
- Invenergy (developer, owner)
- EDF Renewables (developer, owner)
- Key Capture Energy (developer, owner — focused on storage)
- Cypress Creek Renewables
- Convergent Energy + Power
- CPV (Competitive Power Ventures)
- NineDot Energy (NY-specific storage developer)
- Rhynland Energy
- LS Power
- Jupiter Power
- Plus Power
- Engie North America
- RWE Clean Energy
- TagEnergy
- Borrego Solar Systems
- East Point Energy
- Eolian
- Able Grid Energy Solutions
- Aypa Power (formerly sPower Storage)
- Savion
- SB Energy (SoftBank)
- Intersect Power
- Clearway Energy
- Brookfield Renewable
- AES Clean Energy
- Gore Street Capital (customer — include as a reference account)
- Gresham House (customer — reference)
- Gridmatic (customer — reference)
- Hunt Energy Network (customer — reference)

Verify each during scraping. Drop any that don't have clear NYISO activity.

---

## Refresh orchestration

```
┌─────────────────────────────────────────────────┐
│  /api/refresh/all  (called by cron or manually) │
└─────────────────────┬───────────────────────────┘
                      │
      ┌───────────────┼───────────────┐
      │               │               │
      ▼               ▼               ▼
  refresh/signals  refresh/content  refresh/accounts
      │               │               │
      ▼               ▼               ▼
 nyisoQueue +    modoRss +         enrich existing
 ferc + news     aurora + lcp      account list
      │               │               │
      └──────┬────────┴──────┬────────┘
             │               │
             ▼               ▼
         write to         write to
         Vercel KV        Vercel KV
```

Each sub-route is independent. If one fails, others still succeed. The cron hits `/api/refresh/all` which triggers each.

---

## Freshness UX in the dashboard

Every panel shows:

- The `meta.source` value as a tiny chip: `live`, `cache (24h ago)`, or `seed`.
- A **"Refresh"** button that hits `/api/tools/[tool]?fresh=1` for that panel.
- A tooltip on the chip explaining what each state means.

If a source fails mid-demo, the chip goes to `cache` or `seed`, but the panel never blanks out.

---

## Legal / ethical checklist before any scraping

- [ ] Check `robots.txt` on every domain you fetch.
- [ ] Set a clear `User-Agent` with contact info.
- [ ] Cap request rate to 5/minute per domain.
- [ ] Store only titles, urls, dates, authors, and summaries — never full bodies.
- [ ] Tag every fetched item with the URL it came from.
- [ ] Never circumvent a paywall or login.
- [ ] Never replicate images, logos, or branded assets.

If all eight stay checked, you're clean.
