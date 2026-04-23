type ScoreRationaleInput = {
  accountName: string;
  market: string;
  archetype: "developer" | "financier" | "optimizer" | "owner";
  components: {
    marketPresence: number;
    portfolioSize: number;
    recentActivity: number;
    modoRelevance: number;
  };
  overall: number;
  evidence: string[];
};

/**
 * Generates a 3-5 sentence explanation for deterministic score components.
 * The model is constrained to explain numbers without modifying them.
 */
export async function generateScoreRationale(
  input: ScoreRationaleInput,
): Promise<string> {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    return `${input.accountName} scores ${input.overall}/100 in ${input.market}. Market presence is ${input.components.marketPresence}/25, portfolio size is ${input.components.portfolioSize}/25, recent activity is ${input.components.recentActivity}/25, and Modo relevance is ${input.components.modoRelevance}/25. This reflects current public signals and known assets.`;
  }

  const { default: Groq } = await import("groq-sdk");
  const client = new Groq({ apiKey });
  const response = await client.chat.completions.create({
    model: "llama-3.1-8b-instant",
    temperature: 0.2,
    max_tokens: 220,
    messages: [
      {
        role: "system",
        content:
          "You explain deterministic scoring outputs. Never change numbers. Write exactly 3-5 concise sentences in plain text and reference the provided facts.",
      },
      {
        role: "user",
        content: `Account: ${input.accountName}
Market: ${input.market}
Archetype: ${input.archetype}
Overall: ${input.overall}/100
Components:
- marketPresence: ${input.components.marketPresence}/25
- portfolioSize: ${input.components.portfolioSize}/25
- recentActivity: ${input.components.recentActivity}/25
- modoRelevance: ${input.components.modoRelevance}/25
Evidence:
${input.evidence.map((line) => `- ${line}`).join("\n")}
`,
      },
    ],
  });

  const text = response.choices[0]?.message?.content?.trim();
  if (!text) {
    return `${input.accountName} scores ${input.overall}/100 in ${input.market}. Market presence is ${input.components.marketPresence}/25, portfolio size is ${input.components.portfolioSize}/25, recent activity is ${input.components.recentActivity}/25, and Modo relevance is ${input.components.modoRelevance}/25. The rationale is grounded in the cited evidence.`;
  }
  return text;
}
