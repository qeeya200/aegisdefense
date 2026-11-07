import {
  DefenseError,
  parseDefenseRequest,
} from "@/lib/ai-agent";
import { getEffectiveProviderConfig } from "@/lib/ai-config";
import { generateDefenseReport } from "@/lib/defense-report";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_BODY_BYTES = 4_000_000;

function jsonError(status: number, code: string, message: string) {
  return Response.json(
    { error: { code, message } },
    { status, headers: { "Cache-Control": "no-store" } },
  );
}

function toPublicError(error: unknown): { code: string; message: string } {
  if (error instanceof DefenseError) {
    return { code: error.code, message: error.message };
  }
  return {
    code: "REPORT_FAILED",
    message:
      "The report compiler failed while assembling the verdict. Retry the compilation.",
  };
}

/**
 * POST /api/report
 *
 * Compiles a committee verdict from the live defense transcript. Unlike
 * `/api/defense` this is a single JSON response, not a stream: the compiler
 * needs the whole transcript before it scores anything.
 */
export async function POST(request: Request) {
  const contentLength = Number(request.headers.get("content-length") ?? "0");
  if (contentLength > MAX_BODY_BYTES) {
    return jsonError(
      413,
      "PAYLOAD_TOO_LARGE",
      "The transcript payload exceeds the 4 MB report limit.",
    );
  }

  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return jsonError(400, "INVALID_JSON", "Request body must be valid JSON.");
  }

  let payload: ReturnType<typeof parseDefenseRequest>;
  try {
    payload = parseDefenseRequest(rawBody);
  } catch (error) {
    const { code, message } = toPublicError(error);
    return jsonError(
      error instanceof DefenseError ? error.status : 400,
      code,
      message,
    );
  }

  try {
    const { report } = await generateDefenseReport({
      project: payload.project,
      messages: payload.messages,
      language: payload.language,
      abortSignal: request.signal,
      provider: getEffectiveProviderConfig() ?? undefined,
    });

    return Response.json(
      { report },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    if (request.signal.aborted) {
      return jsonError(
        499,
        "REPORT_ABORTED",
        "The report compilation was cancelled before the verdict was sealed.",
      );
    }

    if (!(error instanceof DefenseError)) {
      console.error("[report] compilation failed", error);
    }

    const { code, message } = toPublicError(error);
    return jsonError(
      error instanceof DefenseError ? error.status : 500,
      code,
      message,
    );
  }
}
