"use client";

import { RefreshCw } from "lucide-react";
import { useState } from "react";

/**
 * Top navigation refresh control with transient spin animation.
 */
export function RefreshButton() {
  const [refreshing, setRefreshing] = useState(false);

  const handleClick = () => {
    if (refreshing) {
      return;
    }
    setRefreshing(true);
    window.setTimeout(() => setRefreshing(false), 900);
  };

  return (
    <button
      onClick={handleClick}
      style={{
        display: "flex",
        alignItems: "center",
        gap: 6,
        background: "var(--text)",
        color: "#fff",
        border: "1px solid var(--text)",
        borderRadius: "var(--radius-card)",
        padding: "7px 12px",
        fontFamily: "inherit",
        fontSize: 13,
        fontWeight: 500,
        cursor: refreshing ? "default" : "pointer",
      }}
      type="button"
    >
      <span
        style={{
          display: "inline-flex",
          animation: refreshing ? "spin 0.9s linear infinite" : "none",
        }}
      >
        <RefreshCw size={13} strokeWidth={1.5} />
      </span>
      Refresh
    </button>
  );
}
