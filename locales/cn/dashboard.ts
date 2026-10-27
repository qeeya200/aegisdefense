const dashboard = {
  hero: {
    badge: "多智能体交叉质询 // 实时",
    titleLine1: "每场答辩都有",
    titleLine2: "盲区。",
    accentLine1: "三位智能体评委",
    accentLine2: "替你找到它。",
    description:
      "神盾将项目简报整理为证据索引，再由三位智能体评委在真实答辩前交叉质询每一条论断。",
    initialize: "创建档案",
    enterRoom: "进入答辩室",
    inputVector: "输入格式：PDF / MD / TXT",
    localEncryption: "会话仅保存在本地",
    quickRun: "10分钟极速复现",
  },
  capabilities: {
    adversarialAgents: "对抗视角",
    defenseRounds: "答辩轮次",
    evaluationAxes: "评估维度",
    evidenceGrounded: "证据可溯",
  },
  architecture: "答辩架构",
  protocolVersion: "版本 v0.1",
  sequence: {
    title: "答辩流程",
    subtitle: "从项目简报到评审结论，只需三步。",
    badge: "03 个阶段",
    begin: "从项目简报开始",
  },
  council: {
    title: "智能体评委",
    subtitle: "五种对抗视角。",
    badge: "05 视角",
    autoCalibrates: "导入档案后自动校准",
    status: {
      calibrated: "已校准",
      standby: "待命",
    },
    methodology: {
      name: "方法论审计官",
      role: "研究设计",
      description:
        "考察基线、有效性、抽样，以及论断与证据之间的逻辑。",
      specialty: "严谨性与有效性",
    },
    innovation: {
      name: "创新性分析师",
      role: "创新性",
      description:
        "对照前沿工作审视创新主张，识别衍生性研究。",
      specialty: "创新与影响",
    },
    engineering: {
      name: "系统架构师",
      role: "工程实现",
      description:
        "关注架构选择、实现负担、扩展上限与故障模式。",
      specialty: "可行性与扩展",
    },
    security: {
      name: "安全与伦理",
      role: "信任",
      description:
        "梳理威胁面、数据处理风险、滥用可能及治理约束。",
      specialty: "风险与治理",
    },
    business: {
      name: "创投策略师",
      role: "商业可行性",
      description:
        "审视市场拉力、差异化、采用阻力与落地路径。",
      specialty: "市场与战略",
    },
  },
  ledger: {
    title: "会话记录",
    ephemeral: "仅存于浏览器本地",
  },
  steps: {
    ingest: {
      title: "导入项目简报",
      description:
        "支持 PDF、Markdown 简报或纯文本，系统会提取关键论断与创新点。",
    },
    index: {
      title: "索引证据",
      description:
        "解析器将文档切分为语义片段，为每位智能体评委建立可溯源的检索层。",
    },
    council: {
      title: "直面智能体评委",
      description:
        "三位智能体评委将基于你的证据，质询方法论、创新性、工程实现、安全与可行性。",
    },
  },
  axes: {
    novelty: "创新性",
    methodology: "方法论",
    feasibility: "可行性",
    security: "安全性",
    ethics: "伦理",
    market: "市场",
    defensibility: "可辩护性",
  },
  radar: {
    threatSurface: "威胁面 // 实时",
    sector: "范围",
    councilSync: "智能体评委同步",
  },
  dossier: {
    active: "进行中",
    emptyTitle: "本次会话尚未导入档案",
    emptyBody: "导入项目简报，即可准备智能体评委并开启答辩室。",
    ingest: "导入档案",
    indexed: "档案已索引",
    sectionsDetected: "个章节已识别",
    confidence: "置信度",
    ragChunks: "证据分块",
    words: "词数",
    enterRoom: "进入答辩室",
    statusLabel: "状态",
    indexedAt: "索引时间",
    sessionLocal: "仅本地",
    status: {
      draft: "草稿",
      indexed: "已索引",
      "in-defense": "答辩中",
      evaluated: "已评估",
    },
  },
};

export default dashboard;
