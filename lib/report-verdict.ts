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
    hex: "rgb(var(--accent-emerald))",
    tone: "emerald",
  },
  conditional: {
    label: "Conditional",
    copy: "Cleared with conditions",
    hex: "rgb(var(--accent-emerald))",
    tone: "emerald",
  },
  revise: {
    label: "Revise",
    copy: "Not cleared — rework required",
    hex: "rgb(var(--accent-amber))",
    tone: "amber",
  },
};
