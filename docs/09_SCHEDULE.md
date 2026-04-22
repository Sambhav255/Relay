# Relay — Build Schedule

Two weeks. 35–60 focused hours. Everything else (mocks, content consumption, memo, interview prep) runs alongside.

---

## Day 0 — Today (Mon 21 Apr)

**~2 hours. Planning.**

- [ ] Read every doc in this package end-to-end. Don't skim.
- [ ] Commit to the scope in `01_PRD.md`. If anything feels wrong, say so now.
- [ ] Push back on my calls (TypeScript, monorepo, Vercel) if you have reasons. They're decisions, not decrees.
- [ ] Open `relay_prototype.tsx` in Claude Artifacts. Judge the aesthetic.

**If the aesthetic doesn't feel right, we iterate on the artifact before writing a line of Cursor code.**

---

## Day 1 — Tue 22 Apr (6–8 hours) — Scaffold + one live tool

**Morning (2–3h):**
- [ ] Create the Cursor project. Run Prompt 0, then Prompt 1.
- [ ] Confirm the monorepo scaffolds cleanly. `pnpm install` should work. `pnpm dev` should start the web app on localhost:3000.
- [ ] Initialise the GitHub repo. Push the empty shell. Connect to Vercel so deploys work from day one.

**Afternoon (3–4h):**
- [ ] Run Prompt 2. Design tokens + shadcn setup. The landing page should look clean and Modo-ish by end of day.
- [ ] Run Prompt 3. Ship `@relay/types` with all four tool schemas. Typecheck must pass.
- [ ] Run Prompt 4. Drop the seed content pack into `/data/seed/`. Implement loadSeedX functions and the tool skeletons.

**Decision point at end of day:**
> *"Can I keep going, or is something about the MCP path fundamentally broken?"*

If the types, seed, and core skeletons work — keep going. If the SDK is throwing weird errors or the monorepo is fighting you — stop and message me. We have a pivot to Growth OS (without MCP) that's still a strong build.

**Deliverable:** landing page deployed to Vercel, seed data returning typed objects from core functions.

---

## Day 2 — Wed 23 Apr (6–8 hours) — Internal API + MCP registration

**Morning (3h):**
- [ ] Run Prompt 5. Wire up `/api/tools/[tool]/route.ts` and the `callTool` helper. Verify a POST to `/api/tools/get_market_signals` returns seed data.
- [ ] Run Prompt 6. Register the MCP server at `/api/mcp`. Verify `tools/list` returns all four tools.

**Afternoon (3–5h):**
- [ ] Run Prompt 7. Build `/pulse`. This is the first agent — it should look good and feel fast by end of day.
- [ ] Polish the SignalCard and article card components. Spend real time on spacing, typography, and the source chip.

**Deliverable:** `/pulse` fully working on the deployed Vercel URL, reading seed data with a working refresh button.

---

## Day 3 — Thu 24 Apr (6–8 hours) — Radar + Outreach

**Morning (3–4h):**
- [ ] Run Prompt 8. Build `/radar`. Include the account picker sidebar and the main detail view.
- [ ] Verify deep-linking via `?account=nextera` works.

**Afternoon (3–4h):**
- [ ] Run Prompt 9. OutreachEditor component + real `draft_outreach` implementation with Groq.
- [ ] Get your Groq API key. Set it in `.env.local` and Vercel env vars.
- [ ] Test the voice prompt on 5 different accounts. Verify: leads with a number, one idea per paragraph, no banned words.

**If the voice feels wrong:** iterate on the system prompt. Don't accept drafts that sound generic. This is the one place Alex and Brandt will have strong opinions.

**Deliverable:** `/radar` generating real LLM outreach drafts in Modo's voice.

---

## Day 4 — Fri 25 Apr (3–4 hours) — Light day, Launch Playbook skeleton

Life/class might eat today. Keep it light.

- [ ] Run Prompt 10. Build `/playbook` scaffold — the three sections render but the LLM-generated outputs are placeholders.
- [ ] Commit and push. Verify it deploys.

**Deliverable:** Playbook page layout is ready. LLM content is stubbed.

---

## Weekend — Sat 26 / Sun 27 Apr (8–12 hours across both days)

**Saturday morning (4h):**
- [ ] Run Prompt 11. Ship the real scoring model. Write the deterministic formulas for all four components and comment every weight.
- [ ] Score all 25 accounts in the seed pack. Verify the numbers match your formulas by hand for at least 5 of them.

**Saturday afternoon (4h):**
- [ ] Run Prompt 12. Live data fetchers. Start with `modoRss.ts` (simplest). Then `newsapi.ts`. Then `nyisoQueue.ts`.
- [ ] Skip FERC if it's a pain — the seed covers it.
- [ ] Set up the Vercel cron.

**Sunday (2–4h):**
- [ ] Complete Launch Playbook's LLM-generated sections (Prompt 10 finalisation). Three LinkedIn angles, one podcast pitch, one research question.
- [ ] Verify the Playbook demos well end-to-end. This is the section Q will pay closest attention to.

**Deliverable:** Full working demo. Scoring model is defensible. Playbook produces real Modo-voice content grounded in real data.

---

## Day 5 — Mon 28 Apr (4–5 hours) — Citations sweep + error handling

- [ ] Run Prompt 13. Citations on every data point. This is the thing Alex will check.
- [ ] Audit every panel: every number, every name, every article title. If it's on screen, it has a source chip.
- [ ] Build the Citations modal.
- [ ] Go through error states. Every async call should have a graceful fallback.

**Deliverable:** every datum attributable. No naked numbers anywhere.

---

## Day 6 — Tue 29 Apr (4–6 hours) — Polish

- [ ] Run Prompt 14. Full polish pass.
- [ ] Lighthouse audit — target 95+ on Performance.
- [ ] Accessibility audit — zero axe errors.
- [ ] Keyboard shortcuts (Cmd/Ctrl+K).
- [ ] Readme, footer, OG image.

**Deliverable:** production-ready.

---

## Day 7 — Wed 30 Apr (3–4 hours) — Claude Desktop video + memo draft

**Morning:**
- [ ] Run Prompt 15. Verify Relay works in Claude Desktop. Record the 30-second video. Upload unlisted.
- [ ] Embed the link in the README and the memo.

**Afternoon:**
- [ ] Read `07_MEMO_DRAFT.md`. Rewrite every paragraph in your voice. It should sound like *you*, not me.
- [ ] Print 4 copies (for everyone except Imrith, who's seen the thinking).

**Deliverable:** memo in your voice, video link embedded.

---

## Day 8 — Thu 1 May (4–5 hours) — Mock interviews

No more building. Shift entirely to interview muscle.

- [ ] Mock with me via Claude. I'll rotate through each interviewer's persona:
  - 30 min as Alex — hard data questions on the scoring model and specific numbers in your submission.
  - 30 min as Brandt — NYISO / ERCOT domain questions, content pitch questions.
  - 30 min as Quentin — vision, first-principles, novel problem.
  - 15 min as Imrith — soft questions, continuity from round 2.
  - 15 min as Charlotte — culture, feedback, stickiness.

For each, grade yourself honestly on: did I answer fast? Did I answer specifically? Did I say "I don't know" when I didn't know?

---

## Day 9 — Fri 2 May (2–3 hours) — Content consumption

- [ ] Read every Modo research piece from the last 30 days. All of them. Write one-sentence reactions to each.
- [ ] Read Brandt's last 10 LinkedIn posts. Know what he's publicly opinionated about.
- [ ] Read the principles doc a third time. Memorize the six principles by name.
- [ ] Listen to one full Transmission podcast episode (the Martin Daronnat one if you haven't).

---

## Weekend — Sat 3 / Sun 4 May — Rest + light prep

**Saturday:** sleep, exercise, hang with friends, don't touch the repo.

**Sunday morning:** re-read the memo. Re-read the demo script. Close the laptop.

**Sunday afternoon:** pack. Print. Confirm hotel + flight. Charge everything.

---

## Day 10 — Mon 5 May — Travel day (if interview is Tuesday)

- Travel. Arrive NY early. Walk the route to the office. Eat something light.
- Early night.
- No laptop open. The work is done.

---

## Day 11 — Interview day

### Two hours before
- Quiet coffee shop, not hotel room.
- Re-read the memo twice. Out loud once.
- Re-read the demo script once.
- Close the laptop.

### 30 minutes before
- Arrive 20 minutes early.
- Bathroom, water, quick mirror check.
- One deep breath before walking in.

### During
- Be the version of yourself you'd hire.

### After
- Thank-you emails within 24 hours. One per interviewer, specific to something each of them said.

---

## Time budget summary

| Phase | Hours | Running total |
|-------|-------|---------------|
| Scaffold + types + seed | 8 | 8 |
| API + MCP + /pulse | 8 | 16 |
| /radar + outreach | 8 | 24 |
| /playbook | 4 | 28 |
| Scoring + fetchers | 8 | 36 |
| Polish + citations | 6 | 42 |
| Video + memo | 4 | 46 |
| Mock interviews | 4 | 50 |
| Content reading | 3 | 53 |
| **Total** | **~53h** | fits in 35–60 budget |

You have slack. Use it for iteration on the things that matter: the scoring defensibility, the voice prompt, and the demo flow. Don't use it to add features.

---

## The one thing to remember

This schedule is a scaffold, not a contract. If the MCP path breaks on Day 1, we pivot. If the Playbook needs two days instead of one, steal time from polish. The only deadline that matters is walking into the room on Day 11 with a working demo, a memo in your voice, and the answers cold.

The schedule serves the interview. The interview doesn't serve the schedule.
