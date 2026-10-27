const report = {
  loading: "正在生成报告……",
  dateUnknown: "日期未知",
  empty: {
    eyebrow: "暂无报告数据",
    title: "尚不能生成报告",
    description:
      "报告需要至少一轮智能体评委质询；请在答辩室完成一轮，然后点击“生成报告”。",
    defenseRoom: "返回答辩室",
    newDossier: "导入新档案",
  },
  summary: {
    project: "项目",
    committeeScore: "加权总分",
    rounds: "轮",
  },
  evaluation: {
    title: "多维评分",
    note: "0–100 · 加权",
  },
  radar: {
    weighted: "加权分",
    passThreshold: "通过线",
    evaluated: "当前得分",
  },
  breakdown: {
    title: "维度明细",
    note: "权重 · 依据",
    weight: "权重",
  },
  vulnerabilities: {
    title: "核心漏洞剖析",
    note: "由智能体评委提出",
    emptyTitle: "无未决问题",
    emptyDescription: "该智能体评委未提出核心漏洞。",
    remediation: "修复方案",
    steps: "步",
    guided: "引导步骤",
    fallbackFix: "修复提示词会要求编码智能体先定位根因，并补充回归测试。",
    acceptance: "验收标准",
  },
  strengths: {
    title: "已验证优势",
    note: "均有依据",
    empty: "智能体评委未记录有证据支撑的优势。",
  },
  actions: {
    title: "后续行动",
    note: "按序执行",
    empty: "本次未提出整改建议。",
  },
  footer: {
    sessionLocal: "仅限本次会话的分析",
    generated: "生成时间",
  },
  lens: {
    systems: "系统",
    rigor: "严谨性",
    market: "市场",
  },
  fixPrompt: {
    copy: "复制修复提示词",
    copied: "已复制，粘贴到 Cursor",
    blocked: "无法复制",
    title: "生成 Cursor / Trae 修复提示词",
  },
};

export default report;
