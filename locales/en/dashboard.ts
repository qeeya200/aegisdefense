const dashboard = {
  hero: {
    titleLine1: "Three AI judges.",
    titleLine2: "One honest rehearsal.",
    accentLine1: "Ask the hard questions",
    accentLine2: "before the real panel does.",
    description:
      "Upload your materials and AI judges question them round by round, pressing hard where the evidence is thin — then walk away with a four-dimension scorecard, cited passages, and concrete fixes.",
    initialize: "Upload your project",
    enterRoom: "Start rehearsal",
    inputVector: "Input: PDF / MD / TXT",
    localEncryption: "Secure cloud storage",
    quickRun: "10-Minute Quick Run",
  },
  capabilities: {
    adversarialAgents: "Question angles",
    defenseRounds: "Question rounds",
    evaluationAxes: "Score areas",
    evidenceGrounded: "Evidence-backed",
  },
  architecture: "Defense architecture",
  sequence: {
    title: "Defense sequence",
    subtitle: "From brief to verdict in three stages.",
    badge: "3 stages",
    begin: "Start with a project brief",
  },
  demo: {
    defender: "Applicant",
    q1: "Thirty samples with no baseline — why should this conclusion hold?",
    a1: "We added a random baseline; scripts and raw scores are public and rerunnable.",
    q2: "Who pays for this, and why switch from their current tool this quarter?",
    a2: "Graduate students who rehearse often; one session replaces two hours of dry runs.",
    q3: "Who can read uploaded material, and can abnormal access be audited?",
    a3: "Encrypted storage, tenant isolation, per-request checks, and a full access log.",
  },
  dimensions: {
    title: "Scoring dimensions",
    subtitle: "Four dimensions shape the final verdict.",
    badge: "4 dimensions",
    note: "Weights stay fixed, so every score stays traceable.",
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
    sessionLocal: "Secure cloud storage",
    status: {
      draft: "draft",
      indexed: "indexed",
      "in-defense": "in defense",
      evaluated: "evaluated",
    },
  },
};

export default dashboard;
