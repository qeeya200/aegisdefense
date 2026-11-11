const report = {
  loading: "Generating report, please wait",
  dateUnknown: "Unknown date",
  printHeader: "Vetrum · Multidimensional Evaluation Report",
  empty: {
    title: "No report yet",
    description:
      "Finish at least one defense round and generate the report to see scores, findings, and fixes.",
    defenseRoom: "Return to defense room",
    newDossier: "Import new materials",
  },
  summary: {
    project: "Project",
    domain: "Domain",
    stack: "Stack",
    committeeScore: "Weighted score",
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
  analytics: {
    title: "Multi-dimensional analytics",
    note: "pace · risk",
    paceTitle: "Defense pace",
    paceNote: "rounds & response time",
    riskTitle: "Risk composition",
    riskNote: "severity mix",
    rounds: "Defense rounds",
    exchanges: "Q&A turns",
    avgReply: "Avg reply length",
    avgResponse: "Avg response time",
    seconds: "s",
    chars: "chars",
    roundAxis: "Round",
    noTranscript: "No transcript saved, pace analytics unavailable.",
    fixCoverage: "Fix coverage",
    riskTotal: "Risk points",
  },
  transcript: {
    title: "Defense transcript review",
    note: "judge questions · defender responses",
    turnUnit: "exchanges",
    judge: "AI judge",
    defender: "Defender",
    expand: "Expand transcript",
    collapse: "Collapse transcript",
    empty:
      "This report has no saved transcript. Run another defense round and regenerate the report to review the full Q&A here.",
    imageAlt: "Attached image",
    inlineAlt: "Referenced figure",
    viewImage: "View full image",
    closeImage: "Close image preview",
  },
  vulnerabilities: {
    title: "Vulnerability Breakdown",
    note: "raised by agent judges",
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
    sessionLocal: "Secure cloud storage",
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
