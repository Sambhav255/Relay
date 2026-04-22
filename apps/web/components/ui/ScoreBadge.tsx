export type ScoreBadgeSize = "sm" | "md";

export interface ScoreBadgeProps {
  value: number;
  size?: ScoreBadgeSize;
}

/**
 * ScoreBadge primitive for 0-100 fit scoring display.
 * Ported from Score badge in `docs/design-reference/Relay_Design_System.html` (03 · Components).
 */
export function ScoreBadge({ value, size = "md" }: ScoreBadgeProps) {
  const clamped = Math.max(0, Math.min(100, value));

  let bg: string;
  let fg: string;
  let border: string;

  if (clamped >= 75) {
    bg = "#E8F8EF";
    fg = "#168449";
    border = "#BFE9CF";
  } else if (clamped >= 50) {
    bg = "#FDF4E6";
    fg = "#8A5A14";
    border = "#F1D9A6";
  } else {
    bg = "#FBEBEB";
    fg = "#8B2E2E";
    border = "#EBC4C4";
  }

  const padding = size === "sm" ? "2px 8px 2px 8px" : "3px 10px 3px 10px";
  const fontSize = size === "sm" ? 12 : 13;
  const suffixFontSize = 10;

  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "baseline",
        gap: 2,
        padding,
        borderRadius: "var(--radius-pill)",
        background: bg,
        color: fg,
        border: `1px solid ${border}`,
        fontFamily: "var(--font-mono), ui-monospace, monospace",
        fontVariantNumeric: "tabular-nums",
        fontSize,
        fontWeight: 600,
        letterSpacing: "-0.01em",
      }}
    >
      {clamped}
      <span style={{ fontSize: suffixFontSize, fontWeight: 500, opacity: 0.65 }}>/100</span>
    </span>
  );
}
