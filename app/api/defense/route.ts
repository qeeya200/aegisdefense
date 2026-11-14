import {
  DefenseError,
  orchestrateDefenseStream,
  parseDefenseRequest,
  type JudgeRuntime,
  type DefenseProviderConfig,
} from "@/lib/ai-agent";
import { getEffectiveProviderConfig } from "@/lib/ai-config";
import {
  getGuestTurnsUsed,
  getSessionUser,
  setGuestTurnsUsed,
} from "@/lib/auth";
import { getGlobalSettings } from "@/lib/db";
import { getOwnedJudge, incrementJudgeUsage } from "@/lib/judges-db";
import { getSystemJudge, isSystemJudge, judgePersonaId } from "@/lib/judges";
import {
  buildCustomJudgePrompt,
  getSystemJudgePrompt,
} from "@/lib/judge-prompts";
import { retrieveJudgeKnowledge } from "@/lib/judge-rag";
import type {
  ContentLanguage,
  DefenseChatMessage,
  DefenseProjectContext,
  DefenseRequestPayload,
  JudgeProfile,
} from "@/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_BODY_BYTES = 4_000_000;

// Hop-by-hop headers such as `Connection` are not allowed in HTTP/2 and are
// rejected by some serverless edges, turning a valid stream into a 500.
const SSE_HEADERS = {
  "Content-Type": "text/event-stream; charset=utf-8",
  "Cache-Control": "no-cache, no-transform",
  "X-Accel-Buffering": "no",
} as const;

function jsonError(status: number, code: string, message: string) {
  return Response.json(
    { error: { code, message } },
    { status, headers: { "Cache-Control": "no-store" } },
  );
}

/**
 * Chinese copy for the errors a candidate can actually hit. The provider and
 * validation messages originate deep in the server layer in English, so they
 * are translated here before they reach the room.
 */
const CN_ERROR_COPY: Record<string, string> = {
  UPSTREAM_ERROR: "模型连接中断，请检查模型配置后重试。",
  PROVIDER_NOT_CONFIGURED:
    "模型服务尚未配置：请在管理后台填写 AI API Key。",
  NO_JUDGES: "请至少选择一位评委后再开始答辩。",
  JUDGE_UNAVAILABLE: "该评委暂不可用，请重新选择。",
  INVALID_JSON: "请求格式无效，请重试。",
  INVALID_BODY: "请求格式无效，请重试。",
  INVALID_PROJECT: "缺少项目档案，请重新导入材料后再开始答辩。",
  INVALID_MESSAGES: "对话记录格式无效，请重试。",
  INVALID_JUDGE: "评委参数无效，请重新选择评委。",
  PAYLOAD_TOO_LARGE: "答辩内容超过 4 MB 上限，请精简材料后重试。",
  AI_MAINTENANCE: "AI 服务正在维护，答辩暂时不可用。",
};

function toPublicError(
  error: unknown,
  language?: ContentLanguage,
): { code: string; message: string } {
  const cnMessage = (code: string) =>
    language === "cn" ? CN_ERROR_COPY[code] : undefined;

  if (error instanceof DefenseError) {
    return {
      code: error.code,
      message: cnMessage(error.code) ?? error.message,
    };
  }

  return {
    code: "UPSTREAM_ERROR",
    message:
      cnMessage("UPSTREAM_ERROR") ??
      "The model uplink dropped the transmission. Check the provider configuration and retry.",
  };
}

function readBodyLanguage(value: unknown): ContentLanguage | undefined {
  if (typeof value !== "object" || value === null) return undefined;
  const language = (value as { language?: unknown }).language;
  return language === "cn" || language === "en" ? language : undefined;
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

/**
 * A wrap-up must never contain questions; strip any interrogative clause the
 * model still produced before the client sees it.
 */
function stripWrapUpQuestions(text: string): string {
  return text
    .replace(/[^。！？.!?]*[?？]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Chinese interrogatives often end with a full stop instead of a question mark
 * ("请给出具体数字。"), so a wrap-up also drops clauses that read as questions.
 */
const INTERROGATIVE_CLAUSE =
  /(什么|怎么|如何|为什么|为什么|多少|多久|几秒|几个人|谁|哪个|哪些|是否|能否|吗[。！!\s]|呢[。！!\s]|请给出|请说明|请直接回答|告诉我)/;

function stripInterrogativeClauses(text: string): string {
  return text
    .split(/(?<=[。！!；;\n])/)
    .filter((clause) => !INTERROGATIVE_CLAUSE.test(clause))
    .join("")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Guarantees the wrap-up ends with an explicit hand-off. Models sometimes emit
 * an imperative follow-up ("state your real config") with no question mark and
 * never mention the next examiner, which reads like an unanswered question.
 */
function ensureHandoff(
  text: string,
  nextJudgeName: string | null,
  language: "cn" | "en" | undefined,
): string {
  const body = stripInterrogativeClauses(stripWrapUpQuestions(text));
  const handoffPattern = /(移交|交给|交由|轮换|发言权|hand(s|ed)? (the )?(floor|turn)|moves? to|pass(es)? (the )?(floor|turn)|next examiner)/i;
  const namesNext = nextJudgeName ? body.includes(nextJudgeName) : false;
  if (body && handoffPattern.test(body) && (!nextJudgeName || namesNext)) {
    return body;
  }

  const suffix =
    language === "cn"
      ? nextJudgeName
        ? `本轮质询到此结束，发言权移交给${nextJudgeName}。`
        : "本轮质询到此结束。"
      : nextJudgeName
        ? `This line of questioning ends here; the floor moves to ${nextJudgeName}.`
        : "This line of questioning ends here.";

  // If every clause was interrogative, the wrap-up would otherwise collapse to
  // a bare hand-off sentence; keep a neutral, factual closing statement.
  const fallbackBody =
    language === "cn"
      ? "本轮未获得可核验的回答，相关缺口记录在案。"
      : "No verifiable answer was given in this turn; the gap is recorded.";

  return `${body || fallbackBody} ${suffix}`;
}

/** Calmer sessions may wander slightly; relentless ones stay focused. */
function applyPressureTemperature(
  pressure: DefenseRequestPayload["pressure"],
  provider: DefenseProviderConfig | undefined,
): DefenseProviderConfig | undefined {
  if (!provider) return provider;
  if (pressure === "calm") return { ...provider, temperature: 0.62 };
  if (pressure === "relentless") return { ...provider, temperature: 0.38 };
  return provider;
}

/** Resolves the selected judges and enforces visitor / ownership access. */
async function resolveJudges(
  judgeIds: string[],
  userId: string | null,
  project: DefenseProjectContext,
  messages: Array<{ role: string; content: string }>,
  language: ContentLanguage | undefined,
): Promise<JudgeRuntime[]> {
  const unique: string[] = [];
  for (const id of judgeIds) {
    if (!unique.includes(id)) unique.push(id);
    if (unique.length >= 5) break;
  }

  return Promise.all(unique.map(async (judgeId) => {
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
        personaId: judgePersonaId(profile),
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

    const profile = await getOwnedJudge(userId, judgeId);
    if (!profile) {
      throw new DefenseError(
        "JUDGE_FORBIDDEN",
        language === "cn"
          ? "该评委不在你的收藏中，请先从评委广场导入。"
          : "That judge is not in your collection. Import it from the plaza first.",
        403,
      );
    }

    const knowledge = await retrieveJudgeKnowledge(
      profile.id,
      buildRetrievalQuery(project, messages),
    );

    return {
      profile,
      prompt: buildCustomJudgePrompt(profile),
      knowledgeBlock: knowledge?.text ?? null,
      personaId: judgePersonaId(profile),
    };
  }));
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
  try {
    return await handleDefense(request);
  } catch (error) {
    console.error("[defense] unhandled error", error);
    return jsonError(
      500,
      "DEFENSE_FAILED",
      "答辩服务暂时不可用，请稍后重试。",
    );
  }
}

async function handleDefense(request: Request) {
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
        : "AI service is undergoing maintenance. Defense sessions are temporarily unavailable.",
    );
  }

  const abortController = new AbortController();
  const abortUpstream = () => abortController.abort();
  if (request.signal.aborted) {
    abortUpstream();
  } else {
    request.signal.addEventListener("abort", abortUpstream, { once: true });
  }

  const user = await getSessionUser();

  const judgeIds =
    payload.judgeIds && payload.judgeIds.length > 0
      ? payload.judgeIds
      : payload.judgeId
        ? [payload.judgeId]
        : [];

  let judgeRuntimes: JudgeRuntime[] | undefined;
  if (judgeIds.length > 0) {
    try {
      judgeRuntimes = await resolveJudges(
        judgeIds,
        user?.id ?? null,
        payload.project,
        payload.messages,
        payload.language,
      );
    } catch (error) {
      request.signal.removeEventListener("abort", abortUpstream);
      const { code, message } = toPublicError(error, payload.language);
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
    const guestLimit = settings.guest.turnLimit;
    const used = getGuestTurnsUsed();

    if (guestLimit <= 0 || used >= guestLimit) {
      request.signal.removeEventListener("abort", abortUpstream);
      return jsonError(
        403,
        "GUEST_LIMIT",
        payload.language === "cn"
          ? guestLimit <= 0
            ? "访客答辩通道暂未开放，登录后即可开始答辩。"
            : `访客模式最多支持 ${guestLimit} 轮对话，登录后即可继续答辩。`
          : guestLimit <= 0
            ? "Visitor defense access is disabled. Sign in to start a defense."
            : `Visitor mode allows ${guestLimit} turns. Sign in to continue the defense.`,
      );
    }
    await setGuestTurnsUsed(used + 1);
  }

  let orchestration: Awaited<ReturnType<typeof orchestrateDefenseStream>>;
  try {
    orchestration = await orchestrateDefenseStream({
      project: payload.project,
      messages: payload.messages,
      judges: judgeRuntimes,
      deepInquiry: payload.deepInquiry,
      pressure: payload.pressure,
      scenario: payload.scenario,
      language: payload.language,
      abortSignal: abortController.signal,
      provider: applyPressureTemperature(
        payload.pressure,
        (await getEffectiveProviderConfig()) ?? undefined,
      ),
    });
  } catch (error) {
    request.signal.removeEventListener("abort", abortUpstream);
    const { code, message } = toPublicError(error, payload.language);
    if (!(error instanceof DefenseError)) {
      console.error("[defense] orchestration failed", error);
    }
    return jsonError(
      error instanceof DefenseError ? error.status : 500,
      code,
      message,
    );
  }

  const { agent, model, turn, judge, deepInquiry, wrapUp, nextJudgeName, stream } =
    orchestration;
  if (judge) {
    try {
      await incrementJudgeUsage(judge.id);
    } catch (error) {
      // Usage counters are telemetry only; never fail a defense over them.
      console.error("[defense] usage counter update failed", error);
    }
  }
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
        deepInquiry,
        wrapUp,
        nextJudgeName,
        model,
        turn,
        historyLength: payload.messages.length,
      });

      let charCount = 0;
      let speakerId = agent.id;
      let finalTurn = turn;

      try {
        let wrapUpText = "";
        for await (const text of stream) {
          if (closed) break;
          charCount += text.length;
          if (wrapUp) {
            // Buffer the wrap-up so questions can be stripped before the
            // candidate ever sees them.
            wrapUpText += text;
          } else {
            send("delta", { text });
          }
        }

        if (wrapUp && !closed) {
          const cleaned = ensureHandoff(
            wrapUpText,
            nextJudgeName,
            payload.language,
          );
          wrapUpText = cleaned;
          send("delta", { text: cleaned });

          // The server chains the hand-off turn itself so the next examiner's
          // question always follows the wrap-up, regardless of client timing.
          if (judge && judgeRuntimes) {
            const followMessages: DefenseChatMessage[] = [
              ...payload.messages,
              {
                role: "assistant",
                content: wrapUpText,
                judgeId: judge.id,
                judgeName: judge.name,
              },
              {
                // Explicit prompt so the next examiner always answers with a
                // question instead of an empty continuation.
                role: "user",
                content:
                  payload.language === "cn"
                    ? "（评委席位已交接，请提出你的问题。）"
                    : "(The floor is yours — ask your question.)",
              },
            ];

            let attemptMessages = followMessages;
            let followChunks = 0;

            // Providers occasionally finish a follow-up completion with no
            // content at all (all budget spent on hidden reasoning). Retry once
            // with a tighter nudge and a larger answer budget before giving up.
            for (let attempt = 0; attempt < 2 && !closed; attempt += 1) {
              const baseProvider = await getEffectiveProviderConfig();
              const followProvider =
                attempt === 0 || !baseProvider
                  ? baseProvider ?? undefined
                  : {
                      ...baseProvider,
                      temperature: 0.5,
                      maxTokens: Math.max(baseProvider.maxTokens ?? 700, 1_200),
                    };

              const followUp = await orchestrateDefenseStream({
                project: payload.project,
                messages: attemptMessages,
                judges: judgeRuntimes,
                forceNextJudge: true,
                language: payload.language,
                pressure: payload.pressure,
                scenario: payload.scenario,
                abortSignal: abortController.signal,
                provider: followProvider,
              });

              if (followUp.judge) {
                try {
                  await incrementJudgeUsage(followUp.judge.id);
                } catch (error) {
                  console.error("[defense] usage counter update failed", error);
                }
              }
              speakerId = followUp.agent.id;
              finalTurn = followUp.turn;

              send("handoff", {
                agent: followUp.agent,
                judge: followUp.judge ?? null,
                model: followUp.model,
                turn: followUp.turn,
                historyLength: attemptMessages.length,
              });

              for await (const chunk of followUp.stream) {
                if (closed) break;
                followChunks += 1;
                charCount += chunk.length;
                send("delta", { text: chunk });
              }

              if (followChunks > 0 || closed) break;

              attemptMessages = [
                ...followMessages,
                {
                  role: "user",
                  content:
                    payload.language === "cn"
                      ? "（只输出一个直接的问题，不要解释，不要复述。）"
                      : "(Output one direct question only. No explanation, no recap.)",
                },
              ];
            }

            if (!closed && followChunks === 0) {
              // Both attempts came back empty. Stay silent here so the client's
              // post-wrap-up recovery can re-request; that path lands directly
              // on the next examiner instead of replaying this wrap-up.
              console.error(
                "[defense] follow-up completion returned no content",
              );
            }
          }
        }

        if (!closed && !wrapUp && charCount === 0) {
          // A turn with no content at all would leave the room waiting forever.
          send("error", {
            code: "UPSTREAM_EMPTY",
            message:
              payload.language === "cn"
                ? "评委没有返回内容，请重试这一轮。"
                : "The examiner returned no content. Retry this turn.",
          });
          return;
        }

        if (!closed) {
          send("done", { agentId: speakerId, turn: finalTurn, chars: charCount });
        }
      } catch (error) {
        if (!abortController.signal.aborted) {
          console.error("[defense] stream failed", error);
          const { code, message } = toPublicError(error, payload.language);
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
