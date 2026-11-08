import {
  DefenseError,
  parseDefenseRequest,
} from "@/lib/ai-agent";
import { getEffectiveProviderConfig } from "@/lib/ai-config";
import { getSessionUser } from "@/lib/auth";
import { getGlobalSettings } from "@/lib/db";
import { generateDefenseReport } from "@/lib/defense-report";
import { getOwnedJudge } from "@/lib/judges-db";
import { getSystemJudge, isSystemJudge, judgePersonaId } from "@/lib/judges";
import type { DefenseReportJudge } from "@/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_BODY_BYTES = 4_000_000;

/** Same ownership rules as the defense stream: system presets or owned judges. */
function resolveReportJudges(judgeIds: string[]): DefenseReportJudge[] {
  const user = getSessionUser();
  const judges: DefenseReportJudge[] = [];

  for (const id of judgeIds.slice(0, 5)) {
    const profile = isSystemJudge(id)
      ? getSystemJudge(id)
      : user
        ? getOwnedJudge(user.id, id)
        : null;
    if (!profile || judges.some((judge) => judge.id === profile.id)) continue;

    judges.push({
      id: profile.id,
      name: profile.name,
      nameZh: profile.nameZh ?? null,
      avatar:
        profile.avatar && profile.avatar.startsWith("preset:")
          ? profile.avatar
          : null,
      style: profile.style,
      personaId: judgePersonaId(profile),
      brief: [profile.bio, profile.criteria, profile.focusMetrics]
        .filter(Boolean)
        .join(" | ")
        .slice(0, 400),
    });
  }

  return judges;
}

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

  if (!getGlobalSettings().features.ai) {
    return jsonError(
      503,
      "AI_MAINTENANCE",
      "AI service is undergoing maintenance. Report generation is temporarily unavailable.",
    );
  }

  try {
    const { report } = await generateDefenseReport({
      project: payload.project,
      messages: payload.messages,
      language: payload.language,
      judges: resolveReportJudges(payload.judgeIds ?? []),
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
