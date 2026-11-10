"use client";

import Link from "next/link";
import { Progress } from "@heroui/react";
import {
  ChevronRight,
  Database,
  Layers,
  ShieldCheck,
  Sparkles,
  Waves,
} from "lucide-react";
import { CyberCard } from "@/components/CyberCard";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { Badge } from "@/components/ui/Badge";
import type { TranslationKey } from "@/lib/i18n";
import { cn, formatNumber } from "@/lib/utils";
import type {
  DefenseProject,
  DefenseRoomPhase,
} from "@/types";

interface DossierRailProps {
  project: DefenseProject;
  turn: number;
  phase: DefenseRoomPhase;
  model: string | null;
}

const PHASE_KEYS: Record<DefenseRoomPhase, TranslationKey> = {
  staged: "studio.dossier.phase.standby",
  thinking: "studio.dossier.phase.formulating",
  streaming: "studio.dossier.phase.transmitting",
  awaiting: "studio.dossier.phase.awaiting",
  error: "studio.dossier.phase.unstable",
};

export function DossierRail({
  project,
  turn,
  phase,
  model,
}: DossierRailProps) {
  const { t } = useLanguage();
  const confidence = Math.round(project.analysis.confidence * 100);

  return (
    <CyberCard accent="none" className="overflow-hidden">
      <div className="flex items-center gap-2 px-4 pt-4">
        <Database className="h-3.5 w-3.5 text-[#2563eb] dark:text-[#93c5fd]" strokeWidth={1.6} />
        <span className="text-[11px] font-medium uppercase tracking-[0.14em] text-slate-500">
          {t("studio.dossier.title")}
        </span>
      </div>

      <div className="px-4 pb-4 pt-3">
        <p className="text-[10px] uppercase tracking-[0.12em] text-slate-500">
          {project.profile.domain}
        </p>
        <h2 className="mt-1.5 text-[15px] font-semibold leading-tight tracking-[-0.02em] text-slate-100">
          {project.profile.title}
        </h2>
        <p className="mt-2 line-clamp-3 text-[11.5px] leading-[1.6] text-slate-400">
          {project.profile.abstract}
        </p>

        <div className="mt-4 grid grid-cols-3 divide-x divide-line/35 overflow-hidden rounded-lg border border-line/40 bg-elevated/40">
          <Metric
            icon={<Layers className="h-2.5 w-2.5" />}
            label={t("studio.dossier.metrics.chunks")}
            value={formatNumber(project.document.chunks.length)}
          />
          <Metric
            icon={<Sparkles className="h-2.5 w-2.5" />}
            label={t("studio.dossier.metrics.claims")}
            value={String(project.profile.innovations.length)}
          />
          <Metric
            icon={<ShieldCheck className="h-2.5 w-2.5" />}
            label={t("studio.dossier.metrics.confidence")}
            value={`${confidence}%`}
          />
        </div>

        <Progress
          aria-label={t("studio.dossier.metrics.confidence")}
          value={confidence}
          size="sm"
          classNames={{
            track: "mt-3 h-1 bg-line/40",
            indicator: "bg-[#2563eb] dark:bg-[#60a5fa]",
          }}
        />

        <div className="mt-3 flex flex-wrap gap-1.5">
          {project.profile.techStack.slice(0, 6).map((technology) => (
            <Badge key={technology} tone="neutral" size="tag">
              {technology}
            </Badge>
          ))}
          {project.profile.techStack.length === 0 ? (
            <span className="text-[10px] text-slate-500">
              {t("studio.dossier.noStack")}
            </span>
          ) : null}
        </div>
      </div>

      <div className="px-4 pt-2">
        <div className="flex items-center gap-2">
          <Waves className="h-3 w-3 text-slate-500" strokeWidth={1.6} />
          <span className="text-[10px] uppercase tracking-[0.14em] text-slate-500">
            {t("studio.dossier.telemetry")}
          </span>
        </div>

        <div className="mt-2.5 space-y-1.5 text-[10px] uppercase tracking-[0.1em]">
          <TelemetryRow
            label={t("studio.dossier.channel")}
            value={t(PHASE_KEYS[phase])}
            live={phase !== "staged" && phase !== "error"}
          />
          <TelemetryRow
            label={t("studio.dossier.round")}
            value={String(Math.max(turn, 1)).padStart(2, "0")}
          />
          <TelemetryRow
            label={t("studio.dossier.model")}
            value={model ?? t("studio.dossier.awaitingUplink")}
          />
          <TelemetryRow
            label={t("studio.dossier.evidence")}
            value={t("studio.dossier.words").replace(
              "{count}",
              formatNumber(project.document.wordCount),
            )}
          />
        </div>
      </div>

      <div className="px-4 pb-4 pt-3">
        <Link
          href="/upload"
          className="flex items-center justify-between text-[10px] uppercase tracking-[0.12em] text-slate-500 transition-colors hover:text-[#2563eb] dark:hover:text-[#93c5fd]"
        >
          {t("studio.dossier.swap")}
          <ChevronRight className="h-3 w-3" />
        </Link>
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
    <div className="px-2 py-2 text-center">
      <div className="flex items-center justify-center gap-1 text-[9px] uppercase tracking-[0.1em] text-slate-500">
        <span className="text-slate-500">{icon}</span>
        {label}
      </div>
      <p className="mt-0.5 text-[11px] font-medium text-slate-200">{value}</p>
    </div>
  );
}

function TelemetryRow({
  label,
  value,
  live = false,
}: {
  label: string;
  value: string;
  live?: boolean;
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-slate-500">{label}</span>
      <span
        className={cn(
          "flex items-center gap-1.5 text-right text-slate-400",
          live && "text-emerald-300/70",
        )}
      >
        {live ? (
          <span className="h-1 w-1 animate-pulse rounded-full bg-emerald-300" />
        ) : null}
        {value}
      </span>
    </div>
  );
}
