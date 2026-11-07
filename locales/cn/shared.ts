const shared = {
  common: {
    brandHome: "神盾（AegisDefense）首页",
    brandName: "神盾",
    brandTagline: "对抗式答辩评估",
    docTitle: "神盾",
    docBrand: "神盾",
    systemModules: "功能模块",
    neuralUplink: "智能链路",
    allSystemsNominal: "系统运行正常",
    aegisCore: "神盾内核",
    switchToChinese: "切换为简体中文",
    switchToEnglish: "切换为英文",
    switchToLight: "切换浅色模式",
    switchToDark: "切换深色模式",
    dismissNotice: "关闭提示",
    cancel: "取消",
    confirmDelete: "删除",
  },
  nav: {
    commandCenter: {
      label: "首页",
      short: "首页",
    },
    ingestIntel: {
      label: "文件导入",
      short: "文件导入",
    },
    defenseStudio: {
      label: "答辩室",
      short: "答辩",
    },
    judgeHub: {
      label: "评委中心",
      short: "评委",
    },
    analysisReport: {
      label: "分析报告",
      short: "报告",
    },
    library: {
      label: "档案库",
      short: "档案库",
    },
  },
  pages: {
    upload: {
      title: "上传材料，马上开始",
      description:
        "上传 PDF、Markdown 或文本材料，神盾会自动整理重点，AI 评委据此开始提问。",
      parser: "文件解析完成",
    },
    studio: {
      title: "AI 评委团，帮你看清问题",
      description:
        "每位评委会抓住材料里最薄弱的地方连续追问，直到你的回答经得起推敲。",
      ingest: "上传材料",
    },
    judges: {
      title: "评委中心，按你的标准提问",
      description:
        "使用系统评委，或创建带专属知识库的自定义评委，让每一次答辩都更贴近真实评审。",
    },
    report: {
      title: "评审结论，一目了然",
      description:
        "看总分、主要短板和下一步怎么改，还能一键生成可直接使用的优化提示词。",
      defenseRoom: "回到答辩室",
      newDossier: "换一份材料",
      exportMenu: "导出报告",
      exportPdf: "导出为 PDF",
      exportMarkdown: "导出为 Markdown",
    },
  },
  personas: {
    "tech-geek": {
      label: "技术评委",
      role: "系统方向",
      summary: "关注架构是否合理、性能是否够用、并发是否安全。",
      focus: ["整体架构", "速度与容量", "内存压力", "并发与故障"],
      status: {
        idle: "正在找瓶颈",
        thinking: "正在分析架构……",
        speaking: "正在追问设计细节……",
      },
    },
    academic: {
      label: "研究评委",
      role: "方法论方向",
      summary: "关注创新点、研究设计、证据质量与逻辑是否自洽。",
      focus: ["创新点", "研究设计", "证据与对比", "逻辑一致性"],
      status: {
        idle: "正在查资料",
        thinking: "正在审阅方法……",
        speaking: "正在连续追问……",
      },
    },
    product: {
      label: "产品评委",
      role: "市场方向",
      summary: "关注用户痛点、MVP 边界、留存表现与落地价值。",
      focus: ["用户与付费意愿", "MVP 范围", "留存与收益", "落地可行性"],
      status: {
        idle: "正在梳理痛点",
        thinking: "正在判断市场匹配……",
        speaking: "正在追问落地路径……",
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
    critical: { label: "严重问题" },
    high: { label: "重要问题" },
    medium: { label: "一般问题" },
  },
  verdict: {
    pass: { label: "通过" },
    conditional: {
      label: "有条件通过",
    },
    revise: {
      label: "需修改",
    },
  },
};

export default shared;