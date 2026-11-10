import {
  createSession,
  ensureUser,
  isUserDisabledByPhone,
  normalizePhone,
  recordLogin,
} from "@/lib/auth";
import { SmsError, verifyCode } from "@/lib/sms";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function errorResponse(code: string, message: string, status: number) {
  return Response.json(
    { error: { code, message } },
    { status, headers: { "Cache-Control": "no-store" } },
  );
}

/**
 * POST /api/auth/verify
 * Exchanges a verified SMS code for an HttpOnly session cookie.
 */
export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return errorResponse("INVALID_JSON", "Request body must be valid JSON.", 400);
  }

  if (typeof body !== "object" || body === null) {
    return errorResponse("INVALID_BODY", "Request body must be an object.", 400);
  }

  const phone = normalizePhone(
    String((body as { phone?: unknown }).phone ?? ""),
  );
  const code = String((body as { code?: unknown }).code ?? "").trim();

  if (!phone) {
    return errorResponse(
      "INVALID_PHONE",
      "Enter a valid mainland-China mobile number (+86).",
      400,
    );
  }

  if (!/^\d{6}$/.test(code)) {
    return errorResponse("INVALID_CODE", "Enter the 6-digit verification code.", 400);
  }

  try {
    await verifyCode(phone, code);

    if (await isUserDisabledByPhone(phone)) {
      return errorResponse(
        "ACCOUNT_DISABLED",
        "Your account has been disabled. Please contact the administrator.",
        403,
      );
    }

    const user = await ensureUser(phone);
    await createSession(user.id);
    try {
      await recordLogin(user.id, {
        ip:
          request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
          request.headers.get("x-real-ip"),
        userAgent: request.headers.get("user-agent"),
      });
    } catch (auditError) {
      // A failed audit insert must never block a valid sign-in.
      console.error("[auth] failed to record login", auditError);
    }

    return Response.json(
      { ok: true, authenticated: true, user },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (caught) {
    if (caught instanceof SmsError) {
      return errorResponse(caught.code, caught.message, caught.status);
    }

    console.error("[auth] verification failed", caught);
    return errorResponse(
      "AUTH_FAILED",
      "Sign-in failed. Try again.",
      500,
    );
  }
}
