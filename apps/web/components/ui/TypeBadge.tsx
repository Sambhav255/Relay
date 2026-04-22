export interface TypeBadgeProps {
  label: string;
}

/**
 * TypeBadge primitive for categorical signal labels.
 * Ported from Type badge in `docs/design-reference/Relay_Design_System.html` (03 · Components).
 */
export function TypeBadge({ label }: TypeBadgeProps) {
  return (
    <span
      style={{
        display: "inline-flex",
        padding: "3px 7px",
        border: "1px solid var(--border)",
        background: "var(--bg-soft)",
        color: "var(--text-sec)",
        borderRadius: 3,
        fontSize: 10,
        fontWeight: 600,
        letterSpacing: "0.08em",
        textTransform: "uppercase",
      }}
    >
      {label}
    </span>
  );
}
