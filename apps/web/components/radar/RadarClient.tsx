"use client";

import { useMemo, useState } from "react";
import type { CuratedAccount, FitScore, MarketSignal } from "@relay/types";
import { AccountList, type RadarListAccount, type SortMode } from "./AccountList";
import { DetailPanel } from "./DetailPanel";

export interface RadarClientProps {
  accounts: CuratedAccount[];
  scoresByAccountId: Record<string, FitScore>;
  signals: MarketSignal[];
}

function normalizeName(value: string): string {
  return value.toLowerCase().trim();
}

/**
 * Client orchestrator for Account Radar sidebar and detail interactions.
 */
export function RadarClient({ accounts, scoresByAccountId, signals }: RadarClientProps) {
  const accountRows = useMemo<RadarListAccount[]>(() => {
    return accounts.map((account) => ({
      id: account.id,
      name: account.name,
      archetype: account.archetype,
      score: scoresByAccountId[account.id]?.overall ?? 0,
    }));
  }, [accounts, scoresByAccountId]);

  const defaultSelected = useMemo(() => {
    const byName = accountRows.find((row) => normalizeName(row.name) === "key capture energy");
    if (byName) {
      return byName.id;
    }
    return [...accountRows].sort((a, b) => b.score - a.score)[0]?.id ?? "";
  }, [accountRows]);

  const [selectedAccountId, setSelectedAccountId] = useState(defaultSelected);
  const [query, setQuery] = useState("");
  const [sortMode, setSortMode] = useState<SortMode>("score");
  const [customName, setCustomName] = useState("");

  const visibleAccounts = useMemo(() => {
    const filtered = accountRows.filter((row) => normalizeName(row.name).includes(normalizeName(query)));
    if (sortMode === "name") {
      return [...filtered].sort((a, b) => a.name.localeCompare(b.name));
    }
    return [...filtered].sort((a, b) => b.score - a.score);
  }, [accountRows, query, sortMode]);

  const selectedAccount = useMemo(() => {
    return accounts.find((account) => account.id === selectedAccountId) ?? accounts[0];
  }, [accounts, selectedAccountId]);

  const selectedScore = selectedAccount ? scoresByAccountId[selectedAccount.id] ?? null : null;

  return (
    <div style={{ display: "grid", gridTemplateColumns: "320px 1fr", minHeight: "calc(100vh - 66px)" }}>
      <AccountList
        accounts={visibleAccounts}
        selectedAccountId={selectedAccount?.id ?? ""}
        query={query}
        sortMode={sortMode}
        customName={customName}
        onQueryChange={setQuery}
        onSortModeChange={setSortMode}
        onSelectAccount={setSelectedAccountId}
        onCustomNameChange={setCustomName}
      />
      {selectedAccount && <DetailPanel account={selectedAccount} fitScore={selectedScore} signals={signals} />}
    </div>
  );
}
