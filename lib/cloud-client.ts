"use client";

import type { StoredDefenseReport } from "@/lib/report-session";
import { getActiveCloudFileId } from "@/lib/session";

/**
 * Pending archives are written here before the network call so a closed tab,
 * a flaky connection or a navigation during the POST cannot lose the report.
 * The queue is drained on the next visit to the library.
 */
const PENDING_KEY = "aegis.reports.pending";
const PENDING_LIMIT = 5;
const ARCHIVE_TIMEOUT_MS = 12_000;

interface PendingArchive {
  payload: StoredDefenseReport;
  fileId: string | null;
  queuedAt: string;
}

export type SyncOutcome = "synced" | "queued" | "skipped";

function readQueue(): PendingArchive[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(PENDING_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (entry): entry is PendingArchive =>
        typeof entry === "object" &&
        entry !== null &&
        typeof (entry as PendingArchive).payload === "object",
    );
  } catch {
    return [];
  }
}

function writeQueue(queue: PendingArchive[]) {
  if (typeof window === "undefined") return;
  try {
    if (queue.length === 0) {
      window.localStorage.removeItem(PENDING_KEY);
      return;
    }
    window.localStorage.setItem(PENDING_KEY, JSON.stringify(queue));
  } catch {
    // Quota exceeded: drop the oldest entries and retry once.
    try {
      window.localStorage.setItem(
        PENDING_KEY,
        JSON.stringify(queue.slice(-1)),
      );
    } catch {
      window.localStorage.removeItem(PENDING_KEY);
    }
  }
}

function enqueue(payload: StoredDefenseReport): PendingArchive[] {
  const entry: PendingArchive = {
    payload,
    fileId: getActiveCloudFileId(),
    queuedAt: new Date().toISOString(),
  };
  const queue = [...readQueue(), entry].slice(-PENDING_LIMIT);
  writeQueue(queue);
  return queue;
}

function dequeue(payload: StoredDefenseReport): PendingArchive[] {
  const savedAt = payload.savedAt;
  const queue = readQueue().filter((entry) => entry.payload.savedAt !== savedAt);
  writeQueue(queue);
  return queue;
}

async function postJson(
  route: string,
  body: unknown,
): Promise<Response | null> {
  const controller = new AbortController();
  const timer = window.setTimeout(
    () => controller.abort(),
    ARCHIVE_TIMEOUT_MS,
  );

  try {
    return await fetch(route, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "same-origin",
      body: JSON.stringify(body),
      signal: controller.signal,
    });
  } catch {
    return null;
  } finally {
    window.clearTimeout(timer);
  }
}

async function archive(
  payload: StoredDefenseReport,
  fileId: string | null,
): Promise<SyncOutcome> {
  const title =
    payload.project.title.trim() ||
    payload.report.headline.trim() ||
    "Defense session";

  const reportResponse = await postJson("/api/reports", { payload, fileId });
  if (!reportResponse) return "queued";

  if (reportResponse.status === 401) {
    // Guests never archive; keep the local copy and stop retrying.
    dequeue(payload);
    return "skipped";
  }

  if (!reportResponse.ok) return "queued";

  await postJson("/api/logs", {
    title,
    fileId,
    messages: payload.transcript ?? [],
  });

  dequeue(payload);
  return "synced";
}

/**
 * Archives a generated report. The payload is queued locally first, so even if
 * the user closes the browser mid-flight the archive is retried later.
 */
export async function syncReportToCloud(
  payload: StoredDefenseReport,
): Promise<SyncOutcome> {
  const queue = enqueue(payload);
  const entry = queue.find((item) => item.payload.savedAt === payload.savedAt);
  return archive(payload, entry?.fileId ?? getActiveCloudFileId());
}

/** Drains archives left behind by a previous session. Returns synced count. */
export async function flushPendingReports(): Promise<number> {
  const queue = readQueue();
  if (queue.length === 0) return 0;

  let synced = 0;
  for (const entry of queue) {
    const outcome = await archive(entry.payload, entry.fileId);
    if (outcome === "synced") synced += 1;
    if (outcome === "queued") break;
  }
  return synced;
}
