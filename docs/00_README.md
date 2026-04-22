# Relay — Build Package

**For:** Sambhav Lamichhane, final round at Modo Energy (Growth Associate, NY).
**Audience in the room:** Quentin Scrimshire (CEO), Alex Done (Head of Research), Imrith Sangha (TPM), Brandt Vermillion (ERCOT Lead), Charlotte Owen (Head of Ops).
**Primary audience for the build:** Quentin.
**Timeline:** ~2 weeks from 21 Apr 2026.

---

## What's in this package

| # | File | What it is |
|---|------|-----------|
| 01 | `01_PRD.md` | The product spec. Start here. |
| 02 | `02_ARCHITECTURE.md` | System architecture, repo layout, data flow, deployment. |
| 03 | `03_MCP_SPEC.md` | Tool-by-tool contracts for the MCP server. |
| 04 | `04_DATA_PLAN.md` | Every data source, how it's fetched, how freshness works. |
| 05 | `05_CURSOR_PROMPTS.md` | Sequenced prompts to paste into Cursor. Each one ships something. |
| 06 | `06_CONTENT_PACK.json` | Pre-scraped Modo content + NYISO reference data. Drop into `/data/seed`. |
| 07 | `07_MEMO_DRAFT.md` | Draft of the 3-page "first 90 days" memo for Q. Edit in your voice. |
| 08 | `08_DEMO_SCRIPT.md` | How to walk the panel through Relay in 7 minutes. |
| 09 | `09_SCHEDULE.md` | Day-by-day build calendar. |
| ★ | `relay_prototype.tsx` | **Claude Artifact** — UX prototype you can try in Claude before going to Cursor. |

---

## The frame you should walk in with

Write this sentence down and internalise it before any interview prep:

> *"Growth Associates at an AI-native company shouldn't be people doing growth work with AI — they should be people orchestrating AI to do growth work. I built the infrastructure for that, and then I built the application on top. Here's the system."*

Every deliverable in this package is in service of that sentence landing with Quentin.

---

## How to use this package

1. Open `relay_prototype.tsx` in Claude Artifacts first. Judge the aesthetic. Iterate on feel.
2. Once you're happy with the look, read `01_PRD.md` end-to-end. Don't skim.
3. Read `02_ARCHITECTURE.md` and `03_MCP_SPEC.md` — this is the contract the code has to honour.
4. Drop `06_CONTENT_PACK.json` into the repo's `/data/seed` folder.
5. Start Cursor. Paste prompts from `05_CURSOR_PROMPTS.md` in order.
6. `07_MEMO_DRAFT.md` is meant to be rewritten in your voice. Do not ship it as-is.
7. `08_DEMO_SCRIPT.md` is for practice, not memorisation.
8. `09_SCHEDULE.md` is the calendar. Break it if you need to, but know what you're breaking.

---

## The non-negotiables

These are the things that, if you get them wrong, nothing else matters.

- **No Modo paid-product data.** Public RSS, public research pages, public indices only. Never touch Ko, the Terminal, or anything behind a login. If you can't cite a public URL for a datum, it's not in the demo.
- **Four MCP tools. Three agents. One ISO (NYISO).** No scope creep.
- **Demo cannot break.** Pre-seeded data always works. Live refresh is a bonus, not a dependency.
- **Defend every weight in your scoring model.** Alex will poke at it. Don't write weights you can't justify.
- **The memo matters.** You can build the best artefact in the world; if you can't articulate a POV in writing, you haven't cleared Q's bar.
