const shared = {
  common: {
    brandHome: "神盾（AegisDefense）首页",
    brandName: "神盾",
    brandTagline: "对抗式答辩评估",
    docTitle: "神盾",
    docBrand: "神盾",
    systemModules: "功能模块",
    lockedModules: "规划中",
    soon: "即将上线",
    archive: "评估档案",
    calibration: "智能评委校准",
    rules: "系统规则",
    neuralUplink: "智能链路",
    allSystemsNominal: "系统运行正常",
    aegisCore: "神盾内核",
    footerTagline: "神盾",
    secureChannel: "安全通道",
    localSession: "本地会话",
    switchToChinese: "切换为简体中文",
    switchToEnglish: "切换为英文",
    switchToLight: "切换浅色模式",
    switchToDark: "切换深色模式",
  },
  nav: {
    commandCenter: {
      label: "总控台",
      short: "总控",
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
        "上传 PDF、Markdown 或文本简报。神盾提取核心信息并构建证据索引，智能评委即可就位开展质询。",
      nodeOnline: "会话就绪",
      parser: "解析器就绪",
      localSession: "本地会话",
    },
    studio: {
      eyebrow: "多智能体交叉质询",
      title: "三位智能评委，一份档案，无处可藏。",
      description:
        "每位智能评委瞄准档案里最薄弱的论断，提出无法用空泛描述搪塞的问题。",
      uplink: "已连接",
      ingest: "导入档案",
    },
    report: {
      eyebrow: "最终分析",
      title: "评审结论，一目了然。",
      description:
        "四大加权评估维度、全部待优化短板，以及可直接复制使用的 Cursor / Trae 优化提示词。",
      defenseRoom: "答辩室",
      newDossier: "新建档案",
    },
  },
  personas: {
    "tech-geek": {
      label: "硬核技术评审",
      role: "系统评委",
      summary: "考察架构、性能上限、内存特性与并发风险。",
      focus: [
        "架构与数据流",
        "延迟与吞吐",
        "内存与GC压力",
        "并发与故障模式",
      ],
      status: {
        idle: "待命 · 定位瓶颈",
        thinking: "正在分析架构……",
        speaking: "正在质询系统设计……",
      },
    },
    academic: {
      label: "严谨学术评审",
      role: "方法论主席",
      summary: "考察创新性、研究方案、证据质量与逻辑自洽性。",
      focus: [
        "相较于已有工作的创新点",
        "研究方案设计",
        "支撑证据与基线",
        "论断逻辑一致性",
      ],
      status: {
        idle: "待命 · 检索相关文献",
        thinking: "正在审阅方法论……",
        speaking: "正在交叉质询……",
      },
    },
    product: {
      label: "商业产品评审",
      role: "市场评委",
      summary: "考察用户痛点、MVP边界、留存表现与落地价值。",
      focus: [
        "用户痛点与付费意愿",
        "MVP 范围界定",
        "留存与经济效益",
        "落地可行性",
      ],
      status: {
        idle: "待命 · 梳理用户痛点",
        thinking: "正在验证市场匹配度……",
        speaking: "正在探查落地路径……",
      },
    },
  },
  dimensions: {
    "technical-depth": {
      label: "技术深度",
      short: "技术",
      summary: "架构设计、性能上限、内存并发安全以及故障应对表现。",
    },
    "defense-expression": {
      label: "答辩表达",
      short: "表达",
      summary: "面对连续追问时回答的清晰度、精准度与稳定性。",
    },
    "innovation-rigor": {
      label: "创新与严谨性",
      short: "创新",
      summary: "对比现有成果的创新程度、方法论有效性与证据完备度。",
    },
    "practical-deployment": {
      label: "落地能力",
      short: "落地",
      summary: "商业可行性、MVP完整度、分发方案与部署成熟度。",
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