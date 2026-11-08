import { computePresence, getSessionUser, isAdmin } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { countUserContent } from "@/lib/cloud";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

interface UserRow {
  id: string;
  phone: string;
  nickname: string | null;
  role: string;
  avatar: string | null;
  last_seen_at: string | null;
  presence: string | null;
  disabled: number;
  created_at: string;
  last_login_at: string | null;
}

/** GET /api/admin/users — account list with per-user content counts. */
export async function GET(request: Request) {
  const user = getSessionUser();
  if (!isAdmin(user)) {
    return Response.json(
      { error: { code: "FORBIDDEN", message: "Administrator privileges are required." } },
      { status: 403, headers: { "Cache-Control": "no-store" } },
    );
  }

  const query = new URL(request.url).searchParams.get("query")?.trim() ?? "";
  const db = getDb();

  const rows = (
    query
      ? db
          .prepare(
            `SELECT id, phone, nickname, role, avatar, last_seen_at, presence,
                    disabled, created_at, last_login_at
             FROM users
             WHERE phone LIKE ? OR nickname LIKE ?
             ORDER BY created_at DESC LIMIT 200`,
          )
          .all(`%${query}%`, `%${query}%`)
      : db
          .prepare(
            `SELECT id, phone, nickname, role, avatar, last_seen_at, presence,
                    disabled, created_at, last_login_at
             FROM users ORDER BY created_at DESC LIMIT 200`,
          )
          .all()
  ) as UserRow[];

  return Response.json(
    {
      users: rows.map((row) => ({
        id: row.id,
        phone: row.phone,
        nickname: row.nickname,
        role: row.role === "admin" ? "admin" : "user",
        avatar: row.avatar,
        disabled: row.disabled === 1,
        status: computePresence(row.last_seen_at, row.presence),
        lastSeenAt: row.last_seen_at,
        createdAt: row.created_at,
        lastLoginAt: row.last_login_at,
        usage: countUserContent(row.id),
      })),
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
