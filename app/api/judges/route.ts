import { getSessionUser } from "@/lib/auth";
import {
  createJudge,
  JudgeError,
  listSystemAndMine,
  normalizeJudgeInput,
} from "@/lib/judges-db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function jsonError(code: string, message: string, status: number) {
  return Response.json(
    { error: { code, message } },
    { status, headers: { "Cache-Control": "no-store" } },
  );
}

/** GET /api/judges — system presets plus the signed-in user's own judges. */
export async function GET() {
  const user = await getSessionUser();
  return Response.json(await listSystemAndMine(user?.id ?? null), {
    headers: { "Cache-Control": "no-store" },
  });
}

/** POST /api/judges — create a custom judge for the signed-in user. */
export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user) {
    return jsonError(
      "GUEST_FORBIDDEN",
      "Sign in to create custom judges.",
      403,
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonError("INVALID_JSON", "Request body must be valid JSON.", 400);
  }

  try {
    const judge = await createJudge(user.id, normalizeJudgeInput(body));
    return Response.json(
      { ok: true, judge },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    if (error instanceof JudgeError) {
      return jsonError(error.code, error.message, error.status);
    }
    console.error("[judges] create failed", error);
    return jsonError("JUDGE_CREATE_FAILED", "Could not create the judge.", 500);
  }
}
