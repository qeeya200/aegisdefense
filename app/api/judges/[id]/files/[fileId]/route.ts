import { getSessionUser } from "@/lib/auth";
import {
  deleteJudgeFile,
  JudgeError,
} from "@/lib/judges-db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

interface RouteContext {
  params: { id: string; fileId: string };
}

function jsonError(code: string, message: string, status: number) {
  return Response.json(
    { error: { code, message } },
    { status, headers: { "Cache-Control": "no-store" } },
  );
}

/** DELETE /api/judges/[id]/files/[fileId] — creator-only file removal. */
export async function DELETE(_request: Request, { params }: RouteContext) {
  const user = await getSessionUser();
  if (!user) {
    return jsonError("GUEST_FORBIDDEN", "Sign in to manage knowledge files.", 403);
  }

  try {
    const deleted = await deleteJudgeFile(user.id, params.id, params.fileId);
    if (!deleted) {
      return jsonError("FILE_NOT_FOUND", "Knowledge file not found.", 404);
    }
    return Response.json(
      { ok: true },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    if (error instanceof JudgeError) {
      return jsonError(error.code, error.message, error.status);
    }
    console.error("[judges] delete file failed", error);
    return jsonError("FILE_DELETE_FAILED", "Could not delete the file.", 500);
  }
}
