import { getSessionUser } from "@/lib/auth";
import {
  deleteDefenseLog,
  getDefenseLogMessages,
  renameDefenseLog,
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

/** GET /api/logs/:id — transcript messages for a defense record. */
export async function GET(_request: Request, { params }: RouteContext) {
  const user = await getSessionUser();
  if (!user) return failure(401, "UNAUTHORIZED", "Sign in to read defense logs.");

  const messages = await getDefenseLogMessages(user.id, params.id);
  if (!messages) return failure(404, "NOT_FOUND", "Defense log not found.");

  return Response.json(
    { messages },
    { headers: { "Cache-Control": "no-store" } },
  );
}

/** PATCH /api/logs/:id — renames an owned defense record. */
export async function PATCH(request: Request, { params }: RouteContext) {
  const user = await getSessionUser();
  if (!user) return failure(401, "UNAUTHORIZED", "Sign in to rename defense logs.");

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return failure(400, "INVALID_JSON", "Request body must be valid JSON.");
  }

  const title = isRecord(body) ? String(body.title ?? "").trim() : "";
  if (!title) return failure(400, "INVALID_TITLE", "A new title is required.");

  const renamed = await renameDefenseLog(user.id, params.id, title);
  if (!renamed) return failure(404, "NOT_FOUND", "Defense log not found.");

  return Response.json(
    { ok: true },
    { headers: { "Cache-Control": "no-store" } },
  );
}

/** DELETE /api/logs/:id — removes the defense record. */
export async function DELETE(_request: Request, { params }: RouteContext) {
  const user = await getSessionUser();
  if (!user) return failure(401, "UNAUTHORIZED", "Sign in to delete defense logs.");

  const deleted = await deleteDefenseLog(user.id, params.id);
  if (!deleted) return failure(404, "NOT_FOUND", "Defense log not found.");

  return Response.json(
    { ok: true },
    { headers: { "Cache-Control": "no-store" } },
  );
}
