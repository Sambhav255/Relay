import { ExternalLink } from "lucide-react";
import { useMemo } from "react";
import type { CuratedAccount, FitScore, MarketSignal } from "@relay/types";
import { ArchetypeBadge, ScoreBadge, SourceChip, StateDot, StatusPill } from "../ui";
import { OutreachEditor } from "./OutreachEditor";
import type { RadarArchetype } from "./AccountList";

interface DetailPanelProps {
  account: CuratedAccount;
  fitScore: FitScore | null;
  signals: MarketSignal[];
}

function ArchetypeLabel({ archetype }: { archetype: RadarArchetype }) {
  if (archetype === "offtaker") {
    return (
      <span
        style={{
          display: "inline-flex",
          alignItems: "center",
          padding: "4px 10px",
          borderRadius: "var(--radius-pill)",
          background: "#EEF0F4",
          color: "var(--text-sec)",
          fontSize: 12,
          fontWeight: 600,
          letterSpacing: "-0.005em",
          border: "1px solid var(--border-med)",
        }}
      >
        OFFTAKER
      </span>
    );
  }

  return <ArchetypeBadge kind={archetype} />;
}

function componentColor(value: number): string {
  if (value >= 20) {
    return "var(--green)";
  }
  if (value >= 12) {
    return "var(--amber)";
  }
  return "var(--border-med)";
}

function mapStatus(status: "operational" | "construction" | "queue" | "planned") {
  if (status === "operational") {
    return "Operational";
  }
  if (status === "construction") {
    return "Construction";
  }
  if (status === "queue") {
    return "Queue";
  }
  return "Planned";
}

/**
 * Main account detail panel for selected sidebar account.
 */
export function DetailPanel({ account, fitScore, signals }: DetailPanelProps) {
  const score = fitScore?.overall ?? 0;

  const recentSignals = useMemo(() => {
    return signals
      .filter((signal) => signal.entities.some((entity) => entity.name === account.name))
      .sort((a, b) => b.occurredAt.localeCompare(a.occurredAt))
      .slice(0, 3);
  }, [account.name, signals]);

  return (
    <div style={{ flex: 1, overflowY: "auto", background: "var(--bg)" }}>
      <div style={{ maxWidth: 1060, padding: "28px 36px 48px" }}>
        <header
          style={{
            position: "sticky",
            top: 0,
            zIndex: 10,
            background: "var(--bg)",
            paddingBottom: 16,
            borderBottom: "1px solid var(--border)",
            marginBottom: 20,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16, marginBottom: 10 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 14, flexWrap: "wrap" }}>
              <h1 style={{ margin: 0, fontSize: 26, fontWeight: 700, letterSpacing: "-0.01em" }}>{account.name}</h1>
              <ArchetypeLabel archetype={account.archetype as RadarArchetype} />
              <ScoreBadge value={score} />
            </div>
            <StateDot state="cached" />
          </div>

          <p style={{ margin: "0 0 10px", fontSize: 13, color: "var(--text-sec)", lineHeight: 1.55, maxWidth: 760 }}>
            {account.description}
          </p>
          {account.website && (
            <a
              href={account.website}
              target="_blank"
              rel="noreferrer"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 5,
                color: "var(--green-dark)",
                fontFamily: "var(--font-mono), ui-monospace, monospace",
                fontSize: 12.5,
                fontWeight: 500,
                textDecoration: "none",
              }}
            >
              {account.website.replace(/^https?:\/\//, "")}
              <ExternalLink size={11} strokeWidth={1.5} />
            </a>
          )}
        </header>

        <div style={{ display: "flex", flexDirection: "column", gap: 28 }}>
          <section style={{ border: "1px solid var(--border)", borderRadius: "var(--radius-card)", background: "var(--bg)", padding: 24 }}>
            <header style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
              <div className="overline">FIT SCORE</div>
              <div className="mono" style={{ display: "flex", alignItems: "baseline", gap: 4, fontWeight: 600 }}>
                <span style={{ fontSize: 28, lineHeight: 1 }}>{score}</span>
                <span style={{ fontSize: 13, color: "var(--text-muted)" }}>/100</span>
              </div>
            </header>

            {fitScore ? (
              <>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 20 }}>
                  {[
                    { label: "Market presence", key: "marketPresence", value: fitScore.components.marketPresence },
                    { label: "Portfolio size", key: "portfolioSize", value: fitScore.components.portfolioSize },
                    { label: "Recent activity", key: "recentActivity", value: fitScore.components.recentActivity },
                    { label: "Modo relevance", key: "modoRelevance", value: fitScore.components.modoRelevance },
                  ].map((component) => (
                    <div key={component.key}>
                      <div style={{ marginBottom: 4, fontSize: 12, color: "var(--text-sec)", fontWeight: 600 }}>{component.label}</div>
                      <div className="mono" style={{ marginBottom: 8, display: "flex", alignItems: "baseline", gap: 3 }}>
                        <span style={{ fontSize: 24, fontWeight: 600, lineHeight: 1 }}>{component.value}</span>
                        <span style={{ fontSize: 12, color: "var(--text-muted)" }}>/25</span>
                      </div>
                      <div style={{ height: 3, background: "var(--border)", borderRadius: 2, overflow: "hidden", marginBottom: 8 }}>
                        <div style={{ width: `${(component.value / 25) * 100}%`, height: "100%", background: componentColor(component.value) }} />
                      </div>
                      <div style={{ fontSize: 10.5, color: "var(--text-muted)", lineHeight: 1.4 }}>
                        {component.key === "marketPresence" && "Operational / queue / intent / none"}
                        {component.key === "portfolioSize" && "Log-scaled on total MW"}
                        {component.key === "recentActivity" && "Signals in last 90 days"}
                        {component.key === "modoRelevance" && "ICP archetype alignment"}
                      </div>
                    </div>
                  ))}
                </div>

                <div style={{ marginTop: 18, paddingTop: 18, borderTop: "1px solid var(--border)", fontSize: 13, color: "var(--text-sec)", lineHeight: 1.6 }}>
                  {fitScore.rationale}
                </div>
              </>
            ) : (
              <div style={{ fontSize: 13, color: "var(--text-sec)" }}>No deterministic fit score available yet for this account.</div>
            )}
          </section>

          <section>
            <header style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", marginBottom: 12 }}>
              <div className="overline">EVIDENCE · {fitScore?.evidence.length ?? recentSignals.length}</div>
              <span className="mono" style={{ fontSize: 11, color: "var(--text-sec)" }}>
                All claims traceable
              </span>
            </header>

            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {fitScore && fitScore.evidence.length > 0 ? (
                fitScore.evidence.map((entry, index) => (
                  <div
                    key={`${entry.component}-${index}`}
                    style={{
                      border: "1px solid var(--border)",
                      borderRadius: "var(--radius-card)",
                      padding: "12px 16px",
                      display: "flex",
                      alignItems: "center",
                      gap: 14,
                    }}
                  >
                    <div className="overline" style={{ minWidth: 130, color: "var(--text-sec)" }}>
                      {entry.component}
                    </div>
                    <div style={{ flex: 1, fontSize: 13, lineHeight: 1.5 }}>{entry.claim}</div>
                    {entry.sourceUrl && <SourceChip url={entry.sourceUrl} label={entry.sourceUrl.replace(/^https?:\/\//, "")} state="live" />}
                  </div>
                ))
              ) : (
                recentSignals.map((signal) => (
                  <div
                    key={signal.id}
                    style={{
                      border: "1px solid var(--border)",
                      borderRadius: "var(--radius-card)",
                      padding: "12px 16px",
                      display: "flex",
                      alignItems: "center",
                      gap: 14,
                    }}
                  >
                    <div className="overline" style={{ minWidth: 130, color: "var(--text-sec)" }}>
                      recent signal
                    </div>
                    <div style={{ flex: 1, fontSize: 13, lineHeight: 1.5 }}>{signal.headline}</div>
                    <SourceChip url={signal.sourceUrl} label={signal.sourceUrl.replace(/^https?:\/\//, "")} state="live" />
                  </div>
                ))
              )}
            </div>
          </section>

          {account.knownAssets && account.knownAssets.length > 0 && (
            <section>
              <header style={{ marginBottom: 12 }} className="overline">
                KNOWN ASSETS · {account.knownAssets.length}
              </header>
              <div style={{ border: "1px solid var(--border)", borderRadius: "var(--radius-card)", overflow: "hidden" }}>
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "2fr 80px 90px 1.2fr 110px",
                    gap: 20,
                    padding: "10px 16px",
                    borderBottom: "1px solid var(--border)",
                    background: "var(--bg-soft)",
                  }}
                >
                  <div className="overline">Project</div>
                  <div className="overline" style={{ textAlign: "right" }}>
                    MW
                  </div>
                  <div className="overline" style={{ textAlign: "right" }}>
                    Duration
                  </div>
                  <div className="overline">Zone</div>
                  <div className="overline">Status</div>
                </div>
                {account.knownAssets.map((asset, index) => (
                  <div
                    key={`${asset.projectName}-${index}`}
                    style={{
                      display: "grid",
                      gridTemplateColumns: "2fr 80px 90px 1.2fr 110px",
                      gap: 20,
                      padding: "12px 16px",
                      borderBottom: index < account.knownAssets!.length - 1 ? "1px solid var(--border)" : "none",
                      alignItems: "center",
                      fontSize: 13.5,
                    }}
                  >
                    <div style={{ fontWeight: 500 }}>{asset.projectName}</div>
                    <div className="mono" style={{ textAlign: "right", fontWeight: 500 }}>
                      {asset.capacityMW}
                    </div>
                    <div className="mono" style={{ textAlign: "right", color: "var(--text-sec)" }}>
                      {asset.durationHr}h
                    </div>
                    <div style={{ color: "var(--text-sec)" }}>{asset.zone}</div>
                    <div>
                      <StatusPill status={mapStatus(asset.status)} />
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          <OutreachEditor accountName={account.name} />
        </div>
      </div>
    </div>
  );
}
