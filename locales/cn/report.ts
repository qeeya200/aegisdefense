const report = {
  loading: "正在生成报告……",
  dateUnknown: "日期未知",
  empty: {
    eyebrow: "暂无报告数据",
    title: "暂无法生成报告",
    description:
      "生成报告至少需要完成一轮智能评委质询；请先在答辩室完成一轮模拟答辩，再点击“生成报告”。",
    defenseRoom: "返回答辩室",
    newDossier: "导入新档案",
  },
  summary: {
    project: "项目",
    committeeScore: "加权总分",
    score: "得分",
    generated: "报告已生成",
  },
  evaluation: {
    title: "多维评分",
    note: "0–100 · 加权计分",
  },
  radar: {
    weighted: "加权分",
    passThreshold: "合格线",
    evaluated: "当前得分",
  },
  breakdown: {
    title: "维度明细",
    note: "权重 · 判定依据",
    weight: "权重",
  },
  vulnerabilities: {
    title: "核心短板剖析",
    note: "智能评委提出",
    severityLabel: "问题程度",
    emptyTitle: "暂无待整改问题",
    emptyDescription: "该评委未识别出核心短板。",
    remediation: "优化方案",
    steps: "步",
    guided: "引导步骤",
    fallbackFix: "优化提示词将引导编码智能体定位根因，并配套回归测试。",
    acceptance: "验收标准",
  },
  strengths: {
    title: "已核验优势",
    note: "全部附证据支撑",
    empty: "智能评委未识别到具备证据支撑的优势点。",
  },
  actions: {
    title: "待办行动项",
    note: "按顺序执行",
    empty: "本次评审未生成整改建议。",
  },
  footer: {
    sessionLocal: "分析结果仅保存在本地浏览器",
    generated: "生成时间",
  },
  lens: {
    systems: "系统层面",
    rigor: "严谨性",
    market: "市场层面",
  },
  fixPrompt: {
    copy: "复制优化提示词",
    copied: "复制成功，可粘贴至 Cursor",
    blocked: "复制失败",
    title: "生成 Cursor / Trae 优化提示词",
  },
};

export default report;