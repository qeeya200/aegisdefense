import { getSessionUser } from "@/lib/auth";
import {
  deleteJudge,
  getJudgeForViewer,
  JudgeError,
  normalizeJudgeInput,
  updateJudge,
} from "@/lib/judges-db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function jsonError(code: string, message: string, status: number) {
  return Response.json(
    { error: { code, message } },
    { status, headers: { "Cache-Control": "no-store" } },
  );
}

interface RouteContext {
  params: { id: string };
}

/** GET /api/judges/[id] — system, owned, or shared judge metadata. */
export async function GET(_request: Request, { params }: RouteContext) {
  const user = await getSessionUser();
  const judge = await getJudgeForViewer(user?.id ?? null, params.id);
  if (!judge) {
    return jsonError("JUDGE_NOT_FOUND", "Judge not found.", 404);
  }
  return Response.json(
    { judge },
    { headers: { "Cache-Control": "no-store" } },
  );
}

/** PATCH /api/judges/[id] — creator-only edit. */
export async function PATCH(request: Request, { params }: RouteContext) {
  const user = await getSessionUser();
  if (!user) {
    return jsonError("GUEST_FORBIDDEN", "Sign in to edit judges.", 403);
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonError("INVALID_JSON", "Request body must be valid JSON.", 400);
  }

  try {
    const judge = await updateJudge(
      user.id,
      params.id,
      normalizeJudgeInput(body),
    );
    return Response.json(
      { ok: true, judge },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    if (error instanceof JudgeError) {
      return jsonError(error.code, error.message, error.status);
    }
    console.error("[judges] update failed", error);
    return jsonError("JUDGE_UPDATE_FAILED", "Could not update the judge.", 500);
  }
}

/** DELETE /api/judges/[id] — creator-only delete (files cascade). */
export async function DELETE(_request: Request, { params }: RouteContext) {
  const user = await getSessionUser();
  if (!user) {
    return jsonError("GUEST_FORBIDDEN", "Sign in to delete judges.", 403);
  }

  try {
    const deleted = await deleteJudge(user.id, params.id);
    if (!deleted) {
      return jsonError("JUDGE_NOT_FOUND", "Judge not found.", 404);
    }
    return Response.json(
      { ok: true },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    if (error instanceof JudgeError) {
      return jsonError(error.code, error.message, error.status);
    }
    console.error("[judges] delete failed", error);
    return jsonError("JUDGE_DELETE_FAILED", "Could not delete the judge.", 500);
  }
}
