const shared = {
  common: {
    brandHome: "Vetrum home",
    brandName: "Vetrum",
    brandTagline: "Balance Score Critical Argument",
    docTitle: "Vetrum",
    docBrand: "Vetrum",
    systemModules: "Modules",
    neuralUplink: "Neural uplink",
    allSystemsNominal: "All systems operational",
    vetrumCore: "Vetrum core",
    switchToChinese: "Switch to Simplified Chinese",
    switchToEnglish: "Switch to English",
    switchToLight: "Switch to light mode",
    switchToDark: "Switch to dark mode",
    dismissNotice: "Dismiss",
    collapseNav: "Collapse navigation",
    expandNav: "Expand navigation",
    cancel: "Cancel",
    confirmDelete: "Delete",
  },
  nav: {
    commandCenter: {
      label: "Home",
      short: "Home",
    },
    ingestIntel: {
      label: "File Import",
      short: "Import",
    },
    defenseStudio: {
      label: "Defense Room",
      short: "Room",
    },
    judgeHub: {
      label: "Judge Hub",
      short: "Judges",
    },
    analysisReport: {
      label: "Analysis Report",
      short: "Report",
    },
    library: {
      label: "Library",
      short: "Library",
    },
  },
  pages: {
    upload: {
      title: "Upload your project. Start right away",
      description:
        "Drop in a PDF, Markdown, or text file. Vetrum pulls out the key points, then the AI judges start asking.",
      parser: "File parsed",
    },
    studio: {
      title: "Your AI panel. Clearer answers",
      description:
        "Each judge picks the weakest claim in your project and keeps asking until your answer holds up.",
      ingest: "Upload materials",
    },
    judges: {
      title: "Judge Hub. Question on your terms",
      description:
        "Use the system judges, or build custom judges with their own knowledge base so every rehearsal matches the panel you expect.",
    },
    report: {
      title: "Your verdict, at a glance",
      description:
        "See your score, the main weak spots, and exactly what to fix, plus a copy-ready improvement prompt.",
      defenseRoom: "Back to rehearsal",
      newDossier: "New materials",
      exportMenu: "Export report",
      exportPdf: "Export as PDF",
      exportMarkdown: "Export as Markdown",
    },
  },
  dimensions: {
    "technical-depth": {
      label: "Technical Depth",
      short: "Technical",
      summary:
        "Architecture, performance ceilings, memory and concurrency safety, and behavior under failure.",
    },
    "defense-expression": {
      label: "Defense Expression",
      short: "Expression",
      summary:
        "Clarity, directness, and composure under adversarial follow-up.",
    },
    "innovation-rigor": {
      label: "Innovation & Rigor",
      short: "Innovation",
      summary:
        "Novelty against prior art, methodological validity, and evidence quality.",
    },
    "practical-deployment": {
      label: "Practical Deployment",
      short: "Deployment",
      summary:
        "Commercial viability, MVP closure, distribution path, and deployment readiness.",
    },
  },
  severity: {
    critical: { label: "Critical" },
    high: { label: "High" },
    medium: { label: "Medium" },
  },
  verdict: {
    pass: { label: "Pass" },
    conditional: {
      label: "Conditional",
    },
    revise: {
      label: "Revise",
    },
  },
};

export default shared;
