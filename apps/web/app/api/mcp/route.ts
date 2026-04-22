import { createMcpHandler } from "@vercel/mcp-adapter";
import {
  DraftOutreachInputSchema,
  type DraftOutreachInput,
  GetMarketSignalsInputSchema,
  type GetMarketSignalsInput,
  GetPublicContentInputSchema,
  type GetPublicContentInput,
  ScoreAccountFitInputSchema,
  type ScoreAccountFitInput,
} from "@relay/types";
import { dispatchTool } from "../../../lib/dispatchTool";

const handler = createMcpHandler(
  (server) => {
    server.tool(
      "get_market_signals",
      "Public signals (queue updates, financings, press releases, regulatory) for a specified ISO.",
      GetMarketSignalsInputSchema.shape,
      async (args: GetMarketSignalsInput) => ({
        content: [{ type: "text" as const, text: JSON.stringify(await dispatchTool("get_market_signals", args)) }],
      }),
    );
    server.tool(
      "get_public_content",
      "Recent public research and news from Modo Energy and its competitors on a topic.",
      GetPublicContentInputSchema.shape,
      async (args: GetPublicContentInput) => ({
        content: [{ type: "text" as const, text: JSON.stringify(await dispatchTool("get_public_content", args)) }],
      }),
    );
    server.tool(
      "score_account_fit",
      "Score a named account's fit against Modo's ICP in a specified market. Includes reasoning.",
      ScoreAccountFitInputSchema.shape,
      async (args: ScoreAccountFitInput) => ({
        content: [{ type: "text" as const, text: JSON.stringify(await dispatchTool("score_account_fit", args)) }],
      }),
    );
    server.tool(
      "draft_outreach",
      "Draft a short, personalised outreach email in Modo's voice for a target account.",
      DraftOutreachInputSchema.shape,
      async (args: DraftOutreachInput) => ({
        content: [{ type: "text" as const, text: JSON.stringify(await dispatchTool("draft_outreach", args)) }],
      }),
    );
  },
  {},
  { basePath: "/api" },
);

export { handler as GET, handler as POST };
