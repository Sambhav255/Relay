import Link from "next/link";

export interface EditorialFooterLink {
  label: string;
  href: string;
}

export interface EditorialFooterProps {
  page: "market-pulse" | "launch-playbook" | "account-radar";
  week?: string;
  crossLinks: EditorialFooterLink[];
}

const PAGE_LABEL: Record<EditorialFooterProps["page"], string> = {
  "market-pulse": "market-pulse",
  "launch-playbook": "launch-playbook",
  "account-radar": "account-radar",
};

/**
 * Shared editorial footer used across Relay top-level screens.
 */
export function EditorialFooter({ page, week, crossLinks }: EditorialFooterProps) {
  const suffix =
    week ?? (page === "launch-playbook" ? "generated 2026-04-22" : "week 15 · 2026");

  return (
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
      <div className="mono">{`relay / ${PAGE_LABEL[page]} / nyiso · ${suffix}`}</div>
      <div style={{ display: "flex", alignItems: "center", gap: 20, marginLeft: "auto", flexWrap: "wrap" }}>
        {page === "market-pulse" && (
          <span className="mono" style={{ color: "var(--text-sec)" }}>
            Next refresh Monday 07:00 ET
          </span>
        )}
        {crossLinks.map((link) => (
          <Link key={link.href} href={link.href} style={{ color: "var(--text-sec)", textDecoration: "none" }}>
            {link.label}
          </Link>
        ))}
      </div>
    </footer>
  );
}
