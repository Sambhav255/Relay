import { z } from "zod";
import {
  ArticleSchema,
  CitationSchema,
  FitScoreSchema,
  IsoSchema,
  MarketSignalSchema,
  OutreachDraftSchema,
  SignalTypeSchema,
} from "./entities.js";

/**
 * Standard meta envelope attached to all Relay tool responses.
 */
export const ToolMetaSchema = z.object({
  generatedAt: z.string(),
  source: z.enum(["cache", "live", "seed"]),
  latencyMs: z.number(),
  freshness: z.string().optional(),
});
export type ToolMeta = z.infer<typeof ToolMetaSchema>;

/**
 * Generic tool response envelope schema factory.
 */
export const toolResponseSchema = <T extends z.ZodTypeAny>(dataSchema: T) =>
  z.object({
    data: dataSchema,
    meta: ToolMetaSchema,
    citations: z.array(CitationSchema),
  });

export type ToolResponse<T> = {
  data: T;
  meta: ToolMeta;
  citations: z.infer<typeof CitationSchema>[];
};

/**
 * Input schema for get_market_signals.
 */
export const GetMarketSignalsInputSchema = z
  .object({
    iso: IsoSchema,
    window: z.enum(["7d", "30d", "90d"]).default("30d"),
    signalTypes: z.array(SignalTypeSchema).optional(),
    limit: z.number().int().min(1).max(50).default(20),
  })
  .strict();
export type GetMarketSignalsInput = z.infer<typeof GetMarketSignalsInputSchema>;

/**
 * Output schema for get_market_signals.
 */
export const GetMarketSignalsOutputSchema = toolResponseSchema(
  z.object({
    iso: z.string(),
    window: z.string(),
    signals: z.array(MarketSignalSchema),
    totalSignals: z.number(),
    narratives: z.array(z.string()),
  }),
);
export type GetMarketSignalsOutput = z.infer<typeof GetMarketSignalsOutputSchema>;

/**
 * Input schema for get_public_content.
 */
export const GetPublicContentInputSchema = z
  .object({
    topic: z.string().min(3).max(200),
    sources: z.array(z.enum(["modo", "aurora", "lcp_delta", "all"])).default(["all"]),
    since: z.string().optional(),
    limit: z.number().int().min(1).max(30).default(15),
  })
  .strict();
export type GetPublicContentInput = z.infer<typeof GetPublicContentInputSchema>;

/**
 * Output schema for get_public_content.
 */
export const GetPublicContentOutputSchema = toolResponseSchema(
  z.object({
    topic: z.string(),
    articles: z.array(ArticleSchema),
    coverageBySource: z.record(z.string(), z.number()),
    gapAnalysis: z
      .object({
        modoHasCovered: z.array(z.string()),
        competitorsHaveCovered: z.array(z.string()),
        uncovered: z.array(z.string()),
      })
      .optional(),
  }),
);
export type GetPublicContentOutput = z.infer<typeof GetPublicContentOutputSchema>;

/**
 * Input schema for score_account_fit.
 */
export const ScoreAccountFitInputSchema = z
  .object({
    accountName: z.string().min(2),
    market: IsoSchema,
    archetype: z.enum(["developer", "financier", "optimizer", "owner", "auto"]).default("auto"),
  })
  .strict();
export type ScoreAccountFitInput = z.infer<typeof ScoreAccountFitInputSchema>;

/**
 * Output schema for score_account_fit.
 */
export const ScoreAccountFitOutputSchema = toolResponseSchema(FitScoreSchema.nullable());
export type ScoreAccountFitOutput = z.infer<typeof ScoreAccountFitOutputSchema>;

/**
 * Input schema for draft_outreach.
 */
export const DraftOutreachInputSchema = z
  .object({
    accountName: z.string().min(2),
    market: IsoSchema,
    triggerSignalId: z.string().optional(),
    angle: z.enum(["launch_announcement", "signal_follow_up", "research_hook", "peer_proof"]),
    recipientRole: z.string().optional(),
    length: z.enum(["short", "medium"]).default("short"),
  })
  .strict();
export type DraftOutreachInput = z.infer<typeof DraftOutreachInputSchema>;

/**
 * Output schema for draft_outreach.
 */
export const DraftOutreachOutputSchema = toolResponseSchema(OutreachDraftSchema);
export type DraftOutreachOutput = z.infer<typeof DraftOutreachOutputSchema>;
