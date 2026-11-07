"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowUpRight,
  CheckCircle2,
  FileSearch,
  Gauge,
  Layers,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Target,
  Wrench,
} from "lucide-react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { CyberCard } from "@/components/CyberCard";
import { PERSONA_ICONS } from "@/components/studio/persona-visuals";
import { Badge, type BadgeTone } from "@/components/ui/Badge";
import { buttonVariants } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { UserAvatar } from "@/components/ui/UserAvatar";
import { ACCENT_STYLES } from "@/lib/agents";
import { HISTORY_REPORT_LOADED_EVENT } from "@/lib/history";
import type { TranslationKey } from "@/lib/i18n";
import { PERSONA_ORDER, PERSONA_PROFILES } from "@/lib/personas";
import {
  REPORT_DIMENSIONS,
  REPORT_DIMENSION_ORDER,
  SEVERITY_ORDER,
} from "@/lib/report-dimensions";
import { VERDICT_META } from "@/lib/report-verdict";
import {
  loadDefenseReport,
  type StoredDefenseReport,
} from "@/lib/report-session";
import { cn } from "@/lib/utils";
import type {
  DefenseReportJudge,
  DefenseReportVulnerability,
  EvaluationDimensionId,
  JudgeStyle,
  MentorPersonaId,
  VulnerabilitySeverity,
} from "@/types";
import { EvaluationRadar } from "./EvaluationRadar";
import { DefenseTranscriptReview } from "./DefenseTranscriptReview";
import { FixPromptButton } from "./FixPromptButton";
import { ReportAnalytics } from "./ReportAnalytics";
import { ScoreDial } from "./ScoreDial";

const STYLE_KEYS: Record<JudgeStyle, TranslationKey> = {
  sharp: "judges.styles.sharp",
  encouraging: "judges.styles.encouraging",
  technical: "judges.styles.technical",
};

const SEVERITY_TONE: Record<VulnerabilitySeverity, BadgeTone> = {
  critical: "amber",
  high: "cyan",
  medium: "neutral",
};

const DIMENSION_TONE: Record<EvaluationDimensionId, BadgeTone> = {
  "technical-depth": "cyan",
  "defense-expression": "violet",
  "innovation-rigor": "emerald",
  "practical-deployment": "amber",
};

function formatTimestamp(value: string, locale: string): string | null {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return new Intl.DateTimeFormat(locale, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

function Panel({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return <CyberCard className={className}>{children}</CyberCard>;
}

function SectionHeading({
  icon: Icon,
  title,
  note,
}: {
  icon: typeof Target;
  title: string;
  note?: string;
}) {
  return (
    <div className="flex flex-wrap items-center gap-2.5">
      <span className="grid h-7 w-7 place-items-center rounded border border-cyan-400/20 bg-cyan-400/[0.06]">
        <Icon className="h-3.5 w-3.5 text-cyan-300/80" strokeWidth={1.5} />
      </span>
      <h2 className="font-mono text-[10px] uppercase tracking-[0.2em] text-slate-300">
        {title}
      </h2>
      {note ? (
        <span className="font-mono text-[8px] uppercase tracking-[0.14em] text-slate-600">
          {note}
        </span>
      ) : null}
      <span className="h-px flex-1 bg-gradient-to-r from-white/[0.09] to-transparent" />
    </div>
  );
}

export function ReportWorkspace() {
  const { language, dictionary, t } = useLanguage();
  const [stored, setStored] = useState<StoredDefenseReport | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setStored(loadDefenseReport());
    setLoaded(true);
  }, []);

  useEffect(() => {
    const handleLoaded = () => setStored(loadDefenseReport());
    window.addEventListener(HISTORY_REPORT_LOADED_EVENT, handleLoaded);

    return () =>
      window.removeEventListener(HISTORY_REPORT_LOADED_EVENT, handleLoaded);
  }, []);

  const dateLocale = language === "cn" ? "zh-CN" : "en-GB";

  const headlineRef = useRef<HTMLHeadingElement>(null);
  const [headlineWaveWidth, setHeadlineWaveWidth] = useState(0);
  const headline = stored?.report.headline;

  useEffect(() => {
    if (!headline) return;

    const measure = () => {
      const node = headlineRef.current;
      if (!node) return;

      const range = document.createRange();
      range.selectNodeContents(node);
      const lines = Array.from(range.getClientRects());
      const lastLine = lines[lines.length - 1];

      setHeadlineWaveWidth(
        Math.round(lastLine?.width || node.getBoundingClientRect().width),
      );
    };

    measure();
    const observer = new ResizeObserver(measure);
    if (headlineRef.current) observer.observe(headlineRef.current);
    void document.fonts?.ready.then(measure).catch(() => undefined);

    return () => observer.disconnect();
  }, [headline]);

  if (!loaded) {
    return (
      <div className="space-y-4" role="status" aria-live="polite">
        <div className="flex items-center gap-2 px-1 font-mono text-[9px] uppercase tracking-[0.18em] text-slate-500">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-cyan-300" />
          {t("report.loading")}
        </div>
        <div className="h-48 animate-pulse rounded-xl border border-line/60 bg-elevated/40" />
        <div className="h-80 animate-pulse rounded-xl border border-line/60 bg-elevated/40" />
      </div>
    );
  }

  if (!stored) {
    return (
      <EmptyState
        className="animate-fade-up"
        icon={<FileSearch className="h-7 w-7" strokeWidth={1.5} />}
        title={t("report.empty.title")}
        description={t("report.empty.description")}
      >
        <Link
          href="/studio"
          className={buttonVariants({ variant: "primary", size: "sm" })}
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          {t("report.empty.defenseRoom")}
        </Link>
        <Link
          href="/upload"
          className={buttonVariants({ variant: "outline", size: "sm" })}
        >
          {t("report.empty.newDossier")}
          <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
      </EmptyState>
    );
  }

  const { report, project } = stored;
  const verdict = VERDICT_META[report.verdict];
  const verdictCopy = dictionary.verdict[report.verdict];
  const severityCounts = SEVERITY_ORDER.map((severity) => ({
    severity,
    count: report.vulnerabilities.filter(
      (item) => item.severity === severity,
    ).length,
  }));
  const generatedAt =
    formatTimestamp(report.generatedAt, dateLocale) ??
    t("report.dateUnknown");

  return (
    <div className="space-y-5">
      <Panel className="animate-fade-up">
        <div className="grid gap-6 p-5 sm:p-6 lg:grid-cols-[1.45fr_auto]">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone={verdict.tone}>
                {verdictCopy.label}
              </Badge>
            </div>

            <div className="relative mt-3 w-fit max-w-full">
              <h2
                ref={headlineRef}
                className="relative z-10 max-w-full text-balance text-[1.55rem] font-semibold leading-snug tracking-[-0.03em] text-white sm:text-[1.8rem]"
              >
                {report.headline}
              </h2>
              <svg
                aria-hidden="true"
                viewBox="0 0 160 10"
                preserveAspectRatio="none"
                className="pointer-events-none absolute bottom-1 left-0 z-0 block h-2.5 max-w-full text-[#2563eb]/45 dark:text-blue-400/45"
                style={{
                  width: headlineWaveWidth || "100%",
                  visibility: headlineWaveWidth ? "visible" : "hidden",
                }}
              >
                <path
                  d="M2 6 Q 12 3.5 22 6 T 42 6 T 62 6 T 82 6 T 102 6 T 122 6 T 142 6 T 158 6"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
              </svg>
            </div>
            <p className="mt-3 max-w-3xl text-[12.5px] leading-6 text-slate-400">
              {report.summary}
            </p>

            <div className="mt-5 grid gap-4 border-t border-line/60 pt-4 sm:grid-cols-[minmax(0,1.5fr)_minmax(0,0.7fr)_minmax(0,1fr)] sm:gap-0">
              <div className="min-w-0 sm:pr-5">
                <p className="font-mono text-[8px] uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
                  {t("report.summary.project")}
                </p>
                <p
                  title={project.title}
                  className="mt-1.5 truncate font-mono text-[11px] uppercase tracking-[0.08em] text-slate-200"
                >
                  {project.title}
                </p>
              </div>

              <div className="min-w-0 sm:border-l sm:border-line/60 sm:px-5">
                <p className="font-mono text-[8px] uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
                  {t("report.summary.domain")}
                </p>
                <p className="mt-1.5 truncate font-mono text-[11px] uppercase tracking-[0.08em] text-slate-200">
                  {project.domain}
                </p>
              </div>

              <div className="min-w-0 sm:border-l sm:border-line/60 sm:pl-5">
                <p className="font-mono text-[8px] uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
                  {t("report.summary.stack")}
                </p>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {project.techStack.length > 0 ? (
                    project.techStack.slice(0, 5).map((item) => (
                      <Badge
                        key={item}
                        tone="plain"
                        size="tag"
                        className="border border-line/60"
                      >
                        {item}
                      </Badge>
                    ))
                  ) : (
                    <span className="font-mono text-[11px] text-slate-500">
                      —
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-col items-center justify-center gap-3 border-t border-line/60 pt-5 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
            <ScoreDial score={report.overallScore} hex={verdict.hex} size={164} />
            <div className="text-center">
              <p className="font-mono text-[8px] uppercase tracking-[0.2em] text-slate-500">
                {t("report.summary.committeeScore")}
              </p>
            </div>
          </div>
        </div>
      </Panel>

      <div className="grid gap-5 xl:grid-cols-[1.02fr_0.98fr]">
        <Panel className="animate-fade-up animate-delay-100">
          <div className="border-b border-line/60 px-5 py-4">
            <SectionHeading
              icon={Gauge}
              title={t("report.evaluation.title")}
              note={t("report.evaluation.note")}
            />
          </div>
          <div className="px-3 pb-4 pt-2">
            <EvaluationRadar
              dimensions={report.dimensions}
              overallScore={report.overallScore}
            />
            <div className="mx-1 grid grid-cols-2 gap-2 border-t border-line/60 pt-3">
              {REPORT_DIMENSION_ORDER.map((id) => {
                const meta = REPORT_DIMENSIONS[id];
                const dimension = report.dimensions.find(
                  (item) => item.id === id,
                );

                return (
                  <div
                    key={id}
                    className="flex items-center gap-2 rounded border border-line/60 bg-elevated/45 px-2 py-1.5"
                  >
                    <span
                      className="h-1.5 w-1.5 shrink-0 rounded-full"
                      style={{
                        backgroundColor: meta.hex,
                        boxShadow: "0 0 8px rgba(34,211,238,0.45)",
                      }}
                    />
                    <span className="min-w-0 truncate font-mono text-[8px] uppercase tracking-[0.1em] text-slate-400">
                      {dictionary.dimensions[id].label}
                    </span>
                    <span className="ml-auto font-mono text-[10px] font-semibold tabular-nums text-slate-300">
                      {dimension?.score ?? 0}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </Panel>

        <Panel className="animate-fade-up animate-delay-200">
          <div className="border-b border-line/60 px-5 py-4">
            <SectionHeading
              icon={Layers}
              title={t("report.breakdown.title")}
              note={t("report.breakdown.note")}
            />
          </div>
          <div className="space-y-4 px-5 py-4">
            {REPORT_DIMENSION_ORDER.map((id) => {
              const meta = REPORT_DIMENSIONS[id];
              const dimension = report.dimensions.find(
                (item) => item.id === id,
              );
              const score = dimension?.score ?? 0;

              return (
                <div key={id}>
                  <div className="flex items-baseline justify-between gap-3">
                    <div className="flex min-w-0 items-baseline gap-2">
                      <span className="truncate text-[12px] font-medium text-slate-200">
                        {dictionary.dimensions[id].label}
                      </span>
                    </div>
                    <span className="shrink-0 font-mono text-[10px] tabular-nums text-slate-500">
                      <span style={{ color: meta.hex }}>{score}</span>
                      <span className="ml-1 text-slate-700">
                        · {Math.round(meta.weight * 100)}%{" "}
                        {t("report.breakdown.weight")}
                      </span>
                    </span>
                  </div>
                  <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-line/60">
                    <span
                      className="block h-full rounded-full transition-[width] duration-700"
                      style={{
                        width: `${Math.max(2, score)}%`,
                        background: `linear-gradient(90deg, color-mix(in srgb, ${meta.hex} 34%, transparent), ${meta.hex})`,
                        boxShadow: "0 0 10px rgba(34,211,238,0.3)",
                      }}
                    />
                  </div>
                  <p className="mt-1.5 text-[10.5px] leading-[1.6] text-slate-600">
                    {dimension?.rationale ?? dictionary.dimensions[id].summary}
                  </p>
                </div>
              );
            })}
          </div>
        </Panel>
      </div>

      <ReportAnalytics
        report={report}
        transcript={stored.transcript ?? []}
      />

      <section className="animate-fade-up animate-delay-200">
        <div className="mb-3 flex flex-wrap items-center gap-2.5">
          <span className="grid h-7 w-7 place-items-center rounded border border-fuchsia-400/20 bg-fuchsia-400/[0.06]">
            <ShieldAlert
              className="h-3.5 w-3.5 text-fuchsia-300/80"
              strokeWidth={1.5}
            />
          </span>
          <h2 className="font-mono text-[10px] uppercase tracking-[0.2em] text-slate-300">
            {t("report.vulnerabilities.title")}
          </h2>
          <span className="font-mono text-[8px] uppercase tracking-[0.14em] text-slate-600">
            {t("report.vulnerabilities.note")}
          </span>
          <span className="h-px flex-1 bg-gradient-to-r from-white/[0.09] to-transparent" />
          <div className="flex items-center gap-2">
            {severityCounts.map(({ severity, count }) => (
              <Badge key={severity} tone={SEVERITY_TONE[severity]} size="xs">
                {dictionary.severity[severity].label} {count}
              </Badge>
            ))}
          </div>
        </div>

        <div className="grid gap-5 lg:grid-cols-3">
          {report.judges && report.judges.length > 0
            ? report.judges.map((judge) => (
                <JudgeColumn
                  key={judge.id}
                  judge={judge}
                  vulnerabilities={report.vulnerabilities.filter(
                    (item) => item.judgeId === judge.id,
                  )}
                  report={report}
                  project={project}
                />
              ))
            : PERSONA_ORDER.map((agentId) => (
                <AgentColumn
                  key={agentId}
                  agentId={agentId}
                  vulnerabilities={report.vulnerabilities.filter(
                    (item) => item.agentId === agentId,
                  )}
                  report={report}
                  project={project}
                />
              ))}
        </div>
      </section>

      <div className="grid gap-5 lg:grid-cols-2">
        <Panel className="animate-fade-up animate-delay-300">
          <div className="border-b border-emerald-400/15 px-5 py-4">
            <SectionHeading
              icon={Sparkles}
              title={t("report.strengths.title")}
              note={`${report.strengths.length} ${t("report.strengths.note")}`}
            />
          </div>
          <div className="px-5 py-4">
            {report.strengths.length === 0 ? (
              <p className="text-[11px] leading-6 text-slate-600">
                {t("report.strengths.empty")}
              </p>
            ) : (
              <ul className="space-y-2.5">
                {report.strengths.map((item, index) => (
                  <li key={`strength-${index}`} className="flex gap-2.5">
                    <CheckCircle2
                      className="mt-[2px] h-3.5 w-3.5 shrink-0 text-emerald-300/70"
                      strokeWidth={1.6}
                    />
                    <span className="text-[11px] leading-[1.65] text-slate-400">
                      {item}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </Panel>

        <Panel className="animate-fade-up animate-delay-300">
          <div className="border-b border-cyan-400/15 px-5 py-4">
            <SectionHeading
              icon={Wrench}
              title={t("report.actions.title")}
              note={`${report.recommendations.length} ${t("report.actions.note")}`}
            />
          </div>
          <div className="px-5 py-4">
            {report.recommendations.length === 0 ? (
              <p className="text-[11px] leading-6 text-slate-600">
                {t("report.actions.empty")}
              </p>
            ) : (
              <ol className="space-y-2.5">
                {report.recommendations.map((item, index) => (
                  <li key={`action-${index}`} className="flex gap-2.5">
                    <span className="mt-[1px] grid h-4 w-4 shrink-0 place-items-center rounded-sm bg-cyan-400 font-mono text-[8px] leading-none text-[#ffffff] dark:bg-cyan-300/80 dark:text-overlay">
                      {index + 1}
                    </span>
                    <span className="text-[11px] leading-[1.65] text-slate-400">
                      {item}
                    </span>
                  </li>
                ))}
              </ol>
            )}
          </div>
        </Panel>
      </div>

      <DefenseTranscriptReview transcript={stored.transcript} />

      <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-line/60 px-1 pt-4 font-mono text-[8px] uppercase tracking-[0.14em] text-slate-700">
        <span className="flex flex-wrap items-center gap-3">
          <span className="flex items-center gap-1.5 text-emerald-300/50">
            <ShieldCheck className="h-3 w-3" strokeWidth={1.6} />
            {t("report.footer.sessionLocal")}
          </span>
        </span>
        <span>
          {t("report.footer.generated")} {generatedAt}
        </span>
      </footer>
    </div>
  );
}

function JudgeColumn({
  judge,
  vulnerabilities,
  report,
  project,
}: {
  judge: DefenseReportJudge;
  vulnerabilities: DefenseReportVulnerability[];
  report: StoredDefenseReport["report"];
  project: StoredDefenseReport["project"];
}) {
  const { t, language } = useLanguage();
  const persona = PERSONA_PROFILES[judge.personaId];
  const accent = ACCENT_STYLES[persona.accent];
  const displayName =
    language === "cn" ? judge.nameZh || judge.name : judge.name;

  return (
    <Panel className="flex flex-col animate-fade-up animate-delay-200">
      <span
        className="pointer-events-none absolute inset-x-0 top-0 h-px"
        style={{
          background: `linear-gradient(90deg, transparent, color-mix(in srgb, ${accent.hex} 60%, transparent), transparent)`,
        }}
      />
      <header className="flex items-center gap-2.5 border-b border-line/60 px-4 py-3">
        <UserAvatar
          user={{
            id: judge.id,
            nickname: displayName,
            avatar: judge.avatar ?? null,
          }}
          size="sm"
          className="h-8 w-8"
        />
        <div className="min-w-0">
          <p
            className={cn(
              "truncate font-mono text-[9px] font-semibold uppercase tracking-[0.18em]",
              accent.text,
            )}
          >
            {displayName}
          </p>
          <p className="truncate font-mono text-[7.5px] uppercase tracking-[0.11em] text-slate-600">
            {t(STYLE_KEYS[judge.style])}
          </p>
        </div>
        <Badge size="xs" tone="neutral" className="ml-auto tabular-nums">
          {vulnerabilities.length}
        </Badge>
      </header>

      <div className="flex flex-1 flex-col gap-3 p-3">
        {vulnerabilities.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-line/70 px-4 py-10 text-center">
            <ShieldCheck className="h-5 w-5 text-emerald-300/40" strokeWidth={1.4} />
            <p className="font-mono text-[8px] uppercase tracking-[0.14em] text-slate-600">
              {t("report.vulnerabilities.emptyTitle")}
            </p>
            <p className="max-w-[180px] text-[10px] leading-5 text-slate-700">
              {t("report.vulnerabilities.emptyDescription")}
            </p>
          </div>
        ) : (
          vulnerabilities.map((vulnerability) => (
            <VulnerabilityCard
              key={vulnerability.id}
              vulnerability={vulnerability}
              report={report}
              project={project}
            />
          ))
        )}
      </div>
    </Panel>
  );
}

function AgentColumn({
  agentId,
  vulnerabilities,
  report,
  project,
}: {
  agentId: MentorPersonaId;
  vulnerabilities: DefenseReportVulnerability[];
  report: StoredDefenseReport["report"];
  project: StoredDefenseReport["project"];
}) {
  const { dictionary, t, language } = useLanguage();
  const persona = PERSONA_PROFILES[agentId];
  const personaCopy = dictionary.personas[agentId];
  const accent = ACCENT_STYLES[persona.accent];
  const Icon = PERSONA_ICONS[agentId];

  return (
    <Panel className="flex flex-col animate-fade-up animate-delay-200">
      <span
        className="pointer-events-none absolute inset-x-0 top-0 h-px"
        style={{
          background: `linear-gradient(90deg, transparent, color-mix(in srgb, ${accent.hex} 60%, transparent), transparent)`,
        }}
      />
      <header className="flex items-center gap-2.5 border-b border-line/60 px-4 py-3">
        <span
          className={cn(
            "grid h-8 w-8 place-items-center rounded border",
            accent.border,
            accent.bg,
          )}
        >
          <Icon className={cn("h-4 w-4", accent.text)} strokeWidth={1.5} />
        </span>
        <div className="min-w-0">
          <p
            className={cn(
              "font-mono text-[9px] font-semibold uppercase tracking-[0.18em]",
              accent.text,
            )}
          >
            {language === "en" ? persona.callsign : personaCopy.label}
          </p>
          <p className="truncate font-mono text-[7.5px] uppercase tracking-[0.11em] text-slate-600">
            {personaCopy.role}
          </p>
        </div>
        <Badge size="xs" tone="neutral" className="ml-auto tabular-nums">
          {vulnerabilities.length}
        </Badge>
      </header>

      <div className="flex flex-1 flex-col gap-3 p-3">
        {vulnerabilities.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-line/70 px-4 py-10 text-center">
            <ShieldCheck className="h-5 w-5 text-emerald-300/40" strokeWidth={1.4} />
            <p className="font-mono text-[8px] uppercase tracking-[0.14em] text-slate-600">
              {t("report.vulnerabilities.emptyTitle")}
            </p>
            <p className="max-w-[180px] text-[10px] leading-5 text-slate-700">
              {t("report.vulnerabilities.emptyDescription")}
            </p>
          </div>
        ) : (
          vulnerabilities.map((vulnerability) => (
            <VulnerabilityCard
              key={vulnerability.id}
              vulnerability={vulnerability}
              report={report}
              project={project}
            />
          ))
        )}
      </div>
    </Panel>
  );
}

function VulnerabilityCard({
  vulnerability,
  report,
  project,
}: {
  vulnerability: DefenseReportVulnerability;
  report: StoredDefenseReport["report"];
  project: StoredDefenseReport["project"];
}) {
  const { dictionary, t } = useLanguage();
  const severityCopy = dictionary.severity[vulnerability.severity];
  const dimensionCopy = dictionary.dimensions[vulnerability.dimensionId];
  const lens =
    vulnerability.agentId === "tech-geek"
      ? t("report.lens.systems")
      : vulnerability.agentId === "academic"
        ? t("report.lens.rigor")
        : t("report.lens.market");

  return (
    <article className="group relative overflow-hidden rounded-xl border border-line/60 bg-elevated/45 p-4 transition-all duration-300 hover:-translate-y-0.5 hover:border-[#2563eb]/30 hover:bg-elevated/70 hover:shadow-[0_10px_30px_-18px_rgba(37,99,235,0.5)]">
      <div className="flex flex-wrap items-center gap-1.5">
        <Badge
          tone={SEVERITY_TONE[vulnerability.severity]}
          size="xs"
          className="tracking-[0.13em]"
        >
          {severityCopy.label}
        </Badge>
        <Badge
          tone={DIMENSION_TONE[vulnerability.dimensionId]}
          size="xs"
          className="tracking-[0.11em]"
        >
          {dimensionCopy.label}
        </Badge>
      </div>

      <h3 className="mt-2 text-[12.5px] font-semibold leading-snug tracking-[-0.01em] text-slate-100">
        {vulnerability.title}
      </h3>
      <p className="mt-1.5 text-[10.5px] leading-[1.65] text-slate-400">
        {vulnerability.challenge}
      </p>

      <details className="group/remediation mt-2.5">
        <summary className="flex cursor-pointer list-none items-center gap-1.5 font-mono text-[8px] uppercase tracking-[0.13em] text-slate-600 transition-colors hover:text-cyan-300">
          <Wrench className="h-3 w-3" strokeWidth={1.6} />
          {t("report.vulnerabilities.remediation")} ·{" "}
          {vulnerability.fix.length > 0
            ? `${vulnerability.fix.length} ${t("report.vulnerabilities.steps")}`
            : t("report.vulnerabilities.guided")}
          <span className="ml-auto text-slate-700 group-open/remediation:rotate-180 transition-transform">
            ▾
          </span>
        </summary>
        <div className="mt-2 space-y-2 rounded border border-line/60 bg-elevated/50 p-2.5">
          {vulnerability.fix.length === 0 ? (
            <p className="text-[10px] leading-5 text-slate-600">
              {t("report.vulnerabilities.fallbackFix")}
            </p>
          ) : (
            <ol className="space-y-1.5">
              {vulnerability.fix.map((step, index) => (
                <li key={`fix-${index}`} className="flex gap-2">
                  <span className="mt-[1px] font-mono text-[8px] text-slate-700">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="text-[10px] leading-[1.6] text-slate-500">
                    {step}
                  </span>
                </li>
              ))}
            </ol>
          )}

          {vulnerability.acceptance.length > 0 ? (
            <div className="border-t border-line/60 pt-2">
              <p className="font-mono text-[7px] uppercase tracking-[0.13em] text-emerald-300/60">
                {t("report.vulnerabilities.acceptance")}
              </p>
              <ul className="mt-1 space-y-1">
                {vulnerability.acceptance.map((item, index) => (
                  <li
                    key={`accept-${index}`}
                    className="flex gap-1.5 text-[9.5px] leading-[1.55] text-slate-500"
                  >
                    <span className="mt-[5px] h-1 w-1 shrink-0 rounded-full bg-emerald-300/60" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>
      </details>

      <div className="mt-3 flex items-center justify-between gap-2 border-t border-line/60 pt-2.5">
        <FixPromptButton
          report={report}
          vulnerability={vulnerability}
          project={project}
        />
        <span className="font-mono text-[7px] uppercase tracking-[0.12em] text-slate-700">
          {lens}
        </span>
      </div>
    </article>
  );
}
