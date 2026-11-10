import { getSessionUser, isAdmin } from "@/lib/auth";
import { queryOne } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** GET /api/admin/stats — platform-wide usage counters. */
export async function GET() {
  const user = await getSessionUser();
  if (!isAdmin(user)) {
    return Response.json(
      { error: { code: "FORBIDDEN", message: "Administrator privileges are required." } },
      { status: 403, headers: { "Cache-Control": "no-store" } },
    );
  }

  const since = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();

  const count = async (sql: string, params: unknown[] = []) => {
    const row = await queryOne<{ count: string }>(sql, params);
    return Number(row?.count ?? 0);
  };

  const [users, admins, files, reports, logs, newUsers7d, newReports7d, newLogs7d] =
    await Promise.all([
      count("SELECT COUNT(*) AS count FROM users"),
      count("SELECT COUNT(*) AS count FROM users WHERE role = 'admin'"),
      count("SELECT COUNT(*) AS count FROM files"),
      count("SELECT COUNT(*) AS count FROM reports"),
      count("SELECT COUNT(*) AS count FROM defense_logs"),
      count("SELECT COUNT(*) AS count FROM users WHERE created_at > ?", [since]),
      count("SELECT COUNT(*) AS count FROM reports WHERE created_at > ?", [
        since,
      ]),
      count("SELECT COUNT(*) AS count FROM defense_logs WHERE created_at > ?", [
        since,
      ]),
    ]);

  return Response.json(
    {
      stats: {
        users,
        admins,
        files,
        reports,
        logs,
        newUsers7d,
        newReports7d,
        newLogs7d,
      },
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
