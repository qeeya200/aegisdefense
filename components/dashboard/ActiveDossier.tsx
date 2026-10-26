"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  FileSearch,
  Layers,
  ScanLine,
  ShieldCheck,
} from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { buttonVariants } from "@/components/ui/Button";
import { CyberCard } from "@/components/CyberCard";
import { loadProject } from "@/lib/session";
import { formatNumber } from "@/lib/utils";
import type { DefenseProject } from "@/types";

export function ActiveDossier() {
  const [project, setProject] = useState<DefenseProject | null | undefined>(
    undefined,
  );

  useEffect(() => {
    setProject(loadProject());
  }, []);

  if (project === undefined) {
    return (
      <CyberCard className="h-[164px] animate-pulse bg-white/[0.012]" />
    );
  }

  if (!project) {
    return (
      <CyberCard className="flex flex-col items-start justify-between gap-5 p-5 sm:flex-row sm:items-center sm:p-6">
        <div className="flex items-start gap-4">
          <div className="grid h-11 w-11 shrink-0 place-items-center rounded-lg border border-white/[0.07] bg-white/[0.025]">
            <FileSearch className="h-5 w-5 text-slate-500" strokeWidth={1.5} />
          </div>
          <div>
            <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-slate-600">
              Active operation
            </p>
            <h3 className="mt-1.5 text-sm font-medium text-slate-300">
              No dossier staged in this session
            </h3>
            <p className="mt-1 text-xs leading-5 text-slate-500">
              Ingest a project brief to arm the agent council and open the
              defense room.
            </p>
          </div>
        </div>
        <Link href="/upload" className={buttonVariants({ variant: "outline" })}>
          <ScanLine className="h-3.5 w-3.5" />
          Ingest dossier
        </Link>
      </CyberCard>
    );
  }

  const confidence = Math.round(project.analysis.confidence * 100);

  return (
    <CyberCard accent="cyan" bracket className="overflow-hidden">
      <div className="flex flex-col gap-5 p-5 md:p-6 xl:flex-row xl:items-center xl:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2.5">
            <Badge tone="emerald" dot pulse>
              Dossier indexed
            </Badge>
            <span className="font-mono text-[9px] uppercase tracking-[0.18em] text-slate-600">
              {project.id}
            </span>
          </div>
          <h3 className="mt-3 truncate text-xl font-semibold tracking-[-0.025em] text-white">
            {project.profile.title}
          </h3>
          <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px] text-slate-500">
            <span>{project.profile.domain}</span>
            <span className="hidden h-1 w-1 rounded-full bg-slate-700 sm:block" />
            <span>{project.document.fileName}</span>
            <span className="hidden h-1 w-1 rounded-full bg-slate-700 sm:block" />
            <span>{project.analysis.detectedSections.length} sections detected</span>
          </div>
        </div>

        <div className="grid grid-cols-3 divide-x divide-white/[0.06] rounded-lg border border-white/[0.06] bg-black/20 xl:min-w-[380px]">
          <Metric
            label="Confidence"
            value={`${confidence}%`}
            icon={<ShieldCheck className="h-3 w-3" />}
          />
          <Metric
            label="RAG chunks"
            value={formatNumber(project.document.chunks.length)}
            icon={<Layers className="h-3 w-3" />}
          />
          <Metric
            label="Words"
            value={formatNumber(project.document.wordCount)}
            icon={<ScanLine className="h-3 w-3" />}
          />
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <Link
            href="/studio"
            className={buttonVariants({ variant: "primary", size: "md" })}
          >
            Enter room
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
      <div className="border-t border-white/[0.05] px-5 py-2.5 font-mono text-[8px] uppercase tracking-[0.18em] text-slate-600 md:px-6">
        Status {project.status} {"//"} indexed{" "}
        {new Date(project.analysis.indexedAt).toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        })}{" "}
        {"//"} session-local
      </div>
    </CyberCard>
  );
}

function Metric({
  label,
  value,
  icon,
}: {
  label: string;
  value: string;
  icon: React.ReactNode;
}) {
  return (
    <div className="px-5 py-3">
      <div className="flex items-center gap-1.5 font-mono text-[8px] uppercase tracking-[0.16em] text-slate-600">
        <span className="text-slate-600">{icon}</span>
        {label}
      </div>
      <p className="mt-1 font-mono text-sm text-slate-200">{value}</p>
    </div>
  );
}
