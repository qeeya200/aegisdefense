const shared = {
  common: {
    brandHome: "AegisDefense home",
    brandName: "AegisDefense",
    brandTagline: "Multi-agent defense platform",
    docTitle: "AegisDefense — Multi-Agent Defense Platform",
    docBrand: "AegisDefense",
    systemModules: "Modules",
    lockedModules: "Roadmap",
    soon: "Soon",
    archive: "Evaluation archive",
    calibration: "Agent calibration",
    rules: "System rules",
    neuralUplink: "Neural uplink",
    allSystemsNominal: "All systems operational",
    aegisCore: "AegisDefense core",
    footerTagline: "AegisDefense // Multi-agent defense platform",
    secureChannel: "Secure channel",
    localSession: "Local session",
    switchToChinese: "Switch to Simplified Chinese",
    switchToEnglish: "Switch to English",
    switchToLight: "Switch to light mode",
    switchToDark: "Switch to dark mode",
  },
  nav: {
    commandCenter: {
      label: "Command Center",
      short: "Command",
    },
    ingestIntel: {
      label: "Dossier Ingest",
      short: "Ingest",
    },
    defenseStudio: {
      label: "Defense Room",
      short: "Room",
    },
    analysisReport: {
      label: "Analysis Report",
      short: "Report",
    },
  },
  pages: {
    upload: {
      eyebrow: "Dossier ingest",
      title: "Build the dossier. Arm the room.",
      description:
        "Upload a PDF, Markdown, or text brief. AegisDefense extracts the core signals and indexes your evidence before the agent panel convenes.",
      nodeOnline: "Node online",
      parser: "Parser v0.1",
      localSession: "Local session",
    },
    studio: {
      eyebrow: "Multi-agent cross-examination",
      title: "Three agent judges. One dossier. Nowhere to hide.",
      description:
        "Each agent judge targets the weakest claim in your dossier and asks one question that adjectives cannot answer.",
      uplink: "Live",
      ingest: "Ingest dossier",
    },
    report: {
      eyebrow: "Debrief // final analysis",
      title: "The verdict, decoded.",
      description:
        "Four weighted dimensions, every unresolved vulnerability, and a ready-to-run fix prompt for Cursor or Trae.",
      defenseRoom: "Defense room",
      newDossier: "New dossier",
    },
  },
  personas: {
    "tech-geek": {
      label: "Hardcore Tech Geek",
      role: "Systems judge",
      summary:
        "Tests architecture, performance limits, memory behavior, and concurrency hazards.",
      focus: [
        "Architecture & data flow",
        "Latency & throughput",
        "Memory & GC pressure",
        "Concurrency & failure modes",
      ],
      status: {
        idle: "Standby · tracing bottlenecks",
        thinking: "Analyzing architecture…",
        speaking: "Interrogating systems…",
      },
    },
    academic: {
      label: "Strict Academic Professor",
      role: "Methodology chair",
      summary:
        "Tests novelty, research design, evidence quality, and logical consistency.",
      focus: [
        "Novelty vs. prior work",
        "Research design",
        "Evidence & baselines",
        "Claim consistency",
      ],
      status: {
        idle: "Standby · scanning literature",
        thinking: "Reviewing methodology…",
        speaking: "Cross-examining claims…",
      },
    },
    product: {
      label: "Business / Product Manager",
      role: "Market judge",
      summary:
        "Tests user pain, MVP scope, retention, and real deployment value.",
      focus: [
        "User pain & willingness to pay",
        "MVP scope",
        "Retention & unit economics",
        "Go-to-market realism",
      ],
      status: {
        idle: "Standby · mapping user pain",
        thinking: "Validating market fit…",
        speaking: "Probing adoption…",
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
    pass: { label: "Pass", copy: "Cleared for defense" },
    conditional: {
      label: "Conditional",
      copy: "Cleared with conditions",
    },
    revise: {
      label: "Revise",
      copy: "Not cleared — rework required",
    },
  },
};

export default shared;
