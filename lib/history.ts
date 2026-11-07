import type { DefenseReport } from "@/types";
import type { StoredDefenseReport } from "@/lib/report-session";

/**
 * Browser-local session history.
 *
 * Records never leave the machine: every completed defense report is archived
 * into `localStorage` under a single key, capped at a small number of entries.
 */

export const HISTORY_STORAGE_KEY = "aegis_defense_history";
export const HISTORY_CHANGED_EVENT = "aegis:history-changed";
export const HISTORY_REPORT_LOADED_EVENT = "aegis:report-loaded";

const ACTIVE_REPORT_KEY = "aegis:last-analysis";
const MAX_RECORDS = 30;

export interface HistoryRecord {
  id: string;
  createdAt: string;
  title: string;
  score: number;
  verdict: DefenseReport["verdict"];
  payload: StoredDefenseReport;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isStoredReport(value: unknown): value is StoredDefenseReport {
  if (!isRecord(value) || !isRecord(value.report)) return false;
  const report = value.report;

  return (
    typeof report.overallScore === "number" &&
    typeof report.generatedAt === "string" &&
    Array.isArray(report.dimensions) &&
    Array.isArray(report.vulnerabilities)
  );
}

function parseRecord(value: unknown): HistoryRecord | null {
  if (!isRecord(value)) return null;
  if (
    typeof value.id !== "string" ||
    typeof value.createdAt !== "string" ||
    typeof value.title !== "string" ||
    typeof value.score !== "number" ||
    !isStoredReport(value.payload)
  ) {
    return null;
  }

  const verdict = value.payload.report.verdict;
  if (verdict !== "pass" && verdict !== "conditional" && verdict !== "revise") {
    return null;
  }

  return {
    id: value.id,
    createdAt: value.createdAt,
    title: value.title,
    score: value.score,
    verdict,
    payload: value.payload,
  };
}

function createId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }

  return `aegis-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function writeHistory(records: HistoryRecord[]): void {
  if (typeof window === "undefined") return;

  try {
    window.localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(records));
  } catch {
    // Quota or private mode: history simply stays in memory for this render.
  }
}

function notifyChanged(): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent(HISTORY_CHANGED_EVENT));
}

export function loadHistory(): HistoryRecord[] {
  if (typeof window === "undefined") return [];

  try {
    const raw = window.localStorage.getItem(HISTORY_STORAGE_KEY);
    if (!raw) return [];

    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    return parsed
      .map(parseRecord)
      .filter((record): record is HistoryRecord => record !== null)
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      )
      .slice(0, MAX_RECORDS);
  } catch {
    return [];
  }
}

export function archiveDefenseReport(
  stored: StoredDefenseReport,
): HistoryRecord | null {
  if (typeof window === "undefined") return null;

  const records = loadHistory();
  const title =
    stored.project.title.trim() ||
    stored.report.headline.trim() ||
    "AegisDefense";
  const existingIndex = records.findIndex(
    (record) =>
      record.payload.report.generatedAt === stored.report.generatedAt,
  );
  const existing = existingIndex >= 0 ? records[existingIndex] : null;

  const record: HistoryRecord = {
    id: existing?.id ?? createId(),
    createdAt: existing?.createdAt ?? new Date().toISOString(),
    title,
    score: stored.report.overallScore,
    verdict: stored.report.verdict,
    payload: stored,
  };

  if (existingIndex >= 0) {
    records[existingIndex] = record;
  } else {
    records.unshift(record);
  }

  writeHistory(records.slice(0, MAX_RECORDS));
  notifyChanged();

  return record;
}

export function deleteHistoryRecord(id: string): void {
  const records = loadHistory().filter((record) => record.id !== id);
  writeHistory(records);
  notifyChanged();
}

export function openHistoryRecord(id: string): HistoryRecord | null {
  if (typeof window === "undefined") return null;

  const record = loadHistory().find((item) => item.id === id);
  if (!record) return null;

  try {
    window.localStorage.setItem(ACTIVE_REPORT_KEY, JSON.stringify(record.payload));
  } catch {
    return null;
  }

  window.dispatchEvent(
    new CustomEvent(HISTORY_REPORT_LOADED_EVENT, { detail: record.id }),
  );

  return record;
}

/** Loads a cloud-archived report into the local report view. */
export function activateStoredReport(
  payload: StoredDefenseReport,
): boolean {
  if (typeof window === "undefined") return false;

  try {
    window.localStorage.setItem(ACTIVE_REPORT_KEY, JSON.stringify(payload));
  } catch {
    return false;
  }

  window.dispatchEvent(
    new CustomEvent(HISTORY_REPORT_LOADED_EVENT, { detail: "cloud" }),
  );

  return true;
}
