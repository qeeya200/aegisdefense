import type {
  DefenseScenario,
  EvaluationDimensionId,
  MentorPersonaId,
  VulnerabilitySeverity,
} from "@/types";

/**
 * Client-safe evaluation vocabulary shared by the report compiler, the debrief
 * dialog and the final analysis page. Keeping the four dimensions fixed makes
 * the radar chart stable across every defense session.
 */

export interface ReportDimensionMeta {
  id: EvaluationDimensionId;
  label: string;
  labelZh: string;
  shortLabel: string;
  weight: number;
  summary: string;
  hex: string;
  text: string;
  border: string;
  bg: string;
}

export const REPORT_DIMENSION_ORDER: readonly EvaluationDimensionId[] = [
  "technical-depth",
  "defense-expression",
  "innovation-rigor",
  "practical-deployment",
];

export const REPORT_DIMENSIONS: Record<EvaluationDimensionId, ReportDimensionMeta> = {
  "technical-depth": {
    id: "technical-depth",
    label: "Technical Depth",
    labelZh: "技术深度",
    shortLabel: "Technical",
    weight: 0.3,
    summary:
      "Architecture, performance ceilings, memory and concurrency hazards, and operational safety under failure.",
    hex: "rgb(var(--accent-cyan))",
    text: "text-cyan-300",
    border: "border-cyan-400/30",
    bg: "bg-cyan-400/[0.07]",
  },
  "defense-expression": {
    id: "defense-expression",
    label: "Defense Expression",
    labelZh: "答辩表达",
    shortLabel: "Expression",
    weight: 0.2,
    summary:
      "Clarity, directness and composure under adversarial questioning; whether answers survive follow-up pressure.",
    hex: "rgb(var(--accent-violet))",
    text: "text-violet-300",
    border: "border-violet-400/30",
    bg: "bg-violet-400/[0.07]",
  },
  "innovation-rigor": {
    id: "innovation-rigor",
    label: "Innovation & Rigor",
    labelZh: "创新与严谨性",
    shortLabel: "Innovation",
    weight: 0.3,
    summary:
      "Novelty against prior art, methodological validity, evidence quality, and the discipline of the claims.",
    hex: "rgb(var(--accent-emerald))",
    text: "text-emerald-300",
    border: "border-emerald-400/30",
    bg: "bg-emerald-400/[0.07]",
  },
  "practical-deployment": {
    id: "practical-deployment",
    label: "Practical Deployment",
    labelZh: "落地可行性",
    shortLabel: "Deployment",
    weight: 0.2,
    summary:
      "Commercial viability, MVP closure, distribution path, unit economics, and deployment readiness.",
    hex: "rgb(var(--accent-amber))",
    text: "text-amber-300",
    border: "border-amber-400/30",
    bg: "bg-amber-400/[0.07]",
  },
};

export const SEVERITY_ORDER: readonly VulnerabilitySeverity[] = [
  "critical",
  "high",
  "medium",
];

export const SEVERITY_META: Record<
  VulnerabilitySeverity,
  { label: string; hex: string; text: string; border: string; bg: string; dot: string }
> = {
  critical: {
    label: "Critical",
    hex: "rgb(var(--accent-fuchsia))",
    text: "text-[#b45309] dark:text-[#fcd34d]",
    border: "border-[#d97706]/25 dark:border-[#f59e0b]/25",
    bg: "bg-[#d97706]/[0.10] dark:bg-[#f59e0b]/[0.12]",
    dot: "bg-[#d97706] dark:bg-[#fbbf24]",
  },
  high: {
    label: "High",
    hex: "rgb(var(--accent-amber))",
    text: "text-[#2563eb] dark:text-[#93c5fd]",
    border: "border-[#2563eb]/20 dark:border-[#3b82f6]/25",
    bg: "bg-[#2563eb]/[0.06] dark:bg-[#3b82f6]/[0.08]",
    dot: "bg-[#2563eb]/70 dark:bg-[#60a5fa]",
  },
  medium: {
    label: "Medium",
    hex: "rgb(var(--accent-cyan))",
    text: "text-slate-500 dark:text-slate-400",
    border: "border-slate-300/70 dark:border-white/[0.12]",
    bg: "bg-slate-500/[0.05] dark:bg-white/[0.04]",
    dot: "bg-slate-400",
  },
};

export function isEvaluationDimensionId(
  value: unknown,
): value is EvaluationDimensionId {
  return (
    typeof value === "string" &&
    (REPORT_DIMENSION_ORDER as readonly string[]).includes(value)
  );
}

export function isVulnerabilitySeverity(
  value: unknown,
): value is VulnerabilitySeverity {
  return (
    typeof value === "string" &&
    (SEVERITY_ORDER as readonly string[]).includes(value)
  );
}

export function getDimensionMeta(
  id: EvaluationDimensionId,
): ReportDimensionMeta {
  return REPORT_DIMENSIONS[id];
}

/**
 * Calibration shifts how much each dimension counts toward the overall score.
 * Every row sums to 1 so scores stay comparable within a scenario.
 */
export const SCENARIO_DIMENSION_WEIGHTS: Record<
  DefenseScenario,
  Record<EvaluationDimensionId, number>
> = {
  coursework: {
    "technical-depth": 0.3,
    "defense-expression": 0.3,
    "innovation-rigor": 0.2,
    "practical-deployment": 0.2,
  },
  thesis: {
    "technical-depth": 0.3,
    "defense-expression": 0.15,
    "innovation-rigor": 0.4,
    "practical-deployment": 0.15,
  },
  innovation: {
    "technical-depth": 0.2,
    "defense-expression": 0.2,
    "innovation-rigor": 0.25,
    "practical-deployment": 0.35,
  },
  pitch: {
    "technical-depth": 0.2,
    "defense-expression": 0.15,
    "innovation-rigor": 0.15,
    "practical-deployment": 0.5,
  },
  journal: {
    "technical-depth": 0.25,
    "defense-expression": 0.15,
    "innovation-rigor": 0.45,
    "practical-deployment": 0.15,
  },
  custom: {
    "technical-depth": 0.3,
    "defense-expression": 0.2,
    "innovation-rigor": 0.3,
    "practical-deployment": 0.2,
  },
};

export function scenarioDimensionWeights(
  scenario: DefenseScenario | undefined,
): Record<EvaluationDimensionId, number> | undefined {
  return scenario ? SCENARIO_DIMENSION_WEIGHTS[scenario] : undefined;
}

export function dimensionForAgent(
  agentId: MentorPersonaId,
): EvaluationDimensionId {
  if (agentId === "tech-geek") return "technical-depth";
  if (agentId === "academic") return "innovation-rigor";
  return "practical-deployment";
}
