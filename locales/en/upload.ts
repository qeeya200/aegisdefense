const upload = {
  console: {
    title: "Ingestion console",
    status: {
      decoding: "Decoding signal",
      awaiting: "Awaiting input",
    },
    tabs: {
      fileUplink: "File uplink",
      rawBrief: "Raw brief",
    },
    mode: {
      upload: "PDF · MD · TXT",
      paste: "TEXT STREAM",
    },
    dropzone: {
      idleHeading: "Drop your dossier here",
      dropHeading: "Release to ingest",
      description:
        "A project proposal, thesis brief, or pitch deck exported as text. The analyst will extract the core signals automatically.",
      browse: "Browse encrypted files",
      maxSize: "MAX 20 MB",
      dragging: "Drop signal",
      ariaLabel: "Drop a dossier file or open file browser",
    },
    error: {
      rejected: "Signal rejected",
      dismiss: "Dismiss error",
    },
    paste: {
      heading: "Raw brief input",
      minChars: "MIN CHARS",
      placeholder:
        "Title: ...\n\nAbstract:\n...\n\nTech Stack:\n...\n\nKey Innovations:\n- ...",
      placeholderLabel: "paste project overview",
      tip: "Tip: labelled sections improve extraction",
      privacy: "Never leaves this session",
      analyze: "Analyze brief",
    },
    parsing: {
      heading: "Decoding signal",
      step1: {
        label: "Reading binary signal",
        detail: "Validating source envelope",
      },
      step2: {
        label: "Extracting semantic blocks",
        detail: "Title / stack / abstract / claims",
      },
      step3: {
        label: "Preparing retrieval layer",
        detail: "Building overlapping RAG windows",
      },
      keepOpen: "Keep this node open",
    },
    footer: {
      encryption: "Local session encryption",
      retention: "No third-party retention",
    },
  },
  workspace: {
    routing: {
      title: "Agent routing",
      calibrated: "Calibrated",
      standby: "05 standby",
      noteReady:
        "Each agent is anchored to your indexed dossier. Launch the room to begin interrogation.",
      noteIdle:
        "The council calibrates automatically once a dossier is indexed.",
    },
    notes: {
      title: "Extraction notes",
      scanned: "Scanned PDFs without a text layer cannot be decoded.",
      sections: "Labelled sections improve metadata confidence.",
      session: "Dossiers remain inside this browser session.",
    },
    error: {
      unexpected:
        "The ingestion node hit an unexpected fault. Please retry.",
    },
    transition: {
      establishing: "Establishing neural uplink",
      opening: "Opening defense room",
      serializing: "Serializing dossier // calibrating agents // mounting room",
      secureHandoff: "Secure handoff",
      sessionLocal: "Session-local",
    },
  },
  dossier: {
    header: {
      title: "Project dossier",
      ready: "Ready to defend",
      arming: "Arming room",
      edit: "Edit dossier metadata",
      replace: "Replace source document",
    },
    edit: {
      eyebrow: "Manual intel override",
      sessionNote: "Changes are session-local",
      heading: "Correct the extraction before launch.",
      title: "Project title",
      titlePlaceholder: "Project title",
      domain: "Domain",
      domainPlaceholder: "AI & Machine Learning",
      techStack: "Tech stack",
      techStackHint: "Comma-separated",
      techStackPlaceholder: "Next.js, TypeScript, PyTorch",
      abstract: "Core abstract",
      abstractPlaceholder: "A concise project abstract...",
      innovations: "Key innovation points",
      innovationsHint: "One claim per line",
      innovationsPlaceholder:
        "A novel retrieval strategy...\nReal-time threat scoring...",
      cancel: "Cancel",
      save: "Save intel",
      defaultDomain: "Applied Technology",
      errors: {
        title: "A dossier needs a project title with at least 3 characters.",
        abstract: "Add a concise abstract of at least 20 characters.",
      },
    },
    analysis: {
      confidence: "Extraction confidence",
      sourceSuffix: "source",
      page: "page",
      pages: "pages",
      words: "words",
    },
    sections: {
      abstract: "Core abstract",
      stack: "Detected stack",
      innovations: "Key innovation points",
      detected: "Detected sections",
    },
    stackEmpty: "No stack detected. Use edit mode to add technologies.",
    readiness: "Retrieval readiness",
    indexed: "Indexed",
    chunks: "chunks",
    estTokens: "est. tokens",
    signals: "signals",
    innovationEmpty:
      "No innovation claims detected. Add yours in edit mode before entering the room.",
    metrics: {
      words: "Words",
      chunks: "RAG chunks",
      pages: "Pages",
      source: "Source",
      rawText: "RAW TEXT",
    },
    ready: "Agent council ready to calibrate",
    start: "Start cyber defense simulation",
    starting: "Establishing uplink",
  },
  telemetry: {
    title: "Session telemetry",
    status: {
      indexed: "Indexed",
      syncing: "Syncing",
      idle: "Idle",
    },
    confidence: "Confidence",
    signalLocked: "Signal locked",
    awaiting: "Awaiting dossier",
    metrics: {
      words: "Words",
      chunks: "Chunks",
      pages: "Pages",
      sections: "Sections",
    },
    retrieval: "Retrieval layer",
    mounted: "Mounted",
    offline: "Offline",
    windows: "semantic windows",
    noSignal: "no signal",
    scope: "Scope: browser session // zero external retention",
  },
};

export default upload;
