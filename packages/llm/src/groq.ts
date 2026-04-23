import Groq from "groq-sdk";
import type { Article, Iso, MarketSignal } from "@relay/types";

export type DraftOutreachAngle =
  | "launch_announcement"
  | "signal_follow_up"
  | "research_hook"
  | "peer_proof";

export interface GenerateOutreachInput {
  accountName: string;
  market: Iso;
  angle: DraftOutreachAngle;
  recipientRole?: string;
  length: "short" | "medium";
  context: {
    signals: MarketSignal[];
    content: Article[];
    peerCaseStudy?: string;
  };
}

export interface GenerateOutreachOutput {
  subject: string;
  body: string;
  callToAction: string;
  wordCount: number;
  warnings: string[];
}

const BANNED_WORDS = [
  "leverage",
  "unlock",
  "empower",
  "robust",
  "holistic",
  "synergy",
  "journey",
  "partner",
  "solution-oriented",
];

function collectBannedWords(text: string): string[] {
  const lower = text.toLowerCase();
  return BANNED_WORDS.filter((word) =>
    new RegExp(`\\b${word.replace("-", "\\-")}\\b`, "i").test(lower),
  );
}

function countParagraphs(body: string): number {
  return body
    .split(/\n\s*\n/g)
    .map((chunk) => chunk.trim())
    .filter(Boolean).length;
}

function sourceHosts(input: GenerateOutreachInput): string[] {
  const urls = [
    ...input.context.signals.map((signal) => signal.sourceUrl),
    ...input.context.content.map((article) => article.url),
  ];
  return urls
    .map((url) => {
      try {
        return new URL(url).hostname.replace(/^www\./, "").toLowerCase();
      } catch {
        return "";
      }
    })
    .filter(Boolean);
}

function hasCitationInBody(
  body: string,
  input: GenerateOutreachInput,
): boolean {
  if (/https?:\/\//i.test(body)) {
    return true;
  }
  const lower = body.toLowerCase();
  return sourceHosts(input).some((host) => lower.includes(host));
}

function buildSystemPrompt(
  input: GenerateOutreachInput,
  reinforce: string,
): string {
  const signalLines = input.context.signals
    .map(
      (signal) =>
        `- [${signal.id}] ${signal.headline} (${signal.occurredAt}) · ${signal.sourceUrl}`,
    )
    .join("\n");
  const contentLines = input.context.content
    .map(
      (article) =>
        `- [${article.id}] ${article.title} (${article.publishedAt}) · ${article.url}`,
    )
    .join("\n");

  return `You write outbound emails in Modo Energy's voice.
Rules:
- Lead with a concrete fact/number, not a greeting.
- One idea per paragraph.
- ${input.length === "short" ? "Under 120 words." : "Under 200 words."}
- Never use: leverage, unlock, empower, robust, holistic, synergy, journey, partner, solution-oriented.
- Prefer words: benchmark, index, revenue stack, ISC, TB4, capacity factor, arbitrage, queue, CAF, RCP, REAP.
- End with one specific small ask.
- Include at least one concrete citation from provided context.
- Structure: exactly 3 paragraphs for short length, 4-5 for medium. Paragraph 1: a concrete observation with a specific number or fact from the context. Paragraph 2: what this means for the recipient's specific situation. Paragraph 3: the ask.
- Paragraphs are separated by a blank line. Do not use bullet points. Do not use headers. Do not write a single wall of text.
${reinforce}

Context signals:
${signalLines || "- none"}

Context content:
${contentLines || "- none"}

Peer case study:
${input.context.peerCaseStudy ?? "none"}

Return ONLY compact JSON with keys:
subject, body, callToAction
No markdown, no code fences.`;
}

function getClient(): Groq {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    throw new Error("GROQ_API_KEY is not set.");
  }
  return new Groq({ apiKey });
}

async function requestDraft(
  input: GenerateOutreachInput,
  reinforce: string,
): Promise<GenerateOutreachOutput> {
  const client = getClient();
  const response = await client.chat.completions.create({
    model: "llama-3.3-70b-versatile",
    temperature: 0.4,
    max_tokens: 400,
    response_format: { type: "json_object" },
    messages: [
      { role: "system", content: buildSystemPrompt(input, reinforce) },
      {
        role: "user",
        content: `Account: ${input.accountName}
Market: ${input.market}
Angle: ${input.angle}
Recipient role: ${input.recipientRole ?? "unknown"}`,
      },
    ],
  });

  const raw = response.choices[0]?.message?.content;
  if (!raw) {
    const empty = `No model text returned.`;
    return {
      subject: `${input.accountName}: NYISO update`,
      body: empty,
      callToAction: "Would a short follow-up be useful?",
      wordCount: empty.split(/\s+/).filter(Boolean).length,
      warnings: [],
    };
  }

  let parsed: { subject?: string; body?: string; callToAction?: string };
  const trimmed = raw.trim();
  const candidate =
    trimmed.startsWith("{") && trimmed.endsWith("}")
      ? trimmed
      : (() => {
          const start = trimmed.indexOf("{");
          const end = trimmed.lastIndexOf("}");
          return start >= 0 && end > start
            ? trimmed.slice(start, end + 1)
            : trimmed;
        })();
  try {
    parsed = JSON.parse(candidate) as {
      subject?: string;
      body?: string;
      callToAction?: string;
    };
  } catch (error) {
    const cleaned = raw.replace(/```json|```/gi, "").trim();
    return {
      subject: `${input.accountName}: NYISO benchmark note`,
      body: cleaned,
      callToAction: "Would a short compare be useful this week?",
      wordCount: cleaned.split(/\s+/).filter(Boolean).length,
      warnings: [],
    };
  }

  const subject = parsed.subject?.trim() ?? "";
  const body = parsed.body?.trim() ?? "";
  const callToAction = parsed.callToAction?.trim() ?? "";
  const normalizedSubject =
    subject || `${input.accountName}: NYISO benchmark note`;
  const normalizedBody = body || JSON.stringify(parsed);
  const normalizedCta =
    callToAction || "Would a short compare be useful this week?";

  return {
    subject: normalizedSubject,
    body: normalizedBody,
    callToAction: normalizedCta,
    wordCount: normalizedBody.split(/\s+/).filter(Boolean).length,
    warnings: [],
  };
}

function buildFallbackDraft(
  input: GenerateOutreachInput,
): GenerateOutreachOutput {
  const signal = input.context.signals[0];
  const article = input.context.content[0];
  const signalHost = signal
    ? new URL(signal.sourceUrl).hostname.replace(/^www\./, "")
    : "nyiso.com";
  const articleHost = article
    ? new URL(article.url).hostname.replace(/^www\./, "")
    : "modoenergy.com";
  const signalFact = signal
    ? `${signal.headline} (${signal.occurredAt})`
    : `Recent NYISO queue and financing activity this week`;
  const articleFact = article ? article.title : "latest Modo NYISO research";

  const body = `${signalFact}. Source: ${signalHost}.

For ${input.accountName}, this points to a timing and positioning decision where benchmark and queue context matter more than generic market averages. We can compare this against ${articleFact}. Source: ${articleHost}.

If useful, I can send a one-page benchmark snapshot and get your feedback on whether it reflects your current assumptions.`;

  return {
    subject: `${input.accountName}: NYISO benchmark note`,
    body,
    callToAction: "Would a short review call be useful this week?",
    wordCount: body.split(/\s+/).filter(Boolean).length,
    warnings: [],
  };
}

function validateDraft(
  input: GenerateOutreachInput,
  draft: GenerateOutreachOutput,
): { valid: boolean; warnings: string[] } {
  const warnings: string[] = [];
  const banned = collectBannedWords(
    `${draft.subject} ${draft.body} ${draft.callToAction}`,
  );
  if (banned.length > 0) {
    warnings.push(...banned.map((word) => `Banned word detected: ${word}`));
  }

  const paragraphCount = countParagraphs(draft.body);
  if (paragraphCount > 5) {
    warnings.push(`Paragraph count out of range: ${paragraphCount}.`);
  }
  if (draft.wordCount < 40) {
    warnings.push(`Draft is too short: ${draft.wordCount} words.`);
  }
  if (paragraphCount === 1 && (draft.wordCount < 60 || draft.wordCount > 120)) {
    warnings.push(
      `Single-paragraph draft must stay between 60-120 words (found ${draft.wordCount}).`,
    );
  }
  if (input.length === "short" && draft.wordCount > 160) {
    warnings.push(
      `Short draft exceeded 160-word ceiling (${draft.wordCount}).`,
    );
  }
  if (input.length === "medium" && draft.wordCount > 220) {
    warnings.push(
      `Medium draft exceeded 220-word ceiling (${draft.wordCount}).`,
    );
  }
  if (!hasCitationInBody(draft.body, input)) {
    warnings.push("Draft body must include at least one citation reference.");
  }

  return { valid: warnings.length === 0, warnings };
}

/**
 * Generates an outreach draft in Modo voice and validates banned-word constraints.
 */
export async function generateOutreach(
  input: GenerateOutreachInput,
): Promise<GenerateOutreachOutput> {
  const first = await requestDraft(input, "");
  const firstValidation = validateDraft(input, first);
  if (firstValidation.valid) {
    return { ...first, warnings: [] };
  }

  const second = await requestDraft(
    input,
    `Rewrite fully to satisfy these constraints exactly:
- Remove banned terms and avoid all prohibited words.
- Structure with ${input.length === "short" ? "exactly 3 paragraphs" : "4-5 paragraphs"}.
- Keep ${input.length === "short" ? "between 60-160 words" : "between 90-220 words"}.
- End with one specific small ask.`,
  );
  const secondValidation = validateDraft(input, second);
  if (secondValidation.valid) {
    return { ...second, warnings: [] };
  }

  return buildFallbackDraft(input);
}
