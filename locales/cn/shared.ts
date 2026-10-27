const shared = {
  common: {
    brandHome: "神盾（AegisDefense）首页",
    brandName: "神盾",
    brandTagline: "多智能体答辩平台",
    docTitle: "神盾 — 多智能体答辩平台",
    docBrand: "神盾",
    systemModules: "功能模块",
    lockedModules: "规划中",
    soon: "即将上线",
    archive: "评估档案",
    calibration: "智能体校准",
    rules: "系统规则",
    neuralUplink: "神经链路",
    allSystemsNominal: "系统运行正常",
    aegisCore: "神盾内核",
    footerTagline: "AegisDefense 神盾 // 多智能体答辩平台",
    secureChannel: "安全通道",
    localSession: "本地会话",
    switchToChinese: "切换到简体中文",
    switchToEnglish: "切换到英文",
    switchToLight: "切换到浅色模式",
    switchToDark: "切换到深色模式",
  },
  nav: {
    commandCenter: {
      label: "指挥中心",
      short: "指挥",
    },
    ingestIntel: {
      label: "档案导入",
      short: "导入",
    },
    defenseStudio: {
      label: "答辩室",
      short: "答辩",
    },
    analysisReport: {
      label: "分析报告",
      short: "报告",
    },
  },
  pages: {
    upload: {
      eyebrow: "档案导入",
      title: "构建档案，就绪入场。",
      description:
        "上传 PDF、Markdown 或文本简报。神盾会提取核心信息并完成证据索引，随后智能体评委即可就位。",
      nodeOnline: "节点在线",
      parser: "解析器 v0.1",
      localSession: "本地会话",
    },
    studio: {
      eyebrow: "多智能体交叉质询",
      title: "三位智能体评委，一份档案，无处可藏。",
      description:
        "每位智能体评委都瞄准档案中最薄弱的论断，提出一个无法用形容词回答的问题。",
      uplink: "在线",
      ingest: "导入档案",
    },
    report: {
      eyebrow: "复盘 // 最终分析",
      title: "裁决，一目了然。",
      description:
        "四项加权维度、全部未解决的漏洞，以及可直接运行的 Cursor / Trae 修复提示词。",
      defenseRoom: "答辩室",
      newDossier: "新建档案",
    },
  },
  personas: {
    "tech-geek": {
      label: "硬核技术极客",
      role: "系统评委",
      summary: "考察架构、性能上限、内存行为与并发风险。",
      focus: [
        "架构与数据流",
        "延迟与吞吐",
        "内存与 GC 压力",
        "并发与故障模式",
      ],
      status: {
        idle: "待命 · 定位瓶颈",
        thinking: "正在分析架构……",
        speaking: "正在质询系统……",
      },
    },
    academic: {
      label: "严谨学术教授",
      role: "方法论主席",
      summary: "考察创新性、研究设计、证据质量与逻辑一致性。",
      focus: [
        "相对已有工作的创新性",
        "研究设计",
        "证据与基线",
        "论断一致性",
      ],
      status: {
        idle: "待命 · 扫描文献",
        thinking: "正在审阅方法论……",
        speaking: "正在交叉质询……",
      },
    },
    product: {
      label: "商业产品经理",
      role: "市场评委",
      summary: "考察用户痛点、MVP 范围、留存与实际落地价值。",
      focus: [
        "用户痛点与付费意愿",
        "MVP 范围",
        "留存与单位经济",
        "落地可行性",
      ],
      status: {
        idle: "待命 · 梳理用户痛点",
        thinking: "正在验证市场匹配……",
        speaking: "正在探查采用路径……",
      },
    },
  },
  dimensions: {
    "technical-depth": {
      label: "技术深度",
      short: "技术",
      summary: "架构、性能上限、内存与并发安全，以及故障下的行为。",
    },
    "defense-expression": {
      label: "答辩表达",
      short: "表达",
      summary: "在对抗式追问下的清晰度、直接性与从容度。",
    },
    "innovation-rigor": {
      label: "创新与严谨",
      short: "创新",
      summary: "相对现有工作的创新性、方法论有效性与证据质量。",
    },
    "practical-deployment": {
      label: "落地能力",
      short: "落地",
      summary: "商业可行性、MVP 完整度、分发路径与部署准备度。",
    },
  },
  severity: {
    critical: { label: "致命" },
    high: { label: "高危" },
    medium: { label: "中危" },
  },
  verdict: {
    pass: { label: "通过", copy: "准予答辩" },
    conditional: {
      label: "有条件通过",
      copy: "附条件准予答辩",
    },
    revise: {
      label: "需修改",
      copy: "未获准予，需返工",
    },
  },
};

export default shared;
