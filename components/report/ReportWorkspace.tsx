"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowUpRight,
  CheckCircle2,
  Gauge,
  Layers,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Target,
  Wrench,
} from "lucide-react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { PERSONA_ICONS } from "@/components/studio/persona-visuals";
import { Badge } from "@/components/ui/Badge";
import { buttonVariants } from "@/components/ui/Button";
import { ACCENT_STYLES } from "@/lib/agents";
import { PERSONA_ORDER, PERSONA_PROFILES } from "@/lib/personas";
import {
  REPORT_DIMENSIONS,
  REPORT_DIMENSION_ORDER,
  SEVERITY_META,
  SEVERITY_ORDER,
} from "@/lib/report-dimensions";
import { VERDICT_META } from "@/lib/report-verdict";
import {
  loadDefenseReport,
  type StoredDefenseReport,
} from "@/lib/report-session";
import { cn } from "@/lib/utils";
import type {
  DefenseReportVulnerability,
  MentorPersonaId,
} from "@/types";
import { EvaluationRadar } from "./EvaluationRadar";
import { FixPromptButton } from "./FixPromptButton";
import { ScoreDial } from "./ScoreDial";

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
  return (
    <section
      className={cn(
        "relative overflow-hidden rounded-xl border border-white/[0.07] bg-panel/75 shadow-[0_0_50px_-30px_rgba(34,211,238,0.55)] backdrop-blur-sm",
        className,
      )}
    >
      <span className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-cyan-400/45 to-transparent" />
      <span className="pointer-events-none absolute left-0 top-0 h-2.5 w-2.5 border-l border-t border-cyan-400/30" />
      <span className="pointer-events-none absolute right-0 top-0 h-2.5 w-2.5 border-r border-t border-cyan-400/30" />
      <span className="pointer-events-none absolute bottom-0 left-0 h-2.5 w-2.5 border-b border-l border-cyan-400/20" />
      <span className="pointer-events-none absolute bottom-0 right-0 h-2.5 w-2.5 border-b border-r border-cyan-400/20" />
      {children}
    </section>
  );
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

  const dateLocale = language === "cn" ? "zh-CN" : "en-GB";

  if (!loaded) {
    return (
      <div className="space-y-4" role="status" aria-live="polite">
        <div className="flex items-center gap-2 px-1 font-mono text-[9px] uppercase tracking-[0.18em] text-slate-500">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-cyan-300" />
          {t("report.loading")}
        </div>
        <div className="h-48 animate-pulse rounded-xl border border-white/[0.06] bg-white/[0.02]" />
        <div className="h-80 animate-pulse rounded-xl border border-white/[0.06] bg-white/[0.02]" />
      </div>
    );
  }

  if (!stored) {
    return (
      <Panel className="animate-fade-up">
        <div className="flex flex-col items-center gap-5 px-6 py-16 text-center">
          <span className="relative grid h-16 w-16 place-items-center rounded-full border border-cyan-400/20 bg-cyan-400/[0.05]">
            <span className="absolute inset-0 animate-ping-slow rounded-full border border-cyan-400/20" />
            <ShieldAlert className="h-6 w-6 text-cyan-300/80" strokeWidth={1.4} />
          </span>
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-cyan-200/80">
              {t("report.empty.eyebrow")}
            </p>
            <h2 className="mt-2 text-xl font-semibold tracking-[-0.02em] text-white">
              {t("report.empty.title")}
            </h2>
            <p className="mx-auto mt-2 max-w-md text-[12.5px] leading-6 text-slate-500">
              {t("report.empty.description")}
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2">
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
          </div>
        </div>
      </Panel>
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
    <div className="space-y-4">
      <Panel className="animate-fade-up">
        <div className="grid gap-6 p-5 sm:p-6 lg:grid-cols-[1.45fr_auto]">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone={verdict.tone} dot pulse>
                {verdictCopy.label}
              </Badge>
              <span className="font-mono text-[8px] uppercase tracking-[0.16em] text-slate-600">
                {verdictCopy.copy}
              </span>
            </div>

            <h2 className="mt-3 text-balance text-[1.55rem] font-semibold leading-snug tracking-[-0.03em] text-white sm:text-[1.8rem]">
              {report.headline}
            </h2>
            <p className="mt-3 max-w-3xl text-[12.5px] leading-6 text-slate-400">
              {report.summary}
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-2 border-t border-white/[0.06] pt-4">
              <span className="font-mono text-[8px] uppercase tracking-[0.16em] text-slate-600">
                {t("report.summary.project")}
              </span>
              <span className="h-1 w-1 rounded-full bg-slate-700" />
              <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-slate-300">
                {project.title}
              </span>
              <span className="h-1 w-1 rounded-full bg-slate-700" />
              <span className="font-mono text-[8px] uppercase tracking-[0.12em] text-slate-600">
                {project.domain}
              </span>
              {project.techStack.slice(0, 5).map((item) => (
                <span
                  key={item}
                  className="rounded border border-white/[0.07] bg-white/[0.02] px-1.5 py-0.5 font-mono text-[7.5px] uppercase tracking-[0.1em] text-slate-500"
                >
                  {item}
                </span>
              ))}
            </div>
          </div>

          <div className="flex flex-col items-center justify-center gap-3 border-t border-white/[0.06] pt-5 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
            <ScoreDial score={report.overallScore} hex={verdict.hex} size={164} />
            <div className="text-center">
              <p className="font-mono text-[8px] uppercase tracking-[0.2em] text-slate-500">
                {t("report.summary.committeeScore")}
              </p>
              <p className="mt-1 font-mono text-[7.5px] uppercase tracking-[0.12em] text-slate-700">
                {report.rounds} {t("report.summary.rounds")} · {report.model}
              </p>
            </div>
          </div>
        </div>
      </Panel>

      <div className="grid gap-4 xl:grid-cols-[1.02fr_0.98fr]">
        <Panel className="animate-fade-up animate-delay-100">
          <div className="border-b border-white/[0.06] px-5 py-4">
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
            <div className="mx-1 grid grid-cols-2 gap-2 border-t border-white/[0.055] pt-3">
              {REPORT_DIMENSION_ORDER.map((id) => {
                const meta = REPORT_DIMENSIONS[id];
                const dimension = report.dimensions.find(
                  (item) => item.id === id,
                );

                return (
                  <div
                    key={id}
                    className="flex items-center gap-2 rounded border border-white/[0.055] bg-white/[0.015] px-2 py-1.5"
                  >
                    <span
                      className="h-1.5 w-1.5 shrink-0 rounded-full"
                      style={{
                        backgroundColor: meta.hex,
                        boxShadow: `0 0 8px color-mix(in srgb, ${meta.hex} 40%, transparent)`,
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
          <div className="border-b border-white/[0.06] px-5 py-4">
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
                  <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-white/[0.05]">
                    <span
                      className="block h-full rounded-full transition-[width] duration-700"
                      style={{
                        width: `${Math.max(2, score)}%`,
                        background: `linear-gradient(90deg, color-mix(in srgb, ${meta.hex} 34%, transparent), ${meta.hex})`,
                        boxShadow: `0 0 10px color-mix(in srgb, ${meta.hex} 27%, transparent)`,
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
            {severityCounts.map(({ severity, count }) => {
              const meta = SEVERITY_META[severity];
              return (
                <span
                  key={severity}
                  className={cn(
                    "inline-flex items-center gap-1 rounded border px-1.5 py-0.5 font-mono text-[7px] uppercase tracking-[0.12em]",
                    meta.border,
                    meta.bg,
                    meta.text,
                  )}
                >
                  <span className={cn("h-1 w-1 rounded-full", meta.dot)} />
                  {dictionary.severity[severity].label} {count}
                </span>
              );
            })}
          </div>
        </div>

        <div className="grid gap-4 lg:grid-cols-3">
          {PERSONA_ORDER.map((agentId) => (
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

      <div className="grid gap-4 lg:grid-cols-2">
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
                    <span className="mt-[1px] grid h-4 w-4 shrink-0 place-items-center rounded-sm bg-cyan-300/80 font-mono text-[8px] leading-none text-overlay">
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

      <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.055] px-1 pt-4 font-mono text-[8px] uppercase tracking-[0.14em] text-slate-700">
        <span className="flex flex-wrap items-center gap-3">
          <span className="flex items-center gap-1.5 text-emerald-300/50">
            <ShieldCheck className="h-3 w-3" strokeWidth={1.6} />
            {t("report.footer.sessionLocal")}
          </span>
          <span className="h-1 w-1 rounded-full bg-slate-800" />
          <span>
            {report.rounds} {t("report.summary.rounds")}
          </span>
          <span className="h-1 w-1 rounded-full bg-slate-800" />
          <span>{report.model}</span>
        </span>
        <span>
          {t("report.footer.generated")} {generatedAt}
        </span>
      </footer>
    </div>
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
  const { dictionary, t } = useLanguage();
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
      <header className="flex items-center gap-2.5 border-b border-white/[0.06] px-4 py-3">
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
            {persona.callsign}
          </p>
          <p className="truncate font-mono text-[7.5px] uppercase tracking-[0.11em] text-slate-600">
            {personaCopy.role}
          </p>
        </div>
        <span className="ml-auto rounded border border-white/[0.07] bg-white/[0.02] px-1.5 py-0.5 font-mono text-[8px] tabular-nums text-slate-500">
          {vulnerabilities.length}
        </span>
      </header>

      <div className="flex flex-1 flex-col gap-3 p-3">
        {vulnerabilities.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-white/[0.07] px-4 py-10 text-center">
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
  const severity = SEVERITY_META[vulnerability.severity];
  const dimension = REPORT_DIMENSIONS[vulnerability.dimensionId];
  const severityCopy = dictionary.severity[vulnerability.severity];
  const dimensionCopy = dictionary.dimensions[vulnerability.dimensionId];
  const lens =
    vulnerability.agentId === "tech-geek"
      ? t("report.lens.systems")
      : vulnerability.agentId === "academic"
        ? t("report.lens.rigor")
        : t("report.lens.market");

  return (
    <article className="group relative rounded-lg border border-white/[0.06] bg-black/25 p-3 transition-all duration-300 hover:-translate-y-0.5 hover:border-white/[0.12] hover:bg-white/[0.025] hover:shadow-[0_10px_30px_-18px_rgba(34,211,238,0.5)]">
      <div className="flex flex-wrap items-center gap-1.5">
        <span
          className={cn(
            "inline-flex items-center gap-1 rounded border px-1.5 py-0.5 font-mono text-[7px] uppercase tracking-[0.13em]",
            severity.border,
            severity.bg,
            severity.text,
          )}
        >
          <span className={cn("h-1 w-1 rounded-full", severity.dot)} />
          {severityCopy.label}
        </span>
        <span
          className={cn(
            "rounded border px-1.5 py-0.5 font-mono text-[7px] uppercase tracking-[0.11em]",
            dimension.border,
            dimension.bg,
            dimension.text,
          )}
        >
          {dimensionCopy.label}
        </span>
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
        <div className="mt-2 space-y-2 rounded border border-white/[0.05] bg-white/[0.015] p-2.5">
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
            <div className="border-t border-white/[0.05] pt-2">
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

      <div className="mt-3 flex items-center justify-between gap-2 border-t border-white/[0.05] pt-2.5">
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
