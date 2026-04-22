"use client";

import { Search } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useMemo } from "react";
import { RefreshButton } from "./RefreshButton";

export type TopNavPage = "pulse" | "radar" | "playbook" | null;

export interface TopNavProps {
  activePage: TopNavPage;
}

function RelayMark() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" style={{ flexShrink: 0, display: "block" }}>
      <rect width="20" height="20" rx="3" fill="#1FAB62" />
      <rect x="11" y="4" width="5" height="2" fill="#FFFFFF" />
      <rect x="11" y="4" width="2" height="5" fill="#FFFFFF" />
    </svg>
  );
}

/**
 * Shared sticky top navigation used across Relay screens.
 */
export function TopNav({ activePage }: TopNavProps) {
  const pathname = usePathname();
  const inferred =
    pathname === "/pulse" ? "pulse" : pathname === "/radar" ? "radar" : pathname === "/playbook" ? "playbook" : null;
  const current = activePage ?? inferred;
  const navItems = useMemo(
    () => [
      { id: "pulse" as const, label: "Market Pulse", href: "/pulse" },
      { id: "radar" as const, label: "Account Radar", href: "/radar" },
      { id: "playbook" as const, label: "Launch Playbook", href: "/playbook" },
    ],
    [],
  );

  return (
    <nav
      style={{
        position: "sticky",
        top: 0,
        zIndex: 50,
        background: "rgba(255,255,255,0.92)",
        backdropFilter: "saturate(140%) blur(8px)",
        borderBottom: "1px solid var(--border)",
      }}
    >
      <div
        style={{
          maxWidth: 1280,
          margin: "0 auto",
          padding: "14px 32px",
          display: "flex",
          alignItems: "center",
          gap: 32,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <RelayMark />
          <span style={{ fontWeight: 600, fontSize: 15, letterSpacing: "-0.01em" }}>Relay</span>
          <span
            className="mono"
            style={{
              fontSize: 10,
              color: "var(--text-muted)",
              padding: "2px 6px",
              border: "1px solid var(--border)",
              borderRadius: 3,
              marginLeft: 4,
            }}
          >
            v0.1.0
          </span>
        </div>

        <div style={{ display: "flex", gap: 2, marginLeft: 8 }}>
          {navItems.map((item) => {
            const on = current === item.id;
            return (
              <Link
                key={item.id}
                href={item.href}
                style={{
                  background: "transparent",
                  border: "none",
                  padding: "8px 14px",
                  fontFamily: "inherit",
                  fontSize: 13.5,
                  fontWeight: on ? 600 : 500,
                  color: on ? "var(--text)" : "var(--text-sec)",
                  cursor: "pointer",
                  position: "relative",
                  letterSpacing: "-0.005em",
                  textDecoration: "none",
                }}
              >
                {item.label}
                {on && (
                  <span
                    style={{
                      position: "absolute",
                      left: 14,
                      right: 14,
                      bottom: -15,
                      height: 2,
                      background: "var(--green)",
                    }}
                  />
                )}
              </Link>
            );
          })}
        </div>

        <div style={{ flex: 1 }} />

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            padding: "6px 10px",
            border: "1px solid var(--border)",
            borderRadius: "var(--radius-card)",
            color: "var(--text-muted)",
            minWidth: 220,
            background: "var(--bg-soft)",
          }}
        >
          <Search size={13} strokeWidth={1.5} />
          <span style={{ fontSize: 12.5 }}>Search accounts, assets…</span>
          <span
            className="mono"
            style={{
              marginLeft: "auto",
              fontSize: 10,
              border: "1px solid var(--border)",
              padding: "1px 5px",
              borderRadius: 3,
              color: "var(--text-muted)",
              background: "var(--bg)",
            }}
          >
            ⌘K
          </span>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span
            style={{
              width: 7,
              height: 7,
              borderRadius: "50%",
              background: "var(--amber)",
            }}
          />
          <span className="mono" style={{ fontSize: 12, color: "var(--text-sec)" }}>
            Last refreshed: 4 min ago
          </span>
        </div>

        <RefreshButton />
      </div>
    </nav>
  );
}
