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
import { useLanguage } from "@/components/providers/LanguageProvider";
import { loadProject } from "@/lib/session";
import { cn, formatNumber } from "@/lib/utils";
import type { DefenseProject } from "@/types";

export function ActiveDossier({ compact = false }: { compact?: boolean }) {
  const { t, dictionary, language } = useLanguage();
  const [project, setProject] = useState<DefenseProject | null | undefined>(
    undefined,
  );

  useEffect(() => {
    setProject(loadProject());
  }, []);

  if (project === undefined) {
    return (
      <CyberCard
        className={cn(
          "animate-pulse bg-white/[0.012]",
          compact ? "h-[140px]" : "h-[164px]",
        )}
      />
    );
  }

  // In the compact sidebar variant the page already owns the import call to
  // action, so the empty card would only repeat it.
  if (!project) {
    if (compact) return null;

    return (
      <CyberCard className="flex flex-col items-start justify-between gap-5 p-5 sm:flex-row sm:items-center sm:p-6">
        <div className="flex items-start gap-4">
          <div className="grid h-11 w-11 shrink-0 place-items-center rounded-lg border border-white/[0.07] bg-white/[0.025]">
            <FileSearch className="h-5 w-5 text-slate-500" strokeWidth={1.5} />
          </div>
          <div>
            <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-slate-600">
              {t("dashboard.dossier.active")}
            </p>
            <h3 className="mt-1.5 text-sm font-medium text-slate-300">
              {t("dashboard.dossier.emptyTitle")}
            </h3>
            <p className="mt-1 text-xs leading-5 text-slate-500">
              {t("dashboard.dossier.emptyBody")}
            </p>
          </div>
        </div>
        <Link href="/upload" className={buttonVariants({ variant: "outline" })}>
          <ScanLine className="h-3.5 w-3.5" />
          {t("dashboard.dossier.ingest")}
        </Link>
      </CyberCard>
    );
  }

  const confidence = Math.round(project.analysis.confidence * 100);
  const status = dictionary.dashboard.dossier.status[project.status];
  const locale = language === "cn" ? "zh-CN" : "en-US";

  return (
    <CyberCard accent="cyan" bracket className="overflow-hidden">
      <div
        className={cn(
          "flex flex-col gap-5 p-5 md:p-6",
          compact
            ? "gap-4 p-4 md:p-4"
            : "xl:flex-row xl:items-center xl:justify-between",
        )}
      >
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2.5">
            <Badge tone="emerald" dot pulse>
              {t("dashboard.dossier.indexed")}
            </Badge>
            <span className="font-mono text-[9px] uppercase tracking-[0.18em] text-slate-600">
              {project.id}
            </span>
          </div>
          <h3
            className={cn(
              "mt-3 truncate font-semibold tracking-[-0.025em] text-white",
              compact ? "text-base" : "text-xl",
            )}
          >
            {project.profile.title}
          </h3>
          <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px] text-slate-500">
            <span>{project.profile.domain}</span>
            <span className="hidden h-1 w-1 rounded-full bg-slate-700 sm:block" />
            <span>{project.document.fileName}</span>
            <span className="hidden h-1 w-1 rounded-full bg-slate-700 sm:block" />
            <span>
              {project.analysis.detectedSections.length}{" "}
              {t("dashboard.dossier.sectionsDetected")}
            </span>
          </div>
        </div>

        <div
          className={cn(
            "grid grid-cols-3 divide-x divide-white/[0.06] overflow-hidden rounded-lg border border-white/[0.06] bg-black/20",
            !compact && "xl:min-w-[380px]",
          )}
        >
          <Metric
            compact={compact}
            label={t("dashboard.dossier.confidence")}
            value={`${confidence}%`}
            icon={<ShieldCheck className="h-3 w-3" />}
          />
          <Metric
            compact={compact}
            label={t("dashboard.dossier.ragChunks")}
            value={formatNumber(project.document.chunks.length)}
            icon={<Layers className="h-3 w-3" />}
          />
          <Metric
            compact={compact}
            label={t("dashboard.dossier.words")}
            value={formatNumber(project.document.wordCount)}
            icon={<ScanLine className="h-3 w-3" />}
          />
        </div>

        <div className={compact ? "w-full" : "flex shrink-0 items-center gap-2"}>
          <Link
            href="/studio"
            className={buttonVariants({
              variant: "primary",
              size: compact ? "sm" : "md",
              className: compact ? "w-full justify-center" : undefined,
            })}
          >
            {t("dashboard.dossier.enterRoom")}
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
      <div
        className={cn(
          "border-t border-white/[0.05] px-5 py-2.5 font-mono text-[8px] uppercase tracking-[0.18em] text-slate-600",
          compact ? "px-4 md:px-4" : "md:px-6",
        )}
      >
        {t("dashboard.dossier.statusLabel")} {status}{" "}
        <span className="text-slate-700">·</span>{" "}
        {t("dashboard.dossier.indexedAt")}{" "}
        {new Date(project.analysis.indexedAt).toLocaleTimeString(locale, {
          hour: "2-digit",
          minute: "2-digit",
        })}{" "}
        <span className="text-slate-700">·</span>{" "}
        {t("dashboard.dossier.sessionLocal")}
      </div>
    </CyberCard>
  );
}

function Metric({
  label,
  value,
  icon,
  compact = false,
}: {
  label: string;
  value: string;
  icon: React.ReactNode;
  compact?: boolean;
}) {
  return (
    <div className={compact ? "px-3 py-2.5" : "px-5 py-3"}>
      <div
        className={cn(
          "flex items-center gap-1.5 font-mono uppercase tracking-[0.16em] text-slate-600",
          compact ? "text-[7px]" : "text-[8px]",
        )}
      >
        <span className="text-slate-600">{icon}</span>
        {label}
      </div>
      <p
        className={cn(
          "mt-1 font-mono text-slate-200",
          compact ? "text-[12px]" : "text-sm",
        )}
      >
        {value}
      </p>
    </div>
  );
}
