import type {
  DefenseProject,
  DocumentFigure,
  DocumentKind,
  DocumentSource,
  ProjectProfile,
} from "@/types";
import {
  chunkText,
  countWords,
  createId,
  estimateTokens,
  titleFromFileName,
} from "@/lib/utils";

export const MAX_FILE_SIZE = 20 * 1024 * 1024;

export const ACCEPTED_EXTENSIONS = [".pdf", ".md", ".markdown", ".txt", ".text"];

export const ACCEPTED_FILE_TYPES =
  ".pdf,.md,.markdown,.txt,.text,application/pdf,text/plain,text/markdown";

export interface ParsedSource {
  fileName: string;
  kind: DocumentKind;
  source: DocumentSource;
  mimeType: string;
  size: number;
  pageCount: number;
  text: string;
  figures?: DocumentFigure[];
}

export interface ExtractionResult {
  profile: ProjectProfile;
  confidence: number;
  detectedSections: string[];
}

export class DocumentIngestionError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "DocumentIngestionError";
  }
}

interface ParsedHeading {
  key: SectionKey | null;
  inline: string;
  heading: string;
  isMarkdown: boolean;
}

type SectionKey = "abstract" | "techStack" | "innovations";

const SECTION_ALIASES: Record<SectionKey, string[]> = {
  abstract: [
    "abstract",
    "executive summary",
    "project summary",
    "summary",
    "overview",
    "project overview",
    "introduction",
    "project description",
    "description",
    "摘要",
    "项目摘要",
    "概述",
    "项目概述",
    "项目简介",
    "简介",
  ],
  techStack: [
    "tech stack",
    "technology stack",
    "technical stack",
    "technologies",
    "technology",
    "tools and technologies",
    "built with",
    "stack",
    "technical approach",
    "技术栈",
    "技术方案",
    "技术选型",
    "开发技术",
    "技术架构",
  ],
  innovations: [
    "key innovations",
    "core innovations",
    "innovations",
    "innovation",
    "key contributions",
    "core contributions",
    "contributions",
    "highlights",
    "project highlights",
    "novelty",
    "key features",
    "创新点",
    "核心创新",
    "主要创新",
    "项目亮点",
    "亮点",
    "创新贡献",
  ],
};

const TECH_LEXICON = [
  "Next.js",
  "React",
  "TypeScript",
  "JavaScript",
  "Tailwind CSS",
  "Node.js",
  "Python",
  "FastAPI",
  "Django",
  "Flask",
  "PyTorch",
  "TensorFlow",
  "scikit-learn",
  "OpenCV",
  "Hugging Face",
  "LangChain",
  "LlamaIndex",
  "OpenAI",
  "GPT-4",
  "RAG",
  "Pinecone",
  "FAISS",
  "PostgreSQL",
  "MongoDB",
  "Redis",
  "Supabase",
  "Firebase",
  "Prisma",
  "GraphQL",
  "Docker",
  "Kubernetes",
  "AWS",
  "GCP",
  "Azure",
  "Vercel",
  "Three.js",
  "WebGL",
  "WebRTC",
  "Unity",
  "Flutter",
  "React Native",
  "Rust",
  "Go",
  "Java",
  "Spring Boot",
  "C++",
  "C#",
  "Kafka",
  "Elasticsearch",
  "YOLO",
  "MediaPipe",
  "Whisper",
  "Stable Diffusion",
  "Solidity",
];

const DOMAIN_RULES: Array<{ domain: string; patterns: RegExp[] }> = [
  {
    domain: "AI & Machine Learning",
    patterns: [
      /\b(artificial intelligence|machine learning|deep learning|neural|llm|large language model|computer vision|nlp|natural language|rag|transformer|agentic|generative ai)\b/i,
      /人工智能|机器学习|深度学习|大模型|计算机视觉|自然语言/,
    ],
  },
  {
    domain: "Cybersecurity",
    patterns: [
      /\b(cybersecurity|zero trust|threat detection|intrusion|vulnerability|encryption|malware|penetration test|soc|siem)\b/i,
      /网络安全|零信任|威胁检测|入侵|漏洞|加密/,
    ],
  },
  {
    domain: "FinTech",
    patterns: [
      /\b(fintech|payment|banking|credit risk|fraud detection|trading|defi|financial)\b/i,
      /金融科技|支付|风控|欺诈|交易/,
    ],
  },
  {
    domain: "HealthTech",
    patterns: [
      /\b(healthcare|clinical|medical|diagnosis|patient|biomedical|telemedicine)\b/i,
      /医疗|临床|诊断|患者|生物医学/,
    ],
  },
  {
    domain: "Robotics & Autonomy",
    patterns: [
      /\b(robotics|autonomous|drone|slam|lidar|manipulation|unmanned|uav)\b/i,
      /机器人|自动驾驶|无人机|激光雷达/,
    ],
  },
  {
    domain: "Sustainability",
    patterns: [
      /\b(climate|carbon|renewable|energy|sustainability|emissions|smart grid)\b/i,
      /气候|碳|新能源|可持续|电网/,
    ],
  },
  {
    domain: "EdTech",
    patterns: [
      /\b(education|learning platform|student|curriculum|tutoring|classroom)\b/i,
      /教育|学习平台|学生|课程|教学/,
    ],
  },
  {
    domain: "Enterprise SaaS",
    patterns: [
      /\b(enterprise|saas|workflow|b2b|productivity|crm|erp|collaboration)\b/i,
      /企业|工作流|协作|生产力/,
    ],
  },
];

const META_LABEL_PATTERN =
  /^(?:author|student|supervisor|advisor|department|university|school|date|keywords?|keywords?|作者|指导教师|学院|学校|日期|关键词)\s*[:：]/i;

export async function parseUploadedFile(file: File): Promise<ParsedSource> {
  validateFile(file);

  const kind = detectDocumentKind(file.name, file.type);
  const fileName = file.name;

  if (kind === "pdf") {
    const parsed = await extractPdfText(file);
    return {
      fileName,
      kind,
      source: "file",
      mimeType: file.type || "application/pdf",
      size: file.size,
      pageCount: parsed.pageCount,
      text: normalizeText(parsed.text),
      figures: parsed.figures,
    };
  }

  const text = normalizeText(await file.text());

  if (text.length < 40) {
    throw new DocumentIngestionError(
      "The document appears to be empty or unreadable. Try another file.",
    );
  }

  return {
    fileName,
    kind,
    source: "file",
    mimeType: file.type || (kind === "markdown" ? "text/markdown" : "text/plain"),
    size: file.size,
    pageCount: 1,
    text,
  };
}

export function parsePastedText(text: string): ParsedSource {
  const normalized = normalizeText(text);

  if (normalized.length < 120) {
    throw new DocumentIngestionError(
      "Paste at least 120 characters so the analyst can extract a useful brief.",
    );
  }

  return {
    fileName: "pasted-brief.txt",
    kind: "text",
    source: "paste",
    mimeType: "text/plain",
    size: new TextEncoder().encode(normalized).length,
    pageCount: 1,
    text: normalized,
  };
}

export function createDefenseProject(source: ParsedSource): DefenseProject {
  const extraction = extractProjectProfile(source.text, source.fileName);
  const chunkTexts = chunkText(source.text);
  const now = new Date().toISOString();
  const documentId = createId("doc");
  const projectId = createId("prj");

  return {
    id: projectId,
    status: "indexed",
    profile: extraction.profile,
    document: {
      id: documentId,
      fileName: source.fileName,
      kind: source.kind,
      source: source.source,
      mimeType: source.mimeType,
      size: source.size,
      pageCount: source.pageCount,
      wordCount: countWords(source.text),
      charCount: source.text.length,
      content: source.text,
      chunks: chunkTexts.map((content, index) => ({
        id: `${documentId}_c${index + 1}`,
        index: index + 1,
        content,
        tokenEstimate: estimateTokens(content),
      })),
      figures: source.figures?.length ? source.figures.slice(0, 6) : undefined,
      ingestedAt: now,
    },
    analysis: {
      confidence: extraction.confidence,
      detectedSections: extraction.detectedSections,
      indexedAt: now,
    },
    createdAt: now,
    updatedAt: now,
  };
}

export function extractProjectProfile(
  rawText: string,
  fileName = "untitled.txt",
): ExtractionResult {
  const text = normalizeText(rawText);
  const abstractBody = findSection(text, "abstract");
  const techStackBody = findSection(text, "techStack");
  const innovationsBody = findSection(text, "innovations");

  const title = extractTitle(text, fileName);
  const abstract =
    cleanAbstract(abstractBody) || extractOpeningParagraphs(text) || truncate(text, 900);
  const techStack = extractTechStack(techStackBody, text);
  const innovations = extractInnovations(innovationsBody, text);
  const domain = detectDomain(`${text} ${techStack.join(" ")}`);
  const detectedSections = [
    title ? "Title" : null,
    abstractBody ? "Abstract" : null,
    techStackBody ? "Tech Stack" : null,
    innovationsBody ? "Key Innovations" : null,
  ].filter((section): section is string => Boolean(section));

  const confidence = clamp(
    0.5 +
      (title ? 0.1 : 0) +
      (abstractBody ? 0.15 : 0) +
      (techStack.length > 0 ? 0.1 : 0) +
      (innovationsBody ? 0.14 : 0) +
      (text.length > 1200 ? 0.06 : 0) +
      (domain !== "Applied Technology" ? 0.04 : 0),
    0.5,
    0.97,
  );

  return {
    profile: {
      title:
        title ||
        titleFromFileName(fileName) ||
        "Untitled Defense Project",
      domain,
      techStack,
      abstract:
        abstract ||
        "No abstract detected. Open the dossier in edit mode to add a concise project summary.",
      innovations:
        innovations.length > 0
          ? innovations
          : ["No explicit innovation signals detected — add your key claims before defense."],
    },
    confidence,
    detectedSections,
  };
}

function validateFile(file: File): void {
  if (file.size === 0) {
    throw new DocumentIngestionError("That file is empty.");
  }
  if (file.size > MAX_FILE_SIZE) {
    throw new DocumentIngestionError(
      `File exceeds the ${MAX_FILE_SIZE / (1024 * 1024)} MB ingestion limit.`,
    );
  }

  const extension = getExtension(file.name);
  const isAcceptedExtension = ACCEPTED_EXTENSIONS.includes(extension);
  const isAcceptedMime =
    file.type === "application/pdf" ||
    file.type === "text/plain" ||
    file.type === "text/markdown" ||
    file.type === "text/x-markdown";

  if (!isAcceptedExtension && !isAcceptedMime) {
    throw new DocumentIngestionError(
      "Unsupported format. Upload a PDF, Markdown, or plain text file.",
    );
  }
}

function detectDocumentKind(fileName: string, mimeType: string): DocumentKind {
  const extension = getExtension(fileName);
  if (extension === ".pdf" || mimeType === "application/pdf") return "pdf";
  if (extension === ".md" || extension === ".markdown" || mimeType.includes("markdown")) {
    return "markdown";
  }
  return "text";
}

function getExtension(fileName: string): string {
  const match = fileName.toLowerCase().match(/(\.[a-z0-9]+)$/);
  return match?.[1] ?? "";
}

async function extractPdfText(
  file: File,
): Promise<{ text: string; pageCount: number; figures: DocumentFigure[] }> {
  const body = new FormData();
  body.append("file", file);

  let response: Response;

  try {
    response = await fetch("/api/parse", { method: "POST", body });
  } catch {
    throw new DocumentIngestionError(
      "Could not reach the PDF extraction node. Check your connection and retry.",
    );
  }

  const payload = (await response.json().catch(() => null)) as
    | { text?: string; pageCount?: number; figures?: unknown; error?: string }
    | null;

  if (!response.ok || !payload?.text) {
    throw new DocumentIngestionError(
      payload?.error || "The PDF could not be parsed. Try exporting it as text.",
    );
  }

  if (payload.text.trim().length < 40) {
    throw new DocumentIngestionError(
      "No selectable text was found in this PDF. It may be a scanned image.",
    );
  }

  return {
    text: payload.text,
    pageCount: payload.pageCount ?? 1,
    figures: readFigures(payload.figures),
  };
}

function readFigures(value: unknown): DocumentFigure[] {
  if (!Array.isArray(value)) return [];

  return value
    .flatMap((entry, index): DocumentFigure[] => {
      if (typeof entry !== "object" || entry === null) return [];

      const record = entry as Record<string, unknown>;
      const dataUrl = record.dataUrl;
      if (
        typeof dataUrl !== "string" ||
        !dataUrl.startsWith("data:image/") ||
        dataUrl.length > 400_000
      ) {
        return [];
      }

      return [
        {
          id: typeof record.id === "string" ? record.id : `figure-${index + 1}`,
          dataUrl,
          mimeType:
            typeof record.mimeType === "string"
              ? record.mimeType
              : "image/png",
          name: typeof record.name === "string" ? record.name : undefined,
          width:
            typeof record.width === "number" ? record.width : undefined,
          height:
            typeof record.height === "number" ? record.height : undefined,
          page: typeof record.page === "number" ? record.page : undefined,
          context:
            typeof record.context === "string"
              ? record.context.slice(0, 400)
              : undefined,
        },
      ];
    })
    .slice(0, 6);
}

function normalizeText(text: string): string {
  return text
    .replace(/\u0000/g, "")
    .replace(/\r\n?/g, "\n")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function normalizeHeading(value: string): string {
  return value
    .toLowerCase()
    .replace(/^\d+(?:\.\d+)*[.)]?\s*/, "")
    .replace(/[^a-z0-9\u3400-\u9fff]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function parseHeadingLine(line: string): ParsedHeading | null {
  const trimmed = line.trim();
  if (!trimmed) return null;

  const markdownMatch = trimmed.match(/^#{1,6}\s+(.+)$/);
  const isMarkdown = Boolean(markdownMatch);
  let candidate = markdownMatch
    ? markdownMatch[1].replace(/#+\s*$/, "").trim()
    : trimmed;

  const colonMatch = candidate.match(/^([^:：]{1,80})[:：]\s*(.*)$/);
  const label = colonMatch ? colonMatch[1] : candidate;
  const inline = colonMatch ? colonMatch[2].trim() : "";
  const normalized = normalizeHeading(label);
  const key = findSectionKey(normalized);

  if (key) {
    return { key, inline, heading: label.trim(), isMarkdown };
  }

  if (isMarkdown) {
    return { key: null, inline, heading: label.trim(), isMarkdown };
  }

  if (
    trimmed.length <= 72 &&
    !/[.!?。！？]$/.test(trimmed) &&
    /^(?:\d+[.)]\s*)?[A-Z][A-Z0-9 &/+:'’-]{2,}$/.test(trimmed)
  ) {
    return { key: null, inline, heading: label.trim(), isMarkdown };
  }

  if (/[:：]$/.test(trimmed) && trimmed.length <= 72) {
    return { key: null, inline, heading: label.trim(), isMarkdown };
  }

  return null;
}

function findSectionKey(normalizedHeading: string): SectionKey | null {
  if (!normalizedHeading) return null;

  let bestMatch: { key: SectionKey; weight: number } | null = null;

  for (const [key, aliases] of Object.entries(SECTION_ALIASES) as Array<
    [SectionKey, string[]]
  >) {
    for (const alias of aliases) {
      const normalizedAlias = normalizeHeading(alias);
      if (
        normalizedHeading === normalizedAlias ||
        (normalizedAlias.length >= 5 && normalizedHeading.includes(normalizedAlias))
      ) {
        const weight = normalizedAlias.length + (normalizedHeading === normalizedAlias ? 20 : 0);
        if (!bestMatch || weight > bestMatch.weight) {
          bestMatch = { key, weight };
        }
      }
    }
  }

  return bestMatch?.key ?? null;
}

function findSection(text: string, key: SectionKey): string | null {
  const lines = text.split("\n");
  let startIndex = -1;
  let inline = "";

  for (let index = 0; index < lines.length; index += 1) {
    const parsed = parseHeadingLine(lines[index]);
    if (parsed?.key === key) {
      startIndex = index;
      inline = parsed.inline;
      break;
    }
  }

  if (startIndex === -1) return null;

  const body: string[] = [];
  if (inline) body.push(inline);

  for (let index = startIndex + 1; index < lines.length; index += 1) {
    const line = lines[index];
    const parsed = parseHeadingLine(line);
    if (parsed && (parsed.key !== null || parsed.isMarkdown)) break;
    body.push(line);
  }

  const content = body.join("\n").trim();
  return content.length > 0 ? content : null;
}

function extractTitle(text: string, fileName: string): string {
  const lines = text.split("\n").map((line) => line.trim());

  for (const line of lines.slice(0, 40)) {
    const explicit = line.match(
      /^(?:project\s+title|title|题目|项目名称)\s*[:：]\s*(.+)$/i,
    );
    if (explicit?.[1]) return cleanTitle(explicit[1]);
  }

  for (const line of lines.slice(0, 30)) {
    const markdown = line.match(/^#\s+(.+)$/);
    if (markdown?.[1]) {
      const title = cleanTitle(markdown[1]);
      if (!isGenericHeading(title)) return title;
    }
  }

  for (const line of lines.slice(0, 12)) {
    if (!line || META_LABEL_PATTERN.test(line)) continue;
    if (parseHeadingLine(line)?.key) continue;
    if (line.length < 8 || line.length > 160) continue;
    if (/^[#>*\-\d]/.test(line) || /[.!?。！？]$/.test(line)) continue;
    const title = cleanTitle(line);
    if (!isGenericHeading(title)) return title;
  }

  return titleFromFileName(fileName);
}

function cleanTitle(value: string): string {
  return value
    .replace(/^#+\s*/, "")
    .replace(/[*_`]/g, "")
    .replace(/\s*\|\s*.*$/, "")
    .trim();
}

function isGenericHeading(value: string): boolean {
  const normalized = normalizeHeading(value);
  return [
    "abstract",
    "summary",
    "introduction",
    "overview",
    "table of contents",
    "proposal",
    "graduation project",
    "project proposal",
    "项目摘要",
    "摘要",
    "目录",
  ].includes(normalized);
}

function cleanAbstract(value: string | null): string | null {
  if (!value) return null;

  const cleaned = value
    .replace(/^[-*•]\s+/gm, "")
    .replace(/\s+/g, " ")
    .trim();

  if (cleaned.length < 40) return null;
  return truncate(cleaned, 1000);
}

function extractOpeningParagraphs(text: string): string {
  const paragraphs = text
    .split(/\n{2,}/)
    .map((paragraph) => paragraph.replace(/\s+/g, " ").trim())
    .filter(
      (paragraph) =>
        paragraph.length >= 80 &&
        !parseHeadingLine(paragraph)?.key &&
        !META_LABEL_PATTERN.test(paragraph),
    );

  if (paragraphs.length === 0) return "";
  return truncate(paragraphs.slice(0, 2).join(" "), 900);
}

function extractTechStack(sectionBody: string | null, fullText: string): string[] {
  const items: string[] = [];

  if (sectionBody) {
    const candidates = sectionBody
      .split(/\n|,|;|\||·|•/)
      .flatMap((entry) => entry.split(/\s+(?:and|&)\s+/i))
      .map((entry) =>
        entry
          .replace(/^\s*(?:[-*•]|\d+[.)])\s*/, "")
          .replace(/\.$/, "")
          .trim(),
      );

    for (const candidate of candidates) {
      if (
        candidate.length >= 2 &&
        candidate.length <= 42 &&
        !/^(?:and|etc|other|various|tools?)$/i.test(candidate) &&
        !/[.!?。！？]$/.test(candidate)
      ) {
        items.push(candidate);
      }
    }
  }

  const detected = TECH_LEXICON.filter((technology) => {
    const escaped = technology.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    return new RegExp(`(^|[^A-Za-z0-9])${escaped}([^A-Za-z0-9]|$)`, "i").test(fullText);
  });

  const seen = new Set<string>();
  return [...items, ...detected]
    .filter((item) => {
      const key = item.toLowerCase().replace(/\s+/g, " ");
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .slice(0, 9);
}

function extractInnovations(
  sectionBody: string | null,
  fullText: string,
): string[] {
  if (sectionBody) {
    const fromSection = splitClaims(sectionBody).slice(0, 4);
    if (fromSection.length > 0) return fromSection;
  }

  const bullets = fullText
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => /^([-*•]|\d+[.)])\s+/.test(line))
    .map((line) => line.replace(/^([-*•]|\d+[.)])\s+/, "").trim())
    .filter((line) => line.length >= 30 && line.length <= 250);

  const innovativeBullets = bullets.filter((line) =>
    /novel|first|unique|breakthrough|improve|enable|reduce|real-time|automate|optimi[sz]e|创新|首次|提升|降低|实现|突破|优化/i.test(
      line,
    ),
  );

  return (innovativeBullets.length > 0 ? innovativeBullets : bullets)
    .map((claim) => truncate(claim, 260))
    .slice(0, 4);
}

function splitClaims(value: string): string[] {
  const lines = value
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

  const hasListFormat = lines.some((line) => /^([-*•]|\d+[.)])\s+/.test(line));

  if (hasListFormat) {
    return lines
      .map((line) =>
        line.replace(/^([-*•]|\d+[.)])\s+/, "").trim(),
      )
      .filter((line) => line.length >= 20)
      .map((line) => truncate(line, 260));
  }

  return (
    value
      .replace(/\s+/g, " ")
      .match(/[^.!?。！？]+[.!?。！？]?/g)
      ?.map((sentence) => sentence.trim())
      .filter((sentence) => sentence.length >= 24)
      .map((sentence) => truncate(sentence, 260))
      .slice(0, 4) ?? []
  );
}

function detectDomain(text: string): string {
  let bestDomain = "Applied Technology";
  let bestScore = 0;

  for (const rule of DOMAIN_RULES) {
    const score = rule.patterns.reduce((total, pattern) => {
      const matches = text.match(new RegExp(pattern.source, "gi"));
      return total + (matches?.length ?? 0);
    }, 0);

    if (score > bestScore) {
      bestScore = score;
      bestDomain = rule.domain;
    }
  }

  return bestDomain;
}

function truncate(value: string, maxLength: number): string {
  if (value.length <= maxLength) return value;
  const clipped = value.slice(0, maxLength);
  const lastSpace = clipped.lastIndexOf(" ");
  return `${clipped.slice(0, lastSpace > maxLength * 0.7 ? lastSpace : maxLength).trimEnd()}…`;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}
