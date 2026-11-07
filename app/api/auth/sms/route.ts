import { normalizePhone } from "@/lib/auth";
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
