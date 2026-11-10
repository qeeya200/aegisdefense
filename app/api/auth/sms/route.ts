import { normalizePhone } from "@/lib/auth";
import { getGlobalSettings } from "@/lib/db";
import { sendLoginCode, SmsError } from "@/lib/sms";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function errorResponse(code: string, message: string, status: number, retryAfter?: number) {
  const headers: Record<string, string> = { "Cache-Control": "no-store" };
  if (retryAfter !== undefined) headers["Retry-After"] = String(retryAfter);

  return Response.json(
    { error: { code, message, retryAfter } },
    { status, headers },
  );
}

/**
 * POST /api/auth/sms
 * Requests a mainland-China (+86) SMS verification code.
 */
export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return errorResponse("INVALID_JSON", "Request body must be valid JSON.", 400);
  }

  const phone =
    typeof body === "object" && body !== null && "phone" in body
      ? normalizePhone(String((body as { phone?: unknown }).phone ?? ""))
      : null;

  if (!phone) {
    return errorResponse(
      "INVALID_PHONE",
      "Enter a valid mainland-China mobile number (+86).",
      400,
    );
  }

  const settings = await getGlobalSettings();

  // Anti-abuse allowlist: when enabled, reject other numbers before any code
  // is generated or any SMS quota is consumed.
  if (
    settings.smsGuard.whitelistEnabled &&
    !settings.smsGuard.whitelist.includes(phone)
  ) {
    return errorResponse(
      "SMS_NOT_WHITELISTED",
      "This phone number is not on the SMS allowlist. Contact the administrator.",
      403,
    );
  }

  if (!settings.features.sms) {
    // Maintenance mode: issue a local code and print it to the server console
    // so operators can still sign in, while the client keeps showing the
    // service-unavailable notice.
    try {
      const result = await sendLoginCode(phone, { consoleDelivery: true });
      return Response.json(
        {
          error: {
            code: "SMS_DISABLED",
            message: "The SMS service is temporarily unavailable. Please contact the administrator.",
            ...(result.debugCode ? { debugCode: result.debugCode } : {}),
          },
        },
        { status: 503, headers: { "Cache-Control": "no-store" } },
      );
    } catch (caught) {
      if (caught instanceof SmsError) {
        return errorResponse(
          caught.code,
          caught.message,
          caught.status,
          caught.retryAfter,
        );
      }
      console.error("[auth] console code generation failed", caught);
      return errorResponse(
        "SMS_UNAVAILABLE",
        "Verification codes are temporarily unavailable.",
        502,
      );
    }
  }

  try {
    const result = await sendLoginCode(phone);
    return Response.json(
      { ok: true, ...result },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (caught) {
    if (caught instanceof SmsError) {
      return errorResponse(
        caught.code,
        caught.message,
        caught.status,
        caught.retryAfter,
      );
    }

    console.error("[auth] sms send failed", caught);
    return errorResponse(
      "SMS_UNAVAILABLE",
      "Verification codes are temporarily unavailable.",
      502,
    );
  }
}
