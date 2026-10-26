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
import { useLanguage } from "@/components/providers/LanguageProvider";
import { useTheme } from "@/components/providers/ThemeProvider";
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
}

interface RadarPalette {
  cyan: string;
  violet: string;
  canvas: string;
  panel: string;
  grid: string;
  tick: string;
  cyanRgb: string;
  violetRgb: string;
}

function RadarTooltip({
  active,
  payload,
  palette,
  thresholdLabel,
}: TooltipProps<number, string> & {
  palette: RadarPalette;
  thresholdLabel: string;
}) {
  const point = payload?.[0]?.payload as RadarPoint | undefined;
  if (!active || !point) return null;

  return (
    <div
      className="rounded-md border border-white/10 px-3 py-2 backdrop-blur"
      style={{
        backgroundColor: `color-mix(in srgb, ${palette.panel} 95%, transparent)`,
        boxShadow: `0 8px 24px -10px color-mix(in srgb, ${palette.cyan} 35%, transparent)`,
      }}
    >
      <p
        className="font-mono text-[8px] uppercase tracking-[0.18em]"
        style={{ color: palette.tick }}
      >
        {point.label}
      </p>
      <p
        className="mt-1 font-mono text-[18px] font-semibold tabular-nums"
        style={{ color: palette.cyan }}
      >
        {point.score}
        <span
          className="ml-1 text-[9px] font-normal"
          style={{ color: palette.tick }}
        >
          /100
        </span>
      </p>
      <p
        className="mt-1 border-t border-white/[0.06] pt-1 font-mono text-[7.5px] uppercase tracking-[0.14em]"
        style={{
          color: `color-mix(in srgb, ${palette.violet} 75%, transparent)`,
        }}
      >
        {thresholdLabel} · {point.threshold}
      </p>
    </div>
  );
}

export function EvaluationRadar({
  dimensions,
  overallScore,
}: EvaluationRadarProps) {
  const { dictionary, t } = useLanguage();
  const { theme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  const dark = theme === "dark";
  const palette: RadarPalette = {
    cyan: dark ? "#22d3ee" : "#0891b2",
    violet: dark ? "#a78bfa" : "#6d28d9",
    canvas: dark ? "#04060b" : "#f6f8fc",
    panel: dark ? "#070c16" : "#ffffff",
    grid: dark ? "rgba(148,163,184,0.16)" : "rgba(51,65,85,0.16)",
    tick: dark ? "#94a3b8" : "#475569",
    cyanRgb: dark ? "34,211,238" : "8,145,178",
    violetRgb: dark ? "167,139,250" : "109,40,217",
  };

  const data: RadarPoint[] = REPORT_DIMENSION_ORDER.map((id) => {
    const dimension = dimensions.find((item) => item.id === id);

    return {
      id,
      axis: dictionary.dimensions[id].short,
      score: Math.max(0, Math.min(100, dimension?.score ?? 0)),
      threshold: 60,
      label: dictionary.dimensions[id].label,
    };
  });

  return (
    <div className="relative h-[300px] w-full sm:h-[340px]">
      {mounted ? (
        <ResponsiveContainer width="100%" height="100%">
          <RadarChart data={data} outerRadius="74%" margin={{ top: 18, right: 30, bottom: 18, left: 30 }}>
            <defs>
              <linearGradient id="radar-score-fill" x1="0" y1="0" x2="1" y2="1">
                <stop
                  offset="0%"
                  stopColor={palette.cyan}
                  stopOpacity={dark ? 0.5 : 0.24}
                />
                <stop
                  offset="55%"
                  stopColor={palette.cyan}
                  stopOpacity={dark ? 0.22 : 0.12}
                />
                <stop
                  offset="100%"
                  stopColor={palette.violet}
                  stopOpacity={dark ? 0.2 : 0.12}
                />
              </linearGradient>
              <linearGradient id="radar-score-stroke" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor={palette.cyan} />
                <stop offset="100%" stopColor={palette.violet} />
              </linearGradient>
            </defs>

            <PolarGrid
              gridType="polygon"
              stroke={palette.grid}
              strokeDasharray="1 4"
            />
            <PolarAngleAxis
              dataKey="axis"
              tick={{
                fill: palette.tick,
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
                fill: palette.tick,
                fontSize: 7.5,
                fontFamily: "var(--font-mono), monospace",
              }}
            />

            <Radar
              name={t("report.radar.passThreshold")}
              dataKey="threshold"
              stroke={`rgba(${palette.violetRgb}, ${dark ? 0.55 : 0.45})`}
              strokeWidth={1}
              strokeDasharray="4 4"
              fill="none"
              dot={false}
              isAnimationActive={false}
            />
            <Radar
              name={t("report.radar.evaluated")}
              dataKey="score"
              stroke="url(#radar-score-stroke)"
              strokeWidth={2}
              fill="url(#radar-score-fill)"
              fillOpacity={1}
              dot={{
                r: 3,
                fill: palette.canvas,
                stroke: palette.cyan,
                strokeWidth: 1.5,
              }}
              activeDot={{
                r: 4.5,
                fill: palette.canvas,
                stroke: palette.cyan,
                strokeWidth: 2,
              }}
              isAnimationActive
              animationDuration={900}
              animationEasing="ease-out"
            />
            <Tooltip
              content={
                <RadarTooltip
                  palette={palette}
                  thresholdLabel={t("report.radar.passThreshold")}
                />
              }
              cursor={{ stroke: `rgba(${palette.cyanRgb}, 0.25)`, strokeWidth: 1 }}
            />
          </RadarChart>
        </ResponsiveContainer>
      ) : (
        <div className="h-full w-full animate-pulse rounded-lg bg-white/[0.02]" />
      )}

      <div className="pointer-events-none absolute inset-0 grid place-items-center">
        <div className="text-center">
          <p
            className="font-mono text-[1.65rem] font-semibold leading-none tabular-nums"
            style={{
              color: palette.cyan,
              textShadow: `0 0 22px color-mix(in srgb, ${palette.cyan} 30%, transparent)`,
            }}
          >
            {overallScore}
          </p>
          <p className="mt-1 font-mono text-[7px] uppercase tracking-[0.2em] text-slate-600">
            {t("report.radar.weighted")}
          </p>
        </div>
      </div>
    </div>
  );
}
