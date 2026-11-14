"use client";

import type { DefenseScenario, JudgeProfile } from "@/types";

const SELECTED_JUDGE_KEY = "vetrum:selected-judge";
const SELECTED_JUDGES_KEY = "vetrum:selected-judges";
const SCENARIO_PANEL_PREFIX = "vetrum:scenario-panel:";

/** Header action bridge: the page header opens the editor owned by JudgeHub. */
export const JUDGE_CREATE_EVENT = "vetrum:open-judge-editor";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isJudgeProfile(value: unknown): value is JudgeProfile {
  if (!isRecord(value)) return false;
  return (
    typeof value.id === "string" &&
    typeof value.name === "string" &&
    typeof value.isSystem === "boolean" &&
    typeof value.aggressiveness === "number"
  );
}

export function loadSelectedJudges(): JudgeProfile[] {
  if (typeof window === "undefined") return [];

  try {
    const raw = window.localStorage.getItem(SELECTED_JUDGES_KEY);
    if (raw) {
      const parsed: unknown = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed.filter(isJudgeProfile);
      }
    }

    // Migrate the previous single-judge selection.
    const legacy = loadLegacyJudge();
    if (legacy) return [legacy];
    return [];
  } catch {
    return [];
  }
}

function loadLegacyJudge(): JudgeProfile | null {
  try {
    const raw = window.localStorage.getItem(SELECTED_JUDGE_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    return isJudgeProfile(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

export function saveSelectedJudges(judges: JudgeProfile[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(SELECTED_JUDGES_KEY, JSON.stringify(judges));
    window.localStorage.removeItem(SELECTED_JUDGE_KEY);
  } catch {
    // Storage pressure: the selection still applies to the current page.
  }
}

/** Roster of a built-in scenario, stored separately from the judge hub picks. */
export function loadScenarioPanel(scenario: DefenseScenario): JudgeProfile[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(SCENARIO_PANEL_PREFIX + scenario);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter(isJudgeProfile) : [];
  } catch {
    return [];
  }
}

export function saveScenarioPanel(
  scenario: DefenseScenario,
  judges: JudgeProfile[],
): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      SCENARIO_PANEL_PREFIX + scenario,
      JSON.stringify(judges),
    );
  } catch {
    // Storage can be unavailable; the roster still applies to this session.
  }
}

export function clearSelectedJudges(): void {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(SELECTED_JUDGES_KEY);
  window.localStorage.removeItem(SELECTED_JUDGE_KEY);
}

export async function fetchJudge(id: string): Promise<JudgeProfile | null> {
  try {
    const response = await fetch(`/api/judges/${encodeURIComponent(id)}`, {
      cache: "no-store",
      credentials: "same-origin",
    });
    if (!response.ok) return null;
    const payload: unknown = await response.json();
    if (!isRecord(payload) || !isJudgeProfile(payload.judge)) {
      return null;
    }
    return payload.judge;
  } catch {
    return null;
  }
}
