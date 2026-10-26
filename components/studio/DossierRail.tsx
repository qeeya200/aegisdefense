"use client";

import Link from "next/link";
import {
  ChevronRight,
  Database,
  Layers,
  ShieldCheck,
  Sparkles,
  Waves,
} from "lucide-react";
import { CyberCard } from "@/components/CyberCard";
import { Badge } from "@/components/ui/Badge";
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

const PHASE_LABEL: Record<DefenseRoomPhase, string> = {
  staged: "Standby",
  thinking: "Formulating",
  streaming: "Transmitting",
  awaiting: "Awaiting reply",
  error: "Link unstable",
};

export function DossierRail({
  project,
  turn,
  phase,
  model,
}: DossierRailProps) {
  const confidence = Math.round(project.analysis.confidence * 100);

  return (
    <CyberCard accent="violet" className="overflow-hidden">
      <div className="flex items-center justify-between border-b border-white/[0.055] bg-white/[0.012] px-4 py-3">
        <div className="flex items-center gap-2">
          <Database className="h-3.5 w-3.5 text-violet-300/80" strokeWidth={1.6} />
          <span className="font-mono text-[9px] uppercase tracking-[0.2em] text-slate-400">
            Mounted dossier
          </span>
        </div>
        <Badge tone="violet" dot>
          Indexed
        </Badge>
      </div>

      <div className="p-4">
        <p className="font-mono text-[8px] uppercase tracking-[0.16em] text-slate-600">
          {project.profile.domain}
        </p>
        <h2 className="mt-1.5 text-[15px] font-semibold leading-tight tracking-[-0.02em] text-slate-100">
          {project.profile.title}
        </h2>
        <p className="mt-2 line-clamp-3 text-[10.5px] leading-[1.55] text-slate-500">
          {project.profile.abstract}
        </p>

        <div className="mt-4 grid grid-cols-3 divide-x divide-white/[0.05] rounded-lg border border-white/[0.055] bg-black/20">
          <Metric
            icon={<Layers className="h-2.5 w-2.5" />}
            label="Chunks"
            value={formatNumber(project.document.chunks.length)}
          />
          <Metric
            icon={<Sparkles className="h-2.5 w-2.5" />}
            label="Claims"
            value={String(project.profile.innovations.length)}
          />
          <Metric
            icon={<ShieldCheck className="h-2.5 w-2.5" />}
            label="Conf."
            value={`${confidence}%`}
          />
        </div>

        <div className="mt-3 flex flex-wrap gap-1.5">
          {project.profile.techStack.slice(0, 6).map((technology) => (
            <span
              key={technology}
              className="rounded border border-white/[0.06] bg-white/[0.02] px-1.5 py-1 font-mono text-[7px] uppercase tracking-[0.1em] text-slate-500"
            >
              {technology}
            </span>
          ))}
          {project.profile.techStack.length === 0 ? (
            <span className="font-mono text-[8px] text-slate-700">
              No stack signatures
            </span>
          ) : null}
        </div>
      </div>

      <div className="border-t border-white/[0.05] px-4 py-3">
        <div className="flex items-center gap-2">
          <Waves className="h-3 w-3 text-cyan-300/60" strokeWidth={1.6} />
          <span className="font-mono text-[8px] uppercase tracking-[0.18em] text-slate-500">
            Uplink telemetry
          </span>
        </div>

        <div className="mt-2.5 space-y-1.5 font-mono text-[8px] uppercase tracking-[0.12em]">
          <TelemetryRow label="Channel" value={PHASE_LABEL[phase]} live={phase !== "staged" && phase !== "error"} />
          <TelemetryRow label="Round" value={String(Math.max(turn, 1)).padStart(2, "0")} />
          <TelemetryRow label="Model" value={model ?? "awaiting uplink"} />
          <TelemetryRow
            label="Evidence"
            value={`${formatNumber(project.document.wordCount)} words`}
          />
        </div>
      </div>

      <div className="border-t border-white/[0.05] px-4 py-2.5">
        <Link
          href="/upload"
          className="flex items-center justify-between font-mono text-[8px] uppercase tracking-[0.16em] text-slate-600 transition-colors hover:text-cyan-200"
        >
          Swap dossier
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
      <div className="flex items-center justify-center gap-1 font-mono text-[6.5px] uppercase tracking-[0.12em] text-slate-600">
        <span className="text-slate-700">{icon}</span>
        {label}
      </div>
      <p className="mt-0.5 font-mono text-[10px] text-slate-300">{value}</p>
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
      <span className="text-slate-700">{label}</span>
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
