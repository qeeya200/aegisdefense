import { getSessionUser } from "@/lib/auth";
import { createDefenseLog, listDefenseLogs } from "@/lib/cloud";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_MESSAGES = 60;
const MAX_MESSAGE_CHARS = 2_000;
const MAX_BODY_BYTES = 1_200_000;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function unauthorized() {
  return Response.json(
    { error: { code: "UNAUTHORIZED", message: "Sign in to store defense logs." } },
    { status: 401, headers: { "Cache-Control": "no-store" } },
  );
}

/** GET /api/logs — defense session records of the signed-in account. */
export async function GET() {
  const user = await getSessionUser();
  if (!user) return unauthorized();

  return Response.json(
    { logs: await listDefenseLogs(user.id) },
    { headers: { "Cache-Control": "no-store" } },
  );
}

/** POST /api/logs — archives the transcript of a completed defense session. */
export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user) return unauthorized();

  const contentLength = Number(request.headers.get("content-length") ?? "0");
  if (contentLength > MAX_BODY_BYTES) {
    return Response.json(
      { error: { code: "PAYLOAD_TOO_LARGE", message: "This transcript is too large to archive." } },
      { status: 413, headers: { "Cache-Control": "no-store" } },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json(
      { error: { code: "INVALID_JSON", message: "Request body must be valid JSON." } },
      { status: 400, headers: { "Cache-Control": "no-store" } },
    );
  }

  if (!isRecord(body) || !Array.isArray(body.messages)) {
    return Response.json(
      { error: { code: "INVALID_LOG", message: "A transcript is required." } },
      { status: 400, headers: { "Cache-Control": "no-store" } },
    );
  }

  const messages = body.messages
    .slice(0, MAX_MESSAGES)
    .flatMap((entry) => {
      if (!isRecord(entry)) return [];
      const role = entry.role;
      if (role !== "user" && role !== "assistant") return [];
      const content =
        typeof entry.content === "string"
          ? entry.content.slice(0, MAX_MESSAGE_CHARS)
          : "";
      if (!content.trim()) return [];
      const judgeName =
        typeof entry.judgeName === "string" && entry.judgeName.trim()
          ? entry.judgeName.trim().slice(0, 80)
          : undefined;
      const judgeNameZh =
        typeof entry.judgeNameZh === "string" && entry.judgeNameZh.trim()
          ? entry.judgeNameZh.trim().slice(0, 80)
          : null;
      const judgeStyle =
        entry.judgeStyle === "sharp" ||
        entry.judgeStyle === "encouraging" ||
        entry.judgeStyle === "technical"
          ? entry.judgeStyle
          : undefined;
      return [
        {
          role,
          content,
          agentId: typeof entry.agentId === "string" ? entry.agentId : undefined,
          judgeName,
          judgeNameZh,
          judgeStyle,
          at: typeof entry.at === "string" ? entry.at : undefined,
        },
      ];
    });

  if (messages.length === 0) {
    return Response.json(
      { error: { code: "EMPTY_LOG", message: "The transcript has no messages." } },
      { status: 400, headers: { "Cache-Control": "no-store" } },
    );
  }

  const title =
    typeof body.title === "string" && body.title.trim()
      ? body.title.trim().slice(0, 200)
      : "Defense session";
  const fileId =
    typeof body.fileId === "string" && body.fileId ? body.fileId : null;

  const log = await createDefenseLog(user.id, { fileId, title, messages });
  return Response.json(
    { log },
    { status: 201, headers: { "Cache-Control": "no-store" } },
  );
}
