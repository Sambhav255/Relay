"use client";

import { Copy, RefreshCw, Sparkles } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { SourceChip } from "../ui";

export type DraftOutreachAngle = "launch_announcement" | "signal_follow_up" | "research_hook" | "peer_proof";

export interface OutreachEditorProps {
  accountName: string;
}

interface DraftCitation {
  label: string;
  url: string;
}

interface DraftOutput {
  subject: string;
  body: string;
  citations: DraftCitation[];
}

const ANGLES: Array<{ id: DraftOutreachAngle; label: string }> = [
  { id: "launch_announcement", label: "Launch announcement" },
  { id: "signal_follow_up", label: "Signal follow-up" },
  { id: "research_hook", label: "Research hook" },
  { id: "peer_proof", label: "Peer proof" },
];

function buildDraft(accountName: string, angle: DraftOutreachAngle): DraftOutput {
  if (angle === "signal_follow_up") {
    return {
      subject: `${accountName}: quick follow-up on your latest NYISO signal`,
      body: `Saw the latest NYISO signal tied to ${accountName} and wanted to share one benchmark we think is relevant.

Capital zone RT TB4 reached $267/MW-day in March while REAPs stayed flat. In practice, teams anchored on day-ahead references are leaving value on the table.

If useful, I can send the two-page zone breakdown we use with storage-only developers this week.

Open to a short call next Tuesday?`,
      citations: [
        { label: "NYISO March benchmark", url: "https://modoenergy.com/research/en/nyiso-bess-march-2026-reference-price" },
        { label: "NYISO queue data", url: "https://www.nyiso.com/interconnections" },
      ],
    };
  }

  if (angle === "research_hook") {
    return {
      subject: `One NYISO chart for ${accountName}`,
      body: `Our Q1 NYISO forecast just shipped, and one chart looked directly relevant to ${accountName}.

TB4 spreads start around $50k/MW-year, trough near 2030, and recover through the 2040s. For teams planning around queue timing, that shape changes project economics more than most headline averages suggest.

Happy to send the zone-by-zone view we used and get your take on where it over- or under-shoots.

Would a 15-minute review be useful this week?`,
      citations: [
        { label: "NYISO Market Outlook Report - Q1 2026", url: "https://modoenergy.com/research/en/nyiso-q1-2026-market-outlook-bess" },
      ],
    };
  }

  if (angle === "peer_proof") {
    return {
      subject: `How peer operators are using benchmarks before NYISO bids`,
      body: `Several storage teams now run weekly benchmark checks before final bid assumptions are locked.

The reason is straightforward: reference-price convergence and real-time volatility are moving faster than most quarterly planning cycles.

For ${accountName}, the same workflow could be useful on queue and financing conversations where assumptions need to be defensible externally.

If useful, I can share the short framework and examples we use with similar teams.`,
      citations: [
        { label: "Modo benchmark framework", url: "https://modoenergy.com/research/en/nyiso-q1-2026-market-outlook-bess" },
        { label: "Reference price convergence context", url: "https://modoenergy.com/research/en/nyiso-bess-march-2026-reference-price" },
      ],
    };
  }

  return {
    subject: `NYISO launch note for ${accountName}`,
    body: `We launched NYISO coverage this month and wanted to share the first view with ${accountName}.

The market signal density is increasing, especially in storage-led developments, and we're now seeing actionable divergence between day-ahead assumptions and realized real-time outcomes.

If you want, I can send the one-page summary we use for commercial teams and get quick feedback on what would make it more useful for your workflow.

Would a short walkthrough be helpful?`,
    citations: [
      { label: "NYISO launch coverage", url: "https://modoenergy.com/research/en/nyiso-q1-2026-market-outlook-bess" },
      { label: "Recent NYISO signals", url: "https://www.nyiso.com/interconnections" },
    ],
  };
}

/**
 * Interactive outreach draft panel with angle switching and local stub generation.
 */
export function OutreachEditor({ accountName }: OutreachEditorProps) {
  const [angle, setAngle] = useState<DraftOutreachAngle>("launch_announcement");
  const [regenNonce, setRegenNonce] = useState(0);
  const [isGenerating, setIsGenerating] = useState(true);
  const [draft, setDraft] = useState<DraftOutput>(() => buildDraft(accountName, "launch_announcement"));
  const [copyLabel, setCopyLabel] = useState("Copy");

  useEffect(() => {
    setIsGenerating(true);
    const timeout = window.setTimeout(() => {
      setDraft(buildDraft(accountName, angle));
      setIsGenerating(false);
    }, 700);

    return () => window.clearTimeout(timeout);
  }, [accountName, angle, regenNonce]);

  const wordCount = useMemo(() => draft.body.trim().split(/\s+/).filter(Boolean).length, [draft.body]);

  const onCopy = async () => {
    try {
      await navigator.clipboard.writeText(`Subject: ${draft.subject}\n\n${draft.body}`);
      setCopyLabel("Copied");
      window.setTimeout(() => setCopyLabel("Copy"), 1400);
    } catch (error) {
      setCopyLabel("Copy failed");
      window.setTimeout(() => setCopyLabel("Copy"), 1400);
      throw error;
    }
  };

  return (
    <section>
      <header style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", marginBottom: 12 }}>
        <div className="overline">DRAFT OUTREACH</div>
        <span className="mono" style={{ fontSize: 11, color: "var(--text-muted)" }}>
          Groq · llama-3.3-70b-versatile
        </span>
      </header>

      <div style={{ display: "flex", gap: 6, marginBottom: 14, flexWrap: "wrap" }}>
        {ANGLES.map((item) => {
          const active = item.id === angle;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setAngle(item.id)}
              style={{
                border: `1px solid ${active ? "#BFE9CF" : "var(--border)"}`,
                background: active ? "var(--green-soft)" : "var(--bg)",
                color: active ? "var(--green-dark)" : "var(--text-sec)",
                borderRadius: "var(--radius-pill)",
                padding: "6px 12px",
                fontFamily: "inherit",
                fontSize: 12.5,
                fontWeight: active ? 600 : 500,
                cursor: "pointer",
                letterSpacing: "-0.005em",
              }}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      <div style={{ border: "1px solid var(--border)", borderRadius: "var(--radius-card)", overflow: "hidden", background: "var(--bg)" }}>
        {isGenerating ? (
          <div
            style={{
              border: "1px dashed var(--border-med)",
              margin: 16,
              borderRadius: "var(--radius-card)",
              padding: "40px 20px",
              textAlign: "center",
              color: "var(--text-sec)",
            }}
          >
            <div style={{ display: "inline-flex", alignItems: "center", gap: 8, fontSize: 13.5, fontWeight: 500 }}>
              <Sparkles size={15} strokeWidth={1.5} />
              Drafting via Groq · llama-3.3-70b-versatile...
            </div>
          </div>
        ) : (
          <>
            <div style={{ borderBottom: "1px solid var(--border)", background: "var(--bg-soft)", padding: "12px 20px", display: "flex", gap: 14 }}>
              <div className="overline">SUBJECT</div>
              <div style={{ fontSize: 14, fontWeight: 600, letterSpacing: "-0.005em" }}>{draft.subject}</div>
            </div>

            <div style={{ padding: "20px 24px", fontSize: 13.5, lineHeight: 1.7, whiteSpace: "pre-wrap", color: "var(--text)" }}>{draft.body}</div>

            <div
              style={{
                borderTop: "1px solid var(--border)",
                background: "var(--bg-soft)",
                padding: "12px 20px",
                display: "flex",
                alignItems: "center",
                gap: 10,
                flexWrap: "wrap",
              }}
            >
              <div className="overline">GROUNDED IN</div>
              {draft.citations.map((citation) => (
                <SourceChip key={citation.url} url={citation.url} label={citation.label} state="live" />
              ))}
            </div>

            <div style={{ borderTop: "1px solid var(--border)", padding: "12px 16px", display: "flex", alignItems: "center", gap: 8 }}>
              <button
                type="button"
                onClick={onCopy}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 6,
                  border: "1px solid var(--border)",
                  background: "var(--bg)",
                  color: "var(--text)",
                  borderRadius: "var(--radius-card)",
                  padding: "6px 10px",
                  fontFamily: "inherit",
                  fontSize: 12.5,
                  fontWeight: 500,
                  cursor: "pointer",
                }}
              >
                <Copy size={12} strokeWidth={1.5} />
                {copyLabel}
              </button>
              <button
                type="button"
                onClick={() => setRegenNonce((current) => current + 1)}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 6,
                  border: "1px solid var(--border)",
                  background: "var(--bg)",
                  color: "var(--text)",
                  borderRadius: "var(--radius-card)",
                  padding: "6px 10px",
                  fontFamily: "inherit",
                  fontSize: 12.5,
                  fontWeight: 500,
                  cursor: "pointer",
                }}
              >
                <RefreshCw size={12} strokeWidth={1.5} />
                Regenerate
              </button>
              <span style={{ marginLeft: "auto" }} className="mono">
                <span style={{ fontSize: 11, color: "var(--text-muted)" }}>{wordCount} words</span>
              </span>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
