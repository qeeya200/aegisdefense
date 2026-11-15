"use client";

import { isMentorPersonaId } from "@/lib/personas";
import type {
  DefenseDeepInquiry,
  JudgeProfile,
  MentorPersonaProfile,
} from "@/types";

/**
 * Minimal SSE client for `POST /api/defense`. It owns framing only: the room
 * decides what to do with each event.
 */

export type DefenseStreamEvent =
  | {
      type: "meta";
      agent: MentorPersonaProfile;
      judge?: JudgeProfile;
      deepInquiry: DefenseDeepInquiry | null;
      wrapUp: boolean;
      model: string;
      turn: number;
      historyLength: number;
    }
  | { type: "delta"; text: string }
  | {
      type: "handoff";
      agent: MentorPersonaProfile;
      judge?: JudgeProfile;
      model: string;
      turn: number;
      historyLength: number;
    }
  | { type: "done"; agentId: string; turn: number; chars: number }
  | { type: "error"; code: string; message: string };

export class DefenseStreamError extends Error {
  readonly code: string;

  constructor(code: string, message: string) {
    super(message);
    this.name = "DefenseStreamError";
    this.code = code;
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function readAgent(value: unknown): MentorPersonaProfile | null {
  if (!isRecord(value) || !isMentorPersonaId(value.id)) return null;
  if (typeof value.callsign !== "string" || typeof value.role !== "string") {
    return null;
  }
  return value as unknown as MentorPersonaProfile;
}

function readJudge(value: unknown): JudgeProfile | null {
  if (!isRecord(value)) return null;
  if (typeof value.id !== "string" || typeof value.name !== "string") {
    return null;
  }
  if (typeof value.isSystem !== "boolean") return null;
  return value as unknown as JudgeProfile;
}

function readDeepInquiry(value: unknown): DefenseDeepInquiry | null {
  if (!isRecord(value)) return null;
  if (typeof value.judgeId !== "string" || !value.judgeId.trim()) return null;
  return {
    judgeId: value.judgeId.trim(),
    trigger:
      typeof value.trigger === "string" && value.trigger.trim()
        ? value.trigger.trim()
        : null,
    // The ladder round must survive the round trip back to the server, otherwise
    // every follow-up is replayed as step 1 and the scaffolding step never fires.
    round:
      typeof value.round === "number" && Number.isFinite(value.round)
        ? Math.min(4, Math.max(1, Math.round(value.round)))
        : 1,
  };
}

function parseBlock(
  raw: string,
  language?: "cn" | "en",
): DefenseStreamEvent | null {
  let eventName = "message";
  const dataLines: string[] = [];

  for (const line of raw.split("\n")) {
    if (line.startsWith("event:")) {
      eventName = line.slice(6).trim();
    } else if (line.startsWith("data:")) {
      dataLines.push(line.slice(5).replace(/^ /, ""));
    }
  }

  if (dataLines.length === 0) return null;

  let payload: unknown;
  try {
    payload = JSON.parse(dataLines.join("\n"));
  } catch {
    return null;
  }

  if (!isRecord(payload)) return null;

  switch (eventName) {
    case "meta": {
      const agent = readAgent(payload.agent);
      if (!agent) return null;
      return {
        type: "meta",
        agent,
        judge: readJudge(payload.judge) ?? undefined,
        deepInquiry: readDeepInquiry(payload.deepInquiry),
        wrapUp: payload.wrapUp === true,
        model: typeof payload.model === "string" ? payload.model : "unknown",
        turn: typeof payload.turn === "number" ? payload.turn : 1,
        historyLength:
          typeof payload.historyLength === "number"
            ? payload.historyLength
            : 0,
      };
    }
    case "handoff": {
      const agent = readAgent(payload.agent);
      if (!agent) return null;
      return {
        type: "handoff",
        agent,
        judge: readJudge(payload.judge) ?? undefined,
        model: typeof payload.model === "string" ? payload.model : "unknown",
        turn: typeof payload.turn === "number" ? payload.turn : 1,
        historyLength:
          typeof payload.historyLength === "number"
            ? payload.historyLength
            : 0,
      };
    }
    case "delta": {
      if (typeof payload.text !== "string" || payload.text.length === 0) {
        return null;
      }
      return { type: "delta", text: payload.text };
    }
    case "done": {
      return {
        type: "done",
        agentId:
          typeof payload.agentId === "string" ? payload.agentId : "",
        turn: typeof payload.turn === "number" ? payload.turn : 0,
        chars: typeof payload.chars === "number" ? payload.chars : 0,
      };
    }
    case "error": {
      return {
        type: "error",
        code:
          typeof payload.code === "string" ? payload.code : "STREAM_ERROR",
        message:
          typeof payload.message === "string"
            ? payload.message
            : language === "cn"
              ? "模型连接中断，请重试。"
              : "The model uplink dropped the transmission.",
      };
    }
    default:
      return null;
  }
}

async function readHttpError(
  response: Response,
  language?: "cn" | "en",
): Promise<{ code: string; message: string }> {
  try {
    const data: unknown = await response.json();
    if (isRecord(data) && isRecord(data.error)) {
      const code =
        typeof data.error.code === "string"
          ? data.error.code
          : "HTTP_ERROR";
      const message =
        typeof data.error.message === "string"
          ? data.error.message
          : language === "cn"
            ? `答辩请求失败（HTTP ${response.status}），请重试。`
            : `Defense uplink rejected the request (HTTP ${response.status}).`;
      return { code, message };
    }
  } catch {
    // Fall through to the generic message.
  }

  return {
    code: "HTTP_ERROR",
    message:
      language === "cn"
        ? `答辩请求失败（HTTP ${response.status}），请重试。`
        : `Defense uplink rejected the request (HTTP ${response.status}).`,
  };
}

/**
 * Reads the SSE body and dispatches typed events. Throws DefenseStreamError
 * when the route rejects the request before streaming, or when the body is
 * unavailable.
 */
export async function consumeDefenseStream(
  response: Response,
  onEvent: (event: DefenseStreamEvent) => void,
  language?: "cn" | "en",
): Promise<void> {
  if (!response.ok) {
    const { code, message } = await readHttpError(response, language);
    throw new DefenseStreamError(code, message);
  }

  if (!response.body) {
    throw new DefenseStreamError(
      "NO_STREAM",
      language === "cn"
        ? "当前浏览器无法读取答辩数据流。"
        : "This browser cannot read the defense stream.",
    );
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer = (buffer + decoder.decode(value, { stream: true })).replace(
        /\r\n/g,
        "\n",
      );

      let boundary = buffer.indexOf("\n\n");
      while (boundary !== -1) {
        const block = buffer.slice(0, boundary);
        buffer = buffer.slice(boundary + 2);
        const event = parseBlock(block, language);
        if (event) onEvent(event);
        boundary = buffer.indexOf("\n\n");
      }
    }

    buffer = (buffer + decoder.decode()).replace(/\r\n/g, "\n");
    if (buffer.trim()) {
      const event = parseBlock(buffer, language);
      if (event) onEvent(event);
    }
  } finally {
    reader.releaseLock();
  }
}
