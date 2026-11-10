import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Database,
  FileUp,
  Gauge,
  ShieldCheck,
  Sparkles,
  Swords,
  Terminal,
  type LucideIcon,
} from "lucide-react";
import { DefenseDialogue } from "@/components/dashboard/DefenseDialogue";
import { DimensionList } from "@/components/dashboard/DimensionList";
import { Badge } from "@/components/ui/Badge";
import { buttonVariants } from "@/components/ui/button-variants";
import { T } from "@/components/ui/T";
import type { TranslationKey } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Command Center",
};

const CAPABILITIES: Array<{
  value: string;
  labelKey: TranslationKey;
}> = [
  {
    value: "05",
    labelKey: "dashboard.capabilities.adversarialAgents",
  },
  {
    value: "03",
    labelKey: "dashboard.capabilities.defenseRounds",
  },
  {
    value: "07",
    labelKey: "dashboard.capabilities.evaluationAxes",
  },
  {
    value: "RAG",
    labelKey: "dashboard.capabilities.evidenceGrounded",
  },
];

const PROTOCOL_STEPS: Array<{
  titleKey: TranslationKey;
  descriptionKey: TranslationKey;
  icon: LucideIcon;
}> = [
  {
    titleKey: "dashboard.steps.ingest.title",
    descriptionKey: "dashboard.steps.ingest.description",
    icon: FileUp,
  },
  {
    titleKey: "dashboard.steps.index.title",
    descriptionKey: "dashboard.steps.index.description",
    icon: Database,
  },
  {
    titleKey: "dashboard.steps.council.title",
    descriptionKey: "dashboard.steps.council.description",
    icon: Swords,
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
    <div className="space-y-12 pt-4 lg:pt-5">
      <section className="grid items-center gap-8 xl:grid-cols-[1.05fr_0.95fr] xl:gap-6">
        <div className="max-w-2xl">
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

          <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-[8.5px] uppercase tracking-[0.19em] text-slate-600">
            <span className="flex items-center gap-2">
              <Terminal className="h-3 w-3 text-cyan-300/50" />
              <T k="dashboard.hero.inputVector" />
            </span>
            <span className="h-1 w-1 rounded-full bg-slate-700" />
            <span>
              <T k="dashboard.hero.localEncryption" />
            </span>
            <span className="h-1 w-1 rounded-full bg-slate-700" />
            <span>
              <T k="dashboard.hero.quickRun" />
            </span>
          </div>
        </div>

        <div className="relative hidden xl:block">
          <DefenseDialogue className="ml-auto max-w-[460px]" />
        </div>

        <div className="relative mt-2 xl:hidden">
          <DefenseDialogue className="max-w-[460px]" />
        </div>
      </section>

      <section className="grid grid-cols-2 gap-x-6 gap-y-7 border-t border-white/[0.06] pt-7 md:grid-cols-4">
        {CAPABILITIES.map((item) => (
          <div key={item.labelKey}>
            <span className="font-mono text-xl text-slate-100">
              {item.value}
            </span>
            <p className="mt-1.5 text-[11px] leading-5 text-slate-500">
              <T k={item.labelKey} />
            </p>
          </div>
        ))}
      </section>

      <section aria-labelledby="architecture-heading">
        <div className="flex items-center gap-2.5">
          <span className="h-px w-7 bg-gradient-to-r from-cyan-400/70 to-transparent" />
          <span
            id="architecture-heading"
            className="font-mono text-[9px] uppercase tracking-[0.25em] text-slate-500"
          >
            <T k="dashboard.architecture" />
          </span>
        </div>

        <div className="mt-6 grid gap-10 xl:grid-cols-12 xl:gap-0">
          <div className="xl:col-span-7 xl:pr-10">
            <header className="border-b border-white/[0.06] pb-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="flex items-center gap-2 text-[15px] font-medium text-slate-100">
                  <ShieldCheck className="h-4 w-4 text-cyan-300/80" />
                  <T k="dashboard.sequence.title" />
                </h2>
                <Badge tone="cyan">
                  <T k="dashboard.sequence.badge" />
                </Badge>
              </div>
              <p className="mt-2 text-xs leading-5 text-slate-500">
                <T k="dashboard.sequence.subtitle" />
              </p>
            </header>

            <div>
              {PROTOCOL_STEPS.map((step, index) => {
                const Icon = step.icon;
                return (
                  <div
                    key={step.titleKey}
                    className={cn(
                      "relative flex gap-4 py-5",
                      index !== PROTOCOL_STEPS.length - 1 &&
                        "border-b border-white/[0.045]",
                    )}
                  >
                    <div className="flex flex-col items-center">
                      <span className="font-mono text-[10px] tracking-[0.16em] text-slate-600">
                        0{index + 1}
                      </span>
                      <div className="mt-3 grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-white/[0.08] bg-white/[0.025]">
                        <Icon
                          className="h-[17px] w-[17px] text-cyan-300/80"
                          strokeWidth={1.55}
                        />
                      </div>
                    </div>
                    <div className="min-w-0 flex-1 pt-0.5">
                      <h3 className="text-sm font-medium text-slate-200">
                        <T k={step.titleKey} />
                      </h3>
                      <p className="mt-1.5 max-w-xl text-xs leading-5 text-slate-500">
                        <T k={step.descriptionKey} />
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-5 flex flex-wrap gap-1.5">
              {EVALUATION_AXES.map((axis) => (
                <Badge key={axis} tone="neutral" size="tag">
                  <T k={axis} />
                </Badge>
              ))}
            </div>

            <Link
              href="/upload"
              className={buttonVariants({
                variant: "subtle",
                className: "mt-6 w-full justify-between",
              })}
            >
              <span className="flex items-center gap-2">
                <Sparkles className="h-3.5 w-3.5 text-cyan-300/70" />
                <T k="dashboard.sequence.begin" />
              </span>
              <ArrowRight className="h-3.5 w-3.5 text-slate-500" />
            </Link>
          </div>

          <div className="border-t border-white/[0.06] pt-10 xl:col-span-5 xl:border-l xl:border-t-0 xl:pl-10 xl:pt-0">
            <header className="border-b border-white/[0.06] pb-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="flex items-center gap-2 text-[15px] font-medium text-slate-100">
                  <Gauge className="h-4 w-4 text-cyan-300/80" />
                  <T k="dashboard.dimensions.title" />
                </h2>
                <Badge tone="cyan">
                  <T k="dashboard.dimensions.badge" />
                </Badge>
              </div>
              <p className="mt-2 text-xs leading-5 text-slate-500">
                <T k="dashboard.dimensions.subtitle" />
              </p>
            </header>

            <DimensionList className="-mx-5" />

            <div className="flex items-center justify-between border-t border-white/[0.06] py-3">
              <span className="font-mono text-[8px] uppercase tracking-[0.16em] text-slate-600">
                <T k="dashboard.dimensions.note" />
              </span>
              <span className="relative flex h-1.5 w-1.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-cyan-300 opacity-50" />
                <span className="relative h-1.5 w-1.5 rounded-full bg-cyan-300/70" />
              </span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
