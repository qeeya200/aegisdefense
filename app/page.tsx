import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Database,
  FileUp,
  MessageSquare,
  ShieldCheck,
  Sparkles,
  Swords,
  Terminal,
  type LucideIcon,
} from "lucide-react";
import { AgentCouncil } from "@/components/dashboard/AgentCouncil";
import { ActiveDossier } from "@/components/dashboard/ActiveDossier";
import { DefenseRadar } from "@/components/dashboard/DefenseRadar";
import { CyberCard } from "@/components/CyberCard";
import { Badge } from "@/components/ui/Badge";
import { buttonVariants } from "@/components/ui/Button";
import { T } from "@/components/ui/T";
import type { TranslationKey } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Command Center",
};

const CAPABILITIES: Array<{
  value: string;
  labelKey: TranslationKey;
  code: string;
}> = [
  {
    value: "05",
    labelKey: "dashboard.capabilities.adversarialAgents",
    code: "COUNCIL",
  },
  {
    value: "03",
    labelKey: "dashboard.capabilities.defenseRounds",
    code: "SEQUENCE",
  },
  {
    value: "07",
    labelKey: "dashboard.capabilities.evaluationAxes",
    code: "PROTOCOL",
  },
  {
    value: "RAG",
    labelKey: "dashboard.capabilities.evidenceGrounded",
    code: "RETRIEVAL",
  },
];

const PROTOCOL_STEPS: Array<{
  code: string;
  titleKey: TranslationKey;
  descriptionKey: TranslationKey;
  icon: LucideIcon;
  accent: string;
}> = [
  {
    code: "01",
    titleKey: "dashboard.steps.ingest.title",
    descriptionKey: "dashboard.steps.ingest.description",
    icon: FileUp,
    accent: "text-cyan-300",
  },
  {
    code: "02",
    titleKey: "dashboard.steps.index.title",
    descriptionKey: "dashboard.steps.index.description",
    icon: Database,
    accent: "text-violet-300",
  },
  {
    code: "03",
    titleKey: "dashboard.steps.council.title",
    descriptionKey: "dashboard.steps.council.description",
    icon: Swords,
    accent: "text-fuchsia-300",
  },
];

const EVALUATION_AXES: TranslationKey[] = [
  "dashboard.axes.novelty",
  "dashboard.axes.methodology",
  "dashboard.axes.feasibility",
  "dashboard.axes.security",
  "dashboard.axes.ethics",
  "dashboard.axes.market",
  "dashboard.axes.defensibility",
];

export default function CommandCenterPage() {
  return (
    <div className="space-y-5">
      <section className="relative overflow-hidden rounded-2xl border border-white/[0.075] bg-surface/80 shadow-[0_30px_90px_-50px_rgba(0,0,0,1)]">
        <div className="pointer-events-none absolute inset-0 bg-grid mask-fade opacity-75" />
        <div className="pointer-events-none absolute -left-32 top-0 h-[420px] w-[420px] rounded-full bg-cyan-400/[0.055] blur-[90px]" />
        <div className="pointer-events-none absolute -right-20 top-10 h-[380px] w-[380px] rounded-full bg-violet-500/[0.07] blur-[90px]" />
        <div className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-cyan-300/50 to-transparent" />
        <div className="pointer-events-none absolute inset-y-0 left-0 w-px bg-gradient-to-b from-transparent via-cyan-400/20 to-transparent" />

        <div className="relative grid items-center gap-6 px-6 pb-8 pt-9 md:px-10 md:pb-10 md:pt-12 xl:grid-cols-[1.05fr_0.95fr] xl:pr-4 xl:gap-2 xl:py-3">
          <div className="relative z-10 max-w-2xl py-2">
            <Badge tone="cyan" dot pulse className="mb-6">
              <T k="dashboard.hero.badge" />
            </Badge>

            <h1 className="text-balance text-[2.65rem] font-semibold leading-[1.02] tracking-[-0.05em] text-white md:text-[4.15rem]">
              <T k="dashboard.hero.titleLine1" />
              <br />
              <T k="dashboard.hero.titleLine2" />
              <span className="mt-2 block text-gradient md:mt-3">
                <T k="dashboard.hero.accentLine1" />
                <br />
                <T k="dashboard.hero.accentLine2" />
              </span>
            </h1>

            <p className="mt-6 max-w-xl text-pretty text-sm leading-6 text-slate-400 md:text-[15px] md:leading-7">
              <T k="dashboard.hero.description" />
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link
                href="/upload"
                className={buttonVariants({ variant: "primary", size: "lg" })}
              >
                <FileUp className="h-4 w-4" />
                <T k="dashboard.hero.initialize" />
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                href="/studio"
                className={buttonVariants({ variant: "outline", size: "lg" })}
              >
                <Swords className="h-4 w-4" />
                <T k="dashboard.hero.enterRoom" />
              </Link>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-white/[0.055] pt-4 font-mono text-[8.5px] uppercase tracking-[0.19em] text-slate-600">
              <span className="flex items-center gap-2">
                <Terminal className="h-3 w-3 text-cyan-300/50" />
                <T k="dashboard.hero.inputVector" />
              </span>
              <span className="h-1 w-1 rounded-full bg-slate-700" />
              <span>
                <T k="dashboard.hero.localEncryption" />
              </span>
              <span className="h-1 w-1 rounded-full bg-slate-700" />
              <span className="text-emerald-300/55">
                <T k="dashboard.hero.parserReady" />
              </span>
            </div>
          </div>

          <div className="relative hidden xl:block">
            <DefenseRadar className="translate-x-3" />
          </div>

          <div className="relative mt-2 xl:hidden">
            <DefenseRadar className="max-w-[330px] opacity-90 sm:max-w-[390px]" />
          </div>
        </div>

        <div className="relative grid grid-cols-2 divide-x divide-white/[0.05] border-t border-white/[0.055] bg-black/20 md:grid-cols-4">
          {CAPABILITIES.map((item) => (
            <div key={item.code} className="px-5 py-4 md:px-7">
              <div className="flex items-baseline gap-2.5">
                <span className="font-mono text-lg text-slate-100">
                  {item.value}
                </span>
                <span className="font-mono text-[7px] uppercase tracking-[0.16em] text-slate-600">
                  {item.code}
                </span>
              </div>
              <p className="mt-1 text-[11px] text-slate-500">
                <T k={item.labelKey} />
              </p>
            </div>
          ))}
        </div>
      </section>

      <div className="flex items-center justify-between px-1 pt-2">
        <div className="flex items-center gap-2.5">
          <span className="h-px w-7 bg-gradient-to-r from-cyan-400/70 to-transparent" />
          <span className="font-mono text-[9px] uppercase tracking-[0.25em] text-slate-500">
            <T k="dashboard.architecture" />
          </span>
        </div>
        <Badge tone="neutral">
          <T k="dashboard.protocolVersion" />
        </Badge>
      </div>

      <div className="grid gap-5 xl:grid-cols-12">
        <CyberCard
          accent="cyan"
          bracket
          className="flex flex-col xl:col-span-7"
        >
          <div className="flex items-start justify-between gap-4 border-b border-white/[0.055] px-5 py-4 md:px-6">
            <div>
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-3.5 w-3.5 text-cyan-300/80" />
                <h2 className="font-mono text-[10px] uppercase tracking-[0.2em] text-slate-300">
                  <T k="dashboard.sequence.title" />
                </h2>
              </div>
              <p className="mt-1.5 text-xs text-slate-500">
                <T k="dashboard.sequence.subtitle" />
              </p>
            </div>
            <Badge tone="neutral">
              <T k="dashboard.sequence.badge" />
            </Badge>
          </div>

          <div className="flex-1 px-5 py-2 md:px-6">
            {PROTOCOL_STEPS.map((step, index) => {
              const Icon = step.icon;
              return (
                <div
                  key={step.code}
                  className={cn(
                    "relative flex gap-4 py-5",
                    index !== PROTOCOL_STEPS.length - 1 &&
                      "border-b border-white/[0.045]",
                  )}
                >
                  <div className="flex flex-col items-center">
                    <div className="relative grid h-10 w-10 shrink-0 place-items-center rounded-lg border border-white/[0.08] bg-white/[0.025]">
                      <Icon
                        className={cn("h-[17px] w-[17px]", step.accent)}
                        strokeWidth={1.55}
                      />
                    </div>
                    {index !== PROTOCOL_STEPS.length - 1 ? (
                      <span className="absolute top-11 h-[calc(100%-28px)] w-px bg-gradient-to-b from-white/10 to-transparent" />
                    ) : null}
                  </div>
                  <div className="min-w-0 flex-1 pt-0.5">
                    <div className="flex items-center justify-between gap-3">
                      <h3 className="text-sm font-medium text-slate-200">
                        <T k={step.titleKey} />
                      </h3>
                      <span className="font-mono text-[9px] tracking-[0.18em] text-slate-700">
                        /{step.code}
                      </span>
                    </div>
                    <p className="mt-1.5 max-w-xl text-xs leading-5 text-slate-500">
                      <T k={step.descriptionKey} />
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="border-t border-white/[0.055] px-5 py-4 md:px-6">
            <div className="mb-4 flex flex-wrap gap-1.5">
              {EVALUATION_AXES.map((axis) => (
                <span
                  key={axis}
                  className="rounded border border-white/[0.06] bg-white/[0.018] px-2 py-1 font-mono text-[7.5px] uppercase tracking-[0.14em] text-slate-600"
                >
                  <T k={axis} />
                </span>
              ))}
            </div>
            <Link
              href="/upload"
              className={buttonVariants({
                variant: "subtle",
                className: "w-full justify-between",
              })}
            >
              <span className="flex items-center gap-2">
                <Sparkles className="h-3.5 w-3.5 text-cyan-300/70" />
                <T k="dashboard.sequence.begin" />
              </span>
              <ArrowRight className="h-3.5 w-3.5 text-slate-500" />
            </Link>
          </div>
        </CyberCard>

        <CyberCard accent="violet" className="flex flex-col xl:col-span-5">
          <div className="flex items-start justify-between gap-4 border-b border-white/[0.055] px-5 py-4">
            <div>
              <div className="flex items-center gap-2">
                <MessageSquare className="h-3.5 w-3.5 text-violet-300/80" />
                <h2 className="font-mono text-[10px] uppercase tracking-[0.2em] text-slate-300">
                  <T k="dashboard.council.title" />
                </h2>
              </div>
              <p className="mt-1.5 text-xs text-slate-500">
                <T k="dashboard.council.subtitle" />
              </p>
            </div>
            <Badge tone="violet" dot>
              <T k="dashboard.council.badge" />
            </Badge>
          </div>

          <div className="flex-1">
            <AgentCouncil />
          </div>

          <div className="flex items-center justify-between border-t border-white/[0.055] px-5 py-3">
            <span className="font-mono text-[8px] uppercase tracking-[0.16em] text-slate-600">
              <T k="dashboard.council.autoCalibrates" />
            </span>
            <span className="relative flex h-1.5 w-1.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-violet-300 opacity-50" />
              <span className="relative h-1.5 w-1.5 rounded-full bg-violet-300/70" />
            </span>
          </div>
        </CyberCard>
      </div>

      <div className="flex items-center justify-between px-1 pt-2">
        <div className="flex items-center gap-2.5">
          <span className="h-px w-7 bg-gradient-to-r from-violet-400/70 to-transparent" />
          <span className="font-mono text-[9px] uppercase tracking-[0.25em] text-slate-500">
            <T k="dashboard.ledger.title" />
          </span>
        </div>
        <span className="font-mono text-[8px] uppercase tracking-[0.18em] text-slate-700">
          <T k="dashboard.ledger.ephemeral" />
        </span>
      </div>

      <ActiveDossier />
    </div>
  );
}