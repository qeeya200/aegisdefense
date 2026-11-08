import type { DefenseProject } from "@/types";

const PROJECT_KEY = "vetrum:active-project";
const CLOUD_FILE_KEY = "vetrum:cloud-file-id";

/**
 * Session handoff between ingestion and the defense room. The document body is
 * capped for the browser storage quota; the full text remains in memory during
 * ingestion and can later be moved to an object store when the agent runtime
 * is connected.
 */
export function persistProject(project: DefenseProject): void {
  if (typeof window === "undefined") return;

  const snapshot: DefenseProject = {
    ...project,
    document: {
      ...project.document,
      content: project.document.content.slice(0, 180_000),
      chunks: project.document.chunks.slice(0, 24),
      figures: project.document.figures?.slice(0, 4),
    },
  };

  try {
    window.localStorage.setItem(PROJECT_KEY, JSON.stringify(snapshot));
  } catch {
    // Quota pressure: keep the dossier text and drop the extracted figures so
    // the handoff to the defense room still succeeds.
    try {
      window.localStorage.setItem(
        PROJECT_KEY,
        JSON.stringify({
          ...snapshot,
          document: { ...snapshot.document, figures: undefined },
        }),
      );
    } catch {
      // Storage is unavailable (private mode); the in-memory project still works.
    }
  }
}

export function loadProject(): DefenseProject | null {
  if (typeof window === "undefined") return null;

  try {
    const raw = window.localStorage.getItem(PROJECT_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as DefenseProject;
  } catch {
    return null;
  }
}

export function clearProject(): void {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(PROJECT_KEY);
}

/** Associates the locally loaded dossier with its cloud file row. */
export function setActiveCloudFileId(id: string | null): void {
  if (typeof window === "undefined") return;
  if (id) window.localStorage.setItem(CLOUD_FILE_KEY, id);
  else window.localStorage.removeItem(CLOUD_FILE_KEY);
}

export function getActiveCloudFileId(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(CLOUD_FILE_KEY);
}
