import { getSessionUser, isAdmin, listLoginRecords } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { listDefenseLogs, listFiles, listReports } from "@/lib/cloud";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

interface RouteContext {
  params: { id: string };
}

/** GET /api/admin/users/:id/content — read-only view of a user's cloud data. */
export async function GET(_request: Request, { params }: RouteContext) {
  const admin = getSessionUser();
  if (!isAdmin(admin)) {
    return Response.json(
      { error: { code: "FORBIDDEN", message: "Administrator privileges are required." } },
      { status: 403, headers: { "Cache-Control": "no-store" } },
    );
  }

  const target = getDb()
    .prepare("SELECT id FROM users WHERE id = ?")
    .get(params.id) as { id: string } | undefined;

  if (!target) {
    return Response.json(
      { error: { code: "NOT_FOUND", message: "Account not found." } },
      { status: 404, headers: { "Cache-Control": "no-store" } },
    );
  }

  return Response.json(
    {
      files: listFiles(params.id),
      reports: listReports(params.id),
      logs: listDefenseLogs(params.id),
      logins: listLoginRecords(params.id),
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
