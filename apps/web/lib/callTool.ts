import type {
  DraftOutreachInput,
  DraftOutreachOutput,
  GetMarketSignalsInput,
  GetMarketSignalsOutput,
  GetPublicContentInput,
  GetPublicContentOutput,
  ScoreAccountFitInput,
  ScoreAccountFitOutput,
} from "@relay/types";

type ToolMap = {
  get_market_signals: { input: GetMarketSignalsInput; output: GetMarketSignalsOutput };
  get_public_content: { input: GetPublicContentInput; output: GetPublicContentOutput };
  score_account_fit: { input: ScoreAccountFitInput; output: ScoreAccountFitOutput };
  draft_outreach: { input: DraftOutreachInput; output: DraftOutreachOutput };
};

export type ToolName = keyof ToolMap;
export type ToolInput<T extends ToolName> = ToolMap[T]["input"];
export type ToolOutput<T extends ToolName> = ToolMap[T]["output"];

export class ToolError extends Error {
  constructor(message: string, public readonly status?: number, public readonly body?: unknown) {
    super(message);
    this.name = "ToolError";
  }
}

export class ToolValidationError extends ToolError {
  constructor(status: number, body: unknown) {
    super("Tool input validation failed", status, body);
    this.name = "ToolValidationError";
  }
}

export class ToolNotFoundError extends ToolError {
  constructor(status: number, body: unknown) {
    super("Tool endpoint not found", status, body);
    this.name = "ToolNotFoundError";
  }
}

export class ToolRateLimitError extends ToolError {
  constructor(status: number, body: unknown) {
    super("Tool endpoint rate limited", status, body);
    this.name = "ToolRateLimitError";
  }
}

export class ToolInternalError extends ToolError {
  constructor(status: number, body: unknown) {
    super("Tool endpoint internal failure", status, body);
    this.name = "ToolInternalError";
  }
}

export class ToolNetworkError extends ToolError {
  public override readonly cause: Error;

  constructor(cause: Error) {
    super("Tool network failure");
    this.name = "ToolNetworkError";
    this.cause = cause;
  }
}

/**
 * Typed client wrapper for Relay internal tool HTTP endpoints.
 */
export async function callTool<T extends ToolName>(
  name: T,
  input: ToolInput<T>,
  opts?: { fresh?: boolean },
): Promise<ToolOutput<T>> {
  const url = new URL(`/api/tools/${name}`, "http://localhost");
  if (opts?.fresh) {
    url.searchParams.set("fresh", "1");
  }

  let response: Response;
  try {
    response = await fetch(`${url.pathname}${url.search}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    });
  } catch (error: unknown) {
    const cause = error instanceof Error ? error : new Error(String(error));
    throw new ToolNetworkError(cause);
  }

  const body = (await response.json().catch(() => null)) as unknown;
  if (response.ok) {
    return body as ToolOutput<T>;
  }

  if (response.status === 400) {
    throw new ToolValidationError(response.status, body);
  }
  if (response.status === 404) {
    throw new ToolNotFoundError(response.status, body);
  }
  if (response.status === 429) {
    throw new ToolRateLimitError(response.status, body);
  }
  if (response.status >= 500) {
    throw new ToolInternalError(response.status, body);
  }
  throw new ToolError("Tool request failed", response.status, body);
}