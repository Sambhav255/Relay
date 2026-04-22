export type StatusPillStatus = "Operational" | "Construction" | "Queue" | "Planned";

export interface StatusPillProps {
  status: StatusPillStatus;
}

/**
 * StatusPill primitive for asset lifecycle status.
 * Ported from Status pill in `docs/design-reference/Relay_Design_System.html` (03 · Components).
 */
export function StatusPill({ status }: StatusPillProps) {
  const cfg =
    status === "Operational"
      ? { dot: "var(--green)", fg: "var(--green-dark)" }
      : status === "Construction"
        ? { dot: "var(--amber)", fg: "#8A5A14" }
        : status === "Queue"
          ? { dot: "var(--text-muted)", fg: "var(--text-sec)" }
          : { dot: "var(--border-med)", fg: "var(--text-muted)" };

  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 6,
        padding: "3px 9px 3px 8px",
        borderRadius: "var(--radius-pill)",
        border: "1px solid var(--border)",
        background: "var(--bg)",
        fontSize: 12,
        fontWeight: 500,
        color: cfg.fg,
      }}
    >
      <span style={{ width: 6, height: 6, borderRadius: "50%", background: cfg.dot }} />
      {status}
    </span>
  );
}
