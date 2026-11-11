import "server-only";

import crypto from "node:crypto";
import { computePresence } from "@/lib/auth";
import { execute, query, queryOne } from "@/lib/db";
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
  JUDGE_STYLES,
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
    const tags: JudgeTag[] = [];
    for (const entry of parsed) {
      if (!isJudgeTag(entry)) continue;
      const tag = entry.trim();
      if (!tags.includes(tag)) tags.push(tag);
      if (tags.length >= 12) break;
    }
    return tags;
  } catch {
    return [];
  }
}

function parseStyles(raw: string): JudgeStyle[] {
  let candidates: unknown[] = [];
  try {
    const parsed: unknown = JSON.parse(raw);
    candidates = Array.isArray(parsed) ? parsed : [parsed];
  } catch {
    candidates = [raw];
  }
  const styles: JudgeStyle[] = [];
  for (const entry of candidates) {
    if (!isJudgeStyle(entry) || styles.includes(entry)) continue;
    styles.push(entry);
    if (styles.length >= JUDGE_STYLES.length) break;
  }
  return styles.length > 0 ? styles : ["sharp"];
}

function parseFileStatus(raw: string): JudgeFileStatus {
  if (raw === "vectorizing" || raw === "error") return raw;
  return "indexed";
}

async function fileCount(judgeId: string): Promise<number> {
  const row = await queryOne<{ count: string }>(
    "SELECT COUNT(*) AS count FROM judge_files WHERE judge_id = ?",
    [judgeId],
  );
  return Number(row?.count ?? 0);
}

/** File counts for a batch of judges, avoiding one round trip per row. */
async function fileCountsFor(judgeIds: string[]): Promise<Map<string, number>> {
  if (judgeIds.length === 0) return new Map();

  const rows = await query<{ judge_id: string; count: string }>(
    `SELECT judge_id, COUNT(*) AS count FROM judge_files
     WHERE judge_id = ANY(?)
     GROUP BY judge_id`,
    [judgeIds],
  );

  return new Map(rows.map((row) => [row.judge_id, Number(row.count)]));
}

async function mapRow(
  row: JudgeRow,
  extra?: {
    fileCount?: number;
    creator?: CreatorRow | null;
  },
): Promise<JudgeProfile> {
  const styles = parseStyles(row.style);
  const style = styles[0] ?? "sharp";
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
    styles,
    criteria: row.criteria,
    focusMetrics: row.focus_metrics,
    testTriggers: row.test_triggers,
    isSystem: false,
    isShared: row.is_shared === 1,
    knowledgeBaseId: row.id,
    fileCount: extra?.fileCount ?? (await fileCount(row.id)),
    usageCount: row.usage_count,
    accent: JUDGE_ACCENTS[style],
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

async function readJudgeRow(id: string): Promise<JudgeRow | null> {
  return queryOne<JudgeRow>("SELECT * FROM judges WHERE id = ?", [id]);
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
  const tags: JudgeTag[] = [];
  for (const entry of rawTags) {
    if (!isJudgeTag(entry)) continue;
    const tag = entry.trim();
    if (!tags.includes(tag)) tags.push(tag);
    if (tags.length >= 12) break;
  }

  const aggressiveness = clamp(
    Math.round(
      typeof source.aggressiveness === "number"
        ? source.aggressiveness
        : 3,
    ),
    1,
    5,
  );

  const rawStyles = Array.isArray(source.styles) ? source.styles : [];
  const styles: JudgeStyle[] = [];
  for (const entry of rawStyles) {
    if (!isJudgeStyle(entry) || styles.includes(entry)) continue;
    styles.push(entry);
    if (styles.length >= JUDGE_STYLES.length) break;
  }
  if (styles.length === 0) {
    styles.push(isJudgeStyle(source.style) ? source.style : "sharp");
  }
  const style = styles[0];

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
    styles,
    criteria,
    focusMetrics,
    testTriggers,
    isShared: source.isShared === true,
  };
}

async function readSystemUsageDeltas(): Promise<Map<string, number>> {
  const rows = await query<{ judge_id: string; usage_count: number }>(
    "SELECT judge_id, usage_count FROM judge_usage",
  );
  return new Map(rows.map((row) => [row.judge_id, row.usage_count]));
}

function withSystemUsage(
  judge: JudgeProfile,
  deltas: Map<string, number>,
): JudgeProfile {
  const delta = deltas.get(judge.id) ?? 0;
  return delta > 0 ? { ...judge, usageCount: judge.usageCount + delta } : judge;
}

export async function listSystemAndMine(userId: string | null): Promise<{
  system: JudgeProfile[];
  mine: JudgeProfile[];
}> {
  const mine: JudgeProfile[] = [];
  if (userId) {
    const rows = await query<JudgeRow>(
      "SELECT * FROM judges WHERE creator_id = ? ORDER BY updated_at DESC LIMIT 100",
      [userId],
    );
    const counts = await fileCountsFor(rows.map((row) => row.id));
    for (const row of rows) {
      mine.push(await mapRow(row, { fileCount: counts.get(row.id) ?? 0 }));
    }
  }

  const deltas = await readSystemUsageDeltas();
  return {
    system: SYSTEM_JUDGES.map((judge) => withSystemUsage(judge, deltas)),
    mine,
  };
}

export async function getJudgeForViewer(
  userId: string | null,
  id: string,
): Promise<JudgeProfile | null> {
  if (isSystemJudge(id)) {
    const judge = getSystemJudge(id);
    if (!judge) return null;
    return withSystemUsage(judge, await readSystemUsageDeltas());
  }

  const row = await readJudgeRow(id);
  if (!row) return null;
  if (!userId) return null;
  if (row.creator_id !== userId && row.is_shared !== 1) return null;

  let creator: CreatorRow | null = null;
  if (row.creator_id) {
    creator = await queryOne<CreatorRow>(
      "SELECT nickname, avatar, last_seen_at, presence FROM users WHERE id = ?",
      [row.creator_id],
    );
  }

  return mapRow(row, { creator });
}

export async function getOwnedJudge(
  userId: string,
  id: string,
): Promise<JudgeProfile | null> {
  if (isSystemJudge(id)) return null;
  const row = await readJudgeRow(id);
  if (!row || row.creator_id !== userId) return null;
  return mapRow(row);
}

export async function createJudge(
  userId: string,
  input: JudgeInput,
): Promise<JudgeProfile> {
  const id = crypto.randomUUID();
  const iso = nowIso();

  await execute(
    `INSERT INTO judges (
      id, creator_id, name, avatar, bio, tags_json, aggressiveness, style,
      criteria, focus_metrics, test_triggers, is_shared, usage_count,
      created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?)`,
    [
      id,
      userId,
      input.name,
      input.avatar,
      input.bio,
      JSON.stringify(input.tags),
      input.aggressiveness,
      JSON.stringify(input.styles),
      input.criteria,
      input.focusMetrics,
      input.testTriggers,
      input.isShared ? 1 : 0,
      iso,
      iso,
    ],
  );

  return mapRow((await readJudgeRow(id))!);
}

export async function updateJudge(
  userId: string,
  id: string,
  input: JudgeInput,
): Promise<JudgeProfile> {
  if (isSystemJudge(id)) {
    throw new JudgeError(
      "SYSTEM_JUDGE_LOCKED",
      "System judges cannot be edited.",
      403,
    );
  }
  const row = await readJudgeRow(id);
  if (!row || row.creator_id !== userId) {
    throw new JudgeError("JUDGE_NOT_FOUND", "Judge not found.", 404);
  }

  await execute(
    `UPDATE judges SET
      name = ?, avatar = ?, bio = ?, tags_json = ?, aggressiveness = ?,
      style = ?, criteria = ?, focus_metrics = ?, test_triggers = ?,
      is_shared = ?, updated_at = ?
     WHERE id = ? AND creator_id = ?`,
    [
      input.name,
      input.avatar,
      input.bio,
      JSON.stringify(input.tags),
      input.aggressiveness,
      JSON.stringify(input.styles),
      input.criteria,
      input.focusMetrics,
      input.testTriggers,
      input.isShared ? 1 : 0,
      nowIso(),
      id,
      userId,
    ],
  );

  return mapRow((await readJudgeRow(id))!);
}

export async function deleteJudge(
  userId: string,
  id: string,
): Promise<boolean> {
  if (isSystemJudge(id)) {
    throw new JudgeError(
      "SYSTEM_JUDGE_LOCKED",
      "System judges cannot be deleted.",
      403,
    );
  }
  const deleted = await execute(
    "DELETE FROM judges WHERE id = ? AND creator_id = ?",
    [id, userId],
  );
  return deleted > 0;
}

export async function listPlaza(
  userId: string,
  search: string,
  tag: string | null,
): Promise<JudgeProfile[]> {
  const trimmed = search.trim().slice(0, 80);
  const clauses = ["j.is_shared = 1", "j.creator_id <> ?"];
  const params: Array<string | number | string[]> = [userId];

  if (trimmed) {
    clauses.push("(j.name ILIKE ? OR j.bio ILIKE ? OR j.tags_json ILIKE ?)");
    params.push(`%${trimmed}%`, `%${trimmed}%`, `%${trimmed}%`);
  }
  if (tag && isJudgeTag(tag)) {
    clauses.push("j.tags_json ILIKE ?");
    params.push(`%"${tag}"%`);
  }

  const rows = await query<JudgeRowWithCreator>(
    `SELECT j.*, u.nickname AS creator_nickname, u.avatar AS creator_avatar,
            u.last_seen_at AS creator_last_seen_at, u.presence AS creator_presence
     FROM judges j
     LEFT JOIN users u ON u.id = j.creator_id
     WHERE ${clauses.join(" AND ")}
     ORDER BY j.usage_count DESC, j.updated_at DESC
     LIMIT 100`,
    params,
  );

  const counts = await fileCountsFor(rows.map((row) => row.id));
  return Promise.all(
    rows.map((row) =>
      mapRow(row, {
        fileCount: counts.get(row.id) ?? 0,
        creator: {
          nickname: row.creator_nickname,
          avatar: row.creator_avatar,
          last_seen_at: row.creator_last_seen_at,
          presence: row.creator_presence,
        },
      }),
    ),
  );
}

export async function importSharedJudge(
  userId: string,
  sourceId: string,
): Promise<JudgeProfile> {
  if (isSystemJudge(sourceId)) {
    throw new JudgeError(
      "SYSTEM_JUDGE_ALREADY_AVAILABLE",
      "System judges are already available to every account.",
      400,
    );
  }
  const source = await readJudgeRow(sourceId);
  if (!source || source.is_shared !== 1) {
    throw new JudgeError("JUDGE_NOT_FOUND", "Shared judge not found.", 404);
  }

  const id = crypto.randomUUID();
  const iso = nowIso();

  await execute(
    `INSERT INTO judges (
      id, creator_id, name, avatar, bio, tags_json, aggressiveness, style,
      criteria, focus_metrics, test_triggers, is_shared, usage_count,
      created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, 0, ?, ?)`,
    [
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
    ],
  );

  return mapRow((await readJudgeRow(id))!);
}

async function assertJudgeOwner(
  userId: string,
  judgeId: string,
): Promise<void> {
  if (isSystemJudge(judgeId)) {
    throw new JudgeError(
      "SYSTEM_JUDGE_LOCKED",
      "System judges have no editable knowledge base.",
      403,
    );
  }
  const row = await queryOne(
    "SELECT id FROM judges WHERE id = ? AND creator_id = ?",
    [judgeId, userId],
  );
  if (!row) {
    throw new JudgeError(
      "JUDGE_FORBIDDEN",
      "Only the judge creator can manage this knowledge base.",
      403,
    );
  }
}

export async function listJudgeFiles(
  userId: string,
  judgeId: string,
): Promise<JudgeFileSummary[]> {
  await assertJudgeOwner(userId, judgeId);
  const rows = await query<JudgeFileRow>(
    `SELECT id, judge_id, title, mime_type, size, status, created_at
     FROM judge_files WHERE judge_id = ? ORDER BY created_at DESC`,
    [judgeId],
  );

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

export async function addJudgeFile(
  userId: string,
  judgeId: string,
  input: {
    title: unknown;
    mimeType: unknown;
    size: unknown;
    content: unknown;
  },
): Promise<JudgeFileSummary> {
  await assertJudgeOwner(userId, judgeId);

  const existing = await fileCount(judgeId);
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

  await execute(
    `INSERT INTO judge_files (
      id, judge_id, user_id, title, mime_type, size, status, content, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, 'indexed', ?, ?)`,
    [id, judgeId, userId, title, mimeType, size, content, iso],
  );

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

export async function deleteJudgeFile(
  userId: string,
  judgeId: string,
  fileId: string,
): Promise<boolean> {
  await assertJudgeOwner(userId, judgeId);
  const deleted = await execute(
    "DELETE FROM judge_files WHERE id = ? AND judge_id = ?",
    [fileId, judgeId],
  );
  return deleted > 0;
}

export async function getJudgeKnowledgeCorpus(judgeId: string): Promise<
  Array<{
    id: string;
    title: string;
    content: string;
  }>
> {
  return query<{ id: string; title: string; content: string }>(
    "SELECT id, title, content FROM judge_files WHERE judge_id = ? AND status = 'indexed'",
    [judgeId],
  );
}

export async function incrementJudgeUsage(judgeId: string): Promise<void> {
  if (isSystemJudge(judgeId)) {
    await execute(
      `INSERT INTO judge_usage (judge_id, usage_count) VALUES (?, 1)
       ON CONFLICT(judge_id) DO UPDATE
         SET usage_count = judge_usage.usage_count + 1`,
      [judgeId],
    );
    return;
  }

  await execute("UPDATE judges SET usage_count = usage_count + 1 WHERE id = ?", [
    judgeId,
  ]);
}
