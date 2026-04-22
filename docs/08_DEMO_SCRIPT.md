# Relay — Demo Script

**Length target:** 7 minutes of talking. 3 minutes of silence for questions.
**Goal:** land the thesis, show the tool working, prove you can defend it.

---

## Before they walk in

Setup checklist (do these 10 minutes before):

- [ ] Laptop charged. Backup cable in bag.
- [ ] Vercel URL open in a clean browser window. Close all other tabs.
- [ ] A second tab open to the Modo-voice LinkedIn draft screen (pre-loaded to reduce cold-start latency).
- [ ] A third tab open to the GitHub repo.
- [ ] A fourth tab open to the 30-second Claude Desktop video (unlisted YouTube) — muted, queued to start.
- [ ] Phone on Do Not Disturb.
- [ ] Memo printed — 4 copies, one per interviewer except Imrith (he's seen the thinking).
- [ ] Water. Two mints. Tissue.

---

## The opening (30 seconds)

Do not open the laptop first. Open the conversation first.

> *"Before I show you what I built, let me tell you why I built this specific thing and not something else. Beacon — which Imrith saw — proved I can ship. It didn't say anything about how I'd actually work in the Growth Associate role. For this round I wanted to build what the role actually does, in the market you just launched, using the data you actually publish. That's Relay."*

Pause for any reaction. Then open the laptop.

---

## Section 1: The thesis (60 seconds)

Open the Relay landing page. Don't scroll immediately — let them read the hero.

> *"Your principles doc says the hire who wins is the one who orchestrates AI rather than doing work manually. I took that literally. A Growth Associate at Modo shouldn't be a human with a ChatGPT tab open. They should orchestrate specialist agents that already have the right tools, the right context, and the right voice."*

> *"Relay is two things. A real MCP server exposing four tools — market signals, public content, account fit, outreach drafting. And a dashboard that orchestrates those tools into three agents."*

> *"The tools live at the protocol layer on purpose. Ko is a product; Relay is a protocol. The same infrastructure a Growth Associate uses in this dashboard could live inside Claude Desktop, Cursor, or — eventually — inside Modo's own products."*

Don't oversell the MCP angle. Say it once, clearly. Move.

---

## Section 2: Launch Playbook (2 minutes)

Navigate to `/playbook`.

> *"Modo launched NYISO 14 days ago. If I were in week two of the job, this is what I'd have already shipped."*

Let the page load. The refresh button is right there — click it.

> *"Every refresh hits public sources: NYISO's interconnection queue, FERC filings, public press releases, the news API, and Modo's own published research. Nothing behind a paywall, nothing scraped from Ko or the Terminal — just public signals."*

When it loads, scroll to the top 10 accounts.

> *"These are the 10 accounts I'd reach out to in the first week. They're ranked by a fit score — four components, each defensible."*

Click on one account (pick Key Capture Energy or NineDot — the cleanest scoring stories).

> *"Here's the scoring breakdown. Market presence: 15 out of 25, because they have a queue position but not a commissioned asset. Portfolio size: 20, based on public filings. Recent activity: 25, because they had a queue advancement in the last 10 days. Modo relevance: 25, because storage-only developers are the strongest ICP for ISC and benchmarks."*

Let that hang. If Alex is going to interrupt, this is when.

> *"Every number is a formula I wrote deliberately. The LLM writes the rationale, but it doesn't set the numbers — I do."*

Continue.

> *"Below each account is a 'draft outreach' button. Click it and you're deep-linked to the Account Radar with a pre-loaded draft."*

Click. Pause for the draft to generate.

> *"This is the outreach draft — in Modo's voice. Lead with a number, one idea per paragraph, no buzzwords. Below it, the sources that grounded it — the specific signal, the specific Modo research piece. The human reviewer sees exactly what the LLM saw."*

Scroll down Launch Playbook to the LinkedIn drafts.

> *"Three LinkedIn angles for the launch. One guest pitch for the Transmission podcast. One research question I'd propose to Alex's team — grounded in a real gap between what Modo has covered on NYISO and what Aurora and LCP Delta have."*

Don't spend more than 15 seconds on each. Move.

---

## Section 3: Market Pulse and Account Radar (1 minute total)

Navigate to `/pulse`.

> *"Market Pulse is the Monday-morning scan. Signals on the left, matching Modo research on the right, themes of the week at the bottom."*

Click one signal card. Show the source chip. Open the linked public URL briefly.

> *"Every data point has a citation. Every one. If you can't trace a number back to a public URL, it's not in Relay."*

Navigate to `/radar`.

> *"Account Radar is the pre-email diligence view. Pick a company from the list — you can filter by archetype, by score, or free-text search. Selected account shows score, evidence, known assets, recent signals, and a pre-populated outreach editor."*

Pick a second account, different archetype. Show the outreach generate in under 10 seconds.

---

## Section 4: Under the hood (60 seconds)

Open the GitHub repo in the other tab.

> *"Quick tour of the code. Monorepo. TypeScript end-to-end. Zod schemas on every tool. Same tool implementations power both the web app and the MCP server — which means if tomorrow someone wants to use these tools inside Cursor or Claude Desktop instead of this dashboard, they already work."*

Open the Claude Desktop video tab. Play 15 seconds, muted, with narration.

> *"Here's Claude Desktop calling the same MCP tools. Same data, same citations, different client. That's the point of the protocol layer."*

Close the video.

---

## Section 5: What I'd do in the real job (90 seconds)

Hand out the memo. Wait a beat — let them see it's short, read-able.

> *"The last thing is the plan. Three months, three leverage points. Month one is turning every market launch into a systematic campaign — Relay scaled up with real data. Month two is Ko activation: closing the distance between someone who signed up and someone who embedded Ko into their workflow. Month three is distribution — turning Modo's research into LinkedIn presence at the speed Modo ships it."*

> *"That's the POV. The build is evidence I can execute on it. I'd love to do all three in month one, but that's not realistic and your principles doc is pretty clear about focus beating breadth."*

Let that sit.

---

## The closing (30 seconds)

> *"Happy to walk deeper on any of it. The code, the scoring model, the memo, or — honestly — whatever you think I got wrong. I built this in two weeks with every bit of AI leverage I had. If that's the shape of the job, I want the job."*

Stop. Sit with it. Do not over-talk the close.

---

## Questions they'll ask (and short answers)

**Q (Alex): "Walk me through the scoring weights. Why 25/25/25/25?"**

> *"Equal weighting is a starting point — I don't have the empirical data yet to know which component correlates best with conversion. If I were 60 days in with real campaign data, I'd re-weight based on actual outcomes. Happy to talk through the within-component formulas if you want — those I thought about more."*

**Q (Alex): "Where did you get the portfolio size numbers?"**

> *"For the ~30 curated accounts, EIA-860 for operational assets plus the NYISO interconnection queue for pipeline. For the formula: `min(25, round(5 * log10(totalMW + 10)))` — logarithmic so a 100 MW developer and a 10 GW developer don't saturate the same bucket."*

**Q (Quentin): "Why MCP and not just a good dashboard?"**

> *"The dashboard is one client. If a Modo analyst wanted to use these tools inside their own AI stack tomorrow — a Cursor workflow, a Claude Desktop assistant, a future Modo agent — they already can. Protocol beats product for distribution in the AI era."*

**Q (Quentin): "What would you do if I told you this is the wrong priority?"**

> *"Change what I'm working on. The memo argues for the NYISO campaign being priority one because NYISO is live, but if you told me Ko activation was more urgent, I'd lead with that in week one and backfill the launch campaign. I don't think the build was wasted — the tools compose."*

**Q (Imrith): "How is this different from Beacon?"**

> *"Beacon was an agent workflow for one workflow — market entry intel. Relay is the same pattern aimed at a business outcome, with sharper data, real citations, and an architectural point. Beacon proved I can build; Relay proves what I'd build *for*."*

**Q (Brandt): "What's something about NYISO you think most people miss?"**

> *"The gap between REAP and real-time spreads. Modo's March benchmark showed REAPs were flat year-over-year but RT TB4 spreads were up 34% in the Capital zone. A battery optimising against day-ahead reference prices systematically under-earns versus a battery optimising for real-time. That's a massive implication for ISC program participants and it's not in every developer's mental model yet."*

**Q (Charlotte): "Did you build Relay alone?"**

> *"Yes, using Cursor and Claude Code. I wrote the PRD, the architecture, and the scoring logic myself. AI accelerated the typing, not the thinking."*

**Q (anyone): "What's broken?"**

> *"Good question. The account list is 30 hand-picked companies — it's not comprehensive. The scoring weights are uniform because I don't have conversion data yet. The outreach drafts sometimes use words from Modo's banned list if I regenerate more than twice. The FERC integration is fragile — it works about 80% of the time on live refresh. I've cached around each one so the demo never breaks, but those are the real gaps."*

---

## If something goes wrong during the demo

- **A panel breaks.** "This one's fetching live — let me hit the cached version." Click refresh with `?fresh=0` or reload the page. Seed data always loads.
- **The whole app is down.** Pull out the phone. The video of the MCP in Claude Desktop is on your camera roll as backup. "Let me walk you through what it does from the repo instead." Open GitHub.
- **You forget a fact.** "I can't remember the exact number — let me pull it up." Open the source URL in Relay. Never bullshit a number to Alex.
- **Someone asks about something you didn't build.** "I didn't build that. Here's why — [honest reason]." Owning a gap beats bullshitting your way out.

---

## What NOT to do

- Don't narrate the UI ("click this button, now this one"). Say *what* you're doing, not *how*.
- Don't apologise for anything. Not the time, the scope, your age, your background, the "less technical" feedback from Imrith. None of it.
- Don't brag about the speed. "Built in two weeks" is a flex that reads as brag. "Built alongside interview prep, scoped to the two weeks I had" is the frame.
- Don't oversell Ko. It's their product. Speak about it with respect but don't perform enthusiasm.
- Don't compare Modo to Aurora. Just let Relay's gap-analysis do that work quietly.
- Don't say "I hope you like it." Ship with confidence.

---

## One last thing

The person who walks in *wanting* to be hired reads as desperate. The person who walks in wanting to *learn whether the fit is real* reads as confident. Calibrate to the second one. Ask your own questions back. Treat them like you're interviewing them too.

That's the energy that wins this round.
