import { ExternalLink } from "lucide-react";

export type SourceChipState = "live" | "cached" | "seed";

export interface SourceChipProps {
  url: string;
  label: string;
  state?: SourceChipState;
}

/**
 * SourceChip primitive for citation/source links.
 * Ported from Source chip in `docs/design-reference/Relay_Design_System.html` (03 · Components).
 */
export function SourceChip({ url, label, state = "live" }: SourceChipProps) {
  const dotColor =
    state === "live" ? "var(--green)" : state === "cached" ? "var(--amber)" : "var(--text-muted)";

  return (
    <a
      href={url}
      target="_blank"
      rel="noreferrer"
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 6,
        padding: "4px 9px 4px 10px",
        border: "1px solid var(--border-med)",
        borderRadius: "var(--radius-pill)",
        background: "var(--bg)",
        fontSize: 12.5,
        fontWeight: 500,
        color: "var(--text)",
        textDecoration: "none",
        lineHeight: 1.5,
        fontFamily: "var(--font-mono), ui-monospace, monospace",
      }}
    >
      <span
        style={{
          width: 5,
          height: 5,
          borderRadius: "50%",
          background: dotColor,
          flexShrink: 0,
        }}
      />
      {label}
      <ExternalLink size={11} color="var(--text-muted)" strokeWidth={1.5} />
    </a>
  );
}
