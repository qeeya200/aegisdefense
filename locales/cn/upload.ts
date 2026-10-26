const upload = {
  console: {
    title: "导入控制台",
    status: {
      decoding: "正在解码信号",
      awaiting: "等待输入",
    },
    tabs: {
      fileUplink: "文件上传",
      rawBrief: "文本简报",
    },
    mode: {
      upload: "PDF · MD · TXT",
      paste: "文本流",
    },
    dropzone: {
      idleHeading: "将档案拖放到此处",
      dropHeading: "释放以开始导入",
      description:
        "项目计划书、论文提纲或演示文稿导出为文本后均可导入。分析器会自动提取核心信号。",
      browse: "选择加密文件",
      maxSize: "最大 20 MB",
      dragging: "投放信号",
      ariaLabel: "拖放档案文件，或打开文件浏览器",
    },
    error: {
      rejected: "信号被拒绝",
      dismiss: "关闭错误提示",
    },
    paste: {
      heading: "原始简报输入",
      minChars: "最少字符",
      placeholder:
        "标题：……\n\n摘要：\n……\n\n技术栈：\n……\n\n关键创新点：\n- ……",
      placeholderLabel: "在此粘贴项目概述",
      tip: "提示：标注分节有助于提升提取精度",
      privacy: "内容不会离开本次会话",
      analyze: "分析简报",
    },
    parsing: {
      heading: "正在解码信号",
      step1: {
        label: "读取二进制信号",
        detail: "校验源文件封装",
      },
      step2: {
        label: "提取语义块",
        detail: "标题 / 技术栈 / 摘要 / 论点",
      },
      step3: {
        label: "准备检索层",
        detail: "构建重叠的 RAG 窗口",
      },
      keepOpen: "请保持此节点开启",
    },
    footer: {
      encryption: "本地会话加密",
      retention: "不向第三方留存",
    },
  },
  workspace: {
    routing: {
      title: "智能体路由",
      calibrated: "已校准",
      standby: "05 待命",
      noteReady:
        "每位智能体均已锚定你完成索引的档案。启动答辩室即可开始质询。",
      noteIdle: "档案完成索引后，评审团会自动校准。",
    },
    notes: {
      title: "提取说明",
      scanned: "不含文本层的扫描版 PDF 无法解码。",
      sections: "标注分节有助于提升元数据置信度。",
      session: "档案仅保留在当前浏览器会话中。",
    },
    error: {
      unexpected: "导入节点发生意外故障，请重试。",
    },
    transition: {
      establishing: "正在建立神经链路",
      opening: "正在开启答辩室",
      serializing: "序列化档案 // 校准智能体 // 装载答辩室",
      secureHandoff: "安全交接",
      sessionLocal: "会话内留存",
    },
  },
  dossier: {
    header: {
      title: "项目档案",
      ready: "答辩就绪",
      arming: "答辩室装载中",
      edit: "编辑档案元数据",
      replace: "更换源文档",
    },
    edit: {
      eyebrow: "手动情报修正",
      sessionNote: "修改仅在当前会话生效",
      heading: "启动前校正提取结果。",
      title: "项目标题",
      titlePlaceholder: "项目标题",
      domain: "领域",
      domainPlaceholder: "AI 与机器学习",
      techStack: "技术栈",
      techStackHint: "以逗号分隔",
      techStackPlaceholder: "Next.js, TypeScript, PyTorch",
      abstract: "核心摘要",
      abstractPlaceholder: "简要的项目摘要……",
      innovations: "关键创新点",
      innovationsHint: "每行一个论点",
      innovationsPlaceholder:
        "新颖的检索策略……\n实时威胁评分……",
      cancel: "取消",
      save: "保存情报",
      defaultDomain: "应用技术",
      errors: {
        title: "项目标题至少需要 3 个字符。",
        abstract: "请填写至少 20 个字符的简明摘要。",
      },
    },
    analysis: {
      confidence: "提取置信度",
      sourceSuffix: "源文件",
      page: "页",
      pages: "页",
      words: "字",
    },
    sections: {
      abstract: "核心摘要",
      stack: "已识别技术栈",
      innovations: "关键创新点",
      detected: "已识别分节",
    },
    stackEmpty: "未识别到技术栈。可进入编辑模式手动添加。",
    readiness: "检索就绪度",
    indexed: "已索引",
    chunks: "个分块",
    estTokens: "预估 token",
    signals: "个要点",
    innovationEmpty:
      "未检测到创新论点。进入答辩室前，可在编辑模式中补充。",
    metrics: {
      words: "字数",
      chunks: "RAG 分块",
      pages: "页数",
      source: "来源",
      rawText: "原始文本",
    },
    ready: "智能体评审团已就绪，等待校准",
    start: "启动模拟答辩",
    starting: "正在建立链路",
  },
  telemetry: {
    title: "会话遥测",
    status: {
      indexed: "已索引",
      syncing: "同步中",
      idle: "空闲",
    },
    confidence: "置信度",
    signalLocked: "信号已锁定",
    awaiting: "等待档案",
    metrics: {
      words: "字数",
      chunks: "分块",
      pages: "页数",
      sections: "分节",
    },
    retrieval: "检索层",
    mounted: "已挂载",
    offline: "离线",
    windows: "语义窗口",
    noSignal: "无信号",
    scope: "范围：浏览器会话 // 零外部留存",
  },
};

export default upload;
