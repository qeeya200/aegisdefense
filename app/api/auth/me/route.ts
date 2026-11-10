import { execute } from "@/lib/db";
import {
  getAuthContext,
  getSessionUser,
  touchUserPresence,
} from "@/lib/auth";
import { isValidAvatarValue } from "@/lib/avatars";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** GET /api/auth/me — current session + guest quota. */
export async function GET() {
  const context = await getAuthContext();

  if (context.user) {
    const seenAt = await touchUserPresence(context.user.id);
    context.user = {
      ...context.user,
      status: "online",
      lastSeenAt: seenAt,
    };
  }

  return Response.json(context, {
    headers: { "Cache-Control": "no-store" },
  });
}

/** PATCH /api/auth/me — update the signed-in user's nickname and avatar. */
export async function PATCH(request: Request) {
  const user = await getSessionUser();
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

  if (typeof body !== "object" || body === null) {
    return Response.json(
      { error: { code: "INVALID_BODY", message: "Request body must be an object." } },
      { status: 400, headers: { "Cache-Control": "no-store" } },
    );
  }

  let nickname = user.nickname;
  if ("nickname" in body) {
    nickname =
      String((body as { nickname?: unknown }).nickname ?? "").trim().slice(0, 40) ||
      null;
  }

  let avatar = user.avatar;
  if ("avatar" in body) {
    const raw = (body as { avatar?: unknown }).avatar;
    if (raw === null || raw === "") {
      avatar = null;
    } else if (typeof raw === "string" && isValidAvatarValue(raw)) {
      avatar = raw;
    } else {
      return Response.json(
        {
          error: {
            code: "INVALID_AVATAR",
            message:
              "Avatar must be a preset id or an image data URL under 300k characters.",
          },
        },
        { status: 400, headers: { "Cache-Control": "no-store" } },
      );
    }
  }

  await execute("UPDATE users SET nickname = ?, avatar = ? WHERE id = ?", [
    nickname,
    avatar,
    user.id,
  ]);
  const seenAt = await touchUserPresence(user.id);

  return Response.json(
    {
      ok: true,
      user: {
        ...user,
        nickname,
        avatar,
        status: "online",
        lastSeenAt: seenAt,
      },
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
