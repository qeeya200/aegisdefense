const dashboard = {
  hero: {
    badge: "多智能体交叉质询",
    titleLine1: "多智能体评委",
    titleLine2: "全真答辩模拟平台",
    accentLine1: "接受多维质询，",
    accentLine2: "提前打磨你的答辩",
    description:
      "神盾将项目材料整理为证据索引，在正式答辩前，由三位智能体评委对你的每一项论断开展交叉质询。",
    initialize: "创建答辩档案",
    enterRoom: "进入答辩室",
    inputVector: "支持格式：PDF / MD / TXT",
    localEncryption: "会话数据仅本地留存",
    quickRun: "10分钟模拟预演",
  },
  capabilities: {
    adversarialAgents: "对抗评审视角",
    defenseRounds: "答辩轮次",
    evaluationAxes: "评估维度",
    evidenceGrounded: "证据可追溯",
  },
  architecture: "系统架构",
  protocolVersion: "评估协议",
  sequence: {
    title: "答辩流程",
    subtitle: "从项目材料到评审结论，三步完成。",
    badge: "3 个阶段",
    begin: "上传项目材料开始",
  },
  council: {
    title: "智能评审团",
    subtitle: "五大对抗评审视角",
    badge: "5 类视角",
    autoCalibrates: "导入档案后自动适配评审基准",
    status: {
      calibrated: "已完成校准",
      standby: "待命",
    },
    methodology: {
      name: "方法论审计官",
      short: "审计",
      role: "研究设计",
      description:
        "核查基线设置、实验有效性、抽样方案，以及论断与证据之间的逻辑链条。",
      specialty: "严谨性与有效性",
    },
    innovation: {
      name: "创新分析师",
      short: "创新",
      role: "创新性评估",
      description:
        "对照前沿成果核验创新点，识别增量型、衍生型研究工作。",
      specialty: "创新价值与影响力",
    },
    engineering: {
      name: "系统架构师",
      short: "架构",
      role: "工程落地",
      description:
        "研判架构选型、开发成本、扩展上限与潜在故障模式。",
      specialty: "可行性与可扩展性",
    },
    security: {
      name: "安全与伦理评审员",
      short: "安全",
      role: "可信性",
      description:
        "梳理攻击面、数据风险、滥用风险以及合规约束。",
      specialty: "风险管控与合规治理",
    },
    business: {
      name: "创投策略分析师",
      short: "商业",
      role: "商业可行性",
      description:
        "评估市场需求、差异化优势、落地阻力与商业化路径。",
      specialty: "市场研判与落地策略",
    },
  },
  ledger: {
    title: "会话记录",
    ephemeral: "仅保存在浏览器本地",
  },
  steps: {
    ingest: {
      title: "导入项目材料",
      description:
        "支持 PDF、Markdown、纯文本，系统自动提取核心论断与创新要点。",
    },
    index: {
      title: "构建证据索引",
      description:
        "解析器将文档切分为语义片段，为每一位智能评委搭建可溯源检索层。",
    },
    council: {
      title: "接受智能评审团质询",
      description:
        "智能评审团依托你的材料，围绕方法论、创新性、工程实现、安全风险与落地可行性发起质询。",
    },
  },
  axes: {
    novelty: "创新性",
    methodology: "方法论",
    feasibility: "可行性",
    security: "安全性",
    ethics: "伦理性",
    market: "市场价值",
    defensibility: "可辩护性",
  },
  radar: {
    threatSurface: "攻击面",
    sector: "评估范围",
    councilSync: "评审团同步",
  },
  dossier: {
    active: "进行中",
    emptyTitle: "当前会话暂无答辩档案",
    emptyBody: "导入项目材料，即可完成智能评委校准并开启答辩室。",
    ingest: "导入档案",
    indexed: "档案已索引",
    sectionsDetected: "个章节已识别",
    confidence: "置信度",
    ragChunks: "证据分片",
    words: "总词数",
    enterRoom: "进入答辩室",
    statusLabel: "状态",
    indexedAt: "索引时间",
    sessionLocal: "本地存储",
    status: {
      draft: "草稿",
      indexed: "已索引",
      "in-defense": "答辩进行中",
      evaluated: "评审完成",
    },
  },
};

export default dashboard;