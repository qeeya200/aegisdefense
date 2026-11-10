import { getSessionUser, isAdmin } from "@/lib/auth";
import { execute, queryOne, withTransaction } from "@/lib/db";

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
  const admin = await getSessionUser();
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

  const exists = await queryOne<{ id: string }>(
    "SELECT id FROM users WHERE id = ?",
    [params.id],
  );
  if (!exists) return failure(404, "NOT_FOUND", "Account not found.");

  await withTransaction(async (tx) => {
    if (role) {
      await tx.execute("UPDATE users SET role = ? WHERE id = ?", [
        role,
        params.id,
      ]);
    }

    if (disabled !== null) {
      await tx.execute("UPDATE users SET disabled = ? WHERE id = ?", [
        disabled ? 1 : 0,
        params.id,
      ]);

      if (disabled) {
        // Drop every live session and presence record for the banned account.
        await tx.execute("DELETE FROM sessions WHERE user_id = ?", [params.id]);
        await tx.execute(
          "UPDATE users SET last_seen_at = NULL, presence = NULL WHERE id = ?",
          [params.id],
        );
      }
    }
  });

  return Response.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
}

/** DELETE /api/admin/users/:id — removes an account and all of its cloud data. */
export async function DELETE(_request: Request, { params }: RouteContext) {
  const admin = await getSessionUser();
  if (!isAdmin(admin)) {
    return failure(403, "FORBIDDEN", "Administrator privileges are required.");
  }

  if (params.id === admin!.id) {
    return failure(400, "SELF_DELETE", "You cannot delete your own account.");
  }

  const deleted = await execute("DELETE FROM users WHERE id = ?", [params.id]);

  if (deleted === 0) return failure(404, "NOT_FOUND", "Account not found.");

  return Response.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
}
