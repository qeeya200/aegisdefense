import "server-only";

import crypto from "node:crypto";
import { getDb } from "@/lib/db";
import type { StoredDefenseReport } from "@/lib/report-session";
import type { DefenseProject, DefenseReport } from "@/types";

/**
 * Cloud persistence for files, reports, and defense logs.
 *
 * Every exported function takes the authenticated `userId` as its first
 * argument and scopes the SQL by it, so one account can never address another
 * account's rows.
 */

export interface CloudFileSummary {
  id: string;
  title: string;
  domain: string;
  createdAt: string;
  updatedAt: string;
}

export interface CloudReportSummary {
  id: string;
  title: string;
  score: number;
  verdict: string;
  createdAt: string;
  updatedAt: string;
  fileId: string | null;
}

export interface CloudLogSummary {
  id: string;
  title: string;
  messageCount: number;
  createdAt: string;
  updatedAt: string;
  fileId: string | null;
}

interface FileRow {
  id: string;
  title: string;
  domain: string;
  project_json: string;
  created_at: string;
  updated_at: string;
}

interface ReportRow {
  id: string;
  title: string;
  score: number;
  verdict: string;
  payload_json: string;
  created_at: string;
  updated_at: string;
  file_id: string | null;
}

interface LogRow {
  id: string;
  title: string;
  messages_json: string;
  created_at: string;
  updated_at: string;
  file_id: string | null;
}

function nowIso(): string {
  return new Date().toISOString();
}

export function createFile(
  userId: string,
  project: DefenseProject,
): CloudFileSummary {
  const db = getDb();
  const id = crypto.randomUUID();
  const title = project.profile.title.trim() || "Untitled project";
  const domain = project.profile.domain.trim();
  const iso = nowIso();

  db.prepare(
    "INSERT INTO files (id, user_id, title, domain, project_json, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)",
  ).run(id, userId, title, domain, JSON.stringify(project), iso, iso);

  return { id, title, domain, createdAt: iso, updatedAt: iso };
}

export function listFiles(userId: string): CloudFileSummary[] {
  const rows = getDb()
    .prepare(
      "SELECT id, title, domain, created_at, updated_at FROM files WHERE user_id = ? ORDER BY created_at DESC LIMIT 200",
    )
    .all(userId) as Array<{
    id: string;
    title: string;
    domain: string;
    created_at: string;
    updated_at: string;
  }>;

  return rows.map((row) => ({
    id: row.id,
    title: row.title,
    domain: row.domain,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }));
}

export interface CloudFileExport {
  id: string;
  userId: string;
  title: string;
  projectJson: string;
}

/**
 * Admin-only export. Intentionally unscoped by `userId`: callers must verify
 * administrator privileges before handing the payload to a client.
 */
export function getFileExport(id: string): CloudFileExport | null {
  const row = getDb()
    .prepare(
      "SELECT id, user_id, title, project_json FROM files WHERE id = ?",
    )
    .get(id) as
    | {
        id: string;
        user_id: string;
        title: string;
        project_json: string;
      }
    | undefined;

  if (!row) return null;

  return {
    id: row.id,
    userId: row.user_id,
    title: row.title,
    projectJson: row.project_json,
  };
}

export function ownsFile(userId: string, id: string): boolean {
  const row = getDb()
    .prepare("SELECT 1 AS owned FROM files WHERE id = ? AND user_id = ?")
    .get(id, userId) as { owned: number } | undefined;
  return Boolean(row);
}

export interface FileOriginalInput {
  fileName: string;
  mimeType: string;
  data: Buffer;
}

/** Stores the uploaded binary alongside its parsed dossier (owner-scoped). */
export function saveFileOriginal(
  userId: string,
  fileId: string,
  input: FileOriginalInput,
): boolean {
  if (!ownsFile(userId, fileId)) return false;

  getDb()
    .prepare(
      `INSERT INTO file_originals (file_id, file_name, mime_type, size, data, created_at)
       VALUES (?, ?, ?, ?, ?, ?)
       ON CONFLICT(file_id) DO UPDATE SET
         file_name = excluded.file_name,
         mime_type = excluded.mime_type,
         size = excluded.size,
         data = excluded.data,
         created_at = excluded.created_at`,
    )
    .run(
      fileId,
      input.fileName,
      input.mimeType,
      input.data.length,
      input.data,
      nowIso(),
    );

  return true;
}

export interface CloudFileOriginal {
  fileId: string;
  fileName: string;
  mimeType: string;
  size: number;
  data: Buffer;
}

/**
 * Admin-only read of the uploaded binary. Like `getFileExport`, callers must
 * verify administrator privileges before returning this to a client.
 */
export function getFileOriginal(fileId: string): CloudFileOriginal | null {
  const row = getDb()
    .prepare(
      "SELECT file_id, file_name, mime_type, size, data FROM file_originals WHERE file_id = ?",
    )
    .get(fileId) as
    | {
        file_id: string;
        file_name: string;
        mime_type: string;
        size: number;
        data: Buffer;
      }
    | undefined;

  if (!row) return null;

  return {
    fileId: row.file_id,
    fileName: row.file_name,
    mimeType: row.mime_type,
    size: row.size,
    data: row.data,
  };
}

export function getFileProject(
  userId: string,
  id: string,
): DefenseProject | null {
  const row = getDb()
    .prepare("SELECT project_json FROM files WHERE id = ? AND user_id = ?")
    .get(id, userId) as { project_json: string } | undefined;
  if (!row) return null;

  try {
    return JSON.parse(row.project_json) as DefenseProject;
  } catch {
    return null;
  }
}

export function renameFile(userId: string, id: string, title: string): boolean {
  const db = getDb();
  const row = db
    .prepare("SELECT project_json FROM files WHERE id = ? AND user_id = ?")
    .get(id, userId) as { project_json: string } | undefined;
  if (!row) return false;

  const trimmed = title.trim().slice(0, 200);
  if (!trimmed) return false;

  let nextJson = row.project_json;
  try {
    const project = JSON.parse(row.project_json) as DefenseProject;
    project.profile.title = trimmed;
    nextJson = JSON.stringify(project);
  } catch {
    // Keep the original blob; the title column still drives the listing.
  }

  db.prepare(
    "UPDATE files SET title = ?, project_json = ?, updated_at = ? WHERE id = ? AND user_id = ?",
  ).run(trimmed, nextJson, nowIso(), id, userId);

  return true;
}

export function deleteFile(userId: string, id: string): boolean {
  const db = getDb();
  const existing = db
    .prepare("SELECT id FROM files WHERE id = ? AND user_id = ?")
    .get(id, userId);
  if (!existing) return false;

  db.prepare("DELETE FROM reports WHERE file_id = ? AND user_id = ?").run(
    id,
    userId,
  );
  db.prepare("DELETE FROM defense_logs WHERE file_id = ? AND user_id = ?").run(
    id,
    userId,
  );
  db.prepare("DELETE FROM files WHERE id = ? AND user_id = ?").run(id, userId);

  return true;
}

export function createReport(
  userId: string,
  payload: StoredDefenseReport,
  fileId: string | null,
): CloudReportSummary {
  const db = getDb();
  const id = crypto.randomUUID();
  const title =
    payload.project.title.trim() ||
    payload.report.headline.trim() ||
    "Untitled report";
  const iso = nowIso();

  db.prepare(
    `INSERT INTO reports (id, user_id, file_id, title, score, verdict, payload_json, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  ).run(
    id,
    userId,
    fileId,
    title,
    payload.report.overallScore,
    payload.report.verdict,
    JSON.stringify(payload),
    iso,
    iso,
  );

  return {
    id,
    title,
    score: payload.report.overallScore,
    verdict: payload.report.verdict,
    createdAt: iso,
    updatedAt: iso,
    fileId,
  };
}

export function listReports(userId: string): CloudReportSummary[] {
  const rows = getDb()
    .prepare(
      `SELECT id, title, score, verdict, created_at, updated_at, file_id
       FROM reports WHERE user_id = ? ORDER BY created_at DESC LIMIT 200`,
    )
    .all(userId) as Array<{
    id: string;
    title: string;
    score: number;
    verdict: string;
    created_at: string;
    updated_at: string;
    file_id: string | null;
  }>;

  return rows.map((row) => ({
    id: row.id,
    title: row.title,
    score: row.score,
    verdict: row.verdict as DefenseReport["verdict"],
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    fileId: row.file_id,
  }));
}

export function getReportPayload(
  userId: string,
  id: string,
): StoredDefenseReport | null {
  const row = getDb()
    .prepare(
      "SELECT payload_json FROM reports WHERE id = ? AND user_id = ?",
    )
    .get(id, userId) as { payload_json: string } | undefined;
  if (!row) return null;

  try {
    return JSON.parse(row.payload_json) as StoredDefenseReport;
  } catch {
    return null;
  }
}

export function renameReport(
  userId: string,
  id: string,
  title: string,
): boolean {
  const db = getDb();
  const row = db
    .prepare("SELECT payload_json FROM reports WHERE id = ? AND user_id = ?")
    .get(id, userId) as { payload_json: string } | undefined;
  if (!row) return false;

  const trimmed = title.trim().slice(0, 200);
  if (!trimmed) return false;

  let nextJson = row.payload_json;
  try {
    const payload = JSON.parse(row.payload_json) as StoredDefenseReport;
    payload.project.title = trimmed;
    nextJson = JSON.stringify(payload);
  } catch {
    // Leave the archived payload untouched when it cannot be parsed.
  }

  db.prepare(
    "UPDATE reports SET title = ?, payload_json = ?, updated_at = ? WHERE id = ? AND user_id = ?",
  ).run(trimmed, nextJson, nowIso(), id, userId);

  return true;
}

export function deleteReport(userId: string, id: string): boolean {
  const result = getDb()
    .prepare("DELETE FROM reports WHERE id = ? AND user_id = ?")
    .run(id, userId);
  return result.changes > 0;
}

export function createDefenseLog(
  userId: string,
  input: {
    fileId?: string | null;
    title: string;
    messages: unknown[];
  },
): CloudLogSummary {
  const db = getDb();
  const id = crypto.randomUUID();
  const iso = nowIso();
  const title = input.title.trim().slice(0, 200) || "Defense session";

  db.prepare(
    `INSERT INTO defense_logs (id, user_id, file_id, title, messages_json, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
  ).run(
    id,
    userId,
    input.fileId ?? null,
    title,
    JSON.stringify(input.messages),
    iso,
    iso,
  );

  return {
    id,
    title,
    messageCount: input.messages.length,
    createdAt: iso,
    updatedAt: iso,
    fileId: input.fileId ?? null,
  };
}

export function listDefenseLogs(userId: string): CloudLogSummary[] {
  const rows = getDb()
    .prepare(
      `SELECT id, title, messages_json, created_at, updated_at, file_id
       FROM defense_logs WHERE user_id = ? ORDER BY created_at DESC LIMIT 200`,
    )
    .all(userId) as Array<{
    id: string;
    title: string;
    messages_json: string;
    created_at: string;
    updated_at: string;
    file_id: string | null;
  }>;

  return rows.map((row) => {
    let messageCount = 0;
    try {
      const parsed: unknown = JSON.parse(row.messages_json);
      if (Array.isArray(parsed)) messageCount = parsed.length;
    } catch {
      messageCount = 0;
    }

    return {
      id: row.id,
      title: row.title,
      messageCount,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
      fileId: row.file_id,
    };
  });
}

export function renameDefenseLog(
  userId: string,
  id: string,
  title: string,
): boolean {
  const trimmed = title.trim().slice(0, 200);
  if (!trimmed) return false;

  const result = getDb()
    .prepare(
      "UPDATE defense_logs SET title = ?, updated_at = ? WHERE id = ? AND user_id = ?",
    )
    .run(trimmed, nowIso(), id, userId);

  return result.changes > 0;
}

export function deleteDefenseLog(userId: string, id: string): boolean {
  const result = getDb()
    .prepare("DELETE FROM defense_logs WHERE id = ? AND user_id = ?")
    .run(id, userId);
  return result.changes > 0;
}

export function getDefenseLogMessages(
  userId: string,
  id: string,
): unknown[] | null {
  const row = getDb()
    .prepare(
      "SELECT messages_json FROM defense_logs WHERE id = ? AND user_id = ?",
    )
    .get(id, userId) as { messages_json: string } | undefined;
  if (!row) return null;

  try {
    const parsed: unknown = JSON.parse(row.messages_json);
    return Array.isArray(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

export function countUserContent(userId: string): {
  files: number;
  reports: number;
  logs: number;
} {
  const db = getDb();
  const count = (table: string) =>
    (
      db
        .prepare(`SELECT COUNT(*) AS count FROM ${table} WHERE user_id = ?`)
        .get(userId) as { count: number }
    ).count;

  return {
    files: count("files"),
    reports: count("reports"),
    logs: count("defense_logs"),
  };
}
