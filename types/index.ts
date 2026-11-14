export type DocumentKind = "pdf" | "markdown" | "text";

export type DocumentSource = "file" | "paste";

export type ProjectStatus = "draft" | "indexed" | "in-defense" | "evaluated";

/**
 * Inline image payload shared by the chat composer and the report transcript.
 * Stored as a data URL so sessions stay browser-local and the defense uplink
 * never needs a separate object store.
 */
export interface ChatImageAttachment {
  id: string;
  dataUrl: string;
  mimeType: string;
  name?: string;
  width?: number;
  height?: number;
}

export type AccountRole = "user" | "admin";

export type OnlineStatus = "online" | "away" | "offline";

export interface AccountUser {
  id: string;
  phone: string;
  nickname: string | null;
  role: AccountRole;
  avatar?: string | null;
  status?: OnlineStatus;
  lastSeenAt?: string | null;
  createdAt: string;
  lastLoginAt: string | null;
}

export interface GuestQuota {
  turnsUsed: number;
  limit: number;
}

export interface AuthLimits {
  /** Minimum transcript characters required before a report can be compiled. */
  minDialogueChars: number;
}

export interface AuthState {
  authenticated: boolean;
  user: AccountUser | null;
  guest: GuestQuota;
  limits: AuthLimits;
}

/** A figure extracted from the ingested PDF, with its page text context. */
export interface DocumentFigure extends ChatImageAttachment {
  page?: number;
  context?: string;
}

export type AgentId =
  | "methodology"
  | "innovation"
  | "engineering"
  | "security"
  | "business";

export type AgentStatus = "standby" | "calibrating" | "active" | "complete";

export type AgentAccent = "cyan" | "violet" | "magenta" | "emerald" | "amber";

export interface DocumentChunk {
  id: string;
  index: number;
  content: string;
  tokenEstimate: number;
}

export interface IngestedDocument {
  id: string;
  fileName: string;
  kind: DocumentKind;
  source: DocumentSource;
  mimeType: string;
  size: number;
  pageCount: number;
  wordCount: number;
  charCount: number;
  content: string;
  chunks: DocumentChunk[];
  figures?: DocumentFigure[];
  ingestedAt: string;
}

export interface ProjectProfile {
  title: string;
  domain: string;
  techStack: string[];
  abstract: string;
  innovations: string[];
}

export interface ProjectAnalysis {
  confidence: number;
  detectedSections: string[];
  indexedAt: string;
}

export interface DefenseProject {
  id: string;
  status: ProjectStatus;
  profile: ProjectProfile;
  document: IngestedDocument;
  analysis: ProjectAnalysis;
  createdAt: string;
  updatedAt: string;
}

export interface DefenseAgent {
  id: AgentId;
  name: string;
  callsign: string;
  role: string;
  description: string;
  specialty: string;
  accent: AgentAccent;
  status: AgentStatus;
}

export interface EvaluationDimension {
  id: string;
  label: string;
  score: number;
  weight: number;
  rationale: string;
}

export type EvaluationVerdict = "pass" | "conditional" | "revise";

export interface EvaluationReport {
  id: string;
  projectId: string;
  agentId: AgentId;
  overallScore: number;
  verdict: EvaluationVerdict;
  summary: string;
  strengths: string[];
  vulnerabilities: string[];
  recommendations: string[];
  dimensions: EvaluationDimension[];
  generatedAt: string;
}

export interface DefenseSession {
  id: string;
  projectId: string;
  status: "standby" | "live" | "debrief";
  round: number;
  agents: DefenseAgent[];
  startedAt?: string;
}

/* -------------------------------------------------------------------------- */
/*  Multi-agent defense engine (server-side personas)                          */
/* -------------------------------------------------------------------------- */

export type MentorPersonaId = "tech-geek" | "academic" | "product";

export type JudgeStyle =
  | "sharp"
  | "encouraging"
  | "technical"
  | "socratic"
  | "pragmatic"
  | "empathetic";

/** A domain tag id. Custom tags are stored as free-form strings. */
export type JudgeTag = string;

export type JudgeFileStatus = "indexed" | "vectorizing" | "error";

/** Metadata safe to send to the browser (knowledge-base text stays server-side). */
export interface JudgeFileSummary {
  id: string;
  judgeId: string;
  knowledgeBaseId: string;
  title: string;
  mimeType: string;
  size: number;
  status: JudgeFileStatus;
  createdAt: string;
}

export interface JudgeProfile {
  id: string;
  creatorId: string | null;
  creatorName?: string | null;
  creatorAvatar?: string | null;
  creatorStatus?: OnlineStatus;
  name: string;
  nameZh?: string;
  avatar: string | null;
  bio: string;
  bioZh?: string;
  tags: JudgeTag[];
  aggressiveness: number;
  style: JudgeStyle;
  /** All selected defense styles; `style` mirrors the primary entry. */
  styles?: JudgeStyle[];
  criteria: string;
  focusMetrics: string;
  testTriggers: string;
  isSystem: boolean;
  isShared: boolean;
  knowledgeBaseId: string | null;
  fileCount: number;
  usageCount: number;
  accent: AgentAccent;
  createdAt: string;
  updatedAt: string;
}

export interface JudgeInput {
  name: string;
  avatar: string | null;
  bio: string;
  tags: JudgeTag[];
  aggressiveness: number;
  style: JudgeStyle;
  styles: JudgeStyle[];
  criteria: string;
  focusMetrics: string;
  testTriggers: string;
  isShared: boolean;
}

export type DefenseChatRole = "user" | "assistant";

export interface DefenseChatMessage {
  role: DefenseChatRole;
  content: string;
  agentId?: MentorPersonaId;
  judgeId?: string;
  judgeName?: string;
  attachments?: ChatImageAttachment[];
}

export interface DefenseProjectContext {
  title: string;
  domain: string;
  abstract: string;
  techStack: string[];
  innovations: string[];
  documentExcerpt?: string;
  figures?: DocumentFigure[];
}

export type ContentLanguage = "en" | "cn";

/** Session-level panel pressure, switchable mid-defense. */
export type DefensePressure = "calm" | "standard" | "relentless";

/** Defense setting the panel calibrates its criteria against. */
export type DefenseScenario =
  | "coursework"
  | "thesis"
  | "innovation"
  | "pitch"
  | "journal"
  | "custom";

export interface DefenseDeepInquiry {
  judgeId: string;
  trigger: string | null;
  /** Escalation step: 1 basic verification, 2 boundary probe, 3 scaffolding. */
  round?: number;
}

export interface DefenseRequestPayload {
  project: DefenseProjectContext;
  messages: DefenseChatMessage[];
  judgeId?: string;
  judgeIds?: string[];
  language?: ContentLanguage;
  deepInquiry?: DefenseDeepInquiry;
  pressure?: DefensePressure;
  scenario?: DefenseScenario;
}

export interface MentorPersonaProfile {
  id: MentorPersonaId;
  name: string;
  callsign: string;
  role: string;
  summary: string;
  focus: string[];
  accent: AgentAccent;
}

export interface DefenseRoomMessage {
  id: string;
  role: DefenseChatRole;
  content: string;
  agentId?: MentorPersonaId;
  judge?: JudgeProfile;
  streaming?: boolean;
  failed?: boolean;
  wrapUp?: boolean;
  at?: string;
  attachments?: ChatImageAttachment[];
}

export type DefenseRoomPhase =
  | "staged"
  | "thinking"
  | "streaming"
  | "awaiting"
  | "error";

export interface DefenseReportJudge {
  id: string;
  name: string;
  nameZh?: string | null;
  avatar?: string | null;
  style: JudgeStyle;
  personaId: MentorPersonaId;
  brief?: string;
}

export interface DefenseReportExaminer {
  agentId: MentorPersonaId;
  judgeId?: string;
  score: number;
  verdict: EvaluationVerdict;
  comment: string;
}

export type EvaluationDimensionId =
  | "technical-depth"
  | "defense-expression"
  | "innovation-rigor"
  | "practical-deployment";

export type VulnerabilitySeverity = "critical" | "high" | "medium";

export interface DefenseReportDimension {
  id: EvaluationDimensionId;
  score: number;
  weight: number;
  rationale: string;
}

export interface DefenseReportVulnerability {
  id: string;
  title: string;
  challenge: string;
  agentId?: MentorPersonaId;
  judgeId?: string;
  severity: VulnerabilitySeverity;
  dimensionId: EvaluationDimensionId;
  fix: string[];
  acceptance: string[];
}

export interface DefenseReport {
  headline: string;
  summary: string;
  overallScore: number;
  verdict: EvaluationVerdict;
  judges?: DefenseReportJudge[];
  examiners: DefenseReportExaminer[];
  dimensions: DefenseReportDimension[];
  strengths: string[];
  vulnerabilities: DefenseReportVulnerability[];
  recommendations: string[];
  rounds: number;
  model: string;
  generatedAt: string;
}
