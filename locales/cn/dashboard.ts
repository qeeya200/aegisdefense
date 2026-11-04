const dashboard = {
  hero: {
    titleLine1: "AI 评委团",
    titleLine2: "帮你提前练好答辩",
    accentLine1: "多角度提问，",
    accentLine2: "提前发现薄弱点",
    description:
      "上传项目材料后，三位 AI 评委会从不同角度提问，帮你在正式答辩前发现问题、补足论据。",
    initialize: "上传项目材料",
    enterRoom: "开始模拟答辩",
    inputVector: "支持格式：PDF / MD / TXT",
    localEncryption: "内容只保存在本机",
    quickRun: "10 分钟快速预演",
  },
  capabilities: {
    adversarialAgents: "评审视角",
    defenseRounds: "提问轮次",
    evaluationAxes: "评分维度",
    evidenceGrounded: "有据可查",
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
    title: "AI 评审团",
    subtitle: "五种提问视角",
    badge: "5 类视角",
    autoCalibrates: "上传材料后自动匹配评审标准",
    status: {
      calibrated: "已完成校准",
    },
    methodology: {
      name: "研究方法评委",
      short: "研究",
      role: "研究设计",
      description: "检查研究设计是否合理，结论和证据是否对得上。",
      specialty: "严谨与有效",
    },
    innovation: {
      name: "创新评委",
      short: "创新",
      role: "创新性",
      description: "对照已有成果，判断创新点是真突破还是小修小补。",
      specialty: "创新价值",
    },
    engineering: {
      name: "工程评委",
      short: "工程",
      role: "工程落地",
      description: "看技术选型、开发成本、扩展能力和潜在故障。",
      specialty: "可行与扩展",
    },
    security: {
      name: "安全评委",
      short: "安全",
      role: "安全可信",
      description: "排查数据风险、滥用风险和合规问题。",
      specialty: "风险与合规",
    },
    business: {
      name: "商业评委",
      short: "商业",
      role: "商业可行",
      description: "判断市场需求、差异化优势和落地路径。",
      specialty: "市场与落地",
    },
  },
  ledger: {
    title: "会话记录",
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