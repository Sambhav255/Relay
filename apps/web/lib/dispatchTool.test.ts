import assert from "node:assert/strict";
import test from "node:test";
import type { ScoreAccountFitOutput } from "@relay/types";
import {
  ToolInputValidationError,
  UnknownToolError,
  dispatchTool,
} from "./dispatchTool.js";

test("dispatchTool throws UnknownToolError for unsupported tool", async () => {
  await assert.rejects(
    () => dispatchTool("not_a_tool", {}),
    (error: unknown) => error instanceof UnknownToolError,
  );
});

test("dispatchTool validates payloads before execution", async () => {
  await assert.rejects(
    () => dispatchTool("get_market_signals", { iso: "NOPE", window: "30d" }),
    (error: unknown) => error instanceof ToolInputValidationError,
  );
});

test("dispatchTool returns typed score_account_fit output", async () => {
  const response = (await dispatchTool("score_account_fit", {
    accountName: "Key Capture Energy",
    market: "NYISO",
  })) as ScoreAccountFitOutput;
  if (!("data" in response) || !response.data) {
    throw new Error("Expected non-null score data");
  }
  assert.ok(typeof response.data.overall === "number");
  assert.ok(response.data.overall >= 0 && response.data.overall <= 100);
});
