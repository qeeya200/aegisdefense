const shared = {
  common: {
    brandHome: "Aegis 答辩工作室首页",
    brandTagline: "答辩情报引擎",
    docTitle: "Aegis 答辩工作室 — 网络答辩与导师工作室",
    docBrand: "Aegis 答辩工作室",
    operator: "操作员",
    commander: "指挥官",
    systemModules: "系统模块",
    lockedModules: "锁定模块",
    soon: "即将上线",
    archive: "评估档案",
    calibration: "智能体校准",
    rules: "系统规则",
    neuralUplink: "神经链路",
    allSystemsNominal: "所有系统正常",
    aegisCore: "Aegis 核心",
    footerTagline: "Aegis 答辩工作室 // 对抗式情报层",
    secureChannel: "安全通道",
    localSession: "AES-256 / 本地会话",
    languageLabel: "语言",
    themeLabel: "主题",
    switchToChinese: "切换到简体中文",
    switchToEnglish: "切换到英文",
    switchToLight: "切换到浅色模式",
    switchToDark: "切换到深色模式",
    light: "浅色",
    dark: "深色",
  },
  nav: {
    commandCenter: {
      label: "指挥中心",
      short: "指挥",
      status: "监控中",
    },
    ingestIntel: {
      label: "情报导入",
      short: "导入",
      status: "解析器在线",
    },
    defenseStudio: {
      label: "答辩工作室",
      short: "答辩",
      status: "答辩室待命",
    },
    analysisReport: {
      label: "分析报告",
      short: "报告",
      status: "裁决已生成",
    },
  },
  pages: {
    upload: {
      eyebrow: "行动 // 档案导入",
      title: "构建档案，武装答辩室。",
      description:
        "将项目简报送入导入节点。Aegis 会提取你工作的战略表面，构建有据可依的检索层，并校准智能体评审团。",
      nodeOnline: "节点 01 在线",
      parser: "解析器 v0.1",
      localSession: "本地会话",
    },
    studio: {
      eyebrow: "模拟答辩室 // 实时质询",
      title: "三种思维，一份档案，无处可藏。",
      description:
        "评审团已就位并开始流式提问。每位考官轮流发言，从你的档案中找出最薄弱的论断，并抛出一个无法用形容词回答的问题。",
      uplink: "链路在线",
      ingest: "导入档案",
    },
    report: {
      eyebrow: "复盘 // 最终分析",
      title: "裁决，逐项解码。",
      description:
        "对答辩进行四维评估，列出击穿防线的具体质询，并提供可直接在 Cursor 或 Trae 中运行的修复提示词。",
      defenseRoom: "答辩室",
      newDossier: "新建档案",
    },
  },
  personas: {
    "tech-geek": {
      label: "硬核技术极客",
      role: "硬核技术极客",
      summary:
        "系统拷问者。直指架构、性能上限、内存行为与并发风险。",
      focus: [
        "系统架构与数据流",
        "性能与延迟预算",
        "内存泄漏与 GC 压力",
        "并发、重试与故障模式",
      ],
      status: {
        idle: "待命 · 追踪瓶颈",
        thinking: "正在分析架构…",
        speaking: "正在拷问系统…",
      },
    },
    academic: {
      label: "严谨学术教授",
      role: "严谨学术教授",
      summary:
        "方法论主席。检验创新性、研究设计、证据质量与逻辑一致性。",
      focus: [
        "相对现有文献的创新性",
        "研究问题与方法论",
        "证据、基线与有效性",
        "论断的逻辑一致性",
      ],
      status: {
        idle: "待命 · 扫描文献",
        thinking: "正在审阅方法论…",
        speaking: "正在交叉质询论断…",
      },
    },
    product: {
      label: "商业产品经理",
      role: "商业产品经理",
      summary:
        "商业操盘手。追问用户痛点、MVP 边界、留存闭环与可部署的商业价值。",
      focus: [
        "用户痛点与付费意愿",
        "MVP 边界与产品闭环",
        "留存与单位经济模型",
        "落地与商业化可行性",
      ],
      status: {
        idle: "待命 · 梳理用户痛点",
        thinking: "正在验证市场契合…",
        speaking: "正在追问采用意愿…",
      },
    },
  },
  dimensions: {
    "technical-depth": {
      label: "技术深度",
      short: "技术",
      summary:
        "架构、性能上限、内存与并发风险，以及故障状态下的运行安全性。",
    },
    "defense-expression": {
      label: "答辩表达",
      short: "表达",
      summary:
        "在对抗性质询下的清晰度、直接性与从容度；回答能否经受追问压力。",
    },
    "innovation-rigor": {
      label: "创新与严谨性",
      short: "创新",
      summary:
        "相对现有工作的创新性、方法论有效性、证据质量与论断严谨度。",
    },
    "practical-deployment": {
      label: "落地可行性",
      short: "落地",
      summary:
        "商业可行性、MVP 闭环、分发路径、单位经济模型与部署准备度。",
    },
  },
  severity: {
    critical: { label: "致命" },
    high: { label: "高危" },
    medium: { label: "中等" },
  },
  verdict: {
    pass: { label: "通过", copy: "已通过答辩" },
    conditional: {
      label: "有条件通过",
      copy: "附条件通过",
    },
    revise: {
      label: "需修改",
      copy: "未通过 — 需要返工",
    },
  },
};

export default shared;
