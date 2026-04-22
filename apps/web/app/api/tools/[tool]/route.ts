import { dispatchTool, ToolInputValidationError, UnknownToolError } from "../../../../lib/dispatchTool";
import { checkRateLimit } from "../../../../lib/rateLimit";

function getClientIp(request: Request): string {
  const forwardedFor = request.headers.get("x-forwarded-for");
  if (!forwardedFor) {
    return "unknown";
  }
  return forwardedFor.split(",")[0]?.trim() || "unknown";
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ tool: string }> },
): Promise<Response> {
  const { tool } = await params;
  const ip = getClientIp(request);
  const limit = checkRateLimit(ip);
  if (!limit.allowed) {
    return new Response(
      JSON.stringify({
        error: "rate limited",
        retryAfter: limit.retryAfterSeconds ?? 1,
      }),
      {
        status: 429,
        headers: {
          "Content-Type": "application/json",
          "Retry-After": String(limit.retryAfterSeconds ?? 1),
        },
      },
    );
  }

  const url = new URL(request.url);
  const fresh = url.searchParams.get("fresh") === "1";
  if (fresh) {
    console.debug(`[api/tools] fresh=1 requested for ${tool}`);
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return new Response(JSON.stringify({ error: "invalid JSON body" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  const bodySnippet = (() => {
    try {
      const serialized = JSON.stringify(body);
      return serialized.length > 200 ? `${serialized.slice(0, 200)}...` : serialized;
    } catch {
      return "[unserializable]";
    }
  })();

  try {
    const result = await dispatchTool(tool, body);
    return new Response(JSON.stringify(result), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (error: unknown) {
    if (error instanceof UnknownToolError) {
      return new Response(JSON.stringify({ error: "unknown tool", tool }), {
        status: 404,
        headers: { "Content-Type": "application/json" },
      });
    }
    if (error instanceof ToolInputValidationError) {
      return new Response(
        JSON.stringify({
          error: "validation failed",
          issues: error.issues,
        }),
        {
          status: 400,
          headers: { "Content-Type": "application/json" },
        },
      );
    }

    const message = error instanceof Error ? error.message : "Unknown internal error";
    const stack = error instanceof Error ? (error.stack ?? "(no stack)") : "(non-Error thrown)";
    console.error(
      `[api/tools] internal error tool=${tool} input=${bodySnippet} message=${message} stack=${stack}`,
    );
    return new Response(JSON.stringify({ error: "internal", message }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
}
