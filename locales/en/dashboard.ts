const dashboard = {
  hero: {
    badge: "Multi-agent cross-examination",
    titleLine1: "Every defense has",
    titleLine2: "a blind spot.",
    accentLine1: "Three agent judges",
    accentLine2: "find it first.",
    description:
      "AegisDefense indexes your brief, then three agent judges cross-examine every claim before the real panel.",
    initialize: "Start a dossier",
    enterRoom: "Enter defense room",
    inputVector: "Input: PDF / MD / TXT",
    localEncryption: "Session data stays local",
    quickRun: "10-Minute Quick Reproduction",
  },
  capabilities: {
    adversarialAgents: "Adversarial lenses",
    defenseRounds: "Defense rounds",
    evaluationAxes: "Evaluation axes",
    evidenceGrounded: "Evidence grounded",
  },
  architecture: "Defense architecture",
  protocolVersion: "Evaluation protocol",
  sequence: {
    title: "Defense sequence",
    subtitle: "From brief to verdict in three stages.",
    badge: "3 stages",
    begin: "Start with a project brief",
  },
  council: {
    title: "Agent Panel",
    subtitle: "Five adversarial lenses.",
    badge: "05 lenses",
    autoCalibrates: "Calibrates on dossier ingest",
    status: {
      calibrated: "Calibrated",
      standby: "Standby",
    },
    methodology: {
      name: "Methodology Auditor",
      short: "AXIOM",
      role: "Research Design",
      description:
        "Tests baselines, validity, sampling, and the logic linking claims to evidence.",
      specialty: "Rigor & Validity",
    },
    innovation: {
      name: "Novelty Analyst",
      short: "NOVA",
      role: "Innovation",
      description:
        "Tests novelty claims against the state of the art and flags derivative work.",
      specialty: "Novelty & Impact",
    },
    engineering: {
      name: "Systems Architect",
      short: "FORGE",
      role: "Engineering",
      description:
        "Probes architecture, implementation debt, scale limits, and failure modes.",
      specialty: "Feasibility & Scale",
    },
    security: {
      name: "Security & Ethics",
      short: "SENTRY",
      role: "Trust",
      description:
        "Maps threat surfaces, data handling risk, misuse potential, and governance.",
      specialty: "Risk & Governance",
    },
    business: {
      name: "Venture Strategist",
      short: "VECTOR",
      role: "Viability",
      description:
        "Challenges market pull, differentiation, adoption friction, and deployment path.",
      specialty: "Market & Strategy",
    },
  },
  ledger: {
    title: "Session ledger",
    ephemeral: "Browser-local only",
  },
  steps: {
    ingest: {
      title: "Ingest your dossier",
      description:
        "Add a PDF, Markdown brief, or plain text; the simulation extracts key claims and innovation points.",
    },
    index: {
      title: "Index the evidence",
      description:
        "The parser splits your document into semantic windows and builds a grounded retrieval layer for each agent judge.",
    },
    council: {
      title: "Face the agent panel",
      description:
        "Three agent judges probe methodology, novelty, engineering, security, and viability using your own evidence.",
    },
  },
  axes: {
    novelty: "Novelty",
    methodology: "Methodology",
    feasibility: "Feasibility",
    security: "Security",
    ethics: "Ethics",
    market: "Market",
    defensibility: "Defensibility",
  },
  radar: {
    threatSurface: "Threat surface",
    sector: "Scope",
    councilSync: "Panel sync",
  },
  dossier: {
    active: "Active session",
    emptyTitle: "No dossier in this session",
    emptyBody:
      "Add a project brief to prepare the agent panel and open the defense room.",
    ingest: "Ingest dossier",
    indexed: "Dossier indexed",
    sectionsDetected: "sections detected",
    confidence: "Confidence",
    ragChunks: "Evidence chunks",
    words: "Words",
    enterRoom: "Enter room",
    statusLabel: "Status",
    indexedAt: "indexed",
    sessionLocal: "local only",
    status: {
      draft: "draft",
      indexed: "indexed",
      "in-defense": "in defense",
      evaluated: "evaluated",
    },
  },
};

export default dashboard;
