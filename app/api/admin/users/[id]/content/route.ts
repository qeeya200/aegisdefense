import { getSessionUser, isAdmin, listLoginRecords } from "@/lib/auth";
import { queryOne } from "@/lib/db";
import { listDefenseLogs, listFiles, listReports } from "@/lib/cloud";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

interface RouteContext {
  params: { id: string };
}

/** GET /api/admin/users/:id/content — read-only view of a user's cloud data. */
export async function GET(_request: Request, { params }: RouteContext) {
  const admin = await getSessionUser();
  if (!isAdmin(admin)) {
    return Response.json(
      { error: { code: "FORBIDDEN", message: "Administrator privileges are required." } },
      { status: 403, headers: { "Cache-Control": "no-store" } },
    );
  }

  const target = await queryOne<{ id: string }>(
    "SELECT id FROM users WHERE id = ?",
    [params.id],
  );

  if (!target) {
    return Response.json(
      { error: { code: "NOT_FOUND", message: "Account not found." } },
      { status: 404, headers: { "Cache-Control": "no-store" } },
    );
  }

  const [files, reports, logs, logins] = await Promise.all([
    listFiles(params.id),
    listReports(params.id),
    listDefenseLogs(params.id),
    listLoginRecords(params.id),
  ]);

  return Response.json(
    { files, reports, logs, logins },
    { headers: { "Cache-Control": "no-store" } },
  );
}
