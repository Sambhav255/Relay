export type StateDotState = "live" | "cached" | "seed";

export interface StateDotProps {
  state: StateDotState;
}

/**
 * StateDot primitive for showing data freshness state.
 * Ported from Data-state dot in `docs/design-reference/Relay_Design_System.html` (03 · Components).
 */
export function StateDot({ state }: StateDotProps) {
  const cfg =
    state === "live"
      ? { color: "var(--green)", label: "Live", pulse: true }
      : state === "cached"
        ? { color: "var(--amber)", label: "Cached", pulse: false }
        : { color: "var(--text-muted)", label: "Seed", pulse: false };

  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 7 }}>
      <span
        style={{
          width: 8,
          height: 8,
          borderRadius: "50%",
          background: cfg.color,
          animation: cfg.pulse ? "pulse-dot 1.8s infinite" : "none",
        }}
      />
      <span className="overline" style={{ color: "var(--text-sec)" }}>
        {cfg.label}
      </span>
    </span>
  );
}
