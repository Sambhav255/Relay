import { ArrowRight, Lightbulb, Mic } from "lucide-react";
import Link from "next/link";
import { RowActionButton } from "../../components/playbook/RowActionButton";
import { ArchetypeBadge, ScoreBadge, SourceChip, StateDot } from "../../components/ui";
import { getTopAccounts } from "../../lib/playbookData";

const linkedinAngles = [
  {
    id: "A",
    title: "The numbers that make NYISO interesting",
    body: "TB4 spreads in NYISO start at $50k/MW-year and hold above $50k through 2049. That's 24 years of stable arbitrage. The real question isn't whether the market opportunity exists — it's whether stacked revenues (arbitrage + capacity + ISC) pencil after losses, degradation, and imperfect dispatch. Our Q1 2026 forecast walks through all three layers by zone and duration.",
    cta: "Read the Q1 2026 outlook",
    source: {
      label: "modoenergy.com",
      url: "https://modoenergy.com/research/en/nyiso-q1-2026-market-outlook-bess",
      state: "live" as const,
    },
  },
  {
    id: "B",
    title: "What most people miss about NYISO",
    body: "In March 2026, upstate reference prices rose 29–43% YoY. But REAPs held flat. The surge was in real-time — Capital zone RT TB4 hit $267/MW-day, up 34%. Batteries optimising against day-ahead reference prices systematically underearned. If you're an ISC participant, your strategy has to account for this gap.",
    cta: "See the March benchmark",
    source: {
      label: "modoenergy.com",
      url: "https://modoenergy.com/research/en/nyiso-bess-march-2026-reference-price",
      state: "live" as const,
    },
  },
  {
    id: "C",
    title: "For the operators — how NYISO differs from ERCOT",
    body: "ERCOT buildout crossed 15 GW in Q1 2026. NYISO sits at roughly a tenth of that. But NYISO has something ERCOT doesn't: a state-backed contracted revenue mechanism (ISC) that underwrites bankability. Different markets, different playbooks. We cover both; the mental models don't transfer cleanly.",
    cta: "Q1 ERCOT outlook",
    source: {
      label: "modoenergy.com",
      url: "https://modoenergy.com/research/en/ercot-bess-buildout-15-gw-q1-2026-engie-tesla-constellation",
      state: "live" as const,
    },
  },
];

function firstSentence(text: string): string {
  const sentence = text.split(".")[0]?.trim() ?? "";
  return sentence ? `${sentence}.` : text;
}

export default async function PlaybookPage() {
  const topAccounts = await getTopAccounts("NYISO", 10);

  return (
    <main style={{ maxWidth: 1280, margin: "0 auto", padding: "32px 32px 80px" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 14, fontSize: 12 }}>
        <span className="mono" style={{ color: "var(--text-muted)" }}>
          relay
        </span>
        <span style={{ color: "var(--text-muted)" }}>/</span>
        <span className="mono" style={{ color: "var(--text-muted)" }}>
          launch-playbook
        </span>
        <span style={{ color: "var(--text-muted)" }}>/</span>
        <span className="mono" style={{ color: "var(--text)" }}>
          nyiso
        </span>
      </div>

      <header style={{ marginBottom: 36 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 24, marginBottom: 10 }}>
          <h1 style={{ margin: 0, fontSize: 30, fontWeight: 700, letterSpacing: "-0.02em" }}>Launch Playbook</h1>
          <StateDot state="cached" />
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
          <span className="mono" style={{ fontSize: 13, color: "var(--text)", fontWeight: 500 }}>
            NYISO
          </span>
          <span style={{ color: "var(--text-muted)" }}>·</span>
          <span style={{ fontSize: 14, color: "var(--text-sec)" }}>launched</span>
          <span className="mono" style={{ fontSize: 13, color: "var(--text)", fontWeight: 500 }}>
            7 Apr 2026
          </span>
        </div>
        <p style={{ margin: 0, fontSize: 13, color: "var(--text-muted)", lineHeight: 1.55, maxWidth: 820 }}>
          Week-one plan for a Growth Associate, generated from public signals, Modo&apos;s published research, and the
          fit scoring model.
        </p>
      </header>

      <section style={{ marginBottom: 44 }}>
        <header
          style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", marginBottom: 14, gap: 16 }}
        >
          <div className="overline">Top 10 accounts to reach</div>
          <span className="mono" style={{ fontSize: 11, color: "var(--text-muted)" }}>
            ranked by fit score
          </span>
        </header>

        <div
          style={{
            border: "1px solid var(--border)",
            borderRadius: "var(--radius-card)",
            background: "var(--bg)",
            overflow: "hidden",
          }}
        >
          {topAccounts.map((row, index) => (
            <div
              key={row.account.id}
              style={{
                display: "grid",
                gridTemplateColumns: "32px 1.2fr 110px 1fr 140px",
                gap: 18,
                padding: "14px 20px",
                borderBottom: index < topAccounts.length - 1 ? "1px solid var(--border)" : "none",
                alignItems: "center",
              }}
            >
              <div className="mono" style={{ fontSize: 12, color: "var(--text-muted)", fontWeight: 500 }}>
                {String(index + 1).padStart(2, "0")}
              </div>
              <div>
                <div style={{ fontSize: 14, fontWeight: 600, letterSpacing: "-0.005em", marginBottom: 4 }}>
                  {row.account.name}
                </div>
                <ArchetypeBadge kind={row.score.archetype} />
              </div>
              <div>
                <ScoreBadge value={row.score.overall} size="md" />
              </div>
              <div style={{ fontSize: 12, color: "var(--text-sec)", lineHeight: 1.5 }}>
                {firstSentence(row.score.rationale)}
              </div>
              <div style={{ display: "flex", justifyContent: "flex-end" }}>
                <RowActionButton accountId={row.account.id} />
              </div>
            </div>
          ))}
        </div>

        <p style={{ margin: "12px 2px 0", fontSize: 12, color: "var(--text-muted)", lineHeight: 1.55, maxWidth: 860 }}>
          Ranked by a deterministic four-component formula (market presence · portfolio size · recent activity · Modo
          relevance). LLM writes rationale, doesn&apos;t set numbers.{" "}
          <a href="#scoring" style={{ color: "var(--green-dark)", textDecoration: "none", fontWeight: 500 }}>
            See scoring methodology.
          </a>
        </p>
      </section>

      <section style={{ marginBottom: 44 }}>
        <header style={{ marginBottom: 14, display: "flex", alignItems: "center", gap: 12 }}>
          <div className="overline">Three LinkedIn angles for the launch</div>
          <div style={{ flex: 1, height: 1, background: "var(--border)" }} />
        </header>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16 }}>
          {linkedinAngles.map((angle) => (
            <article
              key={angle.id}
              style={{
                border: "1px solid var(--border)",
                borderRadius: "var(--radius-card)",
                background: "var(--bg)",
                padding: 22,
              }}
            >
              <div className="mono" style={{ fontSize: 11, color: "var(--text-muted)", marginBottom: 10 }}>
                Angle {angle.id}
              </div>
              <h3
                style={{
                  margin: "0 0 10px",
                  fontSize: 15,
                  fontWeight: 600,
                  lineHeight: 1.35,
                }}
              >
                {angle.title}
              </h3>
              <p style={{ margin: "0 0 16px", fontSize: 13, color: "var(--text-sec)", lineHeight: 1.6 }}>{angle.body}</p>
              <a
                href={angle.source.url}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 5,
                  color: "var(--green)",
                  fontSize: 12,
                  fontWeight: 500,
                  textDecoration: "none",
                  marginBottom: 12,
                }}
                target="_blank"
                rel="noreferrer"
              >
                {angle.cta} <ArrowRight size={13} strokeWidth={1.5} />
              </a>
              <div>
                <SourceChip url={angle.source.url} label={angle.source.label} state={angle.source.state} />
              </div>
            </article>
          ))}
        </div>
      </section>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24, alignItems: "start" }}>
        <section>
          <header style={{ marginBottom: 14 }}>
            <div className="overline" style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
              <Mic size={11} stroke="var(--text-muted)" strokeWidth={1.5} />
              PODCAST GUEST PITCH
            </div>
          </header>
          <div
            style={{ border: "1px solid var(--border)", borderRadius: "var(--radius-card)", background: "var(--bg)", padding: "24px 22px" }}
          >
            <div style={{ marginBottom: 20 }}>
              <div className="overline" style={{ marginBottom: 6 }}>
                GUEST
              </div>
              <div style={{ fontSize: 14, fontWeight: 600 }}>
                Sarah Williams, VP of Originations at Key Capture Energy
              </div>
            </div>
            <div style={{ marginBottom: 22 }}>
              <div className="overline" style={{ marginBottom: 6 }}>
                HOOK
              </div>
              <p style={{ margin: 0, fontSize: 13, color: "var(--text-sec)", lineHeight: 1.6 }}>
                Storage-only developers are uniquely exposed to the gap between reference price mechanisms and real-time
                volatility. Key Capture has projects in both NYISO and ERCOT at scale — what does their bid strategy
                look like when one market is contracted and the other is merchant?
              </p>
            </div>
            <div>
              <div className="overline" style={{ marginBottom: 10 }}>
                CONVERSATION ARCS
              </div>
              <ol style={{ margin: 0, paddingLeft: 18, fontSize: 13, color: "var(--text-sec)", lineHeight: 1.7 }}>
                <li>How Key Capture decides NYISO vs. ERCOT for new queue positions</li>
                <li>Practical risks of ISC strike price design as developers see them</li>
                <li>Where the financing market is tightest for 4-hour vs 8-hour systems</li>
              </ol>
            </div>
          </div>
        </section>

        <section>
          <header style={{ marginBottom: 14 }}>
            <div className="overline" style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
              <Lightbulb size={11} stroke="var(--text-muted)" strokeWidth={1.5} />
              RESEARCH QUESTION FOR ALEX&apos;S TEAM
            </div>
          </header>
          <div
            style={{ border: "1px solid var(--border)", borderRadius: "var(--radius-card)", background: "var(--bg)", padding: "24px 22px" }}
          >
            <h3 style={{ margin: "0 0 12px", fontSize: 14, fontWeight: 600, lineHeight: 1.4 }}>
              How well-correlated are NYSERDA ISC strike prices with realised market reference prices?
            </h3>
            <p style={{ margin: "0 0 16px", fontSize: 13, color: "var(--text-sec)", lineHeight: 1.6 }}>
              Modo has published the forecast model, the March benchmark, and the strike-price methodology overview.
              What&apos;s missing is a post-hoc look at ISC Round 1 and 2 winners — did they pick zones and durations
              that outperformed the reference? If yes, that&apos;s a story about well-priced ISC. If no, the program is
              subsidising marginal assets. Either answer is a report worth writing.
            </p>
            <div
              style={{
                background: "var(--green-soft)",
                padding: "10px 14px",
                borderRadius: 4,
                fontSize: 12,
                color: "var(--green-dark)",
                marginBottom: 16,
              }}
            >
              Gap identified: Modo covers mechanisms separately, competitors are silent on this question.
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
              <SourceChip
                url="https://modoenergy.com/research/en/nyiso-q1-2026-market-outlook-bess"
                label="modoenergy.com"
                state="live"
              />
              <SourceChip
                url="https://modoenergy.com/research/en/nyiso-bess-march-2026-reference-price"
                label="modoenergy.com"
                state="live"
              />
            </div>
          </div>
        </section>
      </div>

      <footer
        style={{
          marginTop: 48,
          padding: "20px 0 32px",
          borderTop: "1px solid var(--border)",
          display: "flex",
          alignItems: "center",
          gap: 20,
          fontSize: 11,
          color: "var(--text-muted)",
          flexWrap: "wrap",
        }}
      >
        <div className="mono">relay / launch-playbook / nyiso · generated 2026-04-22</div>
        <div style={{ flex: 1 }} />
        <Link href="#" style={{ color: "var(--text-sec)", textDecoration: "none" }}>
          Design system
        </Link>
        <Link href="/pulse" style={{ color: "var(--text-sec)", textDecoration: "none" }}>
          Market Pulse
        </Link>
        <Link href="/radar" style={{ color: "var(--text-sec)", textDecoration: "none" }}>
          Account Radar
        </Link>
      </footer>
    </main>
  );
}
