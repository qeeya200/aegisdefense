import { getSessionUser } from "@/lib/auth";
import { ownsFile, saveFileOriginal } from "@/lib/cloud";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_ORIGINAL_BYTES = 20 * 1024 * 1024;

interface RouteContext {
  params: { id: string };
}

function failure(status: number, code: string, message: string) {
  return Response.json(
    { error: { code, message } },
    { status, headers: { "Cache-Control": "no-store" } },
  );
}

function decodeFileName(raw: string | null): string {
  const fallback = "original";
  if (!raw) return fallback;

  let name = raw;
  try {
    name = decodeURIComponent(raw);
  } catch {
    // Keep the raw header when it is not valid percent-encoding.
  }

  const cleaned = name
    .replace(/[\\/:*?"<>|\r\n]+/g, "_")
    .trim()
    .slice(0, 160);
  return cleaned || fallback;
}

/** POST /api/files/:id/original — stores the owner's uploaded binary. */
export async function POST(request: Request, { params }: RouteContext) {
  const user = await getSessionUser();
  if (!user) {
    return failure(401, "UNAUTHORIZED", "Sign in to upload files.");
  }

  if (!(await ownsFile(user.id, params.id))) {
    return failure(404, "NOT_FOUND", "File not found.");
  }

  const contentLength = Number(request.headers.get("content-length") ?? "0");
  if (contentLength > MAX_ORIGINAL_BYTES) {
    return failure(
      413,
      "ORIGINAL_TOO_LARGE",
      "The original file exceeds the 20 MB limit.",
    );
  }

  let data: Buffer;
  try {
    data = Buffer.from(await request.arrayBuffer());
  } catch {
    return failure(400, "INVALID_BODY", "The original file could not be read.");
  }

  if (data.length === 0) {
    return failure(400, "EMPTY_FILE", "The original file is empty.");
  }
  if (data.length > MAX_ORIGINAL_BYTES) {
    return failure(
      413,
      "ORIGINAL_TOO_LARGE",
      "The original file exceeds the 20 MB limit.",
    );
  }

  const saved = await saveFileOriginal(user.id, params.id, {
    fileName: decodeFileName(request.headers.get("x-file-name")),
    mimeType:
      (request.headers.get("x-file-type") ?? "").trim().slice(0, 120) ||
      "application/octet-stream",
    data,
  });

  if (!saved) {
    return failure(404, "NOT_FOUND", "File not found.");
  }

  return Response.json(
    { ok: true, size: data.length },
    { headers: { "Cache-Control": "no-store" } },
  );
}
