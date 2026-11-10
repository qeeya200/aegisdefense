import type {
  AgentAccent,
  JudgeProfile,
  JudgeStyle,
  JudgeTag,
  MentorPersonaId,
} from "@/types";

/**
 * Official, code-defined judges. They are available to every account, including
 * visitors, and are never stored in the database.
 */

export const JUDGE_STYLES: readonly JudgeStyle[] = [
  "sharp",
  "encouraging",
  "technical",
];

export const JUDGE_TAGS: readonly JudgeTag[] = [
  "security",
  "architecture",
  "pitch",
  "code",
  "research",
  "business",
];

export const JUDGE_ACCENTS: Record<JudgeStyle, AgentAccent> = {
  sharp: "magenta",
  encouraging: "emerald",
  technical: "cyan",
};

const BUILT_AT = "2026-01-01T00:00:00.000Z";

export const SYSTEM_JUDGES: readonly JudgeProfile[] = [
  {
    id: "system:strict-architect",
    creatorId: null,
    name: "Strict Architect",
    nameZh: "严苛架构师",
    avatar: "preset:steel",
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
    avatar: "preset:midnight",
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
    avatar: "preset:ocean",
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
    avatar: "preset:violet",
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
    avatar: "preset:teal",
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
  return SYSTEM_JUDGES.some((judge) => judge.id === id);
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
  return SYSTEM_JUDGES.find((judge) => judge.id === id) ?? null;
}

export function isJudgeTag(value: unknown): value is JudgeTag {
  return (
    typeof value === "string" &&
    (JUDGE_TAGS as readonly string[]).includes(value)
  );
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
