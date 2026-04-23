import assert from "node:assert/strict";
import test from "node:test";
import { loadSeedAccounts, loadSeedSignals } from "@relay/data";
import { scoreAccountFit } from "./tools/scoreAccountFit.js";

function daysAgo(isoDate: string): number {
  return (Date.now() - new Date(isoDate).getTime()) / (1000 * 60 * 60 * 24);
}

test("score_account_fit matches deterministic formulas for Key Capture Energy", async () => {
  const output = await scoreAccountFit({
    accountName: "Key Capture Energy",
    market: "NYISO",
    archetype: "auto",
  });
  assert.ok(output.data, "expected scored account");

  const accounts = await loadSeedAccounts("NYISO");
  const account = accounts.find((item) => item.name === "Key Capture Energy");
  assert.ok(account, "seed account should exist");

  const knownAssets = account.knownAssets ?? [];
  const totalMw = knownAssets.reduce((sum, asset) => sum + asset.capacityMW, 0);
  const signals = (await loadSeedSignals("NYISO")).filter((signal) =>
    signal.entities.some((entity) =>
      entity.name.toLowerCase().includes("key capture energy"),
    ),
  );
  const signalAges = signals.map((signal) => daysAgo(signal.occurredAt));
  const recentActivity =
    signalAges.filter((age) => age <= 90).length >= 3
      ? 25
      : signalAges.filter((age) => age <= 90).length >= 1
        ? 15
        : signalAges.some((age) => age <= 180)
          ? 5
          : 0;
  const marketPresence = knownAssets.some(
    (asset) => asset.status === "operational",
  )
    ? 25
    : knownAssets.some(
          (asset) =>
            asset.status === "queue" || asset.status === "construction",
        )
      ? 15
      : knownAssets.some((asset) => asset.status === "planned")
        ? 8
        : 0;
  const portfolioSize = Math.min(25, Math.round(5 * Math.log10(totalMw + 10)));

  assert.equal(output.data.components.marketPresence, marketPresence);
  assert.equal(output.data.components.portfolioSize, portfolioSize);
  assert.equal(output.data.components.recentActivity, recentActivity);
  assert.equal(
    output.data.overall,
    output.data.components.marketPresence +
      output.data.components.portfolioSize +
      output.data.components.recentActivity +
      output.data.components.modoRelevance,
  );
});
