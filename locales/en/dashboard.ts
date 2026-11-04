const dashboard = {
  hero: {
    titleLine1: "Three AI judges.",
    titleLine2: "One honest rehearsal.",
    accentLine1: "Ask the hard questions",
    accentLine2: "before the real panel does.",
    description:
      "Upload your project, then three AI judges question it from different angles, so you can fix weak spots before the real defense.",
    initialize: "Upload your project",
    enterRoom: "Start rehearsal",
    inputVector: "Input: PDF / MD / TXT",
    localEncryption: "Stays on this device",
    quickRun: "10-Minute Quick Run",
  },
  capabilities: {
    adversarialAgents: "Question angles",
    defenseRounds: "Question rounds",
    evaluationAxes: "Score areas",
    evidenceGrounded: "Evidence-backed",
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
    title: "AI Judges",
    subtitle: "Five question angles.",
    badge: "5 angles",
    autoCalibrates: "Matches its review bar once you upload",
    status: {
      calibrated: "Calibrated",
    },
    methodology: {
      name: "Research Judge",
      short: "Rigor",
      role: "Research design",
      description: "Checks whether the study is sound and claims match the evidence.",
      specialty: "Rigor",
    },
    innovation: {
      name: "Innovation Judge",
      short: "Novelty",
      role: "Innovation",
      description: "Compares your idea with existing work to see what is genuinely new.",
      specialty: "Novelty",
    },
    engineering: {
      name: "Engineering Judge",
      short: "Build",
      role: "Engineering",
      description: "Looks at tech choices, build cost, scale, and failure points.",
      specialty: "Feasibility",
    },
    security: {
      name: "Security Judge",
      short: "Safety",
      role: "Security",
      description: "Checks data risk, misuse risk, and compliance.",
      specialty: "Risk",
    },
    business: {
      name: "Business Judge",
      short: "Market",
      role: "Viability",
      description: "Checks demand, differentiation, and the path to launch.",
      specialty: "Market",
    },
  },
  ledger: {
    title: "Session ledger",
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
