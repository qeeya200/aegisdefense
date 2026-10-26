const shared = {
  common: {
    brandHome: "Aegis Defense Studio home",
    brandTagline: "Defense intelligence",
    docTitle: "Aegis Defense Studio — Cyber Defense & Mentor Studio",
    docBrand: "Aegis Defense Studio",
    operator: "Operator",
    commander: "Commander",
    systemModules: "System modules",
    lockedModules: "Locked modules",
    soon: "Soon",
    archive: "Evaluation Archive",
    calibration: "Agent Calibration",
    rules: "System Rules",
    neuralUplink: "Neural uplink",
    allSystemsNominal: "All systems nominal",
    aegisCore: "Aegis core",
    footerTagline: "Aegis Defense Studio // Adversarial intelligence layer",
    secureChannel: "Secure channel",
    localSession: "AES-256 / local session",
    languageLabel: "Language",
    themeLabel: "Theme",
    switchToChinese: "Switch to Simplified Chinese",
    switchToEnglish: "Switch to English",
    switchToLight: "Switch to light mode",
    switchToDark: "Switch to dark mode",
    light: "Light",
    dark: "Dark",
  },
  nav: {
    commandCenter: {
      label: "Command Center",
      short: "Command",
      status: "Monitoring",
    },
    ingestIntel: {
      label: "Ingest Intel",
      short: "Ingest",
      status: "Parser online",
    },
    defenseStudio: {
      label: "Defense Studio",
      short: "Studio",
      status: "Room standby",
    },
    analysisReport: {
      label: "Analysis Report",
      short: "Report",
      status: "Verdict compiled",
    },
  },
  pages: {
    upload: {
      eyebrow: "Operation // dossier ingestion",
      title: "Build the dossier. Arm the room.",
      description:
        "Send a project brief into the ingestion node. Aegis extracts the strategic surface of your work, prepares a grounded retrieval layer, and calibrates the agent council.",
      nodeOnline: "Node 01 online",
      parser: "Parser v0.1",
      localSession: "Local session",
    },
    studio: {
      eyebrow: "Simulation room // live interrogation",
      title: "Three minds. One dossier. Nowhere to hide.",
      description:
        "The panel is armed and streaming. Each examiner takes the floor, extracts the weakest claim in your dossier, and asks one question that cannot be answered with adjectives.",
      uplink: "Uplink live",
      ingest: "Ingest dossier",
    },
    report: {
      eyebrow: "Debrief // final analysis",
      title: "The verdict, decoded.",
      description:
        "A four-axis evaluation of the defense, the exact challenges that cracked it, and ready-to-run fix prompts for Cursor or Trae.",
      defenseRoom: "Defense room",
      newDossier: "New dossier",
    },
  },
  personas: {
    "tech-geek": {
      label: "Hardcore Tech Geek",
      role: "Hardcore tech geek",
      summary:
        "Systems interrogator. Targets architecture, performance ceilings, memory behaviour, and concurrency hazards.",
      focus: [
        "System architecture & data flow",
        "Performance & latency budgets",
        "Memory leaks & GC pressure",
        "Concurrency, retries & failure modes",
      ],
      status: {
        idle: "Standby · tracing bottlenecks",
        thinking: "Analyzing architecture...",
        speaking: "Interrogating systems...",
      },
    },
    academic: {
      label: "Strict Academic Professor",
      role: "Strict academic professor",
      summary:
        "Methodology chair. Tests novelty, research design, evidence quality, and logical consistency.",
      focus: [
        "Novelty vs. existing literature",
        "Research question & methodology",
        "Evidence, baselines & validity",
        "Logical consistency of claims",
      ],
      status: {
        idle: "Standby · scanning literature",
        thinking: "Reviewing methodology...",
        speaking: "Cross-examining claims...",
      },
    },
    product: {
      label: "Business / Product Manager",
      role: "Business / product manager",
      summary:
        "Commercial operator. Probes user pain, MVP scope, retention loops, and deployable business value.",
      focus: [
        "User pain & willingness to pay",
        "MVP scope & product closure",
        "Retention & unit economics",
        "Deployment & go-to-market realism",
      ],
      status: {
        idle: "Standby · mapping user pain",
        thinking: "Validating market fit...",
        speaking: "Probing adoption...",
      },
    },
  },
  dimensions: {
    "technical-depth": {
      label: "Technical Depth",
      short: "Technical",
      summary:
        "Architecture, performance ceilings, memory and concurrency hazards, and operational safety under failure.",
    },
    "defense-expression": {
      label: "Defense Expression",
      short: "Expression",
      summary:
        "Clarity, directness and composure under adversarial questioning; whether answers survive follow-up pressure.",
    },
    "innovation-rigor": {
      label: "Innovation & Rigor",
      short: "Innovation",
      summary:
        "Novelty against prior art, methodological validity, evidence quality, and the discipline of the claims.",
    },
    "practical-deployment": {
      label: "Practical Deployment",
      short: "Deployment",
      summary:
        "Commercial viability, MVP closure, distribution path, unit economics, and deployment readiness.",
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
