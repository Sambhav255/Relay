"use client";

import { Search } from "lucide-react";
import { ArchetypeBadge, ScoreBadge } from "../ui";

export type RadarArchetype = "developer" | "owner" | "financier" | "optimizer" | "offtaker";

export interface RadarListAccount {
  id: string;
  name: string;
  archetype: RadarArchetype;
  score: number;
}

export type SortMode = "score" | "name";

export interface AccountListProps {
  accounts: RadarListAccount[];
  selectedAccountId: string;
  query: string;
  sortMode: SortMode;
  customName: string;
  onQueryChange: (value: string) => void;
  onSortModeChange: (value: SortMode) => void;
  onSelectAccount: (id: string) => void;
  onCustomNameChange: (value: string) => void;
}

function ArchetypeLabel({ archetype }: { archetype: RadarArchetype }) {
  if (archetype === "offtaker") {
    return (
      <span
        style={{
          display: "inline-flex",
          alignItems: "center",
          padding: "3px 9px",
          borderRadius: "var(--radius-pill)",
          background: "#EEF0F4",
          color: "var(--text-sec)",
          fontSize: 12,
          fontWeight: 600,
          letterSpacing: "-0.005em",
          border: "1px solid var(--border-med)",
        }}
      >
        Offtaker
      </span>
    );
  }

  return <ArchetypeBadge kind={archetype} />;
}

/**
 * Sidebar account list with search and sorting controls.
 */
export function AccountList({
  accounts,
  selectedAccountId,
  query,
  sortMode,
  customName,
  onQueryChange,
  onSortModeChange,
  onSelectAccount,
  onCustomNameChange,
}: AccountListProps) {
  return (
    <aside
      style={{
        width: 320,
        flexShrink: 0,
        background: "var(--bg-soft)",
        borderRight: "1px solid var(--border)",
        display: "flex",
        flexDirection: "column",
        height: "100%",
      }}
    >
      <div style={{ padding: "22px 20px 16px" }}>
        <h1 style={{ margin: "0 0 16px", fontSize: 22, fontWeight: 700, letterSpacing: "-0.02em" }}>Account Radar</h1>

        <div style={{ position: "relative", marginBottom: 12 }}>
          <Search size={13} strokeWidth={1.5} style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", color: "var(--text-muted)" }} />
          <input
            value={query}
            onChange={(event) => onQueryChange(event.target.value)}
            placeholder="Search accounts..."
            style={{
              width: "100%",
              border: "1px solid var(--border)",
              borderRadius: "var(--radius-card)",
              background: "var(--bg)",
              padding: "7px 10px 7px 30px",
              fontFamily: "inherit",
              fontSize: 13,
              color: "var(--text)",
              outline: "none",
            }}
          />
        </div>

        <div style={{ display: "flex", gap: 12 }}>
          <button
            type="button"
            onClick={() => onSortModeChange("score")}
            style={{
              border: "none",
              background: "transparent",
              padding: 0,
              fontFamily: "inherit",
              fontSize: 12.5,
              fontWeight: sortMode === "score" ? 600 : 500,
              color: sortMode === "score" ? "var(--text)" : "var(--text-muted)",
              cursor: "pointer",
            }}
          >
            Sort by score
          </button>
          <button
            type="button"
            onClick={() => onSortModeChange("name")}
            style={{
              border: "none",
              background: "transparent",
              padding: 0,
              fontFamily: "inherit",
              fontSize: 12.5,
              fontWeight: sortMode === "name" ? 600 : 500,
              color: sortMode === "name" ? "var(--text)" : "var(--text-muted)",
              cursor: "pointer",
            }}
          >
            Sort by name
          </button>
        </div>
      </div>

      <div style={{ flex: 1, overflowY: "auto", borderTop: "1px solid var(--border)" }}>
        {accounts.map((account) => {
          const selected = account.id === selectedAccountId;
          return (
            <button
              key={account.id}
              type="button"
              onClick={() => onSelectAccount(account.id)}
              style={{
                width: "100%",
                textAlign: "left",
                border: "none",
                borderBottom: "1px solid var(--border)",
                borderLeft: selected ? "2px solid var(--green)" : "2px solid transparent",
                background: selected ? "var(--bg)" : "transparent",
                cursor: "pointer",
                padding: "12px 20px 12px 18px",
                display: "flex",
                alignItems: "center",
                gap: 10,
                fontFamily: "inherit",
              }}
            >
              <div style={{ flex: 1, minWidth: 0 }}>
                <div
                  style={{
                    fontSize: 13,
                    fontWeight: selected ? 600 : 500,
                    color: "var(--text)",
                    letterSpacing: "-0.005em",
                    marginBottom: 5,
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                  }}
                >
                  {account.name}
                </div>
                <ArchetypeLabel archetype={account.archetype} />
              </div>
              <ScoreBadge value={account.score} size="sm" />
            </button>
          );
        })}
      </div>

      <div style={{ padding: "14px 20px", borderTop: "1px solid var(--border)", background: "var(--bg-soft)" }}>
        <div className="overline" style={{ marginBottom: 6 }}>
          CUSTOM LOOKUP
        </div>
        <input
          value={customName}
          onChange={(event) => onCustomNameChange(event.target.value)}
          placeholder="Or enter any company name..."
          style={{
            width: "100%",
            border: "1px solid var(--border)",
            borderRadius: "var(--radius-card)",
            background: "var(--bg)",
            padding: "7px 10px",
            fontFamily: "inherit",
            fontSize: 12.5,
            color: "var(--text)",
            outline: "none",
          }}
        />
        <div style={{ marginTop: 6, fontSize: 11, color: "var(--text-muted)" }}>Preset accounts have deeper data.</div>
      </div>
    </aside>
  );
}
