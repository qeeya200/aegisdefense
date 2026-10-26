const report = {
  loading: "Compiling the verdict…",
  dateUnknown: "Unknown date",
  empty: {
    eyebrow: "No analysis in this session",
    title: "Run the defense, then compile the verdict.",
    description:
      "The radar chart and vulnerability breakdown are generated from the live transcript. Finish at least one examiner round in the defense room and click “Generate report”.",
    defenseRoom: "Return to the defense room",
    newDossier: "Ingest a new dossier",
  },
  summary: {
    project: "Project",
    committeeScore: "Weighted committee score",
    rounds: "rounds",
  },
  evaluation: {
    title: "Multi-dimensional evaluation",
    note: "0-100 · weighted",
  },
  radar: {
    weighted: "Weighted",
    passThreshold: "Pass threshold",
    evaluated: "Evaluated score",
  },
  breakdown: {
    title: "Dimension breakdown",
    note: "weight · rationale",
    weight: "weight",
  },
  vulnerabilities: {
    title: "Fatal vulnerabilities / challenges",
    note: "raised by the panel",
    emptyTitle: "No unresolved finding",
    emptyDescription:
      "This examiner recorded no fatal vulnerability in the transcript.",
    remediation: "Remediation plan",
    steps: "steps",
    guided: "guided steps",
    fallbackFix:
      "The fix prompt will ask the coding agent to trace the root cause and add a regression test first.",
    acceptance: "Acceptance criteria",
  },
  strengths: {
    title: "Verified strengths",
    note: "evidence-backed",
    empty: "The panel recorded no evidence-backed strengths.",
  },
  actions: {
    title: "Recommended next actions",
    note: "ordered steps",
    empty: "No corrective actions were requested.",
  },
  footer: {
    sessionLocal: "Session-local analysis",
    generated: "Generated",
  },
  lens: {
    systems: "systems",
    rigor: "rigor",
    market: "market",
  },
  fixPrompt: {
    copy: "Copy fix prompt",
    copied: "Copied · paste in Cursor",
    blocked: "Copy blocked",
    title: "Generate a Cursor / Trae fix prompt and copy it",
  },
};

export default report;
