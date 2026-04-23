import assert from "node:assert/strict";
import test from "node:test";
import {
  loadSeedAccounts,
  loadSeedContent,
  loadSeedScores,
  loadSeedSignals,
} from "./seed.js";

test("seed loader returns typed NYISO signals and accounts", async () => {
  const signals = await loadSeedSignals("NYISO");
  const accounts = await loadSeedAccounts("NYISO");

  assert.ok(signals.length > 0);
  assert.ok(accounts.length > 0);
  assert.ok(accounts.some((account) => account.name === "Key Capture Energy"));
});

test("seed loader returns content and score map", async () => {
  const modoContent = await loadSeedContent("modo");
  const scores = await loadSeedScores();

  assert.ok(modoContent.length > 0);
  assert.ok(Object.keys(scores).length > 0);
  assert.ok(scores["acc-keycapture"]);
});
