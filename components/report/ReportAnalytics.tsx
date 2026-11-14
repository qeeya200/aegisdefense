"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Activity,
  PieChart as PieIcon,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { useTheme } from "@/components/providers/ThemeProvider";
import { CyberCard } from "@/components/CyberCard";
import type { StoredTranscriptMessage } from "@/lib/report-session";
import {
  SEVERITY_ORDER,
} from "@/lib/report-dimensions";
import type { DefenseReport, VulnerabilitySeverity } from "@/types";
import { ChartTooltipCard } from "./ChartTooltip";

interface ReportAnalyticsProps {
  report: DefenseReport;
  transcript: StoredTranscriptMessage[];
}

interface ChartPalette {
  cyan: string;
  panel: string;
  border: string;
  grid: string;
  tick: string;
  hover: string;
}

interface RoundPoint {
  round: number;
  chars: number;
  seconds: number | null;
}

function ChartHeading({
  icon: Icon,
  title,
  note,
}: {
  icon: typeof Activity;
  title: string;
  note: string;
}) {
  return (
    <div className="flex flex-wrap items-center gap-2 border-b border-line/60 px-4 py-3">
      <Icon className="h-3.5 w-3.5 shrink-0 text-cyan-300/80" strokeWidth={1.6} />
      <h3 className="font-mono text-[9px] uppercase tracking-[0.16em] text-slate-300">
        {title}
      </h3>
      <span className="font-mono text-[8px] uppercase tracking-[0.12em] text-slate-600">
        {note}
      </span>
    </div>
  );
}

function Stat({
  label,
  value,
  unit,
}: {
  label: string;
  value: string | number;
  unit?: string;
}) {
  return (
    <div className="rounded-lg border border-line/60 bg-elevated/40 px-3 py-2">
      <p className="font-mono text-[7.5px] uppercase tracking-[0.14em] text-slate-600">
        {label}
      </p>
      <p className="mt-1 font-mono text-[15px] font-semibold tabular-nums text-slate-200">
        {value}
        {unit ? (
          <span className="ml-0.5 text-[9px] font-normal text-slate-500">
            {unit}
          </span>
        ) : null}
      </p>
    </div>
  );
}

export function ReportAnalytics({ report, transcript }: ReportAnalyticsProps) {
  const { dictionary, t } = useLanguage();
  const { theme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  const dark = theme === "dark";
  const palette: ChartPalette = {
    cyan: dark ? "#60a5fa" : "#2563eb",
    panel: dark ? "#12161c" : "#ffffff",
    border: dark ? "rgba(148,163,184,0.25)" : "rgba(51,65,85,0.16)",
    grid: dark ? "rgba(148,163,184,0.14)" : "rgba(51,65,85,0.12)",
    tick: dark ? "#94a3b8" : "#475569",
    hover: dark ? "rgba(96,165,250,0.08)" : "rgba(37,99,235,0.06)",
  };

  const severityColors: Record<VulnerabilitySeverity, string> = {
    critical: dark ? "#fbbf24" : "#d97706",
    high: dark ? "#60a5fa" : "#2563eb",
    medium: dark ? "#64748b" : "#94a3b8",
  };

  const severityData = SEVERITY_ORDER.map((severity) => ({
    severity,
    count: report.vulnerabilities.filter(
      (item) => item.severity === severity,
    ).length,
  }));

  const riskTotal = severityData.reduce((sum, item) => sum + item.count, 0);
  const fixCoverage =
    riskTotal === 0
      ? 100
      : Math.round(
          (report.vulnerabilities.filter((item) => item.fix.length > 0).length /
            riskTotal) *
            100,
        );

  const rounds = useMemo<RoundPoint[]>(() => {
    const points: RoundPoint[] = [];
    let pendingUser: { chars: number; at?: string } | null = null;

    for (const message of transcript) {
      if (message.role === "user") {
        pendingUser = {
          chars: message.content.trim().length,
          at: message.at,
        };
        continue;
      }

      if (!pendingUser) continue;

      const start = pendingUser.at ? Date.parse(pendingUser.at) : Number.NaN;
      const end = message.at ? Date.parse(message.at) : Number.NaN;

      points.push({
        round: points.length + 1,
        chars: pendingUser.chars,
        seconds:
          Number.isNaN(start) || Number.isNaN(end)
            ? null
            : Math.max(0, Math.round((end - start) / 1000)),
      });
      pendingUser = null;
    }

    return points;
  }, [transcript]);

  const timedRounds = rounds.filter(
    (point): point is RoundPoint & { seconds: number } =>
      point.seconds !== null,
  );

  const averageReply =
    rounds.length === 0
      ? null
      : Math.round(
          rounds.reduce((sum, point) => sum + point.chars, 0) / rounds.length,
        );

  const averageResponse =
    timedRounds.length === 0
      ? null
      : Math.round(
          timedRounds.reduce((sum, point) => sum + point.seconds, 0) /
            timedRounds.length,
        );

  return (
    <section className="animate-fade-up animate-delay-200">
      <div className="mb-3 flex flex-wrap items-center gap-2.5">
        <span className="grid h-7 w-7 place-items-center rounded border border-cyan-400/20 bg-cyan-400/[0.06]">
          <Activity className="h-3.5 w-3.5 text-cyan-300/80" strokeWidth={1.5} />
        </span>
        <h2 className="font-mono text-[10px] uppercase tracking-[0.2em] text-slate-300">
          {t("report.analytics.title")}
        </h2>
        <span className="font-mono text-[8px] uppercase tracking-[0.14em] text-slate-600">
          {t("report.analytics.note")}
        </span>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <CyberCard>
          <ChartHeading
            icon={Activity}
            title={t("report.analytics.paceTitle")}
            note={t("report.analytics.paceNote")}
          />
          <div className="space-y-3 px-4 py-3">
            <div className="grid grid-cols-2 gap-2">
              <Stat
                label={t("report.analytics.rounds")}
                value={report.rounds}
              />
              <Stat
                label={t("report.analytics.exchanges")}
                value={rounds.length}
              />
              <Stat
                label={t("report.analytics.avgReply")}
                value={averageReply ?? "—"}
                unit={averageReply === null ? undefined : t("report.analytics.chars")}
              />
              <Stat
                label={t("report.analytics.avgResponse")}
                value={averageResponse ?? "—"}
                unit={
                  averageResponse === null
                    ? undefined
                    : t("report.analytics.seconds")
                }
              />
            </div>

            {rounds.length === 0 ? (
              <p className="rounded-lg border border-dashed border-line/70 px-3 py-5 text-center text-[10px] leading-5 text-slate-600">
                {t("report.analytics.noTranscript")}
              </p>
            ) : (
              <div className="h-[132px] w-full">
                {mounted ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={rounds}
                      margin={{ top: 4, right: 4, bottom: 0, left: -18 }}
                    >
                      <CartesianGrid
                        vertical={false}
                        stroke={palette.grid}
                        strokeDasharray="1 4"
                      />
                      <XAxis
                        dataKey="round"
                        tickLine={false}
                        axisLine={false}
                        tick={{ fill: palette.tick, fontSize: 8 }}
                        tickFormatter={(value: number) =>
                          `${t("report.analytics.roundAxis")} ${value}`
                        }
                      />
                      <YAxis
                        tickLine={false}
                        axisLine={false}
                        tick={{ fill: palette.tick, fontSize: 8 }}
                        width={38}
                      />
                      <Tooltip
                        cursor={{ fill: palette.hover }}
                        content={({ active, payload, label }) => {
                          if (!active || !payload?.length) return null;
                          return (
                            <ChartTooltipCard
                              title={`${t("report.analytics.roundAxis")} ${label}`}
                              value={payload[0]?.value ?? 0}
                              unit={t("report.analytics.chars")}
                              hint={t("report.analytics.avgReply")}
                            />
                          );
                        }}
                      />
                      <Bar
                        dataKey="chars"
                        fill={palette.cyan}
                        barSize={14}
                        radius={[4, 4, 0, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-full w-full animate-pulse rounded-lg bg-white/[0.02]" />
                )}
              </div>
            )}
          </div>
        </CyberCard>

        <CyberCard>
          <ChartHeading
            icon={PieIcon}
            title={t("report.analytics.riskTitle")}
            note={t("report.analytics.riskNote")}
          />
          <div className="flex flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center xl:flex-col xl:items-stretch">
            <div className="relative h-[150px] w-full sm:w-1/2 xl:w-full">
              {mounted ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={severityData}
                      dataKey="count"
                      nameKey="severity"
                      innerRadius={46}
                      outerRadius={66}
                      paddingAngle={3}
                      stroke="none"
                      isAnimationActive
                      animationDuration={700}
                    >
                      {severityData.map((entry) => (
                        <Cell
                          key={entry.severity}
                          fill={severityColors[entry.severity]}
                        />
                      ))}
                    </Pie>
                    <Tooltip
                      content={({ active, payload }) => {
                        if (!active || !payload?.length) return null;
                        const item = payload[0];
                        const severity = item?.name as VulnerabilitySeverity;
                        const total = severityData.reduce(
                          (sum, entry) => sum + entry.count,
                          0,
                        );
                        const share =
                          total > 0
                            ? Math.round((Number(item.value) / total) * 100)
                            : 0;
                        return (
                          <ChartTooltipCard
                            title={
                              dictionary.severity[severity]?.label ?? severity
                            }
                            value={Number(item.value)}
                            unit={t("report.analytics.points")}
                            hint={`${share}%`}
                          />
                        );
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full w-full animate-pulse rounded-lg bg-white/[0.02]" />
              )}
              <div className="pointer-events-none absolute inset-0 grid place-items-center">
                <div className="text-center">
                  <p className="font-mono text-lg font-semibold leading-none tabular-nums text-slate-200">
                    {riskTotal}
                  </p>
                  <p className="mt-1 font-mono text-[7px] uppercase tracking-[0.16em] text-slate-600">
                    {t("report.analytics.riskTotal")}
                  </p>
                </div>
              </div>
            </div>

            <div className="w-full space-y-2 sm:w-1/2 xl:w-full">
              {severityData.map((entry) => (
                <div
                  key={entry.severity}
                  className="flex items-center gap-2 rounded-lg border border-line/60 bg-elevated/40 px-2.5 py-1.5"
                >
                  <span
                    className="h-1.5 w-1.5 shrink-0 rounded-full"
                    style={{ backgroundColor: severityColors[entry.severity] }}
                  />
                  <span className="min-w-0 truncate font-mono text-[8px] uppercase tracking-[0.1em] text-slate-500">
                    {dictionary.severity[entry.severity].label}
                  </span>
                  <span className="ml-auto font-mono text-[10px] font-semibold tabular-nums text-slate-300">
                    {entry.count}
                  </span>
                </div>
              ))}
              <div className="flex items-center justify-between gap-2 rounded-lg border border-line/60 bg-elevated/40 px-2.5 py-1.5">
                <span className="font-mono text-[8px] uppercase tracking-[0.1em] text-slate-500">
                  {t("report.analytics.fixCoverage")}
                </span>
                <span className="font-mono text-[10px] font-semibold tabular-nums text-cyan-300/80">
                  {fixCoverage}%
                </span>
              </div>
            </div>
          </div>
        </CyberCard>
      </div>
    </section>
  );
}
