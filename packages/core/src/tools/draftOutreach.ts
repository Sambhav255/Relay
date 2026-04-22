import {
  DraftOutreachInputSchema,
  type DraftOutreachInput,
  type DraftOutreachOutput,
} from "@relay/types";

/**
 * Returns a stub outreach draft until LLM integration is wired.
 */
export async function draftOutreach(input: DraftOutreachInput): Promise<DraftOutreachOutput> {
  const startedAt = Date.now();
  const parsedInput = DraftOutreachInputSchema.safeParse(input);
  if (!parsedInput.success) {
    throw new Error(`Invalid draft_outreach input: ${parsedInput.error.issues[0]?.message ?? "Unknown error"}`);
  }

  return {
    data: {
      subject: "[stub subject]",
      body: "[stub body pending LLM integration]",
      callToAction: "",
      usedSignalIds: [],
      usedContentIds: [],
      wordCount: 0,
      warnings: ["draft_outreach not yet wired to LLM"],
    },
    meta: {
      generatedAt: new Date().toISOString(),
      source: "seed",
      latencyMs: Date.now() - startedAt,
    },
    citations: [],
  };
}
