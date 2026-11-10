import { getSessionUser } from "@/lib/auth";
import {
  deleteReport,
  getReportPayload,
  renameReport,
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

/** GET /api/reports/:id — the archived report plus transcript. */
export async function GET(_request: Request, { params }: RouteContext) {
  const user = await getSessionUser();
  if (!user) return failure(401, "UNAUTHORIZED", "Sign in to read cloud reports.");

  const payload = await getReportPayload(user.id, params.id);
  if (!payload) return failure(404, "NOT_FOUND", "Report not found.");

  return Response.json(
    { payload },
    { headers: { "Cache-Control": "no-store" } },
  );
}

/** PATCH /api/reports/:id — renames an owned report. */
export async function PATCH(request: Request, { params }: RouteContext) {
  const user = await getSessionUser();
  if (!user) return failure(401, "UNAUTHORIZED", "Sign in to rename cloud reports.");

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return failure(400, "INVALID_JSON", "Request body must be valid JSON.");
  }

  const title = isRecord(body) ? String(body.title ?? "").trim() : "";
  if (!title) return failure(400, "INVALID_TITLE", "A new title is required.");

  const renamed = await renameReport(user.id, params.id, title);
  if (!renamed) return failure(404, "NOT_FOUND", "Report not found.");

  return Response.json(
    { ok: true },
    { headers: { "Cache-Control": "no-store" } },
  );
}

/** DELETE /api/reports/:id — removes the report from cloud history. */
export async function DELETE(_request: Request, { params }: RouteContext) {
  const user = await getSessionUser();
  if (!user) return failure(401, "UNAUTHORIZED", "Sign in to delete cloud reports.");

  const deleted = await deleteReport(user.id, params.id);
  if (!deleted) return failure(404, "NOT_FOUND", "Report not found.");

  return Response.json(
    { ok: true },
    { headers: { "Cache-Control": "no-store" } },
  );
}
