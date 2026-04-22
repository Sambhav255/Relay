import { loadSeedContent, loadSeedSignals } from "@relay/data";
import type { Article, MarketSignal } from "@relay/types";
import { EditorialFooter } from "../../components/layout/EditorialFooter";
import { SourceChip, StateDot, TypeBadge } from "../../components/ui";

function signalTypeLabel(type: MarketSignal["type"]): string {
  if (type === "queue_update") {
    return "QUEUE";
  }
  if (type === "cod_announcement") {
    return "COD";
  }
  if (type === "press_release") {
    return "PRESS";
  }
  if (type === "regulatory") {
    return "REGULATORY";
  }
  return "FINANCING";
}

function sourceHost(url: string): string {
  try {
    const host = new URL(url).hostname;
    return host.replace(/^www\./, "");
  } catch {
    return url;
  }
}

function articleSourceLabel(source: Article["source"]): string {
  if (source === "modo") {
    return "MODO";
  }
  if (source === "aurora") {
    return "AURORA";
  }
  return "LCP DELTA";
}

function formatSignalDate(raw: string): string {
  return raw.slice(0, 10);
}

function formatCapacity(signal: MarketSignal): string | null {
  if (!signal.capacityMW || !signal.durationHr) {
    return null;
  }
  return `${signal.capacityMW} MW / ${signal.durationHr}h`;
}

interface MetricTileProps {
  label: string;
  value: string;
  context: string;
  showDelta?: boolean;
}

function MetricTile({ label, value, context, showDelta = false }: MetricTileProps) {
  return (
    <div style={{ padding: "24px 20px", minHeight: 142 }}>
      <div className="overline" style={{ marginBottom: 10 }}>
        {label}
      </div>
      <div className="mono" style={{ fontSize: 32, fontWeight: 600, lineHeight: 1.1, letterSpacing: "-0.015em" }}>
        {value}
      </div>
      <div className="mono" style={{ marginTop: 8, fontSize: 11, color: "var(--text-muted)" }}>
        {context}
      </div>
      {showDelta && (
        <div
          className="mono"
          style={{
            marginTop: 8,
            display: "inline-flex",
            fontSize: 11,
            color: "var(--green-dark)",
            background: "var(--green-soft)",
            borderRadius: "var(--radius-pill)",
            padding: "2px 7px",
            fontWeight: 500,
          }}
        >
          +34% YoY
        </div>
      )}
    </div>
  );
}

const THEMES = [
  {
    id: "01",
    title: "Upstate is catching up to NYC",
    body: "NYISO's 2025/26 CAFs lifted upstate capacity accreditation from 67% to 79%. Combined with 29–43% YoY reference price rises, the investment thesis has shifted meaningfully north of NYC in under six months.",
  },
  {
    id: "02",
    title: "Real-time captures what day-ahead misses",
    body: "Capital zone RT TB4 hit $267/MW-day in March, up 34% YoY. REAPs held flat. Batteries not optimising to real-time are systematically underearning — and that's not priced into most ISC bid models.",
  },
  {
    id: "03",
    title: "Storage-only developers are the active cohort",
    body: "Of the seven NYISO signals in the last 30 days, five come from storage-only developers. Generalists haven't shifted pipeline into NY yet; specialists already have.",
  },
] as const;

export default async function PulsePage() {
  const [allSignals, allContent] = await Promise.all([loadSeedSignals("NYISO"), loadSeedContent("all")]);
  const signals = allSignals.slice(0, 7);

  const modoContent = allContent
    .filter((article) => article.source === "modo")
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))
    .slice(0, 4);
  const auroraContent = allContent
    .filter((article) => article.source === "aurora")
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))
    .slice(0, 1);
  const lcpContent = allContent
    .filter((article) => article.source === "lcp_delta")
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))
    .slice(0, 1);
  const contentCards = [...modoContent, ...auroraContent, ...lcpContent].sort((a, b) =>
    b.publishedAt.localeCompare(a.publishedAt),
  );

  return (
    <main style={{ maxWidth: 1200, margin: "0 auto", padding: "28px 32px 80px" }}>
      <style>{`
        .pulse-signal-row:hover { background: var(--bg-soft); }
        .pulse-article-card { transition: border-color .15s ease; }
        .pulse-article-card:hover { border-color: var(--green) !important; }
        .pulse-filter-pill { display: inline-flex; cursor: pointer; transition: opacity .15s ease; }
        .pulse-filter-pill:hover { opacity: .72; }
      `}</style>

      <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 14, fontSize: 12 }}>
        <span className="mono" style={{ color: "var(--text-muted)" }}>
          relay
        </span>
        <span style={{ color: "var(--text-muted)" }}>/</span>
        <span className="mono" style={{ color: "var(--text-muted)" }}>
          market-pulse
        </span>
        <span style={{ color: "var(--text-muted)" }}>/</span>
        <span className="mono" style={{ color: "var(--text)" }}>
          nyiso
        </span>
      </div>

      <header style={{ marginBottom: 22 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 24, marginBottom: 10 }}>
          <h1 style={{ margin: 0, fontSize: 28, fontWeight: 700, letterSpacing: "-0.02em" }}>Market Pulse</h1>
          <StateDot state="cached" />
        </div>
        <p style={{ margin: 0, fontSize: 13, color: "var(--text-sec)", lineHeight: 1.55 }}>
          What happened in NYISO last week. Sources: NYISO queue · NYSERDA · FERC · public press · Modo research.
        </p>
      </header>

      <section
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(5, 1fr)",
          marginBottom: 34,
        }}
      >
        <div style={{ borderRight: "1px solid var(--border)" }}>
          <MetricTile label="SIGNALS CAPTURED" value="7" context="last 30d" />
        </div>
        <div style={{ borderRight: "1px solid var(--border)" }}>
          <MetricTile label="ZONES AFFECTED" value="4" context="/ 11 total" />
        </div>
        <div style={{ borderRight: "1px solid var(--border)" }}>
          <MetricTile label="NEW MW IN QUEUE" value="600" context="MW" />
        </div>
        <div style={{ borderRight: "1px solid var(--border)" }}>
          <MetricTile label="CAPITAL DEPLOYED" value="$150" context="M debt" />
        </div>
        <MetricTile label="CAPITAL ZONE RT TB4" value="267" context="$/MW-day" showDelta />
      </section>

      <div style={{ display: "grid", gridTemplateColumns: "1.4fr 1fr", gap: 32, alignItems: "start" }}>
        <section>
          <header
            style={{
              display: "flex",
              alignItems: "baseline",
              justifyContent: "space-between",
              borderBottom: "1px solid var(--border)",
              paddingBottom: 12,
              marginBottom: 10,
            }}
          >
            <div className="overline">SIGNALS · LAST 30 DAYS</div>
            <div className="mono" style={{ fontSize: 11, color: "var(--text-muted)" }}>
              {signals.length} / 7
            </div>
          </header>

          <div style={{ display: "flex", gap: 6, alignItems: "center", marginBottom: 12 }}>
            <span
              style={{
                display: "inline-flex",
                padding: "3px 7px",
                border: "1px solid var(--green)",
                background: "var(--green-soft)",
                color: "var(--green-dark)",
                borderRadius: 3,
                fontSize: 10,
                fontWeight: 600,
                letterSpacing: "0.08em",
                textTransform: "uppercase",
                cursor: "pointer",
              }}
            >
              ALL
            </span>
            {["QUEUE", "REGULATORY", "PRESS", "FINANCING", "COD"].map((label) => (
              <span key={label} className="pulse-filter-pill">
                <TypeBadge label={label} />
              </span>
            ))}
          </div>

          <div style={{ border: "1px solid var(--border)", borderRadius: "var(--radius-card)", background: "var(--bg)" }}>
            {signals.map((signal, index) => {
              const capacity = formatCapacity(signal);
              return (
                <article
                  key={signal.id}
                  className="pulse-signal-row"
                  style={{
                    padding: "16px 18px",
                    borderBottom: index < signals.length - 1 ? "1px solid var(--border)" : "none",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", marginBottom: 8 }}>
                    <TypeBadge label={signalTypeLabel(signal.type)} />
                    <span className="mono" style={{ fontSize: 11, color: "var(--text-muted)" }}>
                      ·
                    </span>
                    <span className="mono" style={{ fontSize: 11, color: "var(--text-muted)" }}>
                      {formatSignalDate(signal.occurredAt)}
                    </span>
                    {signal.zone && <span style={{ fontSize: 11, color: "var(--text-sec)" }}>{signal.zone}</span>}
                    {capacity && (
                      <span className="mono" style={{ fontSize: 11, color: "var(--text-sec)" }}>
                        {capacity}
                      </span>
                    )}
                  </div>

                  <h3 style={{ margin: "0 0 6px", fontSize: 14, fontWeight: 500, lineHeight: 1.45 }}>{signal.headline}</h3>
                  <p style={{ margin: "0 0 10px", fontSize: 13, color: "var(--text-sec)", lineHeight: 1.55 }}>{signal.summary}</p>

                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                      {signal.entities.map((entity) => (
                        <span
                          key={`${signal.id}-${entity.name}`}
                          style={{
                            display: "inline-flex",
                            alignItems: "center",
                            background: "var(--bg-soft)",
                            color: "var(--text)",
                            borderRadius: "var(--radius-pill)",
                            padding: "2px 7px",
                            fontSize: 11,
                            fontWeight: 500,
                          }}
                        >
                          {entity.name}
                        </span>
                      ))}
                    </div>
                    <div style={{ marginLeft: "auto" }}>
                      <SourceChip url={signal.sourceUrl} label={sourceHost(signal.sourceUrl)} state="live" />
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        <section>
          <header
            style={{
              display: "flex",
              alignItems: "baseline",
              justifyContent: "space-between",
              borderBottom: "1px solid var(--border)",
              paddingBottom: 12,
              marginBottom: 12,
              gap: 16,
            }}
          >
            <div className="overline">WHAT MODO & COMPETITORS SAID · 6</div>
            <div className="mono" style={{ fontSize: 11, color: "var(--text-muted)" }}>
              4 · MODO · 1 · AURORA · 1 · LCP
            </div>
          </header>

          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {contentCards.map((article) => (
              <a
                key={article.id}
                href={article.url}
                target="_blank"
                rel="noreferrer"
                className="pulse-article-card"
                style={{
                  display: "block",
                  textDecoration: "none",
                  border: "1px solid var(--border)",
                  borderLeft: `3px solid ${article.source === "modo" ? "var(--green)" : "var(--border-med)"}`,
                  borderRadius: "var(--radius-card)",
                  background: "var(--bg)",
                  padding: "16px 18px",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", marginBottom: 8 }}>
                  <span
                    className="overline"
                    style={{ color: article.source === "modo" ? "var(--green-dark)" : "var(--text-sec)", fontWeight: 700 }}
                  >
                    {articleSourceLabel(article.source)}
                  </span>
                  <span className="mono" style={{ fontSize: 11, color: "var(--text-muted)" }}>
                    ·
                  </span>
                  <span className="mono" style={{ fontSize: 11, color: "var(--text-muted)" }}>
                    {article.publishedAt}
                  </span>
                  {article.authorName && <span style={{ fontSize: 11, color: "var(--text-sec)" }}>{article.authorName}</span>}
                </div>
                <h3 style={{ margin: "0 0 6px", fontSize: 14, fontWeight: 600, lineHeight: 1.4, color: "var(--text)" }}>
                  {article.title}
                </h3>
                <p style={{ margin: 0, fontSize: 12.5, color: "var(--text-sec)", lineHeight: 1.55 }}>{article.summary}</p>
              </a>
            ))}
          </div>
        </section>
      </div>

      <section
        style={{
          marginTop: 48,
          background: "var(--bg-soft)",
          border: "1px solid var(--border)",
          borderRadius: "var(--radius-card)",
          padding: "28px 32px",
        }}
      >
        <header style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", marginBottom: 24, gap: 16 }}>
          <div className="overline">THEMES OF THE WEEK</div>
          <div className="mono" style={{ fontSize: 11, color: "var(--text-muted)" }}>
            WK 15 · 2026 · synthesised by Relay
          </div>
        </header>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 24 }}>
          {THEMES.map((theme) => (
            <article key={theme.id} style={{ display: "flex", gap: 12 }}>
              <div style={{ width: 2, background: "var(--green)", borderRadius: 1 }} />
              <div>
                <div className="mono" style={{ fontSize: 11, color: "var(--text-muted)", marginBottom: 6 }}>
                  {theme.id}
                </div>
                <h3 style={{ margin: "0 0 6px", fontSize: 14, fontWeight: 600 }}>{theme.title}</h3>
                <p style={{ margin: 0, fontSize: 13, color: "var(--text-sec)", lineHeight: 1.6 }}>{theme.body}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <EditorialFooter
        page="market-pulse"
        crossLinks={[
          { label: "Design system", href: "#" },
          { label: "Launch Playbook", href: "/playbook" },
          { label: "Account Radar", href: "/radar" },
        ]}
      />
    </main>
  );
}
