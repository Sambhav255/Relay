# My First 90 Days at Modo

**Sambhav Lamichhane · April 2026**

> This is a draft. Rewrite every paragraph in your own voice before showing anyone. The goal of the memo is not to be read for the prose — it's to demonstrate that you think at Q's altitude. You want the *structure* and the *POV*, not my sentences.

---

## The opening

Modo is at a specific moment: Series B closed four months ago, Ko is in market with a real analytical capability, NYISO launched two weeks ago, and the growth function is being built for the first time.

In that moment, the Growth Associate who wins is not the one who executes a playbook handed to them. There's no playbook yet. The Growth Associate who wins is the one who decides, on their own, where the leverage is — and then goes and gets it.

This memo is where I'd put mine. It's also the thinking behind Relay, the thing I built.

## Where I think Modo's growth leverage actually lives right now

Three places, ranked.

**1. Turning a market launch into a month of paid signups, every time.**

NYISO is the test case. Modo has launched a new market and now needs to convert from "we have data on NYISO" to "every NYISO BESS developer, financier, and asset owner is using Modo in their workflow." That's a specific conversion funnel that doesn't run itself. In my read of the current operating model, market launches land with research content and a newsletter push, but the account-by-account work — identifying the right 50 people, writing 50 different emails, tracking who opens what — is either done manually by someone at the company or not done at all. If it's being done manually, that person is spending 70% of their time on work that an orchestrated AI layer can do in 10%. If it's not being done, money is being left on the table.

The Growth Associate who automates this loop wins. Every subsequent market launch — CAISO, MISO, SPP — compounds the advantage.

**2. Closing the distance between a Ko user and a Ko-committed subscriber.**

Ko is a free-tier-to-paid product. The transition from "played with it" to "built it into my workflow" is where subscription revenue lives. Right now, that transition is a black box: users sign up, play, and either convert or don't. There is — as far as I can tell from outside — no structured re-engagement layer that identifies stuck users and nudges them toward the query that would convert them.

This is a classic activation problem. It's what I wrote about in Prompt 3 of the take-home. It's what the Growth Associate should own.

**3. Turning Modo's research output into LinkedIn presence.**

Modo publishes 3–5 research pieces a week. They are the best content in this category on the internet. But the distribution layer is quieter than the content deserves — a Weekly Dispatch newsletter, scattered LinkedIn posts by individuals, occasional podcast episodes. For the amount of research Modo ships, the LinkedIn reach should be roughly 10x what it is.

The Growth Associate who owns a repeatable pipeline of research → LinkedIn creates compounding top-of-funnel.

## The first 90 days, concretely

### Month 1: NYISO launch campaign, built systemically

- **Weeks 1–2.** Ship Relay as the internal tool. Four MCP tools (market signals, public content, account fit, outreach drafting) wired into three agents (Market Pulse, Account Radar, Launch Playbook). Run it daily. Send 30 pieces of outreach in week two, 30 more in week three.
- **Weeks 3–4.** Track conversion. Which outreaches led to demo bookings? Which LinkedIn angles got shares? Iterate the scoring model in Relay based on what actually converts. Publish the first "NYISO Launch Scorecard" internally.

**Expected output:** 50+ outreach emails in Modo's voice, cited against real signals. 15–20 net new paid signups attributable to the campaign. First iteration of a repeatable playbook for the next ISO launch.

### Month 2: Ko activation loop

- Hook up Relay's `draft_outreach` tool to the Ko onboarding flow. Classify users by segment on day 7 post-signup (trader vs. asset owner vs. financier vs. developer) and re-engage each with a specific prompt example showing what Ko can answer *for them specifically*.
- Track: do re-engaged users return to Ko in the next 14 days? Do returned users ask a different class of question?
- Ship v1 by week 8. Iterate weekly on prompt quality.

**Expected output:** A working re-engagement pipeline. Measurable lift on D14 Ko retention. Early evidence of which segments convert fastest — which informs where to spend month 3.

### Month 3: Research distribution engine

- Build the content side of Relay: for every piece of Modo research that ships, auto-generate three LinkedIn post angles, one podcast discussion hook, and a short email summary suitable for the Weekly Dispatch.
- Every piece of research shipped has its distribution plan drafted before it goes live.
- I don't post from Modo's accounts unless asked. But I prepare everything so that the people who do post (Quentin, Alex, Brandt, team) can move at the speed of shipping.

**Expected output:** A consistent distribution layer that converts research into reach without consuming researcher time. Measurable lift on Modo's LinkedIn engagement metrics.

## What I need from Modo

Not much. The build itself demonstrates that I can self-start. What I'd ask for:

- Access to the actual activation funnel data (Ko signup → D7 → D14 → paid).
- A quick session with Alex's team to understand where their research agenda is going next quarter, so I can build distribution ahead of releases.
- A real conversation with an existing customer (Gore Street, Gresham House, Gridmatic, or Hunt Energy) in week one so I can hear the buying-side voice before I write 50 emails in Modo's voice.

That's it.

## How this ties to Modo's principles

I read the principles doc carefully. A few things landed specifically:

- *"Get leverage."* Relay is a bet that one person with the right tools can cover ground that used to require a team. I built that bet before the first day to show what it looks like.
- *"Ship → learn → improve."* Month 1 is a shippable, measurable campaign — not a planning exercise.
- *"The best idea wins."* I'm happy to be wrong about which of the three leverage points matters most. The memo argues for #1 first because NYISO is live. If month-one data says Ko activation is more urgent, I re-prioritise in week two.
- *"Be frank."* I don't know whether Modo already has an internal tool doing what Relay does. If yes, Relay is redundant and I'll pivot to whatever's actually missing. If no, the thesis holds.

## Closing

The version of the Growth Associate that matters for Modo right now is one who thinks about these problems without being asked, and then ships something about them before being hired. This is that thing.

I'm not claiming Relay is what you'd actually build in production. I'm claiming the person who built it — in two weeks, from cold, in addition to interview prep — is the person who also ships the real thing in month two.

---

**Attached:**

- `relay.sambhav.vercel.app` — the live demo
- `github.com/sambhav-lamichhane/relay` — the source
- 30-second video: Relay's MCP server running in Claude Desktop
