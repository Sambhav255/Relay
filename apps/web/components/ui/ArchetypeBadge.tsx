export type ArchetypeBadgeKind = "developer" | "owner" | "financier" | "optimizer";

export interface ArchetypeBadgeProps {
  kind: ArchetypeBadgeKind;
}

/**
 * ArchetypeBadge primitive for company archetype classification.
 * Ported from Archetype badge in `docs/design-reference/Relay_Design_System.html` (03 · Components),
 * with the documented optimizer color override from `docs/01_PRD.md` section 8.2.
 */
export function ArchetypeBadge({ kind }: ArchetypeBadgeProps) {
  const cfg =
    kind === "developer"
      ? { bg: "#E8F8EF", fg: "#168449", label: "Developer" }
      : kind === "owner"
        ? { bg: "#EEF1F6", fg: "#3A4155", label: "Owner" }
        : kind === "financier"
          ? { bg: "#FDF4E6", fg: "#8A5A14", label: "Financier" }
          : {
              // PRD 8.2 deviation: optimizer uses neutral slate-blue instead of red warning tones.
              bg: "#F0F4F9",
              fg: "#3F5270",
              label: "Optimizer",
            };

  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        padding: "3px 9px",
        borderRadius: "var(--radius-pill)",
        background: cfg.bg,
        color: cfg.fg,
        fontSize: 12,
        fontWeight: 600,
        letterSpacing: "-0.005em",
        border: `1px solid ${cfg.fg}14`,
      }}
    >
      {cfg.label}
    </span>
  );
}
