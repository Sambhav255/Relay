import { loadSeedSignals } from "@relay/data";
import {
  GetMarketSignalsInputSchema,
  type GetMarketSignalsInput,
  type GetMarketSignalsOutput,
  type MarketSignal,
} from "@relay/types";

/**
 * Returns ranked market signals for a given ISO window from seeded data.
 */
export async function getMarketSignals(input: GetMarketSignalsInput): Promise<GetMarketSignalsOutput> {
  const startedAt = Date.now();
  const parsedInput = GetMarketSignalsInputSchema.safeParse(input);
  if (!parsedInput.success) {
    throw new Error(`Invalid get_market_signals input: ${parsedInput.error.issues[0]?.message ?? "Unknown error"}`);
  }

  const { iso, window, signalTypes, limit } = parsedInput.data;
  const seedSignals = await loadSeedSignals(iso);

  const filteredSignals: MarketSignal[] = signalTypes?.length
    ? seedSignals.filter((signal) => signalTypes.includes(signal.type))
    : seedSignals;
  const signals = filteredSignals.slice(0, limit);
  const citations = signals.map((signal) => ({
    label: signal.headline,
    url: signal.sourceUrl,
    publishedAt: signal.occurredAt,
    accessedAt: new Date().toISOString(),
  }));

  return {
    data: {
      iso,
      window,
      signals,
      totalSignals: filteredSignals.length,
      narratives: [],
    },
    meta: {
      generatedAt: new Date().toISOString(),
      source: "seed",
      latencyMs: Date.now() - startedAt,
    },
    citations,
  };
}
