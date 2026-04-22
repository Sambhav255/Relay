import {
  draftOutreach,
  getMarketSignals,
  getPublicContent,
  scoreAccountFit,
} from "@relay/core";
import {
  DraftOutreachInputSchema,
  type DraftOutreachOutput,
  GetMarketSignalsInputSchema,
  type GetMarketSignalsOutput,
  GetPublicContentInputSchema,
  type GetPublicContentOutput,
  ScoreAccountFitInputSchema,
  type ScoreAccountFitOutput,
} from "@relay/types";

type ValidationIssue = {
  code: string;
  message: string;
  path: PropertyKey[];
};

const toolMap = {
  get_market_signals: {
    inputSchema: GetMarketSignalsInputSchema,
  },
  get_public_content: {
    inputSchema: GetPublicContentInputSchema,
  },
  score_account_fit: {
    inputSchema: ScoreAccountFitInputSchema,
  },
  draft_outreach: {
    inputSchema: DraftOutreachInputSchema,
  },
};

export type ToolName = keyof typeof toolMap;
export type ToolResponseUnion =
  | GetMarketSignalsOutput
  | GetPublicContentOutput
  | ScoreAccountFitOutput
  | DraftOutreachOutput;

export class UnknownToolError extends Error {
  constructor(public readonly toolName: string) {
    super(`Unknown tool: ${toolName}`);
    this.name = "UnknownToolError";
  }
}

export class ToolInputValidationError extends Error {
  constructor(
    public readonly toolName: ToolName,
    public readonly issues: ValidationIssue[],
  ) {
    super(`Validation failed for tool ${toolName}`);
    this.name = "ToolInputValidationError";
  }
}

/**
 * Validates input and dispatches a tool call to the core layer.
 */
export async function dispatchTool(toolName: string, input: unknown): Promise<ToolResponseUnion> {
  if (!(toolName in toolMap)) {
    throw new UnknownToolError(toolName);
  }

  const typedToolName = toolName as ToolName;
  switch (typedToolName) {
    case "get_market_signals": {
      const parsed = toolMap.get_market_signals.inputSchema.safeParse(input);
      if (!parsed.success) {
        throw new ToolInputValidationError(typedToolName, parsed.error.issues);
      }
      return getMarketSignals(parsed.data);
    }
    case "get_public_content": {
      const parsed = toolMap.get_public_content.inputSchema.safeParse(input);
      if (!parsed.success) {
        throw new ToolInputValidationError(typedToolName, parsed.error.issues);
      }
      return getPublicContent(parsed.data);
    }
    case "score_account_fit": {
      const parsed = toolMap.score_account_fit.inputSchema.safeParse(input);
      if (!parsed.success) {
        throw new ToolInputValidationError(typedToolName, parsed.error.issues);
      }
      return scoreAccountFit(parsed.data);
    }
    case "draft_outreach": {
      const parsed = toolMap.draft_outreach.inputSchema.safeParse(input);
      if (!parsed.success) {
        throw new ToolInputValidationError(typedToolName, parsed.error.issues);
      }
      return draftOutreach(parsed.data);
    }
    default: {
      const exhaustive: never = typedToolName;
      throw new UnknownToolError(exhaustive);
    }
  }
}
