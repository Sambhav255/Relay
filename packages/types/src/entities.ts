import { z } from "zod";

/**
 * Supported ISO market identifiers.
 */
export const IsoSchema = z.enum(["NYISO", "ERCOT", "CAISO", "PJM", "MISO", "ISONE", "SPP"]);
export type Iso = z.infer<typeof IsoSchema>;

/**
 * Core ICP archetypes used across Relay scoring and targeting.
 */
export const ArchetypeSchema = z.enum(["developer", "owner", "financier", "optimizer"]);
export type Archetype = z.infer<typeof ArchetypeSchema>;

/**
 * Market signal categories exposed by get_market_signals.
 */
export const SignalTypeSchema = z.enum([
  "financing",
  "queue_update",
  "cod_announcement",
  "press_release",
  "regulatory",
]);
export type SignalType = z.infer<typeof SignalTypeSchema>;

/**
 * Source citation metadata attached to every factual response.
 */
export const CitationSchema = z.object({
  label: z.string(),
  url: z.string().url(),
  publishedAt: z.string().optional(),
  accessedAt: z.string(),
});
export type Citation = z.infer<typeof CitationSchema>;

/**
 * Normalized entity references extracted from a market signal.
 */
export const EntitySchema = z.object({
  name: z.string(),
  role: z.enum(["developer", "owner", "financier", "optimizer", "offtaker"]),
});
export type Entity = z.infer<typeof EntitySchema>;

/**
 * Confidence level for parsed or curated signals.
 */
export const SignalConfidenceSchema = z.enum(["high", "medium", "low"]);
export type SignalConfidence = z.infer<typeof SignalConfidenceSchema>;

/**
 * Market signal contract from Tool 1 in MCP spec.
 */
export const MarketSignalSchema = z.object({
  id: z.string(),
  type: SignalTypeSchema,
  headline: z.string(),
  summary: z.string(),
  entities: z.array(EntitySchema),
  capacityMW: z.number().optional(),
  durationHr: z.number().optional(),
  projectName: z.string().optional(),
  zone: z.string().optional(),
  occurredAt: z.string(),
  confidence: SignalConfidenceSchema,
  sourceUrl: z.string().url(),
});
export type MarketSignal = z.infer<typeof MarketSignalSchema>;

/**
 * Public content article contract from Tool 2 in MCP spec.
 */
export const ArticleSchema = z.object({
  id: z.string(),
  source: z.enum(["modo", "aurora", "lcp_delta"]),
  title: z.string(),
  summary: z.string(),
  authorName: z.string().optional(),
  publishedAt: z.string(),
  url: z.string().url(),
  themes: z.array(z.string()),
  mentionsModo: z.boolean(),
});
export type Article = z.infer<typeof ArticleSchema>;

/**
 * Deterministic component scores used in account-fit output.
 */
export const FitScoreComponentsSchema = z.object({
  marketPresence: z.number(),
  portfolioSize: z.number(),
  recentActivity: z.number(),
  modoRelevance: z.number(),
});
export type FitScoreComponents = z.infer<typeof FitScoreComponentsSchema>;

/**
 * Evidence rows supporting each fit-score component.
 */
export const FitScoreEvidenceSchema = z.object({
  component: z.enum(["marketPresence", "portfolioSize", "recentActivity", "modoRelevance"]),
  claim: z.string(),
  sourceUrl: z.string().url().optional(),
});
export type FitScoreEvidence = z.infer<typeof FitScoreEvidenceSchema>;

/**
 * Account fit score contract from Tool 3 in MCP spec.
 */
export const FitScoreSchema = z.object({
  overall: z.number(),
  archetype: z.enum(["developer", "financier", "optimizer", "owner"]),
  components: FitScoreComponentsSchema,
  rationale: z.string(),
  evidence: z.array(FitScoreEvidenceSchema),
});
export type FitScore = z.infer<typeof FitScoreSchema>;

/**
 * Outreach draft contract from Tool 4 in MCP spec.
 */
export const OutreachDraftSchema = z.object({
  subject: z.string(),
  body: z.string(),
  callToAction: z.string(),
  usedSignalIds: z.array(z.string()),
  usedContentIds: z.array(z.string()),
  wordCount: z.number(),
  warnings: z.array(z.string()),
});
export type OutreachDraft = z.infer<typeof OutreachDraftSchema>;

/**
 * Known asset metadata attached to curated accounts in the data plan.
 */
export const CuratedAccountAssetSchema = z.object({
  projectName: z.string(),
  capacityMW: z.number(),
  durationHr: z.number(),
  zone: z.string(),
  status: z.enum(["operational", "construction", "queue", "planned"]),
  source: z.string().url(),
});
export type CuratedAccountAsset = z.infer<typeof CuratedAccountAssetSchema>;

/**
 * Curated account records from Data Plan section 8.
 */
export const CuratedAccountSchema = z.object({
  id: z.string(),
  name: z.string(),
  archetype: z.enum(["developer", "financier", "optimizer", "owner", "offtaker"]),
  description: z.string(),
  website: z.string().url().optional(),
  linkedinUrl: z.string().url().optional(),
  knownAssets: z.array(CuratedAccountAssetSchema).optional(),
  publicSignals: z.array(z.string()),
  notes: z.string().optional(),
});
export type CuratedAccount = z.infer<typeof CuratedAccountSchema>;
