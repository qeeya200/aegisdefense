"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ChevronRight,
  FileText,
  Layers,
  LockKeyhole,
  Radio,
  ShieldCheck,
  Sparkles,
  Terminal,
  Users,
} from "lucide-react";
import { CyberCard } from "@/components/CyberCard";
import { Badge } from "@/components/ui/Badge";
import { buttonVariants } from "@/components/ui/Button";
import { ACCENT_STYLES, AGENT_ICONS, DEFENSE_AGENTS } from "@/lib/agents";
import { loadProject } from "@/lib/session";
import { cn, formatNumber } from "@/lib/utils";
import type { DefenseProject } from "@/types";

const NODE_POSITIONS = [
  { x: 50, y: 7 },
  { x: 87, y: 32 },
  { x: 68, y: 88 },
  { x: 32, y: 88 },
  { x: 13, y: 32 },
];

const ROUNDS = [
  {
    code: "R01",
    title: "Claim architecture",
    description: "Framing, novelty, and what the project actually promises.",
  },
  {
    code: "R02",
    title: "Method stress test",
    description: "Baselines, evidence quality, and validity boundaries.",
  },
  {
    code: "R03",
    title: "Systems under fire",
    description: "Architecture, security, scale, and failure behavior.",
  },
  {
    code: "R04",
    title: "Defense debrief",
    description: "Consolidated scorecard, vulnerability map, and next actions.",
  },
];

export function DefenseRoom() {
  const [project, setProject] = useState<DefenseProject | null | undefined>(
    undefined,
  );

  useEffect(() => {
    setProject(loadProject());
  }, []);

  if (project === undefined) {
    return (
      <div className="grid gap-5 xl:grid-cols-12">
        <CyberCard className="h-[560px] animate-pulse xl:col-span-8" />
        <div className="space-y-5 xl:col-span-4">
          <CyberCard className="h-[300px] animate-pulse" />
          <CyberCard className="h-[240px] animate-pulse" />
        </div>
      </div>
    );
  }

  if (!project) {
    return <EmptyRoom />;
  }

  return (
    <div className="space-y-5">
      <div className="grid gap-5 xl:grid-cols-12">
        <CyberCard
          accent="cyan"
          bracket
          scan
          className="overflow-hidden xl:col-span-8"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.055] bg-white/[0.012] px-4 py-3 md:px-5">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-rose-400/70" />
                <span className="h-2 w-2 rounded-full bg-amber-300/70" />
                <span className="h-2 w-2 rounded-full bg-emerald-300/70" />
              </div>
              <span className="h-4 w-px bg-white/[0.08]" />
              <span className="font-mono text-[9px] uppercase tracking-[0.2em] text-slate-500">
                Defense chamber <span className="text-slate-700">{"//"}</span>{" "}
                <span className="text-slate-400">room_01</span>
              </span>
            </div>
            <Badge tone="emerald" dot>
              Session staged
            </Badge>
          </div>

          <div className="relative min-h-[500px] overflow-hidden p-5 md:p-7">
            <div className="pointer-events-none absolute inset-0 bg-grid opacity-35 mask-fade" />
            <div className="pointer-events-none absolute inset-x-0 top-0 h-24 animate-scan bg-gradient-to-b from-transparent via-cyan-300/[0.06] to-transparent" />
            <div className="pointer-events-none absolute left-1/2 top-1/2 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-cyan-400/[0.04] blur-3xl" />

            <div className="relative mx-auto aspect-square w-full max-w-[540px]">
              <svg
                viewBox="0 0 500 500"
                className="absolute inset-0 h-full w-full"
                aria-hidden="true"
              >
                <circle
                  cx="250"
                  cy="250"
                  r="225"
                  fill="none"
                  stroke="rgba(148,163,184,0.08)"
                  strokeDasharray="2 8"
                />
                <circle
                  cx="250"
                  cy="250"
                  r="184"
                  fill="none"
                  stroke="rgba(34,211,238,0.12)"
                />
                <circle
                  cx="250"
                  cy="250"
                  r="118"
                  fill="none"
                  stroke="rgba(139,92,246,0.12)"
                  strokeDasharray="3 6"
                />
                <circle
                  cx="250"
                  cy="250"
                  r="62"
                  fill="rgba(34,211,238,0.025)"
                  stroke="rgba(34,211,238,0.18)"
                />
                <polygon
                  points="250,35 435,160 340,440 160,440 65,160"
                  fill="none"
                  stroke="rgba(34,211,238,0.10)"
                  strokeDasharray="3 7"
                />
                {NODE_POSITIONS.map((position, index) => (
                  <line
                    key={index}
                    x1="250"
                    y1="250"
                    x2={(position.x / 100) * 500}
                    y2={(position.y / 100) * 500}
                    stroke="rgba(167,139,250,0.11)"
                    strokeDasharray="2 7"
                  />
                ))}
                <g
                  className="animate-[spin_40s_linear_infinite]"
                  style={{ transformOrigin: "250px 250px" }}
                >
                  <circle
                    cx="250"
                    cy="250"
                    r="225"
                    fill="none"
                    stroke="rgba(34,211,238,0.28)"
                    strokeWidth="1"
                    strokeDasharray="1 16 42 10"
                  />
                </g>
              </svg>

              <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
                <div className="relative grid h-24 w-24 place-items-center">
                  <span className="absolute inset-0 animate-pulse-ring rounded-full border border-cyan-300/35" />
                  <span className="absolute inset-0 rounded-full border border-dashed border-cyan-300/20 animate-[spin_18s_linear_infinite]" />
                  <span className="absolute inset-3 rotate-45 rounded-xl border border-cyan-300/30 bg-[#07101b]/90 shadow-[0_0_40px_-8px_rgba(34,211,238,0.55)]" />
                  <span className="absolute inset-5 rotate-45 rounded-lg border border-violet-300/20" />
                  <ShieldCheck
                    className="relative h-7 w-7 text-cyan-200"
                    strokeWidth={1.4}
                  />
                </div>
                <p className="absolute left-1/2 top-[112px] -translate-x-1/2 whitespace-nowrap font-mono text-[7px] uppercase tracking-[0.25em] text-cyan-300/60">
                  Aegis core
                </p>
              </div>

              {DEFENSE_AGENTS.map((agent, index) => {
                const Icon = AGENT_ICONS[agent.id];
                const accent = ACCENT_STYLES[agent.accent];
                const position = NODE_POSITIONS[index];
                return (
                  <div
                    key={agent.id}
                    className="absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center"
                    style={{
                      left: `${position.x}%`,
                      top: `${position.y}%`,
                    }}
                  >
                    <div className="absolute bottom-full mb-2 hidden whitespace-nowrap text-center sm:block">
                      <p className="font-mono text-[7px] uppercase tracking-[0.17em] text-slate-600">
                        {agent.name}
                      </p>
                    </div>
                    <div
                      className={cn(
                        "relative grid h-12 w-12 place-items-center rounded-full border bg-[#070c15] shadow-[0_0_28px_-10px_rgba(0,0,0,0.8)] sm:h-14 sm:w-14",
                        accent.border,
                      )}
                    >
                      <span
                        className={cn(
                          "absolute inset-1.5 rounded-full border",
                          accent.border,
                        )}
                      />
                      <Icon
                        className={cn("h-4 w-4 sm:h-[18px] sm:w-[18px]", accent.text)}
                        strokeWidth={1.5}
                      />
                      <span
                        className={cn(
                          "absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full border border-[#070c15]",
                          accent.dot,
                        )}
                      />
                    </div>
                    <div className="mt-2 flex flex-col items-center">
                      <span
                        className={cn(
                          "font-mono text-[8px] font-semibold tracking-[0.16em]",
                          accent.text,
                        )}
                      >
                        {agent.callsign}
                      </span>
                      <span className="mt-0.5 hidden font-mono text-[6.5px] uppercase tracking-[0.14em] text-slate-700 sm:block">
                        {agent.role}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="relative mx-auto mt-2 flex max-w-md items-center justify-center gap-2 rounded-full border border-emerald-400/15 bg-emerald-400/[0.035] px-4 py-2 font-mono text-[8px] uppercase tracking-[0.2em] text-emerald-300/70">
              <span className="relative flex h-1.5 w-1.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-300 opacity-60" />
                <span className="relative h-1.5 w-1.5 rounded-full bg-emerald-300" />
              </span>
              Council synchronized // awaiting round 01
            </div>
          </div>

          <div className="flex flex-col gap-3 border-t border-white/[0.055] bg-black/20 p-4 sm:flex-row sm:items-center sm:justify-between md:px-5">
            <div className="flex items-center gap-2 font-mono text-[8px] uppercase tracking-[0.16em] text-slate-600">
              <LockKeyhole className="h-3.5 w-3.5 text-amber-300/50" />
              Interrogation runtime // phase 02 locked
            </div>
            <button
              type="button"
              disabled
              title="The agent runtime arrives in the next module"
              className={buttonVariants({
                variant: "subtle",
                size: "lg",
                className: "w-full cursor-not-allowed opacity-45 sm:w-auto",
              })}
            >
              <LockKeyhole className="h-3.5 w-3.5" />
              Launch round 01
            </button>
          </div>
        </CyberCard>

        <div className="space-y-5 xl:col-span-4">
          <CyberCard accent="violet" className="overflow-hidden">
            <div className="flex items-center justify-between border-b border-white/[0.055] px-4 py-3.5">
              <div className="flex items-center gap-2">
                <FileText className="h-3.5 w-3.5 text-violet-300/80" strokeWidth={1.6} />
                <span className="font-mono text-[9px] uppercase tracking-[0.2em] text-slate-400">
                  Mission dossier
                </span>
              </div>
              <Badge tone="emerald" dot>
                Indexed
              </Badge>
            </div>

            <div className="p-5">
              <Badge tone="violet">{project.profile.domain}</Badge>
              <h2 className="mt-3 text-xl font-semibold leading-tight tracking-[-0.03em] text-white">
                {project.profile.title}
              </h2>
              <p className="mt-3 line-clamp-4 text-[11.5px] leading-5 text-slate-500">
                {project.profile.abstract}
              </p>

              <div className="mt-5 grid grid-cols-3 divide-x divide-white/[0.05] rounded-lg border border-white/[0.055] bg-black/20">
                <RoomMetric
                  icon={<Layers className="h-3 w-3" />}
                  label="Chunks"
                  value={formatNumber(project.document.chunks.length)}
                />
                <RoomMetric
                  icon={<Sparkles className="h-3 w-3" />}
                  label="Claims"
                  value={String(project.profile.innovations.length)}
                />
                <RoomMetric
                  icon={<ShieldCheck className="h-3 w-3" />}
                  label="Conf."
                  value={`${Math.round(project.analysis.confidence * 100)}%`}
                />
              </div>

              <div className="mt-5">
                <p className="font-mono text-[7.5px] uppercase tracking-[0.17em] text-slate-600">
                  Stack signatures
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {project.profile.techStack.slice(0, 7).map((technology) => (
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
            </div>

            <div className="border-t border-white/[0.05] px-5 py-3">
              <Link
                href="/upload"
                className="flex items-center justify-between font-mono text-[8px] uppercase tracking-[0.16em] text-slate-600 transition-colors hover:text-cyan-200"
              >
                Ingest another dossier
                <ChevronRight className="h-3 w-3" />
              </Link>
            </div>
          </CyberCard>

          <CyberCard className="overflow-hidden">
            <div className="flex items-center justify-between border-b border-white/[0.055] px-4 py-3.5">
              <div className="flex items-center gap-2">
                <Users className="h-3.5 w-3.5 text-cyan-300/80" strokeWidth={1.6} />
                <span className="font-mono text-[9px] uppercase tracking-[0.2em] text-slate-400">
                  Round sequence
                </span>
              </div>
              <Badge tone="amber" dot>
                04 queued
              </Badge>
            </div>

            <div className="divide-y divide-white/[0.045]">
              {ROUNDS.map((round, index) => (
                <div key={round.code} className="flex items-start gap-3 px-4 py-3">
                  <span className="mt-0.5 font-mono text-[8px] tracking-[0.12em] text-slate-700">
                    {round.code}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-[11px] font-medium text-slate-300">
                      {round.title}
                    </p>
                    <p className="mt-1 text-[10px] leading-4 text-slate-600">
                      {round.description}
                    </p>
                  </div>
                  <span
                    className={cn(
                      "mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full",
                      index === 0 ? "bg-cyan-300/70" : "bg-slate-700",
                    )}
                  />
                </div>
              ))}
            </div>

            <div className="border-t border-white/[0.05] p-4">
              <div className="rounded-md border border-amber-400/15 bg-amber-400/[0.035] px-3 py-2.5">
                <p className="font-mono text-[7.5px] uppercase tracking-[0.16em] text-amber-300/65">
                  Phase 02
                </p>
                <p className="mt-1 text-[10px] leading-4 text-slate-500">
                  The room foundation is armed. Agent interrogation logic plugs
                  into this state next.
                </p>
              </div>
            </div>
          </CyberCard>
        </div>
      </div>

      <CyberCard className="overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.055] px-4 py-3">
          <div className="flex items-center gap-2">
            <Terminal className="h-3.5 w-3.5 text-emerald-300/70" strokeWidth={1.6} />
            <span className="font-mono text-[9px] uppercase tracking-[0.2em] text-slate-400">
              Room telemetry
            </span>
          </div>
          <Badge tone="neutral" dot>
            Session-local feed
          </Badge>
        </div>
        <div className="bg-[#03060b] p-4 font-mono text-[10px] leading-6 md:p-5">
          <LogLine time="T+00:01" tone="emerald" label="Handshake">
            Session authenticated {"//"} {project.id}
          </LogLine>
          <LogLine time="T+00:01" tone="cyan" label="Dossier">
            {project.document.fileName} {"//"} {formatNumber(project.document.wordCount)} words
          </LogLine>
          <LogLine time="T+00:02" tone="violet" label="Retrieval">
            {formatNumber(project.document.chunks.length)} semantic chunks mounted {"//"} RAG ready
          </LogLine>
          <LogLine time="T+00:03" tone="emerald" label="Council">
            05 agents synchronized {"//"} calibration complete
          </LogLine>
          <LogLine time="T+00:03" tone="amber" label="Authorization">
            Round 01 pending {"//"} phase 02 runtime offline
          </LogLine>
          <p className="mt-2 flex items-center gap-2 text-slate-700">
            <span className="text-emerald-300/60">aegis@room_01</span>
            <span>:</span>
            <span className="terminal-cursor" />
          </p>
        </div>
      </CyberCard>

      <div className="flex items-center justify-between">
        <Link
          href="/"
          className="flex items-center gap-2 font-mono text-[8px] uppercase tracking-[0.17em] text-slate-600 transition-colors hover:text-slate-300"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Command center
        </Link>
        <div className="flex items-center gap-2 font-mono text-[8px] uppercase tracking-[0.17em] text-emerald-300/50">
          <Radio className="h-3.5 w-3.5" />
          Room link stable
        </div>
      </div>
    </div>
  );
}

function EmptyRoom() {
  return (
    <CyberCard accent="violet" bracket className="relative overflow-hidden">
      <div className="pointer-events-none absolute inset-0 bg-grid opacity-30 mask-fade" />
      <div className="relative flex min-h-[520px] flex-col items-center justify-center px-6 py-14 text-center">
        <div className="relative mb-7 grid h-24 w-24 place-items-center">
          <span className="absolute inset-0 rounded-full border border-white/[0.07]" />
          <span className="absolute inset-2 rounded-full border border-dashed border-white/[0.08] animate-[spin_22s_linear_infinite]" />
          <span className="absolute inset-5 rounded-full border border-violet-300/10" />
          <LockKeyhole className="h-7 w-7 text-slate-500" strokeWidth={1.4} />
        </div>
        <Badge tone="neutral">Room sealed</Badge>
        <h2 className="mt-4 text-2xl font-semibold tracking-[-0.03em] text-slate-200">
          No dossier has entered the room.
        </h2>
        <p className="mt-3 max-w-md text-sm leading-6 text-slate-500">
          The chamber needs an indexed project brief before the agent council
          can calibrate. Start with ingestion, then return to this room.
        </p>
        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <Link href="/upload" className={buttonVariants({ variant: "primary", size: "lg" })}>
            <FileText className="h-4 w-4" />
            Ingest a dossier
          </Link>
          <Link href="/" className={buttonVariants({ variant: "outline", size: "lg" })}>
            <ArrowLeft className="h-4 w-4" />
            Command center
          </Link>
        </div>
      </div>
    </CyberCard>
  );
}

function RoomMetric({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="px-2 py-2.5 text-center">
      <div className="flex items-center justify-center gap-1 font-mono text-[6.5px] uppercase tracking-[0.12em] text-slate-600">
        <span className="text-slate-700">{icon}</span>
        {label}
      </div>
      <p className="mt-1 font-mono text-[10px] text-slate-300">{value}</p>
    </div>
  );
}

function LogLine({
  time,
  tone,
  label,
  children,
}: {
  time: string;
  tone: "emerald" | "cyan" | "violet" | "amber";
  label: string;
  children: React.ReactNode;
}) {
  const toneStyles = {
    emerald: "text-emerald-300/70",
    cyan: "text-cyan-300/70",
    violet: "text-violet-300/70",
    amber: "text-amber-300/70",
  };

  return (
    <p className="flex flex-wrap items-baseline gap-x-2">
      <span className="text-slate-700">[{time}]</span>
      <span className={toneStyles[tone]}>{label.toUpperCase()}</span>
      <span className="text-slate-500">{children}</span>
    </p>
  );
}
