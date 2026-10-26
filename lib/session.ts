import type { DefenseProject } from "@/types";

const PROJECT_KEY = "aegis:active-project";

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
    },
  };

  window.sessionStorage.setItem(PROJECT_KEY, JSON.stringify(snapshot));
}

export function loadProject(): DefenseProject | null {
  if (typeof window === "undefined") return null;

  try {
    const raw = window.sessionStorage.getItem(PROJECT_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as DefenseProject;
  } catch {
    return null;
  }
}

export function clearProject(): void {
  if (typeof window === "undefined") return;
  window.sessionStorage.removeItem(PROJECT_KEY);
}
