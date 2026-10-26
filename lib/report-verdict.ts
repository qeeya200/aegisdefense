import type { EvaluationVerdict } from "@/types";

export const VERDICT_META: Record<
  EvaluationVerdict,
  {
    label: string;
    copy: string;
    hex: string;
    tone: "emerald" | "amber" | "magenta";
  }
> = {
  pass: {
    label: "Pass",
    copy: "Cleared for defense",
    hex: "#34d399",
    tone: "emerald",
  },
  conditional: {
    label: "Conditional",
    copy: "Cleared with conditions",
    hex: "#fbbf24",
    tone: "amber",
  },
  revise: {
    label: "Revise",
    copy: "Not cleared — rework required",
    hex: "#e879f9",
    tone: "magenta",
  },
};
