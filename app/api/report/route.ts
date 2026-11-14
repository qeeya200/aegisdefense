import {
  DefenseError,
  parseDefenseRequest,
} from "@/lib/ai-agent";
import { getEffectiveProviderConfig } from "@/lib/ai-config";
import { getSessionUser } from "@/lib/auth";
import { isAssetAvatar } from "@/lib/avatars";
import { getGlobalSettings } from "@/lib/db";
import { createReport } from "@/lib/cloud";
import { generateDefenseReport } from "@/lib/defense-report";
import type {
  StoredDefenseReport,
  StoredTranscriptMessage,
} from "@/lib/report-session";
import { getOwnedJudge } from "@/lib/judges-db";
import { getSystemJudge, isSystemJudge, judgePersonaId } from "@/lib/judges";
import type {
  ContentLanguage,
  DefenseChatMessage,
  DefensePressure,
  DefenseScenario,
  DefenseProjectContext,
  DefenseReport,
  DefenseReportJudge,
} from "@/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_BODY_BYTES = 4_000_000;

/** Same ownership rules as the defense stream: system presets or owned judges. */
async function resolveReportJudges(
  judgeIds: string[],
): Promise<DefenseReportJudge[]> {
  const user = await getSessionUser();
  const judges: DefenseReportJudge[] = [];

  for (const id of judgeIds.slice(0, 5)) {
    const profile = isSystemJudge(id)
      ? getSystemJudge(id)
      : user
        ? await getOwnedJudge(user.id, id)
        : null;
    if (!profile || judges.some((judge) => judge.id === profile.id)) continue;

    judges.push({
      id: profile.id,
      name: profile.name,
      nameZh: profile.nameZh ?? null,
      avatar:
        profile.avatar &&
        (profile.avatar.startsWith("preset:") ||
          isAssetAvatar(profile.avatar))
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

/**
 * Mirrors the browser payload shape so cloud history and the local archive
 * render identically.
 */
async function archiveReport(
  userId: string,
  report: DefenseReport,
  project: DefenseProjectContext,
  messages: DefenseChatMessage[],
  judges: DefenseReportJudge[],
  pressure?: DefensePressure,
  scenario?: DefenseScenario,
): Promise<boolean> {
  const byId = new Map(judges.map((judge) => [judge.id, judge]));
  const transcript: StoredTranscriptMessage[] = messages.map((message) => {
    const judge = message.judgeId ? byId.get(message.judgeId) : undefined;
    return {
      role: message.role,
      content: message.content,
      agentId: message.agentId,
      judgeId: message.judgeId,
      judgeName: message.judgeName ?? judge?.name,
      judgeNameZh: judge?.nameZh ?? null,
      judgeAvatar: judge?.avatar ?? null,
      judgeStyle: judge?.style,
    };
  });

  const stored: StoredDefenseReport = {
    report,
    project: {
      title: project.title,
      domain: project.domain,
      abstract: project.abstract,
      techStack: project.techStack,
      innovations: project.innovations,
    },
    transcript,
    savedAt: new Date().toISOString(),
  };
  if (pressure && pressure !== "standard") stored.pressure = pressure;
  if (scenario) stored.scenario = scenario;

  try {
    await createReport(userId, stored, null);
    return true;
  } catch (error) {
    console.error("[report] cloud archive failed", error);
    return false;
  }
}

const CN_ERROR_COPY: Record<string, string> = {
  UPSTREAM_ERROR: "模型连接中断，报告暂时无法生成，请检查模型配置后重试。",
  PROVIDER_NOT_CONFIGURED:
    "模型服务尚未配置：请在管理后台填写 AI API Key。",
  INVALID_REPORT: "模型返回的报告无法解析，请重新生成。",
  INSUFFICIENT_TRANSCRIPT: "至少需要一轮评委提问后才能生成报告。",
  NO_JUDGES: "请至少选择一位评委后再生成报告。",
  REPORT_FAILED: "报告生成失败，请重试。",
  REPORT_ABORTED: "报告生成已取消。",
  AI_MAINTENANCE: "AI 服务正在维护，报告生成暂时不可用。",
  INVALID_BODY: "请求格式无效，请重试。",
  INVALID_PROJECT: "缺少项目档案，请重新导入材料后再生成报告。",
  INVALID_MESSAGES: "对话记录格式无效，请重试。",
  INVALID_JUDGE: "评委参数无效，请重新选择评委。",
};

function toPublicError(
  error: unknown,
  language?: ContentLanguage,
): { code: string; message: string } {
  const translate = (code: string, fallback: string) =>
    (language === "cn" ? CN_ERROR_COPY[code] : undefined) ?? fallback;

  if (error instanceof DefenseError) {
    return {
      code: error.code,
      message: translate(error.code, error.message),
    };
  }
  return {
    code: "REPORT_FAILED",
    message: translate(
      "REPORT_FAILED",
      "The report compiler failed while assembling the verdict. Retry the compilation.",
    ),
  };
}

function readBodyLanguage(value: unknown): ContentLanguage | undefined {
  if (typeof value !== "object" || value === null) return undefined;
  const language = (value as { language?: unknown }).language;
  return language === "cn" || language === "en" ? language : undefined;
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
    const { code, message } = toPublicError(error, readBodyLanguage(rawBody));
    return jsonError(
      error instanceof DefenseError ? error.status : 400,
      code,
      message,
    );
  }

  const settings = await getGlobalSettings();
  if (!settings.features.ai) {
    return jsonError(
      503,
      "AI_MAINTENANCE",
      payload.language === "cn"
        ? CN_ERROR_COPY.AI_MAINTENANCE
        : "AI service is undergoing maintenance. Report generation is temporarily unavailable.",
    );
  }

  const minDialogueChars = settings.defense.minDialogueChars;
  if (minDialogueChars > 0) {
    const transcriptChars = payload.messages.reduce(
      (total, message) => total + message.content.trim().length,
      0,
    );
    if (transcriptChars < minDialogueChars) {
      return jsonError(
        400,
        "INSUFFICIENT_DIALOGUE",
        payload.language === "cn"
          ? `当前对话共 ${transcriptChars} 字，尚未达到报告生成门槛（${minDialogueChars} 字），请继续答辩后再生成。`
          : `The transcript has ${transcriptChars} characters; at least ${minDialogueChars} are required before a report can be compiled. Continue the defense.`,
      );
    }
  }

  try {
    const user = await getSessionUser();
    const judges = await resolveReportJudges(payload.judgeIds ?? []);

    const { report } = await generateDefenseReport({
      project: payload.project,
      messages: payload.messages,
      language: payload.language,
      judges,
      scenario: payload.scenario,
      provider: (await getEffectiveProviderConfig()) ?? undefined,
    });

    /**
     * Archive on the server before responding. The client may be closing the
     * tab while the verdict compiles, so this cannot depend on the browser
     * receiving the response or uploading the payload afterwards.
     */
    const archived = user
      ? await archiveReport(
          user.id,
          report,
          payload.project,
          payload.messages,
          judges,
          payload.pressure,
          payload.scenario,
        )
      : false;

    return Response.json(
      { report, archived },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    if (request.signal.aborted) {
      return jsonError(
        499,
        "REPORT_ABORTED",
        payload.language === "cn"
          ? CN_ERROR_COPY.REPORT_ABORTED
          : "The report compilation was cancelled before the verdict was sealed.",
      );
    }

    if (!(error instanceof DefenseError)) {
      console.error("[report] compilation failed", error);
    }

    const { code, message } = toPublicError(error, payload.language);
    return jsonError(
      error instanceof DefenseError ? error.status : 500,
      code,
      message,
    );
  }
}
