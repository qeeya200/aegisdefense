import "server-only";

import crypto from "node:crypto";
import { computePresence } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { isValidAvatarValue } from "@/lib/avatars";
import {
  MAX_JUDGE_FILE_BYTES,
  MAX_JUDGE_FILE_CONTENT_CHARS,
  MAX_JUDGE_FILES,
} from "@/lib/judge-constants";
import {
  getSystemJudge,
  isJudgeStyle,
  isJudgeTag,
  isSystemJudge,
  JUDGE_ACCENTS,
  SYSTEM_JUDGES,
} from "@/lib/judges";
import type {
  JudgeFileStatus,
  JudgeFileSummary,
  JudgeInput,
  JudgeProfile,
  JudgeStyle,
  JudgeTag,
} from "@/types";

/**
 * Server-side judge store. Every owner-scoped query includes `creator_id`, so a
 * user can never mutate or enumerate another account's private judges.
 */

export class JudgeError extends Error {
  readonly code: string;
  readonly status: number;

  constructor(code: string, message: string, status: number) {
    super(message);
    this.name = "JudgeError";
    this.code = code;
    this.status = status;
  }
}

interface JudgeRow {
  id: string;
  creator_id: string | null;
  name: string;
  avatar: string | null;
  bio: string;
  tags_json: string;
  aggressiveness: number;
  style: string;
  criteria: string;
  focus_metrics: string;
  test_triggers: string;
  is_shared: number;
  usage_count: number;
  created_at: string;
  updated_at: string;
}

interface CreatorRow {
  nickname: string | null;
  avatar: string | null;
  last_seen_at: string | null;
  presence: string | null;
}

interface JudgeRowWithCreator extends JudgeRow {
  creator_nickname: string | null;
  creator_avatar: string | null;
  creator_last_seen_at: string | null;
  creator_presence: string | null;
}

interface JudgeFileRow {
  id: string;
  judge_id: string;
  title: string;
  mime_type: string;
  size: number;
  status: string;
  created_at: string;
}

function nowIso(): string {
  return new Date().toISOString();
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function readText(
  value: unknown,
  maxChars: number,
  fallback = "",
): string {
  if (typeof value !== "string") return fallback;
  return value.replace(/\u0000/g, "").trim().slice(0, maxChars);
}

function parseTags(raw: string): JudgeTag[] {
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isJudgeTag).slice(0, 6);
  } catch {
    return [];
  }
}

function parseStyle(raw: string): JudgeStyle {
  return isJudgeStyle(raw) ? raw : "sharp";
}

function parseFileStatus(raw: string): JudgeFileStatus {
  if (raw === "vectorizing" || raw === "error") return raw;
  return "indexed";
}

function fileCount(judgeId: string): number {
  const row = getDb()
    .prepare("SELECT COUNT(*) AS count FROM judge_files WHERE judge_id = ?")
    .get(judgeId) as { count: number };
  return row.count;
}

function mapRow(
  row: JudgeRow,
  extra?: {
    fileCount?: number;
    creator?: CreatorRow | null;
  },
): JudgeProfile {
  const style = parseStyle(row.style);
  const creator = extra?.creator;

  return {
    id: row.id,
    creatorId: row.creator_id,
    creatorName: creator?.nickname?.trim() || null,
    creatorAvatar: creator?.avatar ?? null,
    creatorStatus: creator
      ? computePresence(creator.last_seen_at, creator.presence)
      : undefined,
    name: row.name,
    avatar: row.avatar,
    bio: row.bio,
    tags: parseTags(row.tags_json),
    aggressiveness: clamp(Math.round(row.aggressiveness), 1, 5),
    style,
    criteria: row.criteria,
    focusMetrics: row.focus_metrics,
    testTriggers: row.test_triggers,
    isSystem: false,
    isShared: row.is_shared === 1,
    knowledgeBaseId: row.id,
    fileCount: extra?.fileCount ?? fileCount(row.id),
    usageCount: row.usage_count,
    accent: JUDGE_ACCENTS[style],
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function readJudgeRow(id: string): JudgeRow | undefined {
  return getDb()
    .prepare("SELECT * FROM judges WHERE id = ?")
    .get(id) as JudgeRow | undefined;
}

export function normalizeJudgeInput(value: unknown): JudgeInput {
  if (typeof value !== "object" || value === null) {
    throw new JudgeError("INVALID_BODY", "Judge payload must be an object.", 400);
  }
  const source = value as Record<string, unknown>;

  const name = readText(source.name, 48);
  if (name.length < 2) {
    throw new JudgeError(
      "INVALID_NAME",
      "Judge name must be at least 2 characters.",
      400,
    );
  }

  const bio = readText(source.bio, 300);
  const criteria = readText(source.criteria, 1_600);
  const focusMetrics = readText(source.focusMetrics, 800);
  const testTriggers = readText(source.testTriggers, 800);

  const rawTags = Array.isArray(source.tags) ? source.tags : [];
  const tags = rawTags.filter(isJudgeTag).slice(0, 6);

  const aggressiveness = clamp(
    Math.round(
      typeof source.aggressiveness === "number"
        ? source.aggressiveness
        : 3,
    ),
    1,
    5,
  );

  const style: JudgeStyle = isJudgeStyle(source.style) ? source.style : "sharp";

  let avatar: string | null = null;
  if (source.avatar !== null && source.avatar !== undefined && source.avatar !== "") {
    if (typeof source.avatar !== "string" || !isValidAvatarValue(source.avatar)) {
      throw new JudgeError(
        "INVALID_AVATAR",
        "Avatar must be a preset id or an image data URL under 300k characters.",
        400,
      );
    }
    avatar = source.avatar;
  }

  return {
    name,
    avatar,
    bio,
    tags,
    aggressiveness,
    style,
    criteria,
    focusMetrics,
    testTriggers,
    isShared: source.isShared === true,
  };
}

function readSystemUsageDeltas(): Map<string, number> {
  const rows = getDb()
    .prepare("SELECT judge_id, usage_count FROM judge_usage")
    .all() as Array<{ judge_id: string; usage_count: number }>;
  return new Map(rows.map((row) => [row.judge_id, row.usage_count]));
}

function withSystemUsage(
  judge: JudgeProfile,
  deltas: Map<string, number>,
): JudgeProfile {
  const delta = deltas.get(judge.id) ?? 0;
  return delta > 0 ? { ...judge, usageCount: judge.usageCount + delta } : judge;
}

export function listSystemAndMine(userId: string | null): {
  system: JudgeProfile[];
  mine: JudgeProfile[];
} {
  const mine: JudgeProfile[] = [];
  if (userId) {
    const rows = getDb()
      .prepare(
        "SELECT * FROM judges WHERE creator_id = ? ORDER BY updated_at DESC LIMIT 100",
      )
      .all(userId) as JudgeRow[];
    for (const row of rows) {
      mine.push(mapRow(row));
    }
  }

  const deltas = readSystemUsageDeltas();
  return {
    system: SYSTEM_JUDGES.map((judge) => withSystemUsage(judge, deltas)),
    mine,
  };
}

export function getJudgeForViewer(
  userId: string | null,
  id: string,
): JudgeProfile | null {
  if (isSystemJudge(id)) {
    const judge = getSystemJudge(id);
    if (!judge) return null;
    return withSystemUsage(judge, readSystemUsageDeltas());
  }

  const row = readJudgeRow(id);
  if (!row) return null;
  if (!userId) return null;
  if (row.creator_id !== userId && row.is_shared !== 1) return null;

  let creator: CreatorRow | null = null;
  if (row.creator_id) {
    creator =
      (getDb()
        .prepare(
          "SELECT nickname, avatar, last_seen_at, presence FROM users WHERE id = ?",
        )
        .get(row.creator_id) as CreatorRow | undefined) ?? null;
  }

  return mapRow(row, { creator });
}

export function getOwnedJudge(userId: string, id: string): JudgeProfile | null {
  if (isSystemJudge(id)) return null;
  const row = readJudgeRow(id);
  if (!row || row.creator_id !== userId) return null;
  return mapRow(row);
}

export function createJudge(
  userId: string,
  input: JudgeInput,
): JudgeProfile {
  const db = getDb();
  const id = crypto.randomUUID();
  const iso = nowIso();

  db.prepare(
    `INSERT INTO judges (
      id, creator_id, name, avatar, bio, tags_json, aggressiveness, style,
      criteria, focus_metrics, test_triggers, is_shared, usage_count,
      created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?)`,
  ).run(
    id,
    userId,
    input.name,
    input.avatar,
    input.bio,
    JSON.stringify(input.tags),
    input.aggressiveness,
    input.style,
    input.criteria,
    input.focusMetrics,
    input.testTriggers,
    input.isShared ? 1 : 0,
    iso,
    iso,
  );

  return mapRow(readJudgeRow(id)!);
}

export function updateJudge(
  userId: string,
  id: string,
  input: JudgeInput,
): JudgeProfile {
  const db = getDb();
  if (isSystemJudge(id)) {
    throw new JudgeError(
      "SYSTEM_JUDGE_LOCKED",
      "System judges cannot be edited.",
      403,
    );
  }
  const row = readJudgeRow(id);
  if (!row || row.creator_id !== userId) {
    throw new JudgeError("JUDGE_NOT_FOUND", "Judge not found.", 404);
  }

  db.prepare(
    `UPDATE judges SET
      name = ?, avatar = ?, bio = ?, tags_json = ?, aggressiveness = ?,
      style = ?, criteria = ?, focus_metrics = ?, test_triggers = ?,
      is_shared = ?, updated_at = ?
     WHERE id = ? AND creator_id = ?`,
  ).run(
    input.name,
    input.avatar,
    input.bio,
    JSON.stringify(input.tags),
    input.aggressiveness,
    input.style,
    input.criteria,
    input.focusMetrics,
    input.testTriggers,
    input.isShared ? 1 : 0,
    nowIso(),
    id,
    userId,
  );

  return mapRow(readJudgeRow(id)!);
}

export function deleteJudge(userId: string, id: string): boolean {
  if (isSystemJudge(id)) {
    throw new JudgeError(
      "SYSTEM_JUDGE_LOCKED",
      "System judges cannot be deleted.",
      403,
    );
  }
  const result = getDb()
    .prepare("DELETE FROM judges WHERE id = ? AND creator_id = ?")
    .run(id, userId);
  return result.changes > 0;
}

export function listPlaza(
  userId: string,
  query: string,
  tag: string | null,
): JudgeProfile[] {
  const db = getDb();
  const trimmed = query.trim().slice(0, 80);
  const clauses = ["j.is_shared = 1", "j.creator_id <> ?"];
  const params: Array<string | number> = [userId];

  if (trimmed) {
    clauses.push("(j.name LIKE ? OR j.bio LIKE ? OR j.tags_json LIKE ?)");
    params.push(`%${trimmed}%`, `%${trimmed}%`, `%${trimmed}%`);
  }
  if (tag && isJudgeTag(tag)) {
    clauses.push("j.tags_json LIKE ?");
    params.push(`%"${tag}"%`);
  }

  const rows = db
    .prepare(
      `SELECT j.*, u.nickname AS creator_nickname, u.avatar AS creator_avatar,
              u.last_seen_at AS creator_last_seen_at, u.presence AS creator_presence
       FROM judges j
       LEFT JOIN users u ON u.id = j.creator_id
       WHERE ${clauses.join(" AND ")}
       ORDER BY j.usage_count DESC, j.updated_at DESC
       LIMIT 100`,
    )
    .all(...params) as JudgeRowWithCreator[];

  return rows.map((row) =>
    mapRow(row, {
      creator: {
        nickname: row.creator_nickname,
        avatar: row.creator_avatar,
        last_seen_at: row.creator_last_seen_at,
        presence: row.creator_presence,
      },
    }),
  );
}

export function importSharedJudge(
  userId: string,
  sourceId: string,
): JudgeProfile {
  if (isSystemJudge(sourceId)) {
    throw new JudgeError(
      "SYSTEM_JUDGE_ALREADY_AVAILABLE",
      "System judges are already available to every account.",
      400,
    );
  }
  const source = readJudgeRow(sourceId);
  if (!source || source.is_shared !== 1) {
    throw new JudgeError("JUDGE_NOT_FOUND", "Shared judge not found.", 404);
  }

  const db = getDb();
  const id = crypto.randomUUID();
  const iso = nowIso();

  db.prepare(
    `INSERT INTO judges (
      id, creator_id, name, avatar, bio, tags_json, aggressiveness, style,
      criteria, focus_metrics, test_triggers, is_shared, usage_count,
      created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, 0, ?, ?)`,
  ).run(
    id,
    userId,
    source.name,
    source.avatar,
    source.bio,
    source.tags_json,
    source.aggressiveness,
    source.style,
    source.criteria,
    source.focus_metrics,
    source.test_triggers,
    iso,
    iso,
  );

  return mapRow(readJudgeRow(id)!);
}

function assertJudgeOwner(userId: string, judgeId: string): void {
  if (isSystemJudge(judgeId)) {
    throw new JudgeError(
      "SYSTEM_JUDGE_LOCKED",
      "System judges have no editable knowledge base.",
      403,
    );
  }
  const row = getDb()
    .prepare("SELECT id FROM judges WHERE id = ? AND creator_id = ?")
    .get(judgeId, userId);
  if (!row) {
    throw new JudgeError(
      "JUDGE_FORBIDDEN",
      "Only the judge creator can manage this knowledge base.",
      403,
    );
  }
}

export function listJudgeFiles(
  userId: string,
  judgeId: string,
): JudgeFileSummary[] {
  assertJudgeOwner(userId, judgeId);
  const rows = getDb()
    .prepare(
      `SELECT id, judge_id, title, mime_type, size, status, created_at
       FROM judge_files WHERE judge_id = ? ORDER BY created_at DESC`,
    )
    .all(judgeId) as JudgeFileRow[];

  return rows.map((row) => ({
    id: row.id,
    judgeId: row.judge_id,
    knowledgeBaseId: row.judge_id,
    title: row.title,
    mimeType: row.mime_type,
    size: row.size,
    status: parseFileStatus(row.status),
    createdAt: row.created_at,
  }));
}

export function addJudgeFile(
  userId: string,
  judgeId: string,
  input: {
    title: unknown;
    mimeType: unknown;
    size: unknown;
    content: unknown;
  },
): JudgeFileSummary {
  assertJudgeOwner(userId, judgeId);

  const existing = fileCount(judgeId);
  if (existing >= MAX_JUDGE_FILES) {
    throw new JudgeError(
      "FILE_LIMIT",
      `A judge can hold at most ${MAX_JUDGE_FILES} knowledge files.`,
      409,
    );
  }

  const title = readText(input.title, 140);
  if (!title) {
    throw new JudgeError("INVALID_FILE", "File title is required.", 400);
  }
  const content = readText(input.content, MAX_JUDGE_FILE_CONTENT_CHARS);
  if (content.length < 40) {
    throw new JudgeError(
      "INVALID_FILE",
      "The extracted text is too short to index.",
      400,
    );
  }

  const mimeType = readText(input.mimeType, 80) || "text/plain";
  const size = clamp(
    Math.round(typeof input.size === "number" ? input.size : 0),
    0,
    MAX_JUDGE_FILE_BYTES,
  );
  const id = crypto.randomUUID();
  const iso = nowIso();

  getDb()
    .prepare(
      `INSERT INTO judge_files (
        id, judge_id, user_id, title, mime_type, size, status, content, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, 'indexed', ?, ?)`,
    )
    .run(id, judgeId, userId, title, mimeType, size, content, iso);

  return {
    id,
    judgeId,
    knowledgeBaseId: judgeId,
    title,
    mimeType,
    size,
    status: "indexed",
    createdAt: iso,
  };
}

export function deleteJudgeFile(
  userId: string,
  judgeId: string,
  fileId: string,
): boolean {
  assertJudgeOwner(userId, judgeId);
  const result = getDb()
    .prepare("DELETE FROM judge_files WHERE id = ? AND judge_id = ?")
    .run(fileId, judgeId);
  return result.changes > 0;
}

export function getJudgeKnowledgeCorpus(judgeId: string): Array<{
  id: string;
  title: string;
  content: string;
}> {
  return getDb()
    .prepare(
      "SELECT id, title, content FROM judge_files WHERE judge_id = ? AND status = 'indexed'",
    )
    .all(judgeId) as Array<{ id: string; title: string; content: string }>;
}

export function incrementJudgeUsage(judgeId: string): void {
  if (isSystemJudge(judgeId)) {
    getDb()
      .prepare(
        `INSERT INTO judge_usage (judge_id, usage_count) VALUES (?, 1)
         ON CONFLICT(judge_id) DO UPDATE SET usage_count = usage_count + 1`,
      )
      .run(judgeId);
    return;
  }

  getDb()
    .prepare("UPDATE judges SET usage_count = usage_count + 1 WHERE id = ?")
    .run(judgeId);
}
