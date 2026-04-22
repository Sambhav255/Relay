import { loadSeedScores } from "@relay/data";
import {
  ScoreAccountFitInputSchema,
  type ScoreAccountFitInput,
  type ScoreAccountFitOutput,
} from "@relay/types";

function toAccountId(name: string): string {
  return `acc-${name.toLowerCase().trim().replace(/\s+/g, "-")}`;
}

function normalizeSlug(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]/g, "");
}

/**
 * Returns a deterministic seeded account-fit score when available.
 */
export async function scoreAccountFit(input: ScoreAccountFitInput): Promise<ScoreAccountFitOutput> {
  const startedAt = Date.now();
  const parsedInput = ScoreAccountFitInputSchema.safeParse(input);
  if (!parsedInput.success) {
    throw new Error(`Invalid score_account_fit input: ${parsedInput.error.issues[0]?.message ?? "Unknown error"}`);
  }

  const { accountName } = parsedInput.data;
  const scores = await loadSeedScores();
  const canonicalId = toAccountId(accountName);
  let fitScore = scores[canonicalId] ?? null;
  if (!fitScore) {
    const target = normalizeSlug(accountName);
    const fuzzyKey = Object.keys(scores).find((key) => {
      const keyNorm = normalizeSlug(key.replace(/^acc-/, ""));
      return target.includes(keyNorm) || keyNorm.includes(target);
    });
    if (fuzzyKey) {
      fitScore = scores[fuzzyKey] ?? null;
    }
  }

  return {
    data: fitScore,
    meta: {
      generatedAt: new Date().toISOString(),
      source: "seed",
      latencyMs: Date.now() - startedAt,
    },
    citations: fitScore
      ? fitScore.evidence
          .filter((item) => Boolean(item.sourceUrl))
          .map((item) => ({
            label: item.claim,
            url: item.sourceUrl as string,
            accessedAt: new Date().toISOString(),
          }))
      : [],
  };
}
