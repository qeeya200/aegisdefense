const dashboard = {
  hero: {
    titleLine1: "AI 评委团",
    titleLine2: "帮你提前练好答辩",
    accentLine1: "多角度提问，",
    accentLine2: "提前发现薄弱点",
    description:
      "上传项目材料后，AI 评委按各自视角逐轮追问、对薄弱处连续深挖；答辩结束即生成四维评分报告，附原文引用与改进建议。",
    initialize: "上传项目材料",
    enterRoom: "开始模拟答辩",
    inputVector: "支持格式：PDF / MD / TXT",
    localEncryption: "云端安全存储",
    quickRun: "10 分钟快速预演",
  },
  capabilities: {
    adversarialAgents: "评审视角",
    defenseRounds: "提问轮次",
    evaluationAxes: "评分维度",
    evidenceGrounded: "有据可查",
  },
  architecture: "系统架构",
  sequence: {
    title: "答辩流程",
    subtitle: "从项目材料到评审结论，三步完成。",
    badge: "3 个阶段",
    begin: "上传项目材料开始",
  },
  demo: {
    defender: "答辩人",
    q1: "30 份样本、没有基线对照，这条结论凭什么站得住？",
    a1: "我们补了随机基线，实验脚本和原始评分公开，可一键复跑。",
    q2: "谁会为它付费？本季度换掉现有工具的理由是什么？",
    a2: "目标用户是高频答辩的研究生，一次模拟可替代两小时彩排。",
    q3: "材料上传后谁有权限读取？异常访问能审计到吗？",
    a3: "材料加密落库、租户隔离、逐次权限校验，访问全部写入审计日志。",
  },
  dimensions: {
    title: "评分维度",
    subtitle: "四个维度构成最终评审结论。",
    badge: "4 个维度",
    note: "每个维度权重固定，评分有据可查。",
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
    sessionLocal: "云端安全存储",
    status: {
      draft: "草稿",
      indexed: "已索引",
      "in-defense": "答辩进行中",
      evaluated: "评审完成",
    },
  },
};

export default dashboard;