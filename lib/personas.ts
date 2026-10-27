import type { MentorPersonaId, MentorPersonaProfile } from "@/types";

/**
 * Client-safe persona metadata. Prompts and provider calls live in
 * `lib/ai-agent.ts` (server-only); this module only carries what the UI needs,
 * so the studio room never imports server code.
 */

export const PERSONA_ORDER: readonly MentorPersonaId[] = [
  "tech-geek",
  "academic",
  "product",
];

export const PERSONA_LABELS: Record<MentorPersonaId, string> = {
  "tech-geek": "Hardcore Tech Geek",
  academic: "Strict Academic Professor",
  product: "Business & Product Manager",
};

export const PERSONA_PROFILES: Record<MentorPersonaId, MentorPersonaProfile> = {
  "tech-geek": {
    id: "tech-geek",
    name: "Nyx",
    callsign: "NYX",
    role: "Hardcore tech geek",
    summary:
      "Systems interrogator. Targets architecture, performance ceilings, memory behaviour, and concurrency hazards.",
    focus: [
      "System architecture & data flow",
      "Performance & latency budgets",
      "Memory leaks & GC pressure",
      "Concurrency, retries & failure modes",
    ],
    accent: "cyan",
  },
  academic: {
    id: "academic",
    name: "Voss",
    callsign: "VOSS",
    role: "Strict academic professor",
    summary:
      "Methodology chair. Tests novelty, research design, evidence quality, and logical consistency.",
    focus: [
      "Novelty vs. existing literature",
      "Research question & methodology",
      "Evidence, baselines & validity",
      "Logical consistency of claims",
    ],
    accent: "violet",
  },
  product: {
    id: "product",
    name: "Milo",
    callsign: "MILO",
    role: "Business & product manager",
    summary:
      "Commercial operator. Probes user pain, MVP scope, retention loops, and deployable business value.",
    focus: [
      "User pain & willingness to pay",
      "MVP scope & product closure",
      "Retention & unit economics",
      "Deployment & go-to-market realism",
    ],
    accent: "amber",
  },
};

export interface PersonaStatusCopy {
  idle: string;
  thinking: string;
  speaking: string;
}

export const PERSONA_STATUS_COPY: Record<MentorPersonaId, PersonaStatusCopy> = {
  "tech-geek": {
    idle: "Standby · tracing bottlenecks",
    thinking: "Analyzing architecture...",
    speaking: "Interrogating systems...",
  },
  academic: {
    idle: "Standby · scanning literature",
    thinking: "Reviewing methodology...",
    speaking: "Cross-examining claims...",
  },
  product: {
    idle: "Standby · mapping user pain",
    thinking: "Validating market fit...",
    speaking: "Probing adoption...",
  },
};

export function isMentorPersonaId(value: unknown): value is MentorPersonaId {
  return (
    typeof value === "string" &&
    (PERSONA_ORDER as readonly string[]).includes(value)
  );
}

export function getPersonaProfile(id: MentorPersonaId): MentorPersonaProfile {
  const profile = PERSONA_PROFILES[id];
  return { ...profile, focus: [...profile.focus] };
}

export function nextPersonaId(completedTurns: number): MentorPersonaId {
  return PERSONA_ORDER[completedTurns % PERSONA_ORDER.length];
}
