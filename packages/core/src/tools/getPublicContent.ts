import { loadSeedContent } from "@relay/data";
import {
  GetPublicContentInputSchema,
  type Article,
  type GetPublicContentInput,
  type GetPublicContentOutput,
} from "@relay/types";

/**
 * Returns normalized public content across configured sources from seed data.
 */
export async function getPublicContent(input: GetPublicContentInput): Promise<GetPublicContentOutput> {
  const startedAt = Date.now();
  const parsedInput = GetPublicContentInputSchema.safeParse(input);
  if (!parsedInput.success) {
    throw new Error(`Invalid get_public_content input: ${parsedInput.error.issues[0]?.message ?? "Unknown error"}`);
  }

  const { topic, sources, since, limit } = parsedInput.data;
  const requestedSources = sources.includes("all") ? (["modo", "aurora", "lcp_delta"] as const) : sources;

  const allArticlesArrays = await Promise.all(requestedSources.map((source) => loadSeedContent(source)));
  const allArticles = allArticlesArrays.flat();

  const sinceTimestamp = since ? new Date(since).getTime() : Number.NEGATIVE_INFINITY;
  const filteredByDate = allArticles.filter((article) => new Date(article.publishedAt).getTime() >= sinceTimestamp);
  const articles: Article[] = filteredByDate.slice(0, limit);

  const coverageBySource = articles.reduce<Record<string, number>>((acc, article) => {
    acc[article.source] = (acc[article.source] ?? 0) + 1;
    return acc;
  }, {});

  return {
    data: {
      topic,
      articles,
      coverageBySource,
      gapAnalysis: undefined, // TODO: Add LLM-generated gap analysis in a later step.
    },
    meta: {
      generatedAt: new Date().toISOString(),
      source: "seed",
      latencyMs: Date.now() - startedAt,
    },
    citations: articles.map((article) => ({
      label: article.title,
      url: article.url,
      publishedAt: article.publishedAt,
      accessedAt: new Date().toISOString(),
    })),
  };
}
