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
      dropHeading: "松开以上传",
      description:
        "支持 PDF、Markdown 和 TXT 文件，自动解析章节、提取要点并构建证据索引。",
      browse: "选择文件",
      maxSize: "最大 20 MB",
      dragging: "松开以上传",
      ariaLabel: "拖放文件，或打开文件选择器",
    },
    error: {
      rejected: "该文件无法上传",
      dismiss: "关闭提示",
    },
    paste: {
      heading: "粘贴项目简报",
      minChars: "最少字符数",
      placeholder:
        "标题：……\n\n摘要：\n……\n\n技术栈：\n……\n\n关键创新点：\n- ……",
      placeholderLabel: "粘贴项目概述",
      tip: "规范分段有助于提升信息提取精度",
      privacy: "仅保存在当前会话",
      analyze: "解析简报",
    },
    parsing: {
      heading: "文档解析",
      step1: {
        label: "读取文件",
        detail: "校验文件类型与大小",
      },
      step2: {
        label: "提取章节内容",
        detail: "识别标题、摘要、技术栈与核心论点",
      },
      step3: {
        label: "构建证据索引",
        detail: "生成可检索语义分块",
      },
      keepOpen: "请保持当前标签页不要关闭",
    },
    footer: {
      encryption: "本地会话处理",
      retention: "不会留存至第三方服务器",
    },
  },
  workspace: {
    routing: {
      title: "智能评委调度",
      calibrated: "已校准",
      standby: "待命中",
      noteReady:
        "每位智能评委都基于已索引档案工作，进入答辩室即可开始质询。",
      noteIdle: "档案索引完成后，智能评委将自动完成校准。",
    },
    notes: {
      title: "提取须知",
      scanned: "不含可复制文本的扫描版 PDF 无法解析。",
      sections: "清晰划分章节，能提高元信息识别准确度。",
      session: "档案仅保存在当前浏览器会话内。",
    },
    error: {
      unexpected: "上传解析出现异常，请重试。",
    },
    transition: {
      establishing: "正在初始化智能评委",
      opening: "正在开启答辩室",
      serializing: "正在加载档案与评委配置",
      secureHandoff: "安全移交",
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
      sessionNote: "修改仅在本次会话生效",
      heading: "在启动答辩前，校正自动提取的内容。",
      title: "项目标题",
      titlePlaceholder: "项目标题",
      domain: "所属领域",
      domainPlaceholder: "人工智能与机器学习",
      techStack: "技术栈",
      techStackHint: "多个技术用逗号分隔",
      techStackPlaceholder: "Next.js, TypeScript, PyTorch",
      abstract: "摘要",
      abstractPlaceholder: "简要描述你的项目……",
      innovations: "关键创新点",
      innovationsHint: "一行写一个创新论点",
      innovationsPlaceholder:
        "新颖的检索策略……\n实时风险评分机制……",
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
      page: "第",
      pages: "页",
      words: "字",
    },
    sections: {
      abstract: "摘要",
      stack: "已识别技术栈",
      innovations: "关键创新点",
      detected: "已识别章节",
    },
    stackEmpty: "暂未识别技术栈，可在编辑页面手动补充。",
    readiness: "检索就绪度",
    indexed: "已索引",
    chunks: "个证据分块",
    estTokens: "预估 Token",
    signals: "个核心要点",
    innovationEmpty:
      "未检测到创新点，你可以在启动答辩前于编辑页补充。",
    metrics: {
      words: "总字数",
      chunks: "证据分块",
      pages: "页数",
      source: "来源文件",
      rawText: "原始文本",
    },
    ready: "智能评委已就位",
    start: "启动模拟答辩",
    starting: "正在初始化智能评委",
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
    awaiting: "等待上传档案",
    metrics: {
      words: "字数",
      chunks: "分块",
      pages: "页数",
      sections: "章节",
    },
    retrieval: "检索层",
    mounted: "已就绪",
    offline: "离线模式",
    windows: "证据窗口",
    noSignal: "暂无数据",
    scope: "仅限当前会话 · 不上传外部服务器",
  },
};

export default upload;