"use client";

import { Cpu, MessageSquare, Rocket, Sparkles } from "lucide-react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { REPORT_DIMENSION_ORDER, REPORT_DIMENSIONS } from "@/lib/report-dimensions";
import { cn } from "@/lib/utils";
import type { EvaluationDimensionId } from "@/types";

const DIMENSION_ICONS: Record<EvaluationDimensionId, typeof Cpu> = {
  "technical-depth": Cpu,
  "defense-expression": MessageSquare,
  "innovation-rigor": Sparkles,
  "practical-deployment": Rocket,
};

interface DimensionListProps {
  dense?: boolean;
  className?: string;
}

/** Shared four-dimension breakdown used by the home page and the ingestion rail. */
export function DimensionList({ dense = false, className }: DimensionListProps) {
  const { dictionary } = useLanguage();

  return (
    <div className={cn("divide-y divide-white/[0.045]", className)}>
      {REPORT_DIMENSION_ORDER.map((dimensionId) => {
        const meta = REPORT_DIMENSIONS[dimensionId];
        const copy = dictionary.dimensions[dimensionId];
        const Icon = DIMENSION_ICONS[dimensionId];
        const weight = Math.round(meta.weight * 100);

        return (
          <div
            key={dimensionId}
            className={cn(
              "group flex items-start gap-3 transition-colors hover:bg-white/[0.018]",
              dense ? "px-4 py-3" : "px-5 py-4",
            )}
          >
            <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-md border border-cyan-400/30 bg-cyan-400/[0.07]">
              <Icon className="h-4 w-4 text-cyan-300" strokeWidth={1.6} />
            </span>

            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-3">
                <span className="font-mono text-[10px] font-semibold tracking-[0.16em] text-cyan-300">
                  {copy.label}
                </span>
                <span className="shrink-0 font-mono text-[8px] tracking-[0.14em] text-slate-600">
                  {weight}%
                </span>
              </div>

              <p className="mt-1.5 text-[10px] leading-5 text-slate-500">
                {copy.summary}
              </p>

              <div className="mt-2 h-0.5 overflow-hidden rounded-full bg-white/[0.05]">
                <span
                  className="block h-full rounded-full bg-cyan-400/45 transition-[width] duration-300"
                  style={{ width: `${weight}%` }}
                />
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
