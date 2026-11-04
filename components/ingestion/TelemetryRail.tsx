"use client";

import { Activity, Database, FileText, Layers } from "lucide-react";
import { CyberCard } from "@/components/CyberCard";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { useTheme } from "@/components/providers/ThemeProvider";
import { Badge } from "@/components/ui/Badge";
import { formatNumber } from "@/lib/utils";
import type { DefenseProject } from "@/types";
import type { IngestPhase } from "@/components/ingestion/UploadConsole";

interface TelemetryRailProps {
  project: DefenseProject | null;
  phase: IngestPhase;
}

const GAUGE_RADIUS = 44;
const GAUGE_CIRCUMFERENCE = 2 * Math.PI * GAUGE_RADIUS;

const GAUGE_PALETTE = {
  dark: {
    track: "rgba(148,163,184,0.08)",
    ring: "rgba(96,165,250,0.12)",
    start: "#60a5fa",
    mid: "#3b82f6",
    end: "#2563eb",
  },
  light: {
    track: "rgba(15,23,42,0.08)",
    ring: "rgba(37,99,235,0.14)",
    start: "#2563eb",
    mid: "#3b82f6",
    end: "#1d4ed8",
  },
} as const;

export function TelemetryRail({ project, phase }: TelemetryRailProps) {
  const { t } = useLanguage();
  const { theme } = useTheme();
  const gauge = GAUGE_PALETTE[theme];
  const confidence = project
    ? Math.round(project.analysis.confidence * 100)
    : 0;
  const isIndexed = Boolean(project);
  const activeBars = project
    ? Math.min(22, Math.max(4, Math.round(project.document.chunks.length / 3)))
    : 0;

  return (
    <CyberCard accent="violet" className="overflow-hidden">
      <div className="flex items-center justify-between border-b border-white/[0.055] px-4 py-3.5">
        <div className="flex items-center gap-2">
          <Activity className="h-3.5 w-3.5 text-cyan-300/80" strokeWidth={1.6} />
          <span className="font-mono text-[9px] uppercase tracking-[0.2em] text-slate-400">
            {t("upload.telemetry.title")}
          </span>
        </div>
        <Badge
          borderless
          tone={isIndexed ? "emerald" : phase === "parsing" ? "cyan" : "neutral"}
          dotTone={
            isIndexed ? "emerald" : phase === "parsing" ? "cyan" : "amber"
          }
          dot
          pulse={phase === "parsing"}
        >
          {isIndexed
            ? t("upload.telemetry.status.indexed")
            : phase === "parsing"
              ? t("upload.telemetry.status.syncing")
              : t("upload.telemetry.status.idle")}
        </Badge>
      </div>

      <div className="p-5">
        <div className="relative mx-auto grid h-[154px] w-[154px] place-items-center">
          <svg viewBox="0 0 120 120" className="absolute inset-0 h-full w-full -rotate-90">
            <circle
              cx="60"
              cy="60"
              r={GAUGE_RADIUS}
              fill="none"
              stroke={gauge.track}
              strokeWidth="5"
            />
            <circle
              cx="60"
              cy="60"
              r={GAUGE_RADIUS}
              fill="none"
              stroke={gauge.ring}
              strokeWidth="10"
              strokeDasharray="1 4"
            />
            <circle
              cx="60"
              cy="60"
              r={GAUGE_RADIUS}
              fill="none"
              stroke="url(#telemetry-gauge)"
              strokeWidth="5"
              strokeLinecap="round"
              strokeDasharray={GAUGE_CIRCUMFERENCE}
              strokeDashoffset={
                GAUGE_CIRCUMFERENCE -
                (confidence / 100) * GAUGE_CIRCUMFERENCE
              }
              className="transition-all duration-700 ease-out"
            />
            <defs>
              <linearGradient id="telemetry-gauge" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor={gauge.start} />
                <stop offset="55%" stopColor={gauge.mid} />
                <stop offset="100%" stopColor={gauge.end} />
              </linearGradient>
            </defs>
          </svg>

          <div className="relative flex flex-col items-center">
            <span className="font-mono text-[8px] uppercase tracking-[0.2em] text-slate-600">
              {t("upload.telemetry.confidence")}
            </span>
            <span className="mt-1 font-mono text-3xl text-white">
              {isIndexed ? confidence : "--"}
              {isIndexed ? (
                <span className="text-sm text-slate-500">%</span>
              ) : null}
            </span>
            <span
              className={`mt-1 font-mono text-[7px] uppercase tracking-[0.18em] ${
                isIndexed ? "text-cyan-300/60" : "text-slate-700"
              }`}
            >
              {isIndexed
                ? t("upload.telemetry.signalLocked")
                : t("upload.telemetry.awaiting")}
            </span>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-2 divide-x divide-y divide-white/[0.045] overflow-hidden rounded-lg border border-white/[0.055] bg-black/20">
          <Metric
            icon={<FileText className="h-3 w-3" />}
            label={t("upload.telemetry.metrics.words")}
            value={project ? formatNumber(project.document.wordCount) : "—"}
          />
          <Metric
            icon={<Layers className="h-3 w-3" />}
            label={t("upload.telemetry.metrics.chunks")}
            value={project ? formatNumber(project.document.chunks.length) : "—"}
          />
          <Metric
            icon={<Database className="h-3 w-3" />}
            label={t("upload.telemetry.metrics.pages")}
            value={project ? String(project.document.pageCount) : "—"}
          />
          <Metric
            icon={<Activity className="h-3 w-3" />}
            label={t("upload.telemetry.metrics.sections")}
            value={project ? String(project.analysis.detectedSections.length) : "—"}
          />
        </div>

        <div className="mt-5">
          <div className="flex items-center justify-between font-mono text-[8px] uppercase tracking-[0.16em]">
            <span className="text-slate-600">
              {t("upload.telemetry.retrieval")}
            </span>
            <span className={isIndexed ? "text-emerald-300/70" : "text-slate-700"}>
              {isIndexed
                ? t("upload.telemetry.mounted")
                : t("upload.telemetry.offline")}
            </span>
          </div>
          <div className="mt-2.5 flex h-9 items-end gap-1">
            {Array.from({ length: 22 }, (_, index) => {
              const height = 8 + ((index * 11 + 7) % 28);
              const active = index < activeBars;
              return (
                <span
                  key={index}
                  className={`flex-1 rounded-sm transition-all duration-500 ${
                    active
                      ? "bg-gradient-to-t from-cyan-500/25 via-cyan-400/55 to-cyan-300/70"
                      : "bg-slate-400/15"
                  }`}
                  style={{
                    height: `${height}px`,
                    transitionDelay: `${index * 18}ms`,
                  }}
                />
              );
            })}
          </div>
          <div className="mt-2 flex items-center justify-between font-mono text-[7px] uppercase tracking-[0.12em] text-slate-700">
            <span>0x00</span>
            <span>{project ? t("upload.telemetry.windows") : t("upload.telemetry.noSignal")}</span>
            <span>RAG</span>
          </div>
        </div>
      </div>

      <div className="border-t border-white/[0.05] px-4 py-3 font-mono text-[7.5px] uppercase tracking-[0.15em] text-slate-700">
        {t("upload.telemetry.scope")}
      </div>
    </CyberCard>
  );
}

function Metric({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="px-3 py-2.5">
      <div className="flex items-center gap-1.5 font-mono text-[7px] uppercase tracking-[0.14em] text-slate-600">
        <span className="text-slate-700">{icon}</span>
        {label}
      </div>
      <p className="mt-1 font-mono text-[11px] text-slate-300">{value}</p>
    </div>
  );
}
