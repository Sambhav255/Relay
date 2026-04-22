import { loadSeedAccounts, loadSeedScores, loadSeedSignals } from "@relay/data";
import { RadarClient } from "../../components/radar/RadarClient";

export default async function RadarPage() {
  const [accounts, scoresByAccountId, signals] = await Promise.all([
    loadSeedAccounts("NYISO"),
    loadSeedScores(),
    loadSeedSignals("NYISO"),
  ]);

  return <RadarClient accounts={accounts} scoresByAccountId={scoresByAccountId} signals={signals} />;
}
