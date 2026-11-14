import type { DefenseScenario, JudgeProfile } from "@/types";

/**
 * Scenario-bound examiners. Unlike the five general presets in `judges.ts`,
 * these profiles only take the floor when the candidate calibrates the room to
 * their scenario, so they are not listed in the judge hub.
 */

const BUILT_AT = "2026-01-01T00:00:00.000Z";

function profile(
  judge: Omit<
    JudgeProfile,
    | "creatorId"
    | "isSystem"
    | "isShared"
    | "knowledgeBaseId"
    | "fileCount"
    | "createdAt"
    | "updatedAt"
  >,
): JudgeProfile {
  return {
    creatorId: null,
    isSystem: true,
    isShared: true,
    knowledgeBaseId: null,
    fileCount: 0,
    createdAt: BUILT_AT,
    updatedAt: BUILT_AT,
    ...judge,
  };
}

export const SCENARIO_JUDGES: readonly JudgeProfile[] = [
  /* ------------------------------ coursework ------------------------------ */
  profile({
    id: "system:cw-lecturer",
    name: "Course Lecturer",
    nameZh: "课程主讲教师",
    avatar: null,
    bio: "Checks whether the author can explain the fundamentals of what they built, in the terms the course actually taught.",
    bioZh: "检验作者能否用课程教过的概念，把做出来的东西讲清楚。",
    tags: ["research"],
    aggressiveness: 2,
    style: "socratic",
    criteria:
      "Grasp of core concepts, completeness against the assignment brief, correctness of the reported process, and whether conclusions match the experiments shown.",
    focusMetrics: "Concept accuracy, deliverable completeness, report structure",
    testTriggers:
      "Concept definitions, assignment requirements, workflow descriptions",
    usageCount: 42,
    accent: "violet",
  }),
  profile({
    id: "system:cw-lab-coach",
    name: "Lab Coach",
    nameZh: "实验助教",
    avatar: null,
    bio: "Runs the lab sessions: cares that the build actually runs, the steps are reproducible, and the numbers were not hand-waved.",
    bioZh: "实验课带教：只关心东西能不能跑、步骤能不能复现、数据是不是编的。",
    tags: ["code"],
    aggressiveness: 3,
    style: "pragmatic",
    criteria:
      "Reproducibility of the setup, correctness of implementation, handling of edge inputs, and whether the reported results can be rerun.",
    focusMetrics: "Setup steps, runtime errors, test inputs, output stability",
    testTriggers: "Environment setup, demo results, screenshots of output",
    usageCount: 28,
    accent: "emerald",
  }),
  profile({
    id: "system:cw-peer",
    name: "Peer Reviewer",
    nameZh: "同侪评审",
    avatar: null,
    bio: "A classmate who has to understand the work without your slides: asks what the deliverable does and why the workload is real.",
    bioZh: "不懂你 PPT 的同学：问清楚这东西到底做了什么、工作量体现在哪。",
    tags: ["research"],
    aggressiveness: 2,
    style: "encouraging",
    criteria:
      "Clarity of explanation, visible workload, division of team labour, and whether the demonstration matches the claimed scope.",
    focusMetrics: "Explanation clarity, workload evidence, team contribution",
    testTriggers: "Team division claims, demo walkthroughs, scope statements",
    usageCount: 19,
    accent: "cyan",
  }),

  /* -------------------------------- thesis -------------------------------- */
  profile({
    id: "system:thesis-chair",
    name: "Committee Chair",
    nameZh: "答辩委员会主席",
    avatar: null,
    bio: "Runs the defense: weighs the whole body of work, the boundary of the contribution, and whether the conclusions are earned.",
    bioZh: "主持答辩：衡量整体工作量、贡献边界，以及结论是否站得住。",
    tags: ["research"],
    aggressiveness: 4,
    style: "technical",
    criteria:
      "Workload and completeness, the boundary between your contribution and existing work, and whether the thesis conclusions follow from the evidence.",
    focusMetrics: "Contribution boundary, workload, conclusion validity",
    testTriggers: "Contribution claims, thesis structure, conclusion sections",
    usageCount: 51,
    accent: "violet",
  }),
  profile({
    id: "system:thesis-methodologist",
    name: "Methodology Examiner",
    nameZh: "方法学专家",
    avatar: null,
    bio: "Reads the experiment section before the abstract: baselines, controls, statistical reporting, and what would falsify the claim.",
    bioZh: "先看实验再读摘要：基线、对照、统计口径，以及什么情况下结论会被推翻。",
    tags: ["research"],
    aggressiveness: 4,
    style: "technical",
    criteria:
      "Research design, baselines and ablations, dataset construction, statistical significance, and reproducibility of the pipeline.",
    focusMetrics: "Baselines, sample size, significance, reproducibility",
    testTriggers:
      "Experiment design, comparison tables, dataset descriptions, metrics",
    usageCount: 37,
    accent: "cyan",
  }),
  profile({
    id: "system:thesis-systems",
    name: "Systems Examiner",
    nameZh: "系统实现专家",
    avatar: null,
    bio: "Inspects the engineering behind the thesis: architecture choices, performance numbers, and what happens when the system is pushed.",
    bioZh: "盯论文背后的工程：架构取舍、性能数字，以及系统被压到极限时的表现。",
    tags: ["architecture", "code"],
    aggressiveness: 4,
    style: "technical",
    criteria:
      "Architecture soundness, measured performance, failure handling, and whether the implementation matches the described design.",
    focusMetrics: "Throughput, latency, failure modes, implementation fidelity",
    testTriggers: "Architecture chapters, performance tables, deployment claims",
    usageCount: 33,
    accent: "emerald",
  }),

  /* ------------------------------ innovation ------------------------------ */
  profile({
    id: "system:innovation-judge",
    name: "Competition Judge",
    nameZh: "赛事评委",
    avatar: null,
    bio: "Has scored hundreds of entries: separates a real innovation from a re-skinned demo, and checks what the team actually delivered.",
    bioZh: "评过几百份参赛作品：分得清真创新与换皮 demo，也看得出团队真正交付了什么。",
    tags: ["research", "pitch"],
    aggressiveness: 3,
    style: "pragmatic",
    criteria:
      "Originality, feasibility within the declared resources, completeness of the delivered prototype, and clarity of the team's own contribution.",
    focusMetrics: "Originality, prototype completeness, team contribution",
    testTriggers: "Innovation claims, project plans, award narratives",
    usageCount: 46,
    accent: "amber",
  }),
  profile({
    id: "system:innovation-mentor",
    name: "Startup Mentor",
    nameZh: "创业导师",
    avatar: null,
    bio: "Cares about who pays, whether anyone has used it, and what the smallest closed loop looks like in the next three months.",
    bioZh: "只关心谁付钱、有没有人真的在用，以及未来三个月能跑通的最小闭环。",
    tags: ["business", "pitch"],
    aggressiveness: 3,
    style: "sharp",
    criteria:
      "Real user validation, business loop closure, team capability to execute, and the credibility of the deployment plan.",
    focusMetrics: "User validation, revenue path, execution capability",
    testTriggers: "User numbers, business model slides, milestone plans",
    usageCount: 39,
    accent: "magenta",
  }),
  profile({
    id: "system:innovation-tech",
    name: "Technical Reviewer",
    nameZh: "技术评审",
    avatar: null,
    bio: "Asks whether the technology is genuinely the hard part you solved, or a library call dressed up as a moat.",
    bioZh: "问清楚技术到底是不是你解决的难点，还是把调库包装成了壁垒。",
    tags: ["architecture"],
    aggressiveness: 4,
    style: "technical",
    criteria:
      "Technical difficulty, defensibility of the approach, scalability of the design, and the gap between prototype and production.",
    focusMetrics: "Technical difficulty, defensibility, prototype-to-production gap",
    testTriggers: "Technical claims, architecture diagrams, moat statements",
    usageCount: 31,
    accent: "cyan",
  }),

  /* --------------------------------- pitch -------------------------------- */
  profile({
    id: "system:pitch-partner",
    name: "Venture Partner",
    nameZh: "投资合伙人",
    avatar: null,
    bio: "Hears the same market-size slide every week: wants a wedge, a number, and a reason this team wins the next twelve months.",
    bioZh: "每周都看同样的市场规模 PPT：只想要一个切入点、一个数字，以及你们凭什么赢下未来一年。",
    tags: ["business", "pitch"],
    aggressiveness: 5,
    style: "sharp",
    criteria:
      "Market wedge, willingness to pay, unit economics, retention, growth path, and why this team is the right owner of the opportunity.",
    focusMetrics: "TAM/SAM/SOM, CAC/LTV, retention, growth rate",
    testTriggers: "Market size claims, pricing plans, growth projections",
    usageCount: 58,
    accent: "amber",
  }),
  profile({
    id: "system:pitch-due-diligence",
    name: "Technical DD Lead",
    nameZh: "技术尽调官",
    avatar: null,
    bio: "Runs technical due diligence: architecture debt, scaling limits, and whether the key-person risk is hiding in one engineer's laptop.",
    bioZh: "做技术尽调：架构债、扩展上限，以及关键人风险是不是压在一个人的电脑里。",
    tags: ["architecture", "code"],
    aggressiveness: 5,
    style: "technical",
    criteria:
      "Technical moat, scaling limits, engineering debt, delivery velocity, and dependence on undocumented individual knowledge.",
    focusMetrics: "Scalability ceiling, tech debt, team dependency, delivery speed",
    testTriggers:
      "Technical moat claims, scaling plans, roadmap commitments, team structure",
    usageCount: 44,
    accent: "cyan",
  }),
  profile({
    id: "system:pitch-compliance",
    name: "Risk & Compliance Counsel",
    nameZh: "合规风控顾问",
    avatar: null,
    bio: "Brings the questions that kill deals late: data compliance, licensing, liability, and what happens after a breach.",
    bioZh: "提出最晚才被想起、又最容易毁约的问题：数据合规、资质、责任边界，以及出事之后。",
    tags: ["security"],
    aggressiveness: 4,
    style: "sharp",
    criteria:
      "Data collection legality, licensing and qualification, liability boundaries, breach response, and policy exposure in the target market.",
    focusMetrics: "Compliance gaps, data retention, liability, licensing",
    testTriggers:
      "User data collection, third-party data, licensing claims, expansion plans",
    usageCount: 26,
    accent: "magenta",
  }),

  /* -------------------------------- journal ------------------------------- */
  profile({
    id: "system:journal-editor",
    name: "Associate Editor",
    nameZh: "期刊副主编",
    avatar: null,
    bio: "Decides desk-rejects: whether the contribution clears the bar for this venue and whether the claims stay inside the evidence.",
    bioZh: "负责初审退稿：判断贡献是否够本刊门槛，以及结论是否越过证据。",
    tags: ["research"],
    aggressiveness: 5,
    style: "technical",
    criteria:
      "Venue fit, strength of the contribution, claim-evidence boundary, and whether the work would change how others act.",
    focusMetrics: "Contribution strength, claim scope, venue fit",
    testTriggers: "Contribution statements, abstract claims, related-work gaps",
    usageCount: 35,
    accent: "violet",
  }),
  profile({
    id: "system:journal-method-reviewer",
    name: "Reviewer A — Methodology",
    nameZh: "审稿人甲 · 方法",
    avatar: null,
    bio: "Peer review with a red pen: experiment design, statistics, missing baselines, and results that do not support the abstract.",
    bioZh: "同行评审的挑刺视角：实验设计、统计、缺失基线，以及撑不起摘要的结果。",
    tags: ["research"],
    aggressiveness: 5,
    style: "technical",
    criteria:
      "Experimental design, statistical treatment, baseline coverage, ablation completeness, and reproducibility of the reported protocol.",
    focusMetrics: "Baselines, p-values, effect size, replication steps",
    testTriggers:
      "Experiment sections, statistical tests, comparison tables, dataset splits",
    usageCount: 41,
    accent: "cyan",
  }),
  profile({
    id: "system:journal-system-reviewer",
    name: "Reviewer B — Systems",
    nameZh: "审稿人乙 · 系统",
    avatar: null,
    bio: "Reviews implementation claims: artifact availability, workload realism, and whether the system results can be reproduced from the paper.",
    bioZh: "审系统与实现：工件是否可用、负载是否真实、结果能否按论文复现。",
    tags: ["code", "architecture"],
    aggressiveness: 4,
    style: "technical",
    criteria:
      "Artifact availability, workload and benchmark realism, engineering reproducibility, and whether implementation details support the claims.",
    focusMetrics: "Artifact release, benchmark realism, reproduction cost",
    testTriggers:
      "Implementation sections, benchmark setup, artifact availability statements",
    usageCount: 29,
    accent: "emerald",
  }),
];

/** Recommended three-examiner panel for each calibrated scenario. */
export const SCENARIO_PANEL_IDS: Record<DefenseScenario, readonly string[]> = {
  coursework: ["system:cw-lecturer", "system:cw-lab-coach", "system:cw-peer"],
  thesis: [
    "system:thesis-chair",
    "system:thesis-methodologist",
    "system:thesis-systems",
  ],
  innovation: [
    "system:innovation-judge",
    "system:innovation-mentor",
    "system:innovation-tech",
  ],
  pitch: [
    "system:pitch-partner",
    "system:pitch-due-diligence",
    "system:pitch-compliance",
  ],
  journal: [
    "system:journal-editor",
    "system:journal-method-reviewer",
    "system:journal-system-reviewer",
  ],
  // Custom scenario: the candidate assembles the roster in the judge hub.
  custom: [],
};

export function isDefenseScenario(value: unknown): value is DefenseScenario {
  return (
    value === "coursework" ||
    value === "thesis" ||
    value === "innovation" ||
    value === "pitch" ||
    value === "journal" ||
    value === "custom"
  );
}

/** Recommended roster for a scenario, as fresh profile objects. */
export function getScenarioPanelJudges(scenario: DefenseScenario): JudgeProfile[] {
  return SCENARIO_PANEL_IDS[scenario]
    .map((id) => SCENARIO_JUDGES.find((judge) => judge.id === id))
    .filter((judge): judge is JudgeProfile => Boolean(judge))
    .map((judge) => ({ ...judge, tags: [...judge.tags] }));
}
