const upload = {
  console: {
    title: "档案导入",
    status: {
      decoding: "解析中",
      awaiting: "等待输入",
    },
    tabs: {
      fileUplink: "文件上传",
      rawBrief: "粘贴文本",
    },
    mode: {
      upload: "PDF · MD · TXT",
      paste: "纯文本",
    },
    dropzone: {
      idleHeading: "将文件拖放到此处",
      dropHeading: "释放以上传",
      description:
        "支持 PDF、Markdown 和 TXT 文件，自动解析分节、提取要点并建立证据索引。",
      browse: "选择文件",
      maxSize: "最大 20 MB",
      dragging: "松开以上传",
      ariaLabel: "拖放文件，或打开文件选择器",
    },
    error: {
      rejected: "无法上传此文件",
      dismiss: "关闭提示",
    },
    paste: {
      heading: "粘贴简报",
      minChars: "最少字符",
      placeholder:
        "标题：……\n\n摘要：\n……\n\n技术栈：\n……\n\n关键创新点：\n- ……",
      placeholderLabel: "粘贴项目概述",
      tip: "标注分节可提升提取精度",
      privacy: "仅保留在当前会话",
      analyze: "解析简报",
    },
    parsing: {
      heading: "解析文档",
      step1: {
        label: "读取文件",
        detail: "校验文件类型与大小",
      },
      step2: {
        label: "提取分节",
        detail: "标题、摘要、技术栈与论点",
      },
      step3: {
        label: "建立证据索引",
        detail: "生成可检索分块",
      },
      keepOpen: "请保持当前标签页打开",
    },
    footer: {
      encryption: "本地会话处理",
      retention: "不向第三方留存",
    },
  },
  workspace: {
    routing: {
      title: "智能体路由",
      calibrated: "已校准",
      standby: "待命中",
      noteReady:
        "每位智能体均基于你完成索引的档案。启动答辩室即可开始质询。",
      noteIdle: "档案完成索引后，智能体将自动校准。",
    },
    notes: {
      title: "提取说明",
      scanned: "不含文本层的扫描版 PDF 无法解析。",
      sections: "标注分节可提升元数据准确度。",
      session: "档案仅保留在当前浏览器会话中。",
    },
    error: {
      unexpected: "上传处理出现异常，请重试。",
    },
    transition: {
      establishing: "正在准备智能体",
      opening: "正在开启答辩室",
      serializing: "正在准备档案与智能体",
      secureHandoff: "安全交接",
      sessionLocal: "仅限当前会话",
    },
  },
  dossier: {
    header: {
      title: "项目档案",
      ready: "答辩就绪",
      arming: "答辩室准备中",
      edit: "编辑档案信息",
      replace: "更换源文档",
    },
    edit: {
      eyebrow: "手动校正",
      sessionNote: "修改仅在当前会话生效",
      heading: "启动前校正提取结果。",
      title: "项目标题",
      titlePlaceholder: "项目标题",
      domain: "领域",
      domainPlaceholder: "AI 与机器学习",
      techStack: "技术栈",
      techStackHint: "以逗号分隔",
      techStackPlaceholder: "Next.js, TypeScript, PyTorch",
      abstract: "摘要",
      abstractPlaceholder: "简要的项目摘要……",
      innovations: "关键创新点",
      innovationsHint: "每行一个论点",
      innovationsPlaceholder:
        "新颖的检索策略……\n实时风险评分……",
      cancel: "取消",
      save: "保存修改",
      defaultDomain: "应用技术",
      errors: {
        title: "项目标题至少需要 3 个字符。",
        abstract: "摘要至少需要 20 个字符。",
      },
    },
    analysis: {
      confidence: "提取置信度",
      sourceSuffix: "来源",
      page: "页",
      pages: "页",
      words: "字",
    },
    sections: {
      abstract: "摘要",
      stack: "已识别技术栈",
      innovations: "关键创新点",
      detected: "已识别分节",
    },
    stackEmpty: "未识别到技术栈，可在编辑模式中添加。",
    readiness: "检索就绪度",
    indexed: "已索引",
    chunks: "个分块",
    estTokens: "预估 token",
    signals: "个要点",
    innovationEmpty:
      "未检测到创新点，启动前可在编辑模式中补充。",
    metrics: {
      words: "字数",
      chunks: "证据分块",
      pages: "页数",
      source: "来源",
      rawText: "原始文本",
    },
    ready: "智能体评审团已就绪",
    start: "启动模拟答辩",
    starting: "正在准备智能体",
  },
  telemetry: {
    title: "会话信息",
    status: {
      indexed: "已索引",
      syncing: "同步中",
      idle: "空闲",
    },
    confidence: "置信度",
    signalLocked: "索引就绪",
    awaiting: "等待档案",
    metrics: {
      words: "字数",
      chunks: "分块",
      pages: "页数",
      sections: "分节",
    },
    retrieval: "检索层",
    mounted: "已就绪",
    offline: "离线",
    windows: "证据窗口",
    noSignal: "暂无",
    scope: "仅限当前会话 · 不向外部留存",
  },
};

export default upload;
