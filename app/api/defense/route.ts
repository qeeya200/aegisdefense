import {
  DefenseError,
  orchestrateDefenseStream,
  parseDefenseRequest,
  type JudgeRuntime,
} from "@/lib/ai-agent";
import { getEffectiveProviderConfig } from "@/lib/ai-config";
import {
  GUEST_TURN_LIMIT,
  getGuestTurnsUsed,
  getSessionUser,
  setGuestTurnsUsed,
} from "@/lib/auth";
import { getOwnedJudge, incrementJudgeUsage } from "@/lib/judges-db";
import { getSystemJudge, isSystemJudge } from "@/lib/judges";
import {
  buildCustomJudgePrompt,
  getSystemJudgePrompt,
} from "@/lib/judge-prompts";
import { retrieveJudgeKnowledge } from "@/lib/judge-rag";
import type {
  ContentLanguage,
  DefenseProjectContext,
  JudgeProfile,
  MentorPersonaId,
} from "@/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_BODY_BYTES = 4_000_000;

const SSE_HEADERS = {
  "Content-Type": "text/event-stream; charset=utf-8",
  "Cache-Control": "no-cache, no-transform",
  Connection: "keep-alive",
  "X-Accel-Buffering": "no",
} as const;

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
    code: "UPSTREAM_ERROR",
    message:
      "The model uplink dropped the transmission. Check the provider configuration and retry.",
  };
}

function personaForJudge(judge: JudgeProfile): MentorPersonaId {
  if (judge.tags.includes("business") || judge.tags.includes("pitch")) {
    return "product";
  }
  if (judge.tags.includes("research")) return "academic";
  return "tech-geek";
}

function buildRetrievalQuery(
  project: DefenseProjectContext,
  messages: Array<{ role: string; content: string }>,
): string {
  const lastUser = [...messages]
    .reverse()
    .find((message) => message.role === "user")?.content ?? "";

  return [
    project.title,
    project.domain,
    project.abstract,
    project.innovations.join(" "),
    lastUser,
  ]
    .filter(Boolean)
    .join("\n");
}

/** Resolves the selected judges and enforces visitor / ownership access. */
function resolveJudges(
  judgeIds: string[],
  userId: string | null,
  project: DefenseProjectContext,
  messages: Array<{ role: string; content: string }>,
  language: ContentLanguage | undefined,
): JudgeRuntime[] {
  const unique: string[] = [];
  for (const id of judgeIds) {
    if (!unique.includes(id)) unique.push(id);
    if (unique.length >= 5) break;
  }

  return unique.map((judgeId) => {
    if (isSystemJudge(judgeId)) {
      const profile = getSystemJudge(judgeId);
      const prompt = getSystemJudgePrompt(judgeId);
      if (!profile || !prompt) {
        throw new DefenseError(
          "JUDGE_UNAVAILABLE",
          "That system judge is unavailable.",
          404,
        );
      }
      return {
        profile,
        prompt,
        knowledgeBlock: null,
        personaId: personaForJudge(profile),
      };
    }

    if (!userId) {
      throw new DefenseError(
        "GUEST_JUDGE_FORBIDDEN",
        language === "cn"
          ? "访客仅可使用系统内置评委，请先登录解锁完整功能。"
          : "Visitors may only use system judges. Sign in to unlock custom judges.",
        403,
      );
    }

    const profile = getOwnedJudge(userId, judgeId);
    if (!profile) {
      throw new DefenseError(
        "JUDGE_FORBIDDEN",
        language === "cn"
          ? "该评委不在你的收藏中，请先从评委广场导入。"
          : "That judge is not in your collection. Import it from the plaza first.",
        403,
      );
    }

    const knowledge = retrieveJudgeKnowledge(
      profile.id,
      buildRetrievalQuery(project, messages),
    );

    return {
      profile,
      prompt: buildCustomJudgePrompt(profile),
      knowledgeBlock: knowledge?.text ?? null,
      personaId: personaForJudge(profile),
    };
  });
}

/**
 * POST /api/defense
 *
 * Server-Sent Events stream for the multi-agent defense room.
 *
 *   event: meta   -> { agent, model, turn, historyLength }
 *   event: delta  -> { text }
 *   event: done   -> { agentId, turn, chars }
 *   event: error  -> { code, message }
 *
 * The provider key is only read on the server and is never echoed back.
 */
export async function POST(request: Request) {
  const contentLength = Number(request.headers.get("content-length") ?? "0");
  if (contentLength > MAX_BODY_BYTES) {
    return jsonError(
      413,
      "PAYLOAD_TOO_LARGE",
      "The dossier payload exceeds the 4 MB defense uplink limit.",
    );
  }

  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return jsonError(
      400,
      "INVALID_JSON",
      "Request body must be valid JSON.",
    );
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

  const abortController = new AbortController();
  const abortUpstream = () => abortController.abort();
  if (request.signal.aborted) {
    abortUpstream();
  } else {
    request.signal.addEventListener("abort", abortUpstream, { once: true });
  }

  const user = getSessionUser();

  const judgeIds =
    payload.judgeIds && payload.judgeIds.length > 0
      ? payload.judgeIds
      : payload.judgeId
        ? [payload.judgeId]
        : [];

  let judgeRuntimes: JudgeRuntime[] | undefined;
  if (judgeIds.length > 0) {
    try {
      judgeRuntimes = resolveJudges(
        judgeIds,
        user?.id ?? null,
        payload.project,
        payload.messages,
        payload.language,
      );
    } catch (error) {
      request.signal.removeEventListener("abort", abortUpstream);
      const { code, message } = toPublicError(error);
      return jsonError(
        error instanceof DefenseError ? error.status : 500,
        code,
        message,
      );
    }
  }

  // Visitors may try the room, but only for a fixed number of turns. The count
  // lives in an HttpOnly cookie and is enforced here rather than in the client.
  if (!user) {
    const used = getGuestTurnsUsed();
    if (used >= GUEST_TURN_LIMIT) {
      request.signal.removeEventListener("abort", abortUpstream);
      return jsonError(
        403,
        "GUEST_LIMIT",
        payload.language === "cn"
          ? "访客模式最多支持 5 轮对话，登录后即可继续答辩。"
          : "Visitor mode allows 5 turns. Sign in to continue the defense.",
      );
    }
    setGuestTurnsUsed(used + 1);
  }

  let orchestration: ReturnType<typeof orchestrateDefenseStream>;
  try {
    orchestration = orchestrateDefenseStream({
      project: payload.project,
      messages: payload.messages,
      leadAgentId: payload.leadAgentId,
      judges: judgeRuntimes,
      language: payload.language,
      abortSignal: abortController.signal,
      provider: getEffectiveProviderConfig() ?? undefined,
    });
  } catch (error) {
    request.signal.removeEventListener("abort", abortUpstream);
    const { code, message } = toPublicError(error);
    if (!(error instanceof DefenseError)) {
      console.error("[defense] orchestration failed", error);
    }
    return jsonError(
      error instanceof DefenseError ? error.status : 500,
      code,
      message,
    );
  }

  const { agent, model, turn, judge, stream } = orchestration;
  if (judge) incrementJudgeUsage(judge.id);
  const encoder = new TextEncoder();

  const body = new ReadableStream<Uint8Array>({
    async start(controller) {
      let closed = false;

      const send = (event: string, data: unknown) => {
        if (closed) return;
        try {
          controller.enqueue(
            encoder.encode(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`),
          );
        } catch {
          closed = true;
          abortController.abort();
        }
      };

      send("meta", {
        agent,
        judge: judge ?? null,
        model,
        turn,
        historyLength: payload.messages.length,
      });

      let charCount = 0;

      try {
        for await (const text of stream) {
          if (closed) break;
          charCount += text.length;
          send("delta", { text });
        }

        if (!closed) {
          send("done", { agentId: agent.id, turn, chars: charCount });
        }
      } catch (error) {
        if (!abortController.signal.aborted) {
          console.error("[defense] stream failed", error);
          const { code, message } = toPublicError(error);
          send("error", { code, message });
        }
      } finally {
        if (!closed) {
          try {
            controller.close();
          } catch {
            // The client already disconnected; nothing left to close.
          }
        }
        request.signal.removeEventListener("abort", abortUpstream);
      }
    },
    cancel() {
      abortController.abort();
      request.signal.removeEventListener("abort", abortUpstream);
    },
  });

  return new Response(body, { headers: SSE_HEADERS });
}
