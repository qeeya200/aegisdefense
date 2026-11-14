import type {
  AgentAccent,
  JudgeProfile,
  JudgeStyle,
  JudgeTag,
  MentorPersonaId,
} from "@/types";
import type { Language, TranslationKey } from "@/lib/i18n";
import { SCENARIO_JUDGES } from "@/lib/scenario-judges";

/**
 * Official, code-defined judges. They are available to every account, including
 * visitors, and are never stored in the database.
 */

export const JUDGE_STYLES: readonly JudgeStyle[] = [
  "sharp",
  "encouraging",
  "technical",
  "socratic",
  "pragmatic",
  "empathetic",
];

export const JUDGE_TAGS: readonly JudgeTag[] = [
  "security",
  "architecture",
  "pitch",
  "code",
  "research",
  "business",
  "product",
  "design",
  "data",
  "ai",
  "devops",
  "mobile",
  "frontend",
  "backend",
  "finance",
  "legal",
  "hardware",
];

export interface JudgeTagOption {
  /** Stable identifier stored on judges. */
  value: string;
  zh: string;
  en: string;
}

/** Default bilingual tag labels; admins can extend or replace them. */
export const DEFAULT_JUDGE_TAG_OPTIONS: readonly JudgeTagOption[] = [
  { value: "security", zh: "安全", en: "Security" },
  { value: "architecture", zh: "架构", en: "Architecture" },
  { value: "pitch", zh: "路演", en: "Pitch" },
  { value: "code", zh: "代码", en: "Code" },
  { value: "research", zh: "研究", en: "Research" },
  { value: "business", zh: "商业", en: "Business" },
  { value: "product", zh: "产品", en: "Product" },
  { value: "design", zh: "设计", en: "Design" },
  { value: "data", zh: "数据", en: "Data" },
  { value: "ai", zh: "人工智能", en: "AI" },
  { value: "devops", zh: "运维部署", en: "DevOps" },
  { value: "mobile", zh: "移动端", en: "Mobile" },
  { value: "frontend", zh: "前端", en: "Frontend" },
  { value: "backend", zh: "后端", en: "Backend" },
  { value: "finance", zh: "金融", en: "Finance" },
  { value: "legal", zh: "合规法务", en: "Legal" },
  { value: "hardware", zh: "硬件", en: "Hardware" },
];

export const JUDGE_STYLE_KEYS: Record<JudgeStyle, TranslationKey> = {
  sharp: "judges.styles.sharp",
  encouraging: "judges.styles.encouraging",
  technical: "judges.styles.technical",
  socratic: "judges.styles.socratic",
  pragmatic: "judges.styles.pragmatic",
  empathetic: "judges.styles.empathetic",
};

export const JUDGE_TAG_KEYS: Record<string, TranslationKey> = {
  security: "judges.tags.security",
  architecture: "judges.tags.architecture",
  pitch: "judges.tags.pitch",
  code: "judges.tags.code",
  research: "judges.tags.research",
  business: "judges.tags.business",
  product: "judges.tags.product",
  design: "judges.tags.design",
  data: "judges.tags.data",
  ai: "judges.tags.ai",
  devops: "judges.tags.devops",
  mobile: "judges.tags.mobile",
  frontend: "judges.tags.frontend",
  backend: "judges.tags.backend",
  finance: "judges.tags.finance",
  legal: "judges.tags.legal",
  hardware: "judges.tags.hardware",
};

export function judgeTagLabel(
  tag: JudgeTag,
  t: (key: TranslationKey) => string,
): string {
  const key = JUDGE_TAG_KEYS[tag];
  return key ? t(key) : tag;
}

/** Resolve a tag label from admin configuration, falling back to i18n keys. */
export function judgeTagDisplayLabel(
  tag: JudgeTag,
  options: readonly JudgeTagOption[],
  language: Language,
  t: (key: TranslationKey) => string,
): string {
  const option = options.find((entry) => entry.value === tag);
  if (option) {
    const label = language === "en" ? option.en : option.zh;
    if (label) return label;
  }
  return judgeTagLabel(tag, t);
}

/** All selected styles, falling back to the legacy single `style` value. */
export function judgeStyles(
  judge: Pick<JudgeProfile, "style" | "styles">,
): JudgeStyle[] {
  const selected = (judge.styles ?? []).filter(isJudgeStyle);
  if (selected.length > 0) return selected;
  return isJudgeStyle(judge.style) ? [judge.style] : ["sharp"];
}

export const JUDGE_ACCENTS: Record<JudgeStyle, AgentAccent> = {
  sharp: "magenta",
  encouraging: "emerald",
  technical: "cyan",
  socratic: "violet",
  pragmatic: "amber",
  empathetic: "emerald",
};

const BUILT_AT = "2026-01-01T00:00:00.000Z";

export const SYSTEM_JUDGES: readonly JudgeProfile[] = [
  {
    id: "system:strict-architect",
    creatorId: null,
    name: "Strict Architect",
    nameZh: "严苛架构师",
    avatar: "/ra.png",
    bio: "Interrogates architecture boundaries, performance ceilings, and what happens when a node dies mid-commit.",
    bioZh: "专攻架构边界、性能上限，以及节点中途宕机时的真实表现。",
    tags: ["architecture", "code"],
    aggressiveness: 5,
    style: "technical",
    criteria:
      "Architecture, data flow, consistency, latency budgets, memory and concurrency safety, and failure recovery.",
    focusMetrics: "P99 latency, throughput, memory growth, recovery time",
    testTriggers: "Scaling claims, SLA promises, architecture diagrams",
    isSystem: true,
    isShared: true,
    knowledgeBaseId: null,
    fileCount: 0,
    usageCount: 128,
    accent: "cyan",
    createdAt: BUILT_AT,
    updatedAt: BUILT_AT,
  },
  {
    id: "system:security-auditor",
    creatorId: null,
    name: "Security Auditor",
    nameZh: "安全审计官",
    avatar: "/sa.png",
    bio: "Maps threat surfaces, data-handling risk, misuse paths, and the compliance gaps behind friendly demos.",
    bioZh: "梳理攻击面、数据风险、滥用路径，以及演示背后被忽略的合规缺口。",
    tags: ["security", "code"],
    aggressiveness: 5,
    style: "sharp",
    criteria:
      "Authentication, authorization, secret handling, input trust boundaries, abuse cases, and regulatory exposure.",
    focusMetrics: "Attack surface, privilege boundaries, data retention, audit coverage",
    testTriggers: "Login flows, admin actions, file uploads, third-party integrations",
    isSystem: true,
    isShared: true,
    knowledgeBaseId: null,
    fileCount: 0,
    usageCount: 96,
    accent: "magenta",
    createdAt: BUILT_AT,
    updatedAt: BUILT_AT,
  },
  {
    id: "system:business-value",
    creatorId: null,
    name: "Business Value Analyst",
    nameZh: "商业价值分析师",
    avatar: "/ba.png",
    bio: "Turns vague value claims into a concrete customer, a price, and a reason to switch this quarter.",
    bioZh: "把模糊的价值主张拆成具体客户、具体价格和本季度更换的理由。",
    tags: ["pitch", "business"],
    aggressiveness: 4,
    style: "sharp",
    criteria:
      "User pain, willingness to pay, MVP closure, retention, acquisition cost, and go-to-market realism.",
    focusMetrics: "Paying users, conversion, retention, unit economics",
    testTriggers: "Market size claims, launch plans, pricing slides",
    isSystem: true,
    isShared: true,
    knowledgeBaseId: null,
    fileCount: 0,
    usageCount: 84,
    accent: "amber",
    createdAt: BUILT_AT,
    updatedAt: BUILT_AT,
  },
  {
    id: "system:methodology-professor",
    creatorId: null,
    name: "Methodology Professor",
    nameZh: "方法论教授",
    avatar: "/mp.png",
    bio: "Separates a demo from a contribution, then asks which claim the evidence actually establishes.",
    bioZh: "区分演示与真正贡献，并追问证据究竟支撑了哪一条结论。",
    tags: ["research"],
    aggressiveness: 4,
    style: "technical",
    criteria:
      "Novelty against prior art, falsifiable questions, baselines, validity, and logical consistency.",
    focusMetrics: "Baselines, ablations, sample size, reproducibility",
    testTriggers: "Novelty claims, experiment sections, comparison tables",
    isSystem: true,
    isShared: true,
    knowledgeBaseId: null,
    fileCount: 0,
    usageCount: 63,
    accent: "violet",
    createdAt: BUILT_AT,
    updatedAt: BUILT_AT,
  },
  {
    id: "system:code-reviewer",
    creatorId: null,
    name: "Code Reviewer",
    nameZh: "代码审查官",
    avatar: "/cr.png",
    bio: "Reads the repository like production code: tests, coupling, hidden state, and the next bug waiting to happen.",
    bioZh: "像读生产代码一样审视仓库：测试、耦合、隐藏状态，以及下一个潜伏缺陷。",
    tags: ["code", "architecture"],
    aggressiveness: 3,
    style: "technical",
    criteria:
      "Maintainability, test coverage, error handling, API contracts, coupling, and observability.",
    focusMetrics: "Cyclomatic complexity, coverage, incident rate, review latency",
    testTriggers: "Code walkthroughs, refactor plans, quality claims",
    isSystem: true,
    isShared: true,
    knowledgeBaseId: null,
    fileCount: 0,
    usageCount: 57,
    accent: "emerald",
    createdAt: BUILT_AT,
    updatedAt: BUILT_AT,
  },
];

export function isSystemJudge(id: string): boolean {
  return (
    SYSTEM_JUDGES.some((judge) => judge.id === id) ||
    SCENARIO_JUDGES.some((judge) => judge.id === id)
  );
}

/** Transport persona slot used for dimensions and legacy attribution. */
export function judgePersonaId(judge: JudgeProfile): MentorPersonaId {
  if (judge.tags.includes("business") || judge.tags.includes("pitch")) {
    return "product";
  }
  if (judge.tags.includes("research")) return "academic";
  return "tech-geek";
}

export function getSystemJudge(id: string): JudgeProfile | null {
  return (
    SYSTEM_JUDGES.find((judge) => judge.id === id) ??
    SCENARIO_JUDGES.find((judge) => judge.id === id) ??
    null
  );
}

export function isJudgeTag(value: unknown): value is JudgeTag {
  if (typeof value !== "string") return false;
  const tag = value.trim();
  return tag.length > 0 && tag.length <= 24;
}

export function isJudgeStyle(value: unknown): value is JudgeStyle {
  return (
    typeof value === "string" &&
    (JUDGE_STYLES as readonly string[]).includes(value)
  );
}

export function judgeName(
  judge: Pick<JudgeProfile, "name" | "nameZh">,
  language: "en" | "cn",
): string {
  return language === "cn" && judge.nameZh ? judge.nameZh : judge.name;
}

export function judgeBio(
  judge: Pick<JudgeProfile, "bio" | "bioZh">,
  language: "en" | "cn",
): string {
  return language === "cn" && judge.bioZh ? judge.bioZh : judge.bio;
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * Removes a leading speaker tag such as "[Security Auditor]" or
 * "[安全审计官 · 安全方向]" that some models mimic from annotated history.
 */
export function stripJudgeSpeakerTag(
  content: string,
  judge: Pick<JudgeProfile, "name" | "nameZh"> | null,
): string {
  if (!judge) return content;
  const names = [judge.name, judge.nameZh]
    .filter((name): name is string => Boolean(name && name.trim()))
    .map((name) => escapeRegExp(name.trim()));
  if (names.length === 0) return content;

  const pattern = new RegExp(
    `^\\s*(?:\\[\\s*(?:${names.join("|")})[^\\]]*\\]|(?:${names.join("|")})\\s*[:：])\\s*`,
    "i",
  );
  return content.replace(pattern, "");
}
