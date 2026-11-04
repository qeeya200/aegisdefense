import type { DefenseProjectContext, DefenseReport } from "@/types";
import { archiveDefenseReport } from "@/lib/history";

const STORAGE_KEY = "aegis:last-analysis";

export interface StoredDefenseProject {
  title: string;
  domain: string;
  abstract: string;
  techStack: string[];
  innovations: string[];
}

export interface StoredDefenseReport {
  report: DefenseReport;
  project: StoredDefenseProject;
  savedAt: string;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function persistDefenseReport(
  report: DefenseReport,
  project: DefenseProjectContext,
): void {
  if (typeof window === "undefined") return;

  const payload: StoredDefenseReport = {
    report,
    project: {
      title: project.title,
      domain: project.domain,
      abstract: project.abstract,
      techStack: project.techStack,
      innovations: project.innovations,
    },
    savedAt: new Date().toISOString(),
  };

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Storage can be unavailable (private mode / quota); the dialog still works.
  }

  archiveDefenseReport(payload);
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
      savedAt:
        typeof parsed.savedAt === "string"
          ? parsed.savedAt
          : report.generatedAt,
    };
  } catch {
    return null;
  }
}
