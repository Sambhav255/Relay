"use client";

import { Mail } from "lucide-react";
import Link from "next/link";

export interface RowActionButtonProps {
  accountId: string;
}

/**
 * Action button used in playbook account ranking rows.
 */
export function RowActionButton({ accountId }: RowActionButtonProps) {
  return (
    <Link
      href={`/radar?account=${encodeURIComponent(accountId)}&autoGenerate=1`}
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 6,
        padding: "6px 11px",
        border: "1px solid var(--border-med)",
        borderRadius: "var(--radius-card)",
        background: "var(--bg)",
        color: "var(--text)",
        textDecoration: "none",
        fontFamily: "inherit",
        fontSize: 12.5,
        fontWeight: 500,
        whiteSpace: "nowrap",
      }}
    >
      <Mail size={12} strokeWidth={1.5} />
      Draft outreach
    </Link>
  );
}
