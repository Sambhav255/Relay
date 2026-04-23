import {
  getCached,
  loadSeedAccounts,
  loadSeedSignals,
  setCached,
} from "@relay/data";
import { generateScoreRationale } from "@relay/llm";
import {
  FitScoreSchema,
  ScoreAccountFitInputSchema,
  type ScoreAccountFitInput,
  type ScoreAccountFitOutput,
} from "@relay/types";

const SCORE_CACHE_TTL_SECONDS = 60 * 60 * 24;

function normalizeSlug(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]/g, "");
}

function daysAgo(isoDate: string): number {
  const when = new Date(isoDate);
  return Number.isNaN(when.getTime())
    ? Number.POSITIVE_INFINITY
    : (Date.now() - when.getTime()) / (1000 * 60 * 60 * 24);
}

function pickAccountByName(
  accounts: Awaited<ReturnType<typeof loadSeedAccounts>>,
  accountName: string,
): (typeof accounts)[number] | null {
  const target = normalizeSlug(accountName);
  const exact = accounts.find(
    (account) => normalizeSlug(account.name) === target,
  );
  if (exact) {
    return exact;
  }
  return (
    accounts.find((account) => {
      const normalized = normalizeSlug(account.name);
      return normalized.includes(target) || target.includes(normalized);
    }) ?? null
  );
}

function countMatchingSignals(
  accountName: string,
  signals: Awaited<ReturnType<typeof loadSeedSignals>>,
): Awaited<ReturnType<typeof loadSeedSignals>> {
  const target = normalizeSlug(accountName);
  return signals.filter((signal) =>
    signal.entities.some((entity) =>
      normalizeSlug(entity.name).includes(target),
    ),
  );
}

function inferArchetype(
  preferred: ScoreAccountFitInput["archetype"],
  accountArchetype: string,
): "developer" | "financier" | "optimizer" | "owner" {
  if (preferred !== "auto") {
    return preferred;
  }
  if (
    accountArchetype === "developer" ||
    accountArchetype === "financier" ||
    accountArchetype === "optimizer" ||
    accountArchetype === "owner"
  ) {
    return accountArchetype;
  }
  return "developer";
}

/**
 * `marketPresence` rewards concrete market participation:
 * 25 for operational assets, 15 for queue/construction status, 8 for public intent only, 0 for no evidence.
 */
function scoreMarketPresence(
  knownAssets: NonNullable<
    Awaited<ReturnType<typeof loadSeedAccounts>>[number]["knownAssets"]
  >,
): number {
  const statuses = new Set(knownAssets.map((asset) => asset.status));
  if (statuses.has("operational")) {
    return 25;
  }
  if (statuses.has("queue") || statuses.has("construction")) {
    return 15;
  }
  if (statuses.has("planned")) {
    return 8;
  }
  return 0;
}

/**
 * `portfolioSize` is logarithmic so very large portfolios do not dominate:
 * min(25, round(5 * log10(totalMW + 10))).
 */
function scorePortfolioSize(totalMw: number): number {
  return Math.min(25, Math.round(5 * Math.log10(totalMw + 10)));
}

/**
 * `recentActivity` emphasizes signal freshness:
 * 25 for 3+ signals in 90d, 15 for 1-2 in 90d, 5 for any in 180d, else 0.
 */
function scoreRecentActivity(signalDaysAgo: number[]): number {
  const in90 = signalDaysAgo.filter((days) => days <= 90).length;
  if (in90 >= 3) {
    return 25;
  }
  if (in90 >= 1) {
    return 15;
  }
  const in180 = signalDaysAgo.some((days) => days <= 180);
  return in180 ? 5 : 0;
}

/**
 * `modoRelevance` is archetype-specific and manual by design:
 * developers: pre-financing/queue activity fits best (25), owners: operational benchmarking fit,
 * financiers: storage-focused finance signals, optimizers: dispatch/revenue stack workflow fit.
 */
function scoreModoRelevance(
  archetype: "developer" | "financier" | "optimizer" | "owner",
  accountText: string,
): number {
  const text = accountText.toLowerCase();
  const hasStorageSignal = /(storage|bess|battery)/.test(text);
  const hasFinanceSignal =
    /(financ|debt|fund|invest|tax equity|series [a-z])/i.test(text);
  const hasOpsSignal = /(operational|fleet|owner|asset|benchmark)/.test(text);
  const hasOptimizerSignal =
    /(optimizer|trading|dispatch|arbitrage|revenue stack)/.test(text);

  switch (archetype) {
    case "developer":
      return hasStorageSignal &&
        (hasFinanceSignal || /queue|planned|construction/.test(text))
        ? 25
        : hasStorageSignal
          ? 18
          : 12;
    case "financier":
      return hasFinanceSignal && hasStorageSignal
        ? 25
        : hasFinanceSignal
          ? 18
          : 10;
    case "optimizer":
      return hasOptimizerSignal ? 25 : hasStorageSignal ? 16 : 10;
    case "owner":
      return hasOpsSignal ? 25 : hasStorageSignal ? 17 : 10;
    default:
      return 10;
  }
}

/**
 * Computes deterministic account fit components and then generates a rationale.
 */
export async function scoreAccountFit(
  input: ScoreAccountFitInput,
): Promise<ScoreAccountFitOutput> {
  const startedAt = Date.now();
  const parsedInput = ScoreAccountFitInputSchema.safeParse(input);
  if (!parsedInput.success) {
    throw new Error(
      `Invalid score_account_fit input: ${parsedInput.error.issues[0]?.message ?? "Unknown error"}`,
    );
  }

  const { accountName, market, archetype } = parsedInput.data;
  const accounts = await loadSeedAccounts(market);
  const account = pickAccountByName(accounts, accountName);
  if (!account) {
    return {
      data: null,
      meta: {
        generatedAt: new Date().toISOString(),
        source: "seed",
        latencyMs: Date.now() - startedAt,
      },
      citations: [],
    };
  }

  const cacheKey = `score:${account.id}:${market}`;
  if (archetype === "auto") {
    const cached = await getCached<unknown>(cacheKey);
    const parsedCached = FitScoreSchema.safeParse(cached);
    if (parsedCached.success) {
      return {
        data: parsedCached.data,
        meta: {
          generatedAt: new Date().toISOString(),
          source: "cache",
          latencyMs: Date.now() - startedAt,
        },
        citations: parsedCached.data.evidence
          .filter((item) => Boolean(item.sourceUrl))
          .map((item) => ({
            label: item.claim,
            url: item.sourceUrl as string,
            accessedAt: new Date().toISOString(),
          })),
      };
    }
  }

  const knownAssets = account.knownAssets ?? [];
  const totalMw = knownAssets.reduce((sum, asset) => sum + asset.capacityMW, 0);
  const signals = countMatchingSignals(
    account.name,
    await loadSeedSignals(market),
  );
  const signalAges = signals.map((signal) => daysAgo(signal.occurredAt));
  const resolvedArchetype = inferArchetype(archetype, account.archetype);

  const components = {
    marketPresence: scoreMarketPresence(knownAssets),
    portfolioSize: scorePortfolioSize(totalMw),
    recentActivity: scoreRecentActivity(signalAges),
    modoRelevance: scoreModoRelevance(
      resolvedArchetype,
      [
        account.description,
        account.notes ?? "",
        ...knownAssets.map((asset) => asset.status),
      ].join(" "),
    ),
  };
  const overall =
    components.marketPresence +
    components.portfolioSize +
    components.recentActivity +
    components.modoRelevance;

  const evidence = [
    {
      component: "marketPresence" as const,
      claim:
        knownAssets.length > 0
          ? `Known NYISO asset statuses: ${knownAssets.map((asset) => `${asset.projectName} (${asset.status})`).join(", ")}.`
          : "No known NYISO assets found; market presence scored from public intent only.",
      sourceUrl: knownAssets[0]?.source,
    },
    {
      component: "portfolioSize" as const,
      claim: `Known portfolio in market totals ${totalMw} MW, mapped via logarithmic scale.`,
      sourceUrl: knownAssets[0]?.source,
    },
    {
      component: "recentActivity" as const,
      claim: `${signals.length} matched public signal(s), with ${signalAges.filter((d) => d <= 90).length} in the last 90 days.`,
      sourceUrl: signals[0]?.sourceUrl,
    },
    {
      component: "modoRelevance" as const,
      claim: `${account.name} maps to ${resolvedArchetype} ICP based on curated description and notes.`,
      sourceUrl: account.website,
    },
  ].filter((item) => item.sourceUrl || item.claim);

  const rationale = await generateScoreRationale({
    accountName: account.name,
    market,
    archetype: resolvedArchetype,
    components,
    overall,
    evidence: evidence.map((item) => item.claim),
  });

  const fitScore = FitScoreSchema.parse({
    overall,
    archetype: resolvedArchetype,
    components,
    rationale,
    evidence,
  });

  if (archetype === "auto") {
    await setCached(cacheKey, fitScore, SCORE_CACHE_TTL_SECONDS);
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
