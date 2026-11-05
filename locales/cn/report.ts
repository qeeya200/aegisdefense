const report = {
  loading: "正在生成报告……",
  dateUnknown: "日期未知",
  empty: {
    title: "报告尚未生成",
    description:
      "完成至少一轮答辩后生成报告，这里会展示评分、结论和整改建议。",
    defenseRoom: "回到答辩室",
    newDossier: "导入新材料",
  },
  summary: {
    project: "项目",
    committeeScore: "加权总分",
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
  analytics: {
    title: "多维分析",
    note: "节奏 · 风险",
    paceTitle: "答辩节奏",
    paceNote: "交互轮次与耗时",
    riskTitle: "风险构成",
    riskNote: "严重度占比",
    rounds: "答辩轮次",
    exchanges: "问答组数",
    avgReply: "平均回答字数",
    avgResponse: "平均响应耗时",
    seconds: "秒",
    chars: "字",
    roundAxis: "轮次",
    noTranscript: "未保存对话记录，节奏分析不可用。",
    fixCoverage: "修复建议覆盖",
    riskTotal: "风险点",
  },
  transcript: {
    title: "答辩对话复盘",
    note: "评委提问 · 答辩人回应",
    turnUnit: "轮问答",
    judge: "AI 评委",
    defender: "答辩人",
    expand: "展开对话",
    collapse: "收起对话",
    empty:
      "该报告未保存对话记录。重新完成一轮答辩并生成报告后，即可在这里回看完整问答。",
  },
  vulnerabilities: {
    title: "核心短板剖析",
    note: "智能评委提出",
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