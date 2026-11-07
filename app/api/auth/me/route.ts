import { getDb } from "@/lib/db";
import { getAuthContext, getSessionUser } from "@/lib/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** GET /api/auth/me — current session + guest quota. */
export async function GET() {
  return Response.json(getAuthContext(), {
    headers: { "Cache-Control": "no-store" },
  });
}

/** PATCH /api/auth/me — update the signed-in user's display name. */
export async function PATCH(request: Request) {
  const user = getSessionUser();
  if (!user) {
    return Response.json(
      { error: { code: "UNAUTHORIZED", message: "Sign in to update your profile." } },
      { status: 401, headers: { "Cache-Control": "no-store" } },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json(
      { error: { code: "INVALID_JSON", message: "Request body must be valid JSON." } },
      { status: 400, headers: { "Cache-Control": "no-store" } },
    );
  }

  const nickname =
    typeof body === "object" && body !== null && "nickname" in body
      ? String((body as { nickname?: unknown }).nickname ?? "").trim().slice(0, 40)
      : "";

  getDb()
    .prepare("UPDATE users SET nickname = ? WHERE id = ?")
    .run(nickname || null, user.id);

  return Response.json(
    { ok: true, user: { ...user, nickname: nickname || null } },
    { headers: { "Cache-Control": "no-store" } },
  );
}
