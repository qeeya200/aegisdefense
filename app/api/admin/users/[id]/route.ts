import { getSessionUser, isAdmin } from "@/lib/auth";
import { getDb } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

interface RouteContext {
  params: { id: string };
}

function failure(status: number, code: string, message: string) {
  return Response.json(
    { error: { code, message } },
    { status, headers: { "Cache-Control": "no-store" } },
  );
}

/** PATCH /api/admin/users/:id — change a role or enable/disable an account. */
export async function PATCH(request: Request, { params }: RouteContext) {
  const admin = getSessionUser();
  if (!isAdmin(admin)) {
    return failure(403, "FORBIDDEN", "Administrator privileges are required.");
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return failure(400, "INVALID_JSON", "Request body must be valid JSON.");
  }

  if (typeof body !== "object" || body === null) {
    return failure(400, "INVALID_BODY", "Request body must be an object.");
  }

  const role =
    "role" in body &&
    ((body as { role?: unknown }).role === "admin" ||
      (body as { role?: unknown }).role === "user")
      ? (body as { role: "admin" | "user" }).role
      : null;
  const disabled =
    "disabled" in body && typeof (body as { disabled?: unknown }).disabled === "boolean"
      ? (body as { disabled: boolean }).disabled
      : null;

  if (!role && disabled === null) {
    return failure(
      400,
      "INVALID_PATCH",
      "Provide a role or a disabled flag.",
    );
  }

  if (params.id === admin!.id) {
    if (role) {
      return failure(
        400,
        "SELF_ROLE_CHANGE",
        "You cannot change your own administrator role.",
      );
    }
    if (disabled === true) {
      return failure(
        400,
        "SELF_DISABLE",
        "You cannot disable the account you are signed in with.",
      );
    }
  }

  const db = getDb();
  const exists = db
    .prepare("SELECT id FROM users WHERE id = ?")
    .get(params.id) as { id: string } | undefined;
  if (!exists) return failure(404, "NOT_FOUND", "Account not found.");

  if (role) {
    db.prepare("UPDATE users SET role = ? WHERE id = ?").run(role, params.id);
  }

  if (disabled !== null) {
    db.prepare("UPDATE users SET disabled = ? WHERE id = ?").run(
      disabled ? 1 : 0,
      params.id,
    );

    if (disabled) {
      // Drop every live session and presence record for the banned account.
      db.prepare("DELETE FROM sessions WHERE user_id = ?").run(params.id);
      db.prepare(
        "UPDATE users SET last_seen_at = NULL, presence = NULL WHERE id = ?",
      ).run(params.id);
    }
  }

  return Response.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
}

/** DELETE /api/admin/users/:id — removes an account and all of its cloud data. */
export async function DELETE(_request: Request, { params }: RouteContext) {
  const admin = getSessionUser();
  if (!isAdmin(admin)) {
    return failure(403, "FORBIDDEN", "Administrator privileges are required.");
  }

  if (params.id === admin!.id) {
    return failure(400, "SELF_DELETE", "You cannot delete your own account.");
  }

  const result = getDb()
    .prepare("DELETE FROM users WHERE id = ?")
    .run(params.id);

  if (result.changes === 0) return failure(404, "NOT_FOUND", "Account not found.");

  return Response.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
}
