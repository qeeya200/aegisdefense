const report = {
  loading: "正在生成裁决…",
  dateUnknown: "日期未知",
  empty: {
    eyebrow: "本次会话暂无分析",
    title: "先完成答辩，再生成裁决。",
    description:
      "雷达图与漏洞明细均来自实时问答记录。请在答辩室完成至少一轮考官质询，然后点击“生成报告”。",
    defenseRoom: "返回答辩室",
    newDossier: "导入新档案",
  },
  summary: {
    project: "项目",
    committeeScore: "委员会加权评分",
    rounds: "轮",
  },
  evaluation: {
    title: "多维评估",
    note: "0–100 · 加权",
  },
  radar: {
    weighted: "加权分",
    passThreshold: "通过阈值",
    evaluated: "评估得分",
  },
  breakdown: {
    title: "维度明细",
    note: "权重 · 依据",
    weight: "权重",
  },
  vulnerabilities: {
    title: "致命漏洞与质询",
    note: "由评审团提出",
    emptyTitle: "无未决问题",
    emptyDescription: "该考官未在问答记录中指出致命漏洞。",
    remediation: "修复方案",
    steps: "步",
    guided: "引导式步骤",
    fallbackFix:
      "修复提示词会要求编码智能体先定位根因，并补充回归测试。",
    acceptance: "验收标准",
  },
  strengths: {
    title: "已验证优势",
    note: "项有据可依",
    empty: "评审团未记录有证据支撑的优势。",
  },
  actions: {
    title: "推荐后续操作",
    note: "个按序步骤",
    empty: "本次未提出整改操作。",
  },
  footer: {
    sessionLocal: "会话内分析",
    generated: "生成于",
  },
  lens: {
    systems: "系统",
    rigor: "严谨",
    market: "市场",
  },
  fixPrompt: {
    copy: "复制修复提示词",
    copied: "已复制 · 粘贴到 Cursor",
    blocked: "复制被拦截",
    title: "生成 Cursor / Trae 修复提示词并复制",
  },
};

export default report;
