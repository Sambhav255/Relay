import { loadSeedAccounts, loadSeedScores } from "@relay/data";
import type { Iso } from "@relay/types";

/**
 * Returns top scored accounts for a market from seeded account + score packs.
 */
export async function getTopAccounts(iso: Iso, limit: number = 10) {
  const [accounts, scores] = await Promise.all([loadSeedAccounts(iso), loadSeedScores()]);

  type AccountWithScore = { account: (typeof accounts)[number]; score: NonNullable<(typeof scores)[string]> };

  return accounts
    .map((account) => ({ account, score: scores[account.id] }))
    .filter((row): row is AccountWithScore => Boolean(row.score))
    .sort((a, b) => b.score.overall - a.score.overall)
    .slice(0, limit);
}
