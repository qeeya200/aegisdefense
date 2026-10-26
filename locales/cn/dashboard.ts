const dashboard = {
  hero: {
    badge: "智能体防御协议 // 在线",
    titleLine1: "每个论点都有",
    titleLine2: "盲区。",
    accentLine1: "我们派出五个智能体",
    accentLine2: "去找到它。",
    description:
      "Aegis 是为你的毕业设计或创业路演打造的对抗式答辩室。导入项目简报，构建有据可依的证据索引，再让专家智能体评审团在真正的答辩之前，逐条压测你的每一个论断。",
    initialize: "初始化档案",
    enterRoom: "进入答辩室",
    inputVector: "输入向量：PDF / MD / TXT",
    localEncryption: "本地会话加密",
    parserReady: "解析器 v0.1 就绪",
  },
  capabilities: {
    adversarialAgents: "对抗式智能体",
    defenseRounds: "答辩轮次",
    evaluationAxes: "评估维度",
    evidenceGrounded: "证据溯源",
  },
  architecture: "防御架构",
  protocolVersion: "协议 v0.1",
  sequence: {
    title: "防御流程",
    subtitle: "三步确定性流程，从项目简报直达答辩现场。",
    badge: "03 个阶段",
    begin: "从项目简报开始",
  },
  council: {
    title: "智能体评审团",
    subtitle: "五种截然不同的对抗视角。",
    badge: "05 待命",
    autoCalibrates: "导入档案后自动校准",
    status: {
      calibrated: "已校准",
      standby: "待命",
    },
    methodology: {
      name: "方法论审计官",
      role: "研究设计",
      description:
        "质询基线、有效性、样本选择，以及论断与证据之间的逻辑。",
      specialty: "严谨性与有效性",
    },
    innovation: {
      name: "创新性分析师",
      role: "创新性",
      description:
        "对照当前最前沿工作压测创新性主张，并追查是否存在衍生式思维。",
      specialty: "创新与影响力",
    },
    engineering: {
      name: "系统架构师",
      role: "工程实现",
      description:
        "追问架构选择、实现债务、扩展性上限与故障模式。",
      specialty: "可行性与扩展",
    },
    security: {
      name: "安全与伦理",
      role: "信任",
      description:
        "梳理威胁面、数据处理风险、滥用可能性与负责任 AI 的约束。",
      specialty: "风险与治理",
    },
    business: {
      name: "创投策略师",
      role: "商业可行性",
      description:
        "挑战市场拉动力、差异化、采用阻力，以及真正落地的路径。",
      specialty: "市场与战略",
    },
  },
  ledger: {
    title: "会话台账",
    ephemeral: "浏览器本地 // 临时会话",
  },
  steps: {
    ingest: {
      title: "导入你的档案",
      description:
        "拖入 PDF、Markdown 简报或纯文本。Aegis 会从标题、技术栈、摘要和创新点中提取最强的信号。",
    },
    index: {
      title: "索引证据",
      description:
        "解析器将文档切分为相互重叠的语义窗口，为每个智能体准备一个可溯源、有依据的检索层。",
    },
    council: {
      title: "直面评审团",
      description:
        "五位专家智能体将基于你提供的证据，从方法论、创新性、工程实现、安全与可行性五个维度展开质询。",
    },
  },
  axes: {
    novelty: "创新性",
    methodology: "方法论",
    feasibility: "可行性",
    security: "安全性",
    ethics: "伦理",
    market: "市场",
    defensibility: "防御性",
  },
  radar: {
    threatSurface: "威胁面模型 // 实时",
    sector: "扇区 01",
    councilSync: "评审团同步",
  },
  dossier: {
    active: "当前行动",
    emptyTitle: "本次会话尚未载入档案",
    emptyBody: "导入项目简报，即可武装智能体评审团并开启答辩室。",
    ingest: "导入档案",
    indexed: "档案已索引",
    sectionsDetected: "个章节已识别",
    confidence: "置信度",
    ragChunks: "RAG 分块",
    words: "词数",
    enterRoom: "进入答辩室",
    statusLabel: "状态",
    indexedAt: "索引时间",
    sessionLocal: "本地会话",
    status: {
      draft: "草稿",
      indexed: "已索引",
      "in-defense": "答辩中",
      evaluated: "已评估",
    },
  },
};

export default dashboard;
