const shared = {
  common: {
    brandHome: "衡鉴（Vetrum）首页",
    brandName: "衡鉴",
    brandTagline: "权衡打分，审辨论证",
    docTitle: "衡鉴",
    docBrand: "衡鉴",
    systemModules: "功能模块",
    neuralUplink: "智能链路",
    allSystemsNominal: "系统运行正常",
    vetrumCore: "衡鉴内核",
    switchToChinese: "切换为简体中文",
    switchToEnglish: "切换为英文",
    switchToLight: "切换浅色模式",
    switchToDark: "切换深色模式",
    dismissNotice: "关闭提示",
    collapseNav: "收起导航",
    expandNav: "展开导航",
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
        "上传 PDF、Markdown 或文本材料，衡鉴会自动整理重点，AI 评委据此开始提问。",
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