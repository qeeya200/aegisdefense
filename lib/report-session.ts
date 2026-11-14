import type {
  ChatImageAttachment,
  DefenseChatRole,
  DefensePressure,
  DefenseScenario,
  DefenseProjectContext,
  DefenseReport,
  DefenseRoomMessage,
  JudgeStyle,
  MentorPersonaId,
} from "@/types";
import { archiveDefenseReport } from "@/lib/history";
import { isAssetAvatar } from "@/lib/avatars";

const STORAGE_KEY = "vetrum:last-analysis";

const MAX_STORED_IMAGES_PER_MESSAGE = 4;
const MAX_STORED_IMAGE_CHARS = 600_000;
const MAX_STORED_IMAGE_DATA_CHARS = 400_000;

export interface StoredDefenseProject {
  title: string;
  domain: string;
  abstract: string;
  techStack: string[];
  innovations: string[];
}

export interface StoredTranscriptMessage {
  role: DefenseChatRole;
  content: string;
  agentId?: MentorPersonaId;
  judgeId?: string;
  judgeName?: string;
  judgeNameZh?: string | null;
  judgeAvatar?: string | null;
  judgeStyle?: JudgeStyle;
  /** Wrap-up turns close a line of questioning instead of opening a round. */
  wrapUp?: boolean;
  at?: string;
  attachments?: ChatImageAttachment[];
}

export interface StoredDefenseReport {
  report: DefenseReport;
  project: StoredDefenseProject;
  transcript?: StoredTranscriptMessage[];
  /** Rounds whose first answer opened a deep-inquiry sequence. */
  deepInquiryRounds?: number[];
  /** Panel pressure the session ran at; absent means standard. */
  pressure?: DefensePressure;
  /** Defense scenario selected during calibration. */
  scenario?: DefenseScenario;
  savedAt: string;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function toTranscript(
  messages: DefenseRoomMessage[] | undefined,
): StoredTranscriptMessage[] {
  if (!Array.isArray(messages)) return [];

  const eligible = messages.filter(
    (message) =>
      !message.streaming &&
      !message.failed &&
      (message.content.trim().length > 0 ||
        (message.attachments?.length ?? 0) > 0),
  );

  // Images are the bulk of the payload: keep the most recent ones and stop
  // once the per-report budget is exhausted, so local storage does not overflow.
  const attachmentsByIndex = new Map<number, ChatImageAttachment[]>();
  let remainingChars = MAX_STORED_IMAGE_CHARS;

  for (let index = eligible.length - 1; index >= 0; index -= 1) {
    const message = eligible[index];
    if (!message.attachments?.length) continue;

    const kept: ChatImageAttachment[] = [];
    for (const image of message.attachments.slice(
      0,
      MAX_STORED_IMAGES_PER_MESSAGE,
    )) {
      if (image.dataUrl.length > remainingChars) continue;
      remainingChars -= image.dataUrl.length;
      kept.push({
        id: image.id,
        dataUrl: image.dataUrl,
        mimeType: image.mimeType,
        name: image.name,
        width: image.width,
        height: image.height,
      });
    }

    if (kept.length > 0) attachmentsByIndex.set(index, kept);
  }

  return eligible.map((message, index) => {
    const entry: StoredTranscriptMessage = {
      role: message.role,
      content: message.content,
      agentId: message.agentId,
      at: message.at,
    };
    const judge = message.judge;
    if (judge) {
      entry.judgeId = judge.id;
      entry.judgeName = judge.name;
      entry.judgeNameZh = judge.nameZh ?? null;
      entry.judgeAvatar =
        judge.avatar &&
        (judge.avatar.startsWith("preset:") || isAssetAvatar(judge.avatar))
          ? judge.avatar
          : null;
      entry.judgeStyle = judge.style;
    }
    if (message.wrapUp) entry.wrapUp = true;
    const attachments = attachmentsByIndex.get(index);
    if (attachments?.length) entry.attachments = attachments;
    return entry;
  });
}

function parseAttachments(value: unknown): ChatImageAttachment[] {
  if (!Array.isArray(value)) return [];

  const attachments: ChatImageAttachment[] = [];

  for (const [index, entry] of value.entries()) {
    if (!isRecord(entry)) continue;

    const dataUrl = entry.dataUrl;
    if (
      typeof dataUrl !== "string" ||
      dataUrl.length > MAX_STORED_IMAGE_DATA_CHARS ||
      !dataUrl.startsWith("data:image/")
    ) {
      continue;
    }

    const attachment: ChatImageAttachment = {
      id:
        typeof entry.id === "string" && entry.id.trim()
          ? entry.id
          : `image-${index + 1}`,
      dataUrl,
      mimeType:
        typeof entry.mimeType === "string" ? entry.mimeType : "image/jpeg",
    };
    if (typeof entry.name === "string") attachment.name = entry.name;
    if (typeof entry.width === "number") attachment.width = entry.width;
    if (typeof entry.height === "number") attachment.height = entry.height;

    attachments.push(attachment);
    if (attachments.length >= MAX_STORED_IMAGES_PER_MESSAGE) break;
  }

  return attachments;
}

function parseTranscript(value: unknown): StoredTranscriptMessage[] {
  if (!Array.isArray(value)) return [];

  return value.flatMap((entry): StoredTranscriptMessage[] => {
    if (!isRecord(entry)) return [];
    const role = entry.role;
    const content = entry.content;
    if (role !== "user" && role !== "assistant") return [];
    if (typeof content !== "string") return [];

    const attachments = parseAttachments(entry.attachments);
    if (content.length === 0 && attachments.length === 0) return [];

    const agentId = entry.agentId;
    const judgeName =
      typeof entry.judgeName === "string" && entry.judgeName.trim()
        ? entry.judgeName.trim().slice(0, 80)
        : undefined;
    const judgeNameZh =
      typeof entry.judgeNameZh === "string" && entry.judgeNameZh.trim()
        ? entry.judgeNameZh.trim().slice(0, 80)
        : null;
    const judgeId =
      typeof entry.judgeId === "string" && entry.judgeId.trim()
        ? entry.judgeId.trim().slice(0, 120)
        : undefined;
    const judgeAvatar =
      typeof entry.judgeAvatar === "string" &&
      (entry.judgeAvatar.startsWith("preset:") ||
        isAssetAvatar(entry.judgeAvatar))
        ? entry.judgeAvatar
        : null;
    const judgeStyle =
      entry.judgeStyle === "sharp" ||
      entry.judgeStyle === "encouraging" ||
      entry.judgeStyle === "technical"
        ? entry.judgeStyle
        : undefined;

    return [
      {
        role,
        content,
        agentId:
          agentId === "tech-geek" ||
          agentId === "academic" ||
          agentId === "product"
            ? agentId
            : undefined,
        judgeId,
        judgeName,
        judgeNameZh,
        judgeAvatar,
        judgeStyle,
        wrapUp: entry.wrapUp === true ? true : undefined,
        at: typeof entry.at === "string" ? entry.at : undefined,
        attachments: attachments.length > 0 ? attachments : undefined,
      },
    ];
  });
}

export function persistDefenseReport(
  report: DefenseReport,
  project: DefenseProjectContext,
  messages?: DefenseRoomMessage[],
  deepInquiryRounds?: number[],
  pressure?: DefensePressure,
  scenario?: DefenseScenario,
): StoredDefenseReport | null {
  if (typeof window === "undefined") return null;

  const rounds = Array.isArray(deepInquiryRounds)
    ? deepInquiryRounds.filter(
        (round) => Number.isFinite(round) && round > 0,
      )
    : [];

  const payload: StoredDefenseReport = {
    report,
    project: {
      title: project.title,
      domain: project.domain,
      abstract: project.abstract,
      techStack: project.techStack,
      innovations: project.innovations,
    },
    transcript: toTranscript(messages),
    savedAt: new Date().toISOString(),
  };
  if (rounds.length > 0) payload.deepInquiryRounds = rounds;
  if (pressure && pressure !== "standard") payload.pressure = pressure;
  if (scenario) payload.scenario = scenario;

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Storage can be unavailable (private mode / quota); the dialog still works.
  }

  archiveDefenseReport(payload);

  return payload;
}

export function loadDefenseReport(): StoredDefenseReport | null {
  if (typeof window === "undefined") return null;

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;

    const parsed: unknown = JSON.parse(raw);
    if (!isRecord(parsed) || !isRecord(parsed.report)) return null;

    const report = parsed.report as unknown as DefenseReport;
    if (
      !Array.isArray(report.dimensions) ||
      !Array.isArray(report.vulnerabilities) ||
      typeof report.overallScore !== "number"
    ) {
      return null;
    }

    const project = isRecord(parsed.project)
      ? parsed.project
      : ({} as Record<string, unknown>);

    return {
      report,
      project: {
        title:
          typeof project.title === "string" ? project.title : "Untitled project",
        domain:
          typeof project.domain === "string" ? project.domain : "Unspecified",
        abstract: typeof project.abstract === "string" ? project.abstract : "",
        techStack: Array.isArray(project.techStack)
          ? project.techStack.filter(
              (item): item is string => typeof item === "string",
            )
          : [],
        innovations: Array.isArray(project.innovations)
          ? project.innovations.filter(
              (item): item is string => typeof item === "string",
            )
          : [],
      },
      transcript: parseTranscript(parsed.transcript),
      deepInquiryRounds: Array.isArray(parsed.deepInquiryRounds)
        ? parsed.deepInquiryRounds.filter(
            (round): round is number =>
              typeof round === "number" && Number.isFinite(round) && round > 0,
          )
        : undefined,
      pressure:
        parsed.pressure === "calm" || parsed.pressure === "relentless"
          ? parsed.pressure
          : parsed.pressure === "standard"
            ? "standard"
            : undefined,
      scenario:
        parsed.scenario === "coursework" ||
        parsed.scenario === "thesis" ||
        parsed.scenario === "innovation" ||
        parsed.scenario === "pitch" ||
        parsed.scenario === "journal" ||
        parsed.scenario === "custom"
          ? parsed.scenario
          : undefined,
      savedAt:
        typeof parsed.savedAt === "string"
          ? parsed.savedAt
          : report.generatedAt,
    };
  } catch {
    return null;
  }
}
