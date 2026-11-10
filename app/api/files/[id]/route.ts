import { getSessionUser } from "@/lib/auth";
import {
  deleteFile,
  getFileProject,
  renameFile,
} from "@/lib/cloud";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function failure(status: number, code: string, message: string) {
  return Response.json(
    { error: { code, message } },
    { status, headers: { "Cache-Control": "no-store" } },
  );
}

interface RouteContext {
  params: { id: string };
}

/** GET /api/files/:id — returns the stored dossier for reopening. */
export async function GET(_request: Request, { params }: RouteContext) {
  const user = await getSessionUser();
  if (!user) return failure(401, "UNAUTHORIZED", "Sign in to read cloud files.");

  const project = await getFileProject(user.id, params.id);
  if (!project) return failure(404, "NOT_FOUND", "File not found.");

  return Response.json(
    { project },
    { headers: { "Cache-Control": "no-store" } },
  );
}

/** PATCH /api/files/:id — renames an owned dossier. */
export async function PATCH(request: Request, { params }: RouteContext) {
  const user = await getSessionUser();
  if (!user) return failure(401, "UNAUTHORIZED", "Sign in to rename cloud files.");

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return failure(400, "INVALID_JSON", "Request body must be valid JSON.");
  }

  const title = isRecord(body) ? String(body.title ?? "").trim() : "";
  if (!title) return failure(400, "INVALID_TITLE", "A new title is required.");

  const renamed = await renameFile(user.id, params.id, title);
  if (!renamed) return failure(404, "NOT_FOUND", "File not found.");

  return Response.json(
    { ok: true },
    { headers: { "Cache-Control": "no-store" } },
  );
}

/** DELETE /api/files/:id — removes the dossier plus its reports and logs. */
export async function DELETE(_request: Request, { params }: RouteContext) {
  const user = await getSessionUser();
  if (!user) return failure(401, "UNAUTHORIZED", "Sign in to delete cloud files.");

  const deleted = await deleteFile(user.id, params.id);
  if (!deleted) return failure(404, "NOT_FOUND", "File not found.");

  return Response.json(
    { ok: true },
    { headers: { "Cache-Control": "no-store" } },
  );
}
