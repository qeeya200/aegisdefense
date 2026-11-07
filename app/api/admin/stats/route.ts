import { getSessionUser, isAdmin } from "@/lib/auth";
import { getDb } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** GET /api/admin/stats — platform-wide usage counters. */
export async function GET() {
  const user = getSessionUser();
  if (!isAdmin(user)) {
    return Response.json(
      { error: { code: "FORBIDDEN", message: "Administrator privileges are required." } },
      { status: 403, headers: { "Cache-Control": "no-store" } },
    );
  }

  const db = getDb();
  const total = (table: string) =>
    (
      db.prepare(`SELECT COUNT(*) AS count FROM ${table}`).get() as {
        count: number;
      }
    ).count;
  const since = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();

  const recent = (table: string) =>
    (
      db
        .prepare(`SELECT COUNT(*) AS count FROM ${table} WHERE created_at > ?`)
        .get(since) as { count: number }
    ).count;

  return Response.json(
    {
      stats: {
        users: total("users"),
        admins: (
          db
            .prepare("SELECT COUNT(*) AS count FROM users WHERE role = 'admin'")
            .get() as { count: number }
        ).count,
        files: total("files"),
        reports: total("reports"),
        logs: total("defense_logs"),
        newUsers7d: recent("users"),
        newReports7d: recent("reports"),
        newLogs7d: recent("defense_logs"),
      },
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
