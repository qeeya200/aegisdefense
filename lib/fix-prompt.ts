import { REPORT_DIMENSIONS, SEVERITY_META } from "@/lib/report-dimensions";
import type {
  DefenseProjectContext,
  DefenseReport,
  DefenseReportVulnerability,
} from "@/types";

/**
 * Deterministic prompt compiler for the "Copy fix prompt" action.
 *
 * The report already carries the panel's challenge, remediation steps and
 * acceptance criteria. This module turns them into a self-contained,
 * implementation-grade brief that Cursor / Trae can execute without the
 * developer having to restate the context.
 */

export type FixPromptProject = Pick<
  DefenseProjectContext,
  "title" | "domain" | "techStack" | "abstract" | "innovations"
>;

const DEFAULT_FIX_STEPS = [
  "Trace the code path that produces the behavior described in the finding, and write a regression test that reproduces it before changing anything.",
  "Replace the weak mechanism with a design that satisfies the acceptance criteria below; keep the change scoped to the affected flow.",
];

const DEFAULT_ACCEPTANCE = [
  "The failure scenario from the transcript can no longer be reproduced.",
  "A regression test covers the failure scenario and passes in CI.",
];

function bullet(items: string[], fallback: string[]): string {
  const source = items.length > 0 ? items : fallback;
  return source.map((item, index) => `${index + 1}. ${item}`).join("\n");
}

export function buildFixPrompt(
  report: DefenseReport,
  vulnerability: DefenseReportVulnerability,
  project: FixPromptProject,
): string {
  const dimension = REPORT_DIMENSIONS[vulnerability.dimensionId];
  const severity = SEVERITY_META[vulnerability.severity];
  const judge = vulnerability.judgeId
    ? report.judges?.find((entry) => entry.id === vulnerability.judgeId)
    : undefined;
  const raisedBy = judge
    ? `${judge.name} — ${judge.style} style`
    : "Examiner";
  const stack =
    project.techStack.length > 0
      ? project.techStack.join(", ")
      : "inspect the repository manifest and confirm";

  const context = project.abstract.trim()
    ? project.abstract.trim().slice(0, 700)
    : "No abstract was supplied; infer the product intent from the repository.";

  return `You are a senior engineer and security reviewer working directly in this repository. Fix the architectural flaw below without weakening any existing guarantee.

PROJECT CONTEXT
- Project: ${project.title}
- Domain: ${project.domain}
- Stack: ${stack}
- Defense outcome: ${report.verdict.toUpperCase()} — ${report.overallScore}/100 across ${report.rounds} rounds
- Product intent: ${context}

PANEL FINDING
- Severity: ${severity.label.toUpperCase()}
- Evaluation dimension: ${dimension.label}
- Raised by: ${raisedBy}
- Finding: ${vulnerability.title}
- Challenge: ${vulnerability.challenge}

REQUIRED REMEDIATION
${bullet(vulnerability.fix, DEFAULT_FIX_STEPS)}

TASK
1. Inspect the repository first. Locate every code path, configuration, and contract that contributes to this finding. Do not guess file names; confirm them by reading the code.
2. Explain the root cause in one short paragraph before editing.
3. Implement the smallest coherent change that removes the root cause. Prefer fixing the design over adding guards at the edge.
4. Add or update tests that reproduce the original failure and prove the fix. If no test harness exists for this path, add the smallest meaningful one.
5. Update any affected documentation, types, configuration, or API contracts.
6. Run the relevant tests, typecheck, lint, and build. Report the exact commands and results.

ACCEPTANCE CRITERIA
${bullet(vulnerability.acceptance, DEFAULT_ACCEPTANCE)}

CONSTRAINTS
- Do not change unrelated behavior, rename public APIs, or perform opportunistic refactors.
- Do not add mock data, demo-only branches, or documentation that claims behavior the code does not implement.
- Do not hide the failure behind a broader try/catch or a silent fallback; the failure must remain observable.
- Keep the diff reviewable. If the correct fix requires a migration, split it into clearly described steps.
- If a required change would be destructive or ambiguous, stop and state the decision needed instead of guessing.

OUTPUT
1. Root cause.
2. Files changed with a one-line reason for each.
3. The exact fix and why it satisfies each acceptance criterion.
4. Verification commands and observed results.
5. Residual risks, including anything still unproven outside this repository.`;
}
