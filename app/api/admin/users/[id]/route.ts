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

/** PATCH /api/admin/users/:id — promote or demote an account. */
export async function PATCH(request: Request, { params }: RouteContext) {
  const admin = getSessionUser();
  if (!isAdmin(admin)) {
    return failure(403, "FORBIDDEN", "Administrator privileges are required.");
  }

  if (params.id === admin!.id) {
    return failure(
      400,
      "SELF_ROLE_CHANGE",
      "You cannot change your own administrator role.",
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return failure(400, "INVALID_JSON", "Request body must be valid JSON.");
  }

  const role =
    typeof body === "object" &&
    body !== null &&
    "role" in body &&
    ((body as { role?: unknown }).role === "admin" ||
      (body as { role?: unknown }).role === "user")
      ? (body as { role: "admin" | "user" }).role
      : null;

  if (!role) return failure(400, "INVALID_ROLE", "Role must be 'admin' or 'user'.");

  const result = getDb()
    .prepare("UPDATE users SET role = ? WHERE id = ?")
    .run(role, params.id);

  if (result.changes === 0) return failure(404, "NOT_FOUND", "Account not found.");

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
