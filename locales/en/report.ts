const report = {
  loading: "Generating report…",
  dateUnknown: "Unknown date",
  empty: {
    eyebrow: "No report data",
    title: "Not enough to report yet",
    description:
      "The report needs at least one agent judge round; finish a round, then select Generate report.",
    defenseRoom: "Return to defense room",
    newDossier: "Import new dossier",
  },
  summary: {
    project: "Project",
    committeeScore: "Weighted score",
    score: "Score",
    generated: "Report ready",
  },
  evaluation: {
    title: "Multi-dimensional evaluation",
    note: "0–100 · weighted",
  },
  radar: {
    weighted: "Weighted",
    passThreshold: "Pass threshold",
    evaluated: "Current score",
  },
  breakdown: {
    title: "Dimension breakdown",
    note: "weight · rationale",
    weight: "weight",
  },
  vulnerabilities: {
    title: "Vulnerability Breakdown",
    note: "raised by agent judges",
    severityLabel: "Severity",
    emptyTitle: "No unresolved issues",
    emptyDescription: "This agent judge raised no critical vulnerability.",
    remediation: "Remediation",
    steps: "steps",
    guided: "guided steps",
    fallbackFix:
      "The fix prompt asks the coding agent to trace the root cause and add a regression test first.",
    acceptance: "Acceptance criteria",
  },
  strengths: {
    title: "Verified strengths",
    note: "evidence-backed",
    empty: "No evidence-backed strengths were recorded.",
  },
  actions: {
    title: "Next actions",
    note: "ordered steps",
    empty: "No corrective actions were requested.",
  },
  footer: {
    sessionLocal: "Saved in this browser only",
    generated: "Generated",
  },
  lens: {
    systems: "systems",
    rigor: "rigor",
    market: "market",
  },
  fixPrompt: {
    copy: "Copy fix prompt",
    copied: "Copied — paste into Cursor",
    blocked: "Copy blocked",
    title: "Generate a Cursor / Trae fix prompt",
  },
};

export default report;
