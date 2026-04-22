import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  ArticleSchema,
  type Article,
  CuratedAccountSchema,
  type CuratedAccount,
  FitScoreSchema,
  type FitScore,
  IsoSchema,
  type Iso,
  MarketSignalSchema,
  type MarketSignal,
} from "@relay/types";
import { z } from "zod";

type ContentSource = "modo" | "aurora" | "lcp_delta" | "all";

const RawArticleSchema = z.object({}).passthrough();
const RawScoreSchema = z.object({ accountId: z.string() }).passthrough();
const RawSeedPackSchema = z.object({
  modoArticles: z.array(RawArticleSchema),
  competitorArticles: z.array(RawArticleSchema),
  nyisoSignals: z.array(z.object({}).passthrough()),
  nyisoAccounts: z.array(z.object({}).passthrough()),
  seededScores: z.array(RawScoreSchema),
});
type RawSeedPack = z.infer<typeof RawSeedPackSchema>;

let cachedPack: RawSeedPack | null = null;

function withSeedError(pathLabel: string, message: string): never {
  throw new Error(`[relay:data] Invalid seed field "${pathLabel}": ${message}`);
}

function parseWithPath<T>(schema: z.ZodType<T>, value: unknown, pathLabel: string): T {
  const parsed = schema.safeParse(value);
  if (!parsed.success) {
    const first = parsed.error.issues[0];
    const issuePath = first?.path.length ? `${pathLabel}.${first.path.join(".")}` : pathLabel;
    withSeedError(issuePath, first?.message ?? "Unknown validation error");
  }
  return parsed.data;
}

async function getSeedPack(): Promise<RawSeedPack> {
  if (cachedPack) {
    return cachedPack;
  }

  const currentDir = path.dirname(fileURLToPath(import.meta.url));
  const filePath = path.resolve(currentDir, "../../../data/seed/content-pack.json");
  const raw = await readFile(filePath, "utf8");
  let parsedJson: unknown;
  try {
    parsedJson = JSON.parse(raw) as unknown;
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error(`[relay:data] Failed to parse JSON seed file ${filePath}: ${message}`);
    throw new Error(`[relay:data] Failed to parse JSON seed file ${filePath}`);
  }
  cachedPack = parseWithPath(RawSeedPackSchema, parsedJson, "content-pack.json");
  return cachedPack;
}

function mapArticle(raw: z.infer<typeof RawArticleSchema>, pathLabel: string): Article {
  const source = parseWithPath(z.enum(["modo", "aurora", "lcp_delta"]), raw.source, `${pathLabel}.source`);
  const title = parseWithPath(z.string(), raw.title, `${pathLabel}.title`);
  const summary = parseWithPath(z.string(), raw.summary, `${pathLabel}.summary`);

  return parseWithPath(
    ArticleSchema,
    {
      id: raw.id,
      source,
      title,
      summary,
      authorName: raw.authorName,
      publishedAt: raw.publishedAt,
      url: raw.url,
      themes: raw.themes,
      mentionsModo: source === "modo" ? true : /\bmodo\b/i.test(`${title} ${summary}`),
    },
    pathLabel,
  );
}

/**
 * Loads seeded market signals for a target ISO.
 */
export async function loadSeedSignals(iso: Iso): Promise<MarketSignal[]> {
  parseWithPath(IsoSchema, iso, "iso");
  const pack = await getSeedPack();

  if (iso !== "NYISO") {
    // TODO: Add per-ISO signal datasets once non-NYISO seed files are available.
    return [];
  }

  return pack.nyisoSignals.map((signal: unknown, index: number) =>
    parseWithPath(MarketSignalSchema, signal, `content-pack.json.nyisoSignals[${index}]`),
  );
}

/**
 * Loads seeded public content across Modo and competitor sources.
 */
export async function loadSeedContent(source: ContentSource): Promise<Article[]> {
  const pack = await getSeedPack();
  const modoArticles = pack.modoArticles.map((article, index) =>
    mapArticle(article, `content-pack.json.modoArticles[${index}]`),
  );
  const competitorArticles = pack.competitorArticles.map((article, index) =>
    mapArticle(article, `content-pack.json.competitorArticles[${index}]`),
  );

  if (source === "all") {
    return [...modoArticles, ...competitorArticles];
  }
  if (source === "modo") {
    return modoArticles;
  }
  return competitorArticles.filter((article) => article.source === source);
}

/**
 * Loads curated account records for a target ISO.
 */
export async function loadSeedAccounts(iso: Iso): Promise<CuratedAccount[]> {
  parseWithPath(IsoSchema, iso, "iso");
  const pack = await getSeedPack();
  if (iso !== "NYISO") {
    return [];
  }

  return pack.nyisoAccounts.map((account: unknown, index: number) =>
    parseWithPath(CuratedAccountSchema, account, `content-pack.json.nyisoAccounts[${index}]`),
  );
}

/**
 * Loads seeded fit scores keyed by account id.
 */
export async function loadSeedScores(): Promise<Record<string, FitScore>> {
  const pack = await getSeedPack();
  const scores: Record<string, FitScore> = {};

  pack.seededScores.forEach((score, index) => {
    const fitScore = parseWithPath(
      FitScoreSchema,
      {
        overall: score.overall,
        archetype: score.archetype,
        components: score.components,
        rationale: score.rationale,
        evidence: score.evidence,
      },
      `content-pack.json.seededScores[${index}]`,
    );
    scores[score.accountId] = fitScore;
  });

  return scores;
}
