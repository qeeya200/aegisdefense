const shared = {
  common: {
    brandHome: "AegisDefense home",
    brandName: "AegisDefense",
    brandTagline: "Adversarial defense review",
    docTitle: "AegisDefense",
    docBrand: "AegisDefense",
    systemModules: "Modules",
    neuralUplink: "Neural uplink",
    allSystemsNominal: "All systems operational",
    aegisCore: "AegisDefense core",
    switchToChinese: "Switch to Simplified Chinese",
    switchToEnglish: "Switch to English",
    switchToLight: "Switch to light mode",
    switchToDark: "Switch to dark mode",
    dismissNotice: "Dismiss",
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
        "Drop in a PDF, Markdown, or text file. AegisDefense pulls out the key points, then the AI judges start asking.",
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
  personas: {
    "tech-geek": {
      label: "Tech Judge",
      role: "Systems",
      summary:
        "Checks whether the architecture is sound, fast enough, and safe under load.",
      focus: [
        "Architecture",
        "Speed & capacity",
        "Memory pressure",
        "Concurrency & failure",
      ],
      status: {
        idle: "Finding bottlenecks",
        thinking: "Reading the architecture…",
        speaking: "Asking about the design…",
      },
    },
    academic: {
      label: "Research Judge",
      role: "Methodology",
      summary:
        "Checks the novelty, research design, evidence quality, and logical consistency.",
      focus: [
        "What is new",
        "Research design",
        "Evidence & baselines",
        "Consistency",
      ],
      status: {
        idle: "Scanning references",
        thinking: "Reviewing the method…",
        speaking: "Asking follow-ups…",
      },
    },
    product: {
      label: "Product Judge",
      role: "Market",
      summary:
        "Checks user pain, MVP scope, retention, and real deployment value.",
      focus: [
        "Users & willingness to pay",
        "MVP scope",
        "Retention & economics",
        "Go-to-market",
      ],
      status: {
        idle: "Mapping user pain",
        thinking: "Checking market fit…",
        speaking: "Asking about rollout…",
      },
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
