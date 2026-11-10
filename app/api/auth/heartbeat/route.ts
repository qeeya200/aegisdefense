import {
  getSessionUser,
  markUserOffline,
  touchUserPresence,
} from "@/lib/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * POST /api/auth/heartbeat — keeps the signed-in account's presence fresh.
 * The browser posts `{ away: true }` when the tab is hidden or idle.
 */
export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user) {
    return Response.json(
      { error: { code: "UNAUTHORIZED", message: "Sign in to send a heartbeat." } },
      { status: 401, headers: { "Cache-Control": "no-store" } },
    );
  }

  let away = false;
  let offline = false;
  try {
    const body: unknown = await request.json();
    if (typeof body === "object" && body !== null) {
      away = (body as { away?: unknown }).away === true;
      offline = (body as { offline?: unknown }).offline === true;
    }
  } catch {
    // An empty body means "still active".
  }

  if (offline) {
    await markUserOffline(user.id);
    return Response.json(
      { ok: true, status: "offline", lastSeenAt: null },
      { headers: { "Cache-Control": "no-store" } },
    );
  }

  const lastSeenAt = await touchUserPresence(user.id, away);

  return Response.json(
    { ok: true, status: away ? "away" : "online", lastSeenAt },
    { headers: { "Cache-Control": "no-store" } },
  );
}
