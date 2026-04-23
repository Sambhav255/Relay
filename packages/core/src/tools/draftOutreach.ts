import {
  DraftOutreachInputSchema,
  type DraftOutreachInput,
  type DraftOutreachOutput,
} from "@relay/types";
import { loadSeedAccounts, loadSeedContent, loadSeedSignals } from "@relay/data";
import { generateOutreach } from "@relay/llm";

function normalizeName(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, "");
}

function pickPeerCaseStudy(archetype: string | undefined): string | undefined {
  if (archetype === "financier") {
    return "Gore Street Capital and Gresham House are Modo case-study financiers.";
  }
  if (archetype === "optimizer") {
    return "Gridmatic is a Modo case-study optimizer for storage dispatch decisions.";
  }
  if (archetype === "owner") {
    return "Hunt Energy Network is a Modo case-study owner profile.";
  }
  return "Gore Street Capital demonstrates benchmark-driven commercial workflows.";
}

/**
 * Generates grounded outreach drafts in Modo voice using Groq.
 */
export async function draftOutreach(input: DraftOutreachInput): Promise<DraftOutreachOutput> {
  const startedAt = Date.now();
  const parsedInput = DraftOutreachInputSchema.safeParse(input);
  if (!parsedInput.success) {
    throw new Error(`Invalid draft_outreach input: ${parsedInput.error.issues[0]?.message ?? "Unknown error"}`);
  }

  const warnings: string[] = [];
  const request = parsedInput.data;
  const [accounts, signals, content] = await Promise.all([
    loadSeedAccounts(request.market),
    loadSeedSignals(request.market),
    loadSeedContent("all"),
  ]);

  const normalizedInput = normalizeName(request.accountName);
  const account = accounts.find((item) => normalizeName(item.name) === normalizedInput);
  if (!account) {
    warnings.push(`No curated account match found for "${request.accountName}".`);
  }

  const accountSignals = signals
    .filter((signal) => signal.entities.some((entity) => normalizeName(entity.name) === normalizedInput))
    .sort((a, b) => b.occurredAt.localeCompare(a.occurredAt));
  const selectedSignals =
    request.triggerSignalId && signals.find((signal) => signal.id === request.triggerSignalId)
      ? [signals.find((signal) => signal.id === request.triggerSignalId)!]
      : accountSignals.slice(0, 3);
  if (selectedSignals.length === 0) {
    warnings.push("No recent grounded signals found for this account in the selected market.");
  }

  const selectedContent = content
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))
    .slice(0, 3);
  if (selectedContent.length === 0) {
    warnings.push("No grounded public content items were available.");
  }

  const peerCaseStudy = request.angle === "peer_proof" ? pickPeerCaseStudy(account?.archetype) : undefined;

  let generated;
  try {
    generated = await generateOutreach({
      accountName: request.accountName,
      market: request.market,
      angle: request.angle,
      length: request.length,
      ...(request.recipientRole ? { recipientRole: request.recipientRole } : {}),
      context: {
        signals: selectedSignals,
        content: selectedContent,
        ...(peerCaseStudy ? { peerCaseStudy } : {}),
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    warnings.push(`LLM generation failed: ${message}`);
    generated = {
      subject: `NYISO note for ${request.accountName}`,
      body: `We prepared a deterministic outreach scaffold for ${request.accountName} in ${request.market}.

Grounding includes the latest available market signals and public Modo research citations.

If useful, I can share the short benchmark summary and get your feedback.`,
      callToAction: "Would a short review call be useful this week?",
      wordCount: 38,
      warnings: [],
    };
  }

  const usedSignalIds = selectedSignals.map((signal) => signal.id);
  const usedContentIds = selectedContent.map((article) => article.id);
  const citations = [
    ...selectedSignals.map((signal) => ({
      label: signal.sourceUrl.replace(/^https?:\/\//, ""),
      url: signal.sourceUrl,
      publishedAt: signal.occurredAt,
      accessedAt: new Date().toISOString(),
    })),
    ...selectedContent.map((article) => ({
      label: article.title,
      url: article.url,
      publishedAt: article.publishedAt,
      accessedAt: new Date().toISOString(),
    })),
  ];

  return {
    data: {
      subject: generated.subject,
      body: generated.body,
      callToAction: generated.callToAction,
      usedSignalIds,
      usedContentIds,
      wordCount: generated.wordCount,
      warnings: [...warnings, ...generated.warnings],
    },
    meta: {
      generatedAt: new Date().toISOString(),
      source: "seed",
      latencyMs: Date.now() - startedAt,
    },
    citations,
  };
}
