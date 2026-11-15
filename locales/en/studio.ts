const studio = {
  room: {
    chamber: "Defense room",
    focus: {
      enter: "Focus mode",
      exit: "Exit focus",
    },
    report: {
      compileHint: "Generate a report from this transcript",
      requiresQuestion: "At least one agent judge question is needed",
      minDialogueHint:
        "Reports unlock at {threshold} dialogue characters — {chars} so far. Continue the defense.",
      compiling: "Generating",
      finish: "End defense",
    },
    uplink: "Stream active",
    pressure: {
      calm: "Warm-up",
      standard: "Standard panel",
      relentless: "Stress test",
      changed: "Pressure set to {level}; it applies from the next examiner.",
    },
    calibration: {
      title: "Defense calibration",
      subtitle:
        "Pick the target scenario and severity. Examiners adapt their questioning; the grading rubric stays the same.",
      scenarioLabel: "Target scenario",
      severityLabel: "Severity",
      start: "Start defense",
      collapse: "Collapse calibration",
      expand: "Expand calibration",
      scenarioCoursework: "Course project",
      scenarioThesis: "Graduation thesis",
      scenarioInnovation: "Innovation contest",
      scenarioPitch: "Investor pitch",
      scenarioJournal: "Journal review",
      scenarioCustom: "Custom scenario",
      hintCoursework:
        "Focus on clarity of fundamentals and completeness; keep the tone encouraging.",
      hintThesis:
        "Probe research method, novelty, and workload; press for theoretical grounding.",
      hintInnovation:
        "Stress real-world value, team roles, and the business loop; test feasibility.",
      hintPitch:
        "Press market size, moat, and growth path the way an investor grills valuation.",
      hintJournal:
        "Apply peer-review rigor to methodology, experiment design, and claim boundaries.",
      hintCustom:
        "Assemble your own panel from system judges or your custom judges in the judge hub.",
      pickJudges: "Pick judges",
      severityCalm: "Warm-up",
      severityStandard: "Standard panel",
      severityRelentless: "Stress test",
      hintCalm:
        "Sort out logical flow first, flag obvious gaps, and build your confidence.",
      hintStandard:
        "Real defense pacing: 80% core questions, 20% moderate escalation.",
      hintRelentless:
        "Relentless follow-ups and edge-case pressure — for candidates who are fully prepared.",
    },
    sse: "Stream",
    sessionNote: "Session transcript · 3 agent judges",
    deepInquiry: {
      badge: "Deep inquiry",
      started: "Deep inquiry engaged",
      focus: "Focus: {trigger}",
      step1: "STEP 1/3 · Baseline check",
      step2: "STEP 2/3 · Boundary probe",
      step3: "STEP 3/3 · Scaffold",
    },
    guestBanner:
      "Visitor mode · {remaining}/{limit} turns left. Sign in for cloud history, file management, and report export.",
    aiMaintenance:
      "AI service is undergoing maintenance. Defense sessions cannot start right now.",
    guestLimitReached:
      "Visitor quota exhausted. Sign in to continue the defense.",
    leaveGuard: {
      title: "Defense in progress",
      body: "Leaving now stops the current examination; answers already generated stay saved locally. Leave anyway?",
      stay: "Continue defense",
      leave: "Leave anyway",
    },
    errors: {
      unreachable:
        "Could not reach the defense service. Check your connection and retry.",
      reportFailed: "Report generation failed. Retry.",
      reportEmpty: "The report came back empty. Retry generation.",
    },
    empty: {
      title: "The defense room is empty",
      body: "Import one project brief to calibrate the AI judges, then start the defense.",
      ingest: "Import materials",
    },
  },
  transcript: {
    channelArmed: "Panel ready",
    emptyTitle: "Dossier ready. Awaiting the examination",
    emptyBody: "Indexed and ready for retrieval.",
    candidate: "Candidate",
    round: "Round {round}",
    interrupted: "Response interrupted",
    formulating: "Preparing a question",
    retrieving:
      "Retrieving dossier evidence and pressure-testing the weakest claim.",
    uplinkError: "Request failed",
    retry: "Retry",
    imageAlt: "Attached image",
    copy: "Copy",
    copied: "Copied",
    thread: {
      expand: "Show {count} more rounds",
      collapse: "Collapse thread",
      expandAll: "Expand all",
      collapseAll: "Collapse all",
    },
  },
  composer: {
    placeholder: {
      locked: "Start the examination before responding.",
      busy: "An agent judge is speaking. You can draft your response now.",
      ready: "Make your best claim, cite the evidence, name the trade-off.",
    },
    aria: "Response",
    round: "Round",
    hintSend: "Send",
    hintNewline: "New line",
    hintPaste: "Paste image",
    attachImage: "Attach image",
    removeImage: "Remove image",
    previewLabel: "Attached images",
    imageLimit: "Maximum 4 images allowed.",
    imageErrors: {
      unsupported: "Only PNG, JPEG, WebP, GIF or BMP images are supported.",
      tooLarge: "That image is too large. Attach a smaller screenshot.",
      decode: "This image could not be read. Try another file.",
    },
    stop: "Stop",
    transmit: "Send",
    status: {
      locked: "Locked · start the examination first",
      busy: "Agent judge speaking · awaiting your reply",
      ready: "Ready · response will be added to the transcript",
    },
    local: "Browser local storage",
  },
  panel: {
    nextUp: "Next up",
  },
  dossier: {
    title: "Dossier",
    metrics: {
      chunks: "Chunks",
      claims: "Claims",
      confidence: "Conf.",
    },
    noStack: "No tech stack detected",
    telemetry: "Session stats",
    channel: "Channel",
    round: "Round",
    model: "Model",
    awaitingUplink: "Awaiting response",
    evidence: "Evidence",
    words: "{count} words",
    swap: "Change dossier",
    source: {
      title: "Source document",
      pages: "{count} pages",
      segment: "Segment {index}",
      located: "Highlighted segment {index}",
      empty: "No source text available for this dossier",
    },
    phase: {
      standby: "Ready",
      formulating: "Thinking",
      transmitting: "Speaking",
      awaiting: "Awaiting reply",
      unstable: "Connection error",
    },
  },
  report: {
    title: "Panel report",
    subtitle: "Compiled from this transcript",
    close: "Close",
    compilingTitle: "Generating panel report",
    compilingBody:
      "Agent judges are retrieving evidence, cross-reviewing, and synthesizing the verdict.",
    steps: {
      transcript: "Retrieving knowledge-base vectors, please wait",
      attacks: "Agent judges are cross-reviewing, please wait",
      dimensions: "Generating structured verdicts, please wait",
      verdict: "Synthesizing the radar chart and final verdict, please wait",
    },
    failed: "Report failed",
    retry: "Retry",
    examinerScores: "Agent judge scores",
    noStatement: "No statement recorded.",
    scoredDimensions: "Scored dimensions",
    strengths: "Strengths",
    strengthsEmpty: "No evidence-backed strengths were recorded.",
    vulnerabilities: "Vulnerability breakdown",
    vulnerabilitiesEmpty: "No unresolved vulnerabilities were logged.",
    recommendations: "Next actions",
    recommendationsEmpty: "No corrective actions were requested.",
    openFull: "Open full analysis — radar, vulnerabilities, fix prompts",
    more: "+{count} more in the full analysis",
    unknownTime: "unknown",
  },
};

export default studio;
