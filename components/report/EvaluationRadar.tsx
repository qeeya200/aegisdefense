"use client";

import { useEffect, useState } from "react";
import {
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
  type TooltipProps,
} from "recharts";
import {
  REPORT_DIMENSIONS,
  REPORT_DIMENSION_ORDER,
} from "@/lib/report-dimensions";
import type { DefenseReportDimension, EvaluationDimensionId } from "@/types";

interface EvaluationRadarProps {
  dimensions: DefenseReportDimension[];
  overallScore: number;
}

interface RadarPoint {
  id: EvaluationDimensionId;
  axis: string;
  score: number;
  threshold: number;
  label: string;
  labelZh: string;
}

function RadarTooltip({ active, payload }: TooltipProps<number, string>) {
  const point = payload?.[0]?.payload as RadarPoint | undefined;
  if (!active || !point) return null;

  return (
    <div className="rounded-md border border-white/10 bg-[#060b14]/95 px-3 py-2 shadow-[0_0_24px_-6px_rgba(34,211,238,0.4)] backdrop-blur">
      <p className="font-mono text-[8px] uppercase tracking-[0.18em] text-slate-500">
        {point.label} · {point.labelZh}
      </p>
      <p className="mt-1 font-mono text-[18px] font-semibold tabular-nums text-cyan-300">
        {point.score}
        <span className="ml-1 text-[9px] font-normal text-slate-600">/100</span>
      </p>
      <p className="mt-1 border-t border-white/[0.06] pt-1 font-mono text-[7.5px] uppercase tracking-[0.14em] text-violet-300/60">
        Pass threshold · {point.threshold}
      </p>
    </div>
  );
}

export function EvaluationRadar({
  dimensions,
  overallScore,
}: EvaluationRadarProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  const data: RadarPoint[] = REPORT_DIMENSION_ORDER.map((id) => {
    const meta = REPORT_DIMENSIONS[id];
    const dimension = dimensions.find((item) => item.id === id);

    return {
      id,
      axis: meta.shortLabel,
      score: Math.max(0, Math.min(100, dimension?.score ?? 0)),
      threshold: 60,
      label: meta.label,
      labelZh: meta.labelZh,
    };
  });

  return (
    <div className="relative h-[300px] w-full sm:h-[340px]">
      {mounted ? (
        <ResponsiveContainer width="100%" height="100%">
          <RadarChart data={data} outerRadius="74%" margin={{ top: 18, right: 30, bottom: 18, left: 30 }}>
            <defs>
              <linearGradient id="radar-score-fill" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#22d3ee" stopOpacity={0.5} />
                <stop offset="55%" stopColor="#22d3ee" stopOpacity={0.22} />
                <stop offset="100%" stopColor="#a78bfa" stopOpacity={0.2} />
              </linearGradient>
              <linearGradient id="radar-score-stroke" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#67e8f9" />
                <stop offset="100%" stopColor="#c4b5fd" />
              </linearGradient>
            </defs>

            <PolarGrid
              gridType="polygon"
              stroke="rgba(148,163,184,0.16)"
              strokeDasharray="1 4"
            />
            <PolarAngleAxis
              dataKey="axis"
              tick={{
                fill: "#94a3b8",
                fontSize: 9,
                fontFamily: "var(--font-mono), monospace",
                letterSpacing: "0.08em",
              }}
            />
            <PolarRadiusAxis
              angle={90}
              domain={[0, 100]}
              tickCount={5}
              axisLine={false}
              tickLine={false}
              tick={{
                fill: "#334155",
                fontSize: 7.5,
                fontFamily: "var(--font-mono), monospace",
              }}
            />

            <Radar
              name="Pass threshold"
              dataKey="threshold"
              stroke="rgba(167,139,250,0.55)"
              strokeWidth={1}
              strokeDasharray="4 4"
              fill="none"
              dot={false}
              isAnimationActive={false}
            />
            <Radar
              name="Evaluated score"
              dataKey="score"
              stroke="url(#radar-score-stroke)"
              strokeWidth={2}
              fill="url(#radar-score-fill)"
              fillOpacity={1}
              dot={{ r: 3, fill: "#04060b", stroke: "#67e8f9", strokeWidth: 1.5 }}
              activeDot={{ r: 4.5, fill: "#04060b", stroke: "#a5f3fc", strokeWidth: 2 }}
              isAnimationActive
              animationDuration={900}
              animationEasing="ease-out"
            />
            <Tooltip
              content={<RadarTooltip />}
              cursor={{ stroke: "rgba(34,211,238,0.25)", strokeWidth: 1 }}
            />
          </RadarChart>
        </ResponsiveContainer>
      ) : (
        <div className="h-full w-full animate-pulse rounded-lg bg-white/[0.02]" />
      )}

      <div className="pointer-events-none absolute inset-0 grid place-items-center">
        <div className="text-center">
          <p
            className="font-mono text-[1.65rem] font-semibold leading-none tabular-nums text-cyan-200"
            style={{ textShadow: "0 0 22px rgba(34,211,238,0.35)" }}
          >
            {overallScore}
          </p>
          <p className="mt-1 font-mono text-[7px] uppercase tracking-[0.2em] text-slate-600">
            Weighted
          </p>
        </div>
      </div>
    </div>
  );
}
