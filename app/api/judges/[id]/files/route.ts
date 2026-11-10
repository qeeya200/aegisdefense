import { getSessionUser } from "@/lib/auth";
import {
  addJudgeFile,
  JudgeError,
  listJudgeFiles,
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

/** GET /api/judges/[id]/files — creator-only knowledge-base listing. */
export async function GET(_request: Request, { params }: RouteContext) {
  const user = await getSessionUser();
  if (!user) {
    return jsonError("GUEST_FORBIDDEN", "Sign in to view knowledge bases.", 403);
  }

  try {
    return Response.json(
      { files: await listJudgeFiles(user.id, params.id) },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    if (error instanceof JudgeError) {
      return jsonError(error.code, error.message, error.status);
    }
    console.error("[judges] list files failed", error);
    return jsonError("FILES_FAILED", "Could not load knowledge files.", 500);
  }
}

/** POST /api/judges/[id]/files — store extracted text for a judge. */
export async function POST(request: Request, { params }: RouteContext) {
  const user = await getSessionUser();
  if (!user) {
    return jsonError("GUEST_FORBIDDEN", "Sign in to manage knowledge files.", 403);
  }

  const contentLength = Number(request.headers.get("content-length") ?? "0");
  if (contentLength > 6_000_000) {
    return jsonError(
      "PAYLOAD_TOO_LARGE",
      "Knowledge files must be 15 MB or smaller.",
      413,
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonError("INVALID_JSON", "Request body must be valid JSON.", 400);
  }

  if (typeof body !== "object" || body === null) {
    return jsonError("INVALID_BODY", "Request body must be an object.", 400);
  }

  const payload = body as {
    title?: unknown;
    mimeType?: unknown;
    size?: unknown;
    content?: unknown;
  };

  try {
    const file = await addJudgeFile(user.id, params.id, {
      title: payload.title,
      mimeType: payload.mimeType,
      size: payload.size,
      content: payload.content,
    });
    return Response.json(
      { ok: true, file },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    if (error instanceof JudgeError) {
      return jsonError(error.code, error.message, error.status);
    }
    console.error("[judges] add file failed", error);
    return jsonError("FILE_UPLOAD_FAILED", "Could not index the file.", 500);
  }
}
