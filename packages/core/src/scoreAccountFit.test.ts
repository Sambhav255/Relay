import assert from "node:assert/strict";
import test from "node:test";
import { scoreAccountFit } from "./tools/scoreAccountFit.js";

test("score_account_fit returns null for unknown account", async () => {
  const output = await scoreAccountFit({
    accountName: "Totally Unknown Company",
    market: "NYISO",
    archetype: "auto",
  });
  assert.equal(output.data, null);
  assert.equal(output.citations.length, 0);
});

test("score_account_fit returns valid fit score with rationale and evidence", async () => {
  const output = await scoreAccountFit({
    accountName: "Convergent Energy + Power",
    market: "NYISO",
    archetype: "auto",
  });
  assert.ok(output.data, "expected score data");
  assert.ok(output.data.rationale.length > 20);
  assert.ok(output.data.evidence.length >= 3);
  assert.equal(
    output.data.overall,
    output.data.components.marketPresence +
      output.data.components.portfolioSize +
      output.data.components.recentActivity +
      output.data.components.modoRelevance,
  );
});
