"use client";

import { useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowUpRight,
  CircleAlert,
  RefreshCw,
  Sparkles,
  Target,
  TrendingUp,
  TriangleAlert,
  Wrench,
  X,
} from "lucide-react";
import { ScoreDial } from "@/components/report/ScoreDial";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { Badge } from "@/components/ui/Badge";
import { Button, buttonVariants } from "@/components/ui/Button";
import { UserAvatar } from "@/components/ui/UserAvatar";
import { ACCENT_STYLES } from "@/lib/agents";
import type { TranslationKey } from "@/lib/i18n";
import {
  PERSONA_PROFILES,
  PERSONA_ORDER,
} from "@/lib/personas";
import { SEVERITY_META } from "@/lib/report-dimensions";
import { VERDICT_META } from "@/lib/report-verdict";
import { cn } from "@/lib/utils";
import type { DefenseReport } from "@/types";
import { PERSONA_ICONS } from "./persona-visuals";

export type ReportStatus = "idle" | "loading" | "ready" | "error";

interface DefenseReportDialogProps {
  open: boolean;
  status: ReportStatus;
  report: DefenseReport | null;
  error: string | null;
  onClose: () => void;
  onRetry: () => void;
}

const LOADING_STEP_KEYS: readonly TranslationKey[] = [
  "studio.report.steps.transcript",
  "studio.report.steps.attacks",
  "studio.report.steps.dimensions",
  "studio.report.steps.verdict",
];

function formatTimestamp(
  value: string,
  locale: string,
  fallback: string,
): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return fallback;
  return new Intl.DateTimeFormat(locale, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

export function DefenseReportDialog({
  open,
  status,
  report,
  error,
  onClose,
  onRetry,
}: DefenseReportDialogProps) {
  const { t, dictionary } = useLanguage();

  useEffect(() => {
    if (!open) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };

    document.addEventListener("keydown", onKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="modal-scrim fixed inset-0 z-[70] flex items-center justify-center overflow-y-auto p-3 backdrop-blur-md sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="report-dialog-title"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        className={cn(
          "card-elevation relative w-full overflow-hidden rounded-xl border border-line/60 bg-panel",
          status === "ready" ? "max-w-4xl" : "max-w-lg",
        )}
      >
        <div className="relative flex items-center justify-between gap-3 border-b border-line/50 px-4 py-3 sm:px-6">
          <div className="flex min-w-0 items-center gap-2.5">
            <Image
              src="/logo.svg"
              alt=""
              aria-hidden
              width={28}
              height={28}
              className="h-7 w-7 shrink-0"
            />
            <div className="min-w-0">
              <p
                id="report-dialog-title"
                className="truncate font-mono text-[10px] uppercase tracking-[0.2em] text-slate-300"
              >
                {t("studio.report.title")}
              </p>
              <p className="mt-0.5 font-mono text-[8px] uppercase tracking-[0.14em] text-slate-600">
                {t("studio.report.subtitle")}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {status === "ready" && report ? (
              <Badge tone={VERDICT_META[report.verdict].tone} dot>
                {dictionary.verdict[report.verdict].label}
              </Badge>
            ) : null}
            <button
              type="button"
              onClick={onClose}
              aria-label={t("studio.report.close")}
              className="grid h-7 w-7 place-items-center rounded border border-white/[0.07] bg-white/[0.02] text-slate-500 transition-colors hover:border-white/15 hover:text-slate-200"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        <div
          className={cn(
            "relative max-h-[calc(100dvh-140px)] overflow-y-auto px-4 sm:px-6",
            status === "ready" ? "py-4 sm:py-5" : "py-0",
          )}
        >
          {status === "loading" ? <CompilingState /> : null}

          {status === "error" ? (
            <div className="flex flex-col items-center justify-center gap-4 p-6 text-center">
              <span className="grid h-14 w-14 place-items-center rounded-full border border-fuchsia-400/25 bg-fuchsia-400/[0.07]">
                <CircleAlert className="h-6 w-6 text-fuchsia-300" strokeWidth={1.5} />
              </span>
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-fuchsia-200/80">
                  {t("studio.report.failed")}
                </p>
                <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-400">
                  {error ?? t("studio.room.errors.reportFailed")}
                </p>
              </div>
              <Button variant="outline" size="sm" onClick={onRetry}>
                <RefreshCw className="h-3.5 w-3.5" />
                {t("studio.report.retry")}
              </Button>
            </div>
          ) : null}

          {status === "ready" && report ? (
            <ReportBody report={report} />
          ) : null}
        </div>
      </div>
    </div>
  );
}

function CompilingState() {
  const { t } = useLanguage();

  return (
    <div className="flex flex-col items-center justify-center gap-4 p-6 text-center">
      <div className="relative grid h-16 w-16 place-items-center">
        <span className="absolute inset-0 rounded-full border border-white/[0.07]" />
        <span className="absolute inset-1 rounded-full border border-dashed border-cyan-400/25 animate-[spin_9s_linear_infinite]" />
        <span className="absolute inset-4 rounded-full border border-cyan-400/20" />
        <Image
          src="/logo.svg"
          alt=""
          aria-hidden
          width={28}
          height={28}
          className="h-7 w-7 animate-pulse"
        />
      </div>

      <div>
        <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-cyan-200/80">
          {t("studio.report.compilingTitle")}
        </p>
        <p className="mt-2 max-w-sm text-[12px] leading-5 text-slate-500">
          {t("studio.report.compilingBody")}
        </p>
      </div>

      <div className="w-full max-w-sm space-y-2">
        {LOADING_STEP_KEYS.map((key, index) => (
          <div
            key={key}
            className="flex animate-fade-up items-center gap-2.5 rounded border border-white/[0.05] bg-white/[0.015] px-3 py-2"
            style={{ animationDelay: `${index * 260}ms` }}
          >
            <span className="relative flex h-1.5 w-1.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-cyan-300 opacity-50" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-cyan-300" />
            </span>
            <span className="font-mono text-[8px] uppercase tracking-[0.15em] text-slate-500">
              {t(key)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

function ReportBody({ report }: { report: DefenseReport }) {
  const { language, t, dictionary } = useLanguage();
  const verdict = VERDICT_META[report.verdict];

  const judgeCards =
    report.judges && report.judges.length > 0
      ? report.judges.map((judge) => ({
          key: judge.id,
          agentId: judge.personaId,
          name: language === "en" ? judge.name : judge.nameZh || judge.name,
          examiner:
            report.examiners.find((item) => item.judgeId === judge.id) ??
            report.examiners.find(
              (item) => item.agentId === judge.personaId,
            ),
          avatar: judge.avatar ?? null,
          isJudge: true,
        }))
      : PERSONA_ORDER.map((agentId) => ({
          key: agentId,
          agentId,
          name:
            language === "en"
              ? PERSONA_PROFILES[agentId].callsign
              : dictionary.personas[agentId].label,
          examiner: report.examiners.find(
            (item) => item.agentId === agentId,
          ),
          avatar: null,
          isJudge: false,
        }));

  return (
    <div className="space-y-5">
      <section className="flex flex-col gap-5 overflow-hidden rounded-lg border border-white/[0.07] bg-elevated/50 p-4 sm:flex-row sm:items-center sm:gap-6 sm:p-5">
        <div className="mx-auto sm:mx-0">
          <ScoreDial score={report.overallScore} hex={verdict.hex} />
        </div>

        <div className="min-w-0 flex-1">
          <h2 className="text-balance text-xl font-semibold leading-snug tracking-[-0.025em] text-white sm:text-[1.35rem]">
            {report.headline}
          </h2>
          <p className="mt-2 text-[12.5px] leading-6 text-slate-400">
            {report.summary}
          </p>
        </div>
      </section>

      <section>
        <SectionLabel icon={Target} label={t("studio.report.examinerScores")} />
        <div className="mt-3 grid gap-2.5 sm:grid-cols-3">
          {judgeCards.map(({ key, agentId, name, examiner, avatar, isJudge }) => {
            const persona = PERSONA_PROFILES[agentId];
            const accent = ACCENT_STYLES[persona.accent];
            const Icon = PERSONA_ICONS[agentId];
            const score = examiner?.score ?? 0;
            const examinerVerdict = VERDICT_META[examiner?.verdict ?? "revise"];

            return (
              <div
                key={key}
                className="overflow-hidden rounded-lg border border-white/[0.06] bg-elevated/50 p-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-2">
                    {isJudge ? (
                      <UserAvatar
                        user={{ id: key, nickname: name, avatar }}
                        size="sm"
                      />
                    ) : (
                      <span
                        className={cn(
                          "grid h-7 w-7 place-items-center rounded border",
                          accent.border,
                          accent.bg,
                        )}
                      >
                        <Icon
                          className={cn("h-3.5 w-3.5", accent.text)}
                          strokeWidth={1.5}
                        />
                      </span>
                    )}
                    <span
                      className={cn(
                        "truncate font-mono text-[8px] font-semibold uppercase tracking-[0.18em]",
                        accent.text,
                      )}
                    >
                      {name}
                    </span>
                  </div>
                  <span
                    className="font-mono text-[15px] font-semibold tabular-nums"
                    style={{ color: examinerVerdict.hex }}
                  >
                    {score}
                  </span>
                </div>

                <div className="mt-2.5 h-1 overflow-hidden rounded-full bg-white/[0.06]">
                  <span
                    className="block h-full rounded-full transition-[width] duration-700"
                    style={{
                      width: `${Math.max(2, score)}%`,
                      background: `linear-gradient(90deg, color-mix(in srgb, ${examinerVerdict.hex} 55%, transparent), ${examinerVerdict.hex})`,
                    }}
                  />
                </div>

                <p className="mt-2.5 text-[10.5px] leading-[1.6] text-slate-500">
                  {examiner?.comment ?? t("studio.report.noStatement")}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {report.dimensions.length > 0 ? (
        <section>
          <SectionLabel icon={TrendingUp} label={t("studio.report.scoredDimensions")} />
          <div className="mt-3 space-y-2.5">
            {report.dimensions.map((dimension) => (
              <div key={dimension.id}>
                <div className="flex items-baseline justify-between gap-3">
                  <span className="truncate text-[11.5px] font-medium text-slate-300">
                    {dictionary.dimensions[dimension.id].label}
                  </span>
                  <span className="shrink-0 font-mono text-[9px] tabular-nums text-slate-500">
                    {dimension.score}
                    <span className="ml-1 text-slate-700">
                      · {Math.round(dimension.weight * 100)}%
                    </span>
                  </span>
                </div>
                <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-white/[0.05]">
                  <span
                    className="block h-full rounded-full bg-gradient-to-r from-cyan-400/50 via-cyan-300 to-cyan-200 transition-[width] duration-700"
                    style={{ width: `${Math.max(2, dimension.score)}%` }}
                  />
                </div>
                {dimension.rationale ? (
                  <p className="mt-1 text-[10px] leading-[1.55] text-slate-600">
                    {dimension.rationale}
                  </p>
                ) : null}
              </div>
            ))}
          </div>
        </section>
      ) : null}

      <div className="grid gap-3 sm:grid-cols-2">
        <ReportList
          icon={Sparkles}
          title={t("studio.report.strengths")}
          tone="emerald"
          items={report.strengths}
          empty={t("studio.report.strengthsEmpty")}
        />
        <VulnerabilitySummary items={report.vulnerabilities} />
      </div>

      <ReportList
        icon={Wrench}
        title={t("studio.report.recommendations")}
        tone="cyan"
        items={report.recommendations}
        empty={t("studio.report.recommendationsEmpty")}
        ordered
      />

      <Link
        href="/report"
        data-defense-bypass
        className={buttonVariants({
          variant: "subtle",
          size: "sm",
          className:
            "w-full justify-center gap-2 font-mono text-[9px] uppercase tracking-[0.14em]",
        })}
      >
        {t("studio.report.openFull")}
        <ArrowUpRight className="h-3.5 w-3.5" />
      </Link>

      <footer className="flex flex-wrap items-center justify-end gap-2 border-t border-white/[0.055] pt-4 font-mono text-[8px] uppercase tracking-[0.14em] text-slate-700">
        <span>
          {formatTimestamp(
            report.generatedAt,
            language === "cn" ? "zh-CN" : "en-GB",
            t("studio.report.unknownTime"),
          )}
        </span>
      </footer>
    </div>
  );
}

function SectionLabel({
  icon: Icon,
  label,
}: {
  icon: typeof Target;
  label: string;
}) {
  return (
    <div className="flex items-center gap-2">
      <Icon className="h-3 w-3 text-cyan-300/60" strokeWidth={1.6} />
      <span className="font-mono text-[9px] uppercase tracking-[0.2em] text-slate-500">
        {label}
      </span>
      <span className="h-px flex-1 bg-gradient-to-r from-white/[0.08] to-transparent" />
    </div>
  );
}

const LIST_TONES = {
  emerald: {
    border: "border-emerald-400/15",
    bg: "bg-emerald-400/[0.035]",
    text: "text-emerald-300/80",
    marker: "bg-emerald-300",
  },
  fuchsia: {
    border: "border-fuchsia-400/15",
    bg: "bg-fuchsia-400/[0.035]",
    text: "text-fuchsia-300/80",
    marker: "bg-fuchsia-300",
  },
  cyan: {
    border: "border-cyan-400/15",
    bg: "bg-cyan-400/[0.035]",
    text: "text-cyan-300/80",
    marker: "bg-cyan-300",
  },
} as const;

function ReportList({
  icon: Icon,
  title,
  tone,
  items,
  empty,
  ordered = false,
}: {
  icon: typeof Sparkles;
  title: string;
  tone: keyof typeof LIST_TONES;
  items: string[];
  empty: string;
  ordered?: boolean;
}) {
  const styles = LIST_TONES[tone];

  return (
    <section className={cn("rounded-lg border p-3.5", styles.border, styles.bg)}>
      <div className="flex items-center gap-2">
        <Icon className={cn("h-3.5 w-3.5", styles.text)} strokeWidth={1.6} />
        <span className="font-mono text-[9px] uppercase tracking-[0.18em] text-slate-400">
          {title}
        </span>
        <span className="ml-auto font-mono text-[8px] tabular-nums text-slate-600">
          {items.length}
        </span>
      </div>

      {items.length === 0 ? (
        <p className="mt-2.5 text-[10.5px] leading-[1.6] text-slate-600">
          {empty}
        </p>
      ) : (
        <ul className="mt-2.5 space-y-2">
          {items.map((item, index) => (
            <li key={`${title}-${index}`} className="flex gap-2">
              {ordered ? (
                <span
                  className={cn(
                    "mt-[3px] grid h-3.5 w-3.5 shrink-0 place-items-center rounded-sm font-mono text-[8px] leading-none text-canvas",
                    styles.marker,
                  )}
                >
                  {index + 1}
                </span>
              ) : (
                <span
                  className={cn(
                    "mt-[7px] h-1 w-1 shrink-0 rounded-full",
                    styles.marker,
                  )}
                />
              )}
              <span className="text-[10.5px] leading-[1.6] text-slate-400">
                {item}
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function VulnerabilitySummary({
  items,
}: {
  items: DefenseReport["vulnerabilities"];
}) {
  const { t, dictionary, language } = useLanguage();

  return (
    <section className="overflow-hidden rounded-lg border border-line/70 bg-elevated/40 p-3.5">
      <div className="flex items-center gap-2">
        <TriangleAlert
          className="h-3.5 w-3.5 text-[#2563eb]"
          strokeWidth={1.6}
        />
        <span className="font-mono text-[9px] uppercase tracking-[0.18em] text-slate-400">
          {t("studio.report.vulnerabilities")}
        </span>
        <span className="ml-auto font-mono text-[8px] tabular-nums text-slate-600">
          {items.length}
        </span>
      </div>

      {items.length === 0 ? (
        <p className="mt-2.5 text-[10.5px] leading-[1.6] text-slate-600">
          {t("studio.report.vulnerabilitiesEmpty")}
        </p>
      ) : (
        <>
          <ul className="mt-2.5 space-y-2">
            {items.slice(0, 4).map((item) => {
              const severity = SEVERITY_META[item.severity];
              const persona = PERSONA_PROFILES[item.agentId];
              const accent = ACCENT_STYLES[persona.accent];

              return (
                <li
                  key={item.id}
                  className="rounded border border-white/[0.055] bg-elevated/60 px-2 py-1.5"
                >
                  <div className="flex items-center gap-1.5">
                    <span
                      className={cn("h-1 w-1 rounded-full", severity.dot)}
                    />
                    <span
                      className={cn(
                        "font-mono text-[7px] uppercase tracking-[0.14em]",
                        severity.text,
                      )}
                    >
                      {dictionary.severity[item.severity].label}
                    </span>
                    <span className="font-mono text-[7px] text-slate-700">·</span>
                    <span
                      className={cn(
                        "font-mono text-[7px] uppercase tracking-[0.14em]",
                        accent.text,
                      )}
                    >
                      {language === "en"
                        ? persona.callsign
                        : dictionary.personas[persona.id].label}
                    </span>
                    <span className="ml-auto font-mono text-[7px] uppercase tracking-[0.1em] text-slate-600">
                      {dictionary.dimensions[item.dimensionId].short}
                    </span>
                  </div>
                  <p className="mt-1 text-[10.5px] leading-[1.55] text-slate-300">
                    {item.title}
                  </p>
                </li>
              );
            })}
          </ul>
          {items.length > 4 ? (
            <p className="mt-2 font-mono text-[7.5px] uppercase tracking-[0.13em] text-fuchsia-300/50">
              {t("studio.report.more").replace(
                "{count}",
                String(items.length - 4),
              )}
            </p>
          ) : null}
        </>
      )}
    </section>
  );
}
