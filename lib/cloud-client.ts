"use client";

import type { StoredDefenseReport } from "@/lib/report-session";
import { getActiveCloudFileId } from "@/lib/session";

/**
 * Best-effort cloud sync for signed-in users. Guests receive 401 responses and
 * the browser-local copy remains authoritative for them.
 */
export async function syncReportToCloud(
  payload: StoredDefenseReport,
): Promise<void> {
  const fileId = getActiveCloudFileId();
  const title =
    payload.project.title.trim() ||
    payload.report.headline.trim() ||
    "Defense session";

  try {
    const reportResponse = await fetch("/api/reports", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "same-origin",
      body: JSON.stringify({ payload, fileId }),
    });

    if (!reportResponse.ok) return;

    await fetch("/api/logs", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "same-origin",
      body: JSON.stringify({
        title,
        fileId,
        messages: payload.transcript ?? [],
      }),
    });
  } catch {
    // Cloud archive is best-effort; the local report stays intact.
  }
}
