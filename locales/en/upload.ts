const upload = {
  console: {
    status: {
      decoding: "Parsing",
      awaiting: "Awaiting input",
    },
    tabs: {
      mode: "Input mode",
      fileUplink: "File upload",
      rawBrief: "Paste text",
    },
    dropzone: {
      idleHeading: "Drop a document here",
      dropHeading: "Release to upload",
      description:
        "Upload a PDF, Markdown, or TXT file. We extract sections and index the evidence.",
      browse: "Choose file",
      maxSize: "Max 20 MB",
      dragging: "Drop to upload",
      ariaLabel: "Drop a document or open the file browser",
    },
    error: {
      rejected: "Upload rejected",
      dismiss: "Dismiss error",
    },
    paste: {
      heading: "Paste brief",
      minChars: "Min chars",
      placeholder:
        "Title: Retrieval-augmented QA for complex questions\n\nAbstract: State the problem, the core method, and the validated result.\n\nTech stack: List key choices and why they were chosen.\n\nKey innovations: One claim per line, with supporting evidence.",
      placeholderLabel: "Paste project overview",
      tip: "Labelled sections improve extraction",
      privacy: "Stays in this session",
      analyze: "Analyze brief",
    },
    parsing: {
      heading: "Parsing document",
      step1: {
        label: "Reading file",
        detail: "Checking file type and size",
      },
      step2: {
        label: "Extracting sections",
        detail: "Title, abstract, stack, and claims",
      },
      step3: {
        label: "Building evidence index",
        detail: "Creating searchable chunks",
      },
      keepOpen: "Keep this tab open",
    },
    footer: {
      encryption: "Secure cloud storage",
      retention: "Privacy protected",
    },
  },
  workspace: {
    notes: {
      title: "Extraction notes",
      scanned: "Scanned PDFs without a text layer can't be parsed.",
      sections: "Labelled sections improve metadata accuracy.",
      session: "Dossiers stay in this browser session.",
    },
    error: {
      unexpected: "Something went wrong during upload. Please try again.",
    },
    transition: {
      establishing: "Preparing agents",
      opening: "Opening defense room",
      serializing: "Preparing dossier and agents",
      secureHandoff: "Handoff",
      sessionLocal: "Secure cloud storage",
    },
  },
  dossier: {
    header: {
      title: "Project dossier",
      ready: "Ready to defend",
      arming: "Preparing room",
      edit: "Edit dossier metadata",
      replace: "Replace source document",
    },
    edit: {
      eyebrow: "Manual correction",
      sessionNote: "Changes apply to this session only",
      heading: "Fix extraction before launch.",
      title: "Project title",
      titlePlaceholder: "Project title",
      domain: "Domain",
      domainPlaceholder: "AI & Machine Learning",
      techStack: "Tech stack",
      techStackHint: "Comma-separated",
      techStackPlaceholder: "Next.js, TypeScript, PyTorch",
      abstract: "Abstract",
      abstractPlaceholder:
        "State the problem, the core method, and the validated result.",
      innovations: "Key innovation points",
      innovationsHint: "One claim per line",
      innovationsPlaceholder:
        "A novel retrieval strategy with measured recall and accuracy gains\nReal-time threat scoring with latency and false-positive data",
      cancel: "Cancel",
      save: "Save changes",
      defaultDomain: "Applied Technology",
      errors: {
        title: "Title must be at least 3 characters.",
        abstract: "Abstract must be at least 20 characters.",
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
      abstract: "Abstract",
      stack: "Detected stack",
      innovations: "Key innovation points",
      detected: "Detected sections",
    },
    stackEmpty: "No stack detected. Add technologies in edit mode.",
    readiness: "Retrieval readiness",
    indexed: "Indexed",
    chunks: "chunks",
    estTokens: "est. tokens",
    signals: "key points",
    innovationEmpty:
      "No innovation claims detected. Add them in edit mode before you launch.",
    metrics: {
      words: "Words",
      chunks: "Evidence chunks",
      pages: "Pages",
      source: "Source",
      rawText: "Raw text",
    },
    ready: "Agent Panel ready",
    start: "Start simulation",
    starting: "Preparing agents",
  },
  telemetry: {
    title: "Session telemetry",
    status: {
      indexed: "Indexed",
      syncing: "Syncing",
      idle: "Idle",
    },
    confidence: "Confidence",
    signalLocked: "Index ready",
    awaiting: "Awaiting dossier",
    metrics: {
      words: "Words",
      chunks: "Chunks",
      pages: "Pages",
      sections: "Sections",
    },
    retrieval: "Retrieval layer",
    mounted: "Ready",
    offline: "Offline",
    windows: "Evidence windows",
    noSignal: "None yet",
  },
};

export default upload;
