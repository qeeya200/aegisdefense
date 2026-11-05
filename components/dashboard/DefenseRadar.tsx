"use client";

import { useState } from "react";
import { Shield } from "lucide-react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { useTheme } from "@/components/providers/ThemeProvider";
import { cn } from "@/lib/utils";
import type { AgentId } from "@/types";

type RadarTone = "cyan" | "violet" | "emerald" | "fuchsia" | "amber";

const AGENTS: Array<{
  id: AgentId;
  x: number;
  y: number;
  tone: RadarTone;
  score: number;
}> = [
  { id: "methodology", x: 210, y: 68, tone: "cyan", score: 92 },
  { id: "innovation", x: 347, y: 166, tone: "violet", score: 88 },
  { id: "engineering", x: 294, y: 326, tone: "emerald", score: 90 },
  { id: "security", x: 126, y: 326, tone: "fuchsia", score: 85 },
  { id: "business", x: 73, y: 166, tone: "amber", score: 87 },
];

const TICKS = Array.from({ length: 48 }, (_, index) => index * 7.5);

export function DefenseRadar({ className }: { className?: string }) {
  const { t, dictionary, language } = useLanguage();
  const { theme } = useTheme();
  const dark = theme === "dark";
  const [activeAgent, setActiveAgent] = useState<AgentId | null>(null);

  const palette = {
    cyan: dark ? "#60a5fa" : "#2563eb",
    violet: dark ? "#60a5fa" : "#2563eb",
    emerald: dark ? "#60a5fa" : "#2563eb",
    fuchsia: dark ? "#60a5fa" : "#2563eb",
    amber: dark ? "#60a5fa" : "#2563eb",
    canvas: dark ? "#090b0f" : "#f7f8fa",
    panel: dark ? "#12161c" : "#ffffff",
    panelRgb: dark ? "18,22,28" : "255,255,255",
    gridRgb: dark ? "148,163,184" : "71,85,105",
    inkRgb: dark ? "148,163,184" : "51,65,85",
    cyanRgb: dark ? "96,165,250" : "37,99,235",
    violetRgb: dark ? "96,165,250" : "37,99,235",
  };

  const grid = (alpha: number) =>
    `rgba(${palette.gridRgb}, ${dark ? alpha : alpha * 1.35})`;

  return (
    <div className={cn("relative mx-auto aspect-square w-full max-w-[470px]", className)}>
      <div className="absolute inset-[18%] rounded-full bg-cyan-400/[0.035] blur-3xl" />
      <div className="absolute inset-[30%] rounded-full bg-cyan-400/[0.04] blur-2xl" />

      <svg
        viewBox="0 0 420 420"
        className="relative h-full w-full overflow-visible"
        aria-hidden="true"
      >
        <defs>
          <radialGradient id="radar-core" cx="50%" cy="50%" r="50%">
            <stop
              offset="0%"
              stopColor={palette.cyan}
              stopOpacity={dark ? "0.16" : "0.1"}
            />
            <stop
              offset="52%"
              stopColor={palette.violet}
              stopOpacity={dark ? "0.055" : "0.04"}
            />
            <stop offset="100%" stopColor={palette.canvas} stopOpacity="0" />
          </radialGradient>
          <linearGradient id="radar-line" x1="0" y1="0" x2="1" y2="1">
            <stop
              offset="0%"
              stopColor={palette.cyan}
              stopOpacity={dark ? "0.18" : "0.2"}
            />
            <stop offset="100%" stopColor={palette.violet} stopOpacity="0.08" />
          </linearGradient>
          <linearGradient id="radar-hex" x1="0" y1="0" x2="1" y2="1">
            <stop
              offset="0%"
              stopColor={palette.cyan}
              stopOpacity={dark ? "0.22" : "0.12"}
            />
            <stop
              offset="100%"
              stopColor={palette.violet}
              stopOpacity={dark ? "0.12" : "0.08"}
            />
          </linearGradient>
          <filter id="radar-glow" x="-60%" y="-60%" width="220%" height="220%">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        <circle cx="210" cy="210" r="196" fill="url(#radar-core)" />
        <circle
          cx="210"
          cy="210"
          r="186"
          fill="none"
          stroke={grid(0.13)}
          strokeWidth="0.8"
        />
        <circle
          cx="210"
          cy="210"
          r="158"
          fill="none"
          stroke={grid(0.1)}
          strokeWidth="0.7"
          strokeDasharray="2 7"
        />

        {TICKS.map((angle) => {
          const radians = (angle * Math.PI) / 180;
          const inner = angle % 45 === 0 ? 174 : 180;
          const outer = 186;
          return (
            <line
              key={angle}
              x1={210 + Math.cos(radians) * inner}
              y1={210 + Math.sin(radians) * inner}
              x2={210 + Math.cos(radians) * outer}
              y2={210 + Math.sin(radians) * outer}
              stroke={
                angle % 45 === 0
                  ? `rgba(${palette.cyanRgb}, ${dark ? 0.42 : 0.5})`
                  : grid(0.16)
              }
              strokeWidth={angle % 45 === 0 ? 1.2 : 0.7}
            />
          );
        })}

        <circle cx="210" cy="210" r="134" fill="none" stroke="url(#radar-line)" />
        <circle cx="210" cy="210" r="98" fill="none" stroke={grid(0.09)} strokeDasharray="3 5" />
        <circle
          cx="210"
          cy="210"
          r="58"
          fill="none"
          stroke={`rgba(${palette.cyanRgb}, ${dark ? 0.12 : 0.18})`}
        />

        <g
          className="animate-[spin_32s_linear_infinite]"
          style={{ transformOrigin: "210px 210px" }}
        >
          <circle
            cx="210"
            cy="210"
            r="134"
            fill="none"
            stroke={`rgba(${palette.cyanRgb}, ${dark ? 0.28 : 0.34})`}
            strokeWidth="1"
            strokeDasharray="1 14 38 9"
          />
          <circle
            cx="344"
            cy="210"
            r="2.4"
            fill={palette.cyan}
            filter="url(#radar-glow)"
          />
        </g>

        <g
          className="animate-[spin_48s_linear_infinite_reverse]"
          style={{ transformOrigin: "210px 210px" }}
        >
          <circle
            cx="210"
            cy="210"
            r="98"
            fill="none"
            stroke={`rgba(${palette.violetRgb}, ${dark ? 0.22 : 0.26})`}
            strokeWidth="0.8"
            strokeDasharray="28 11 4 12"
          />
        </g>

        {[0, 1, 2, 3, 4].map((index) => {
          const angle = ((index * 72 - 90) * Math.PI) / 180;
          return (
            <line
              key={index}
              x1="210"
              y1="210"
              x2={210 + Math.cos(angle) * 134}
              y2={210 + Math.sin(angle) * 134}
              stroke={grid(0.1)}
              strokeDasharray="2 6"
            />
          );
        })}

        {AGENTS.map((agent) => {
          const accent = palette[agent.tone];
          const isActive = activeAgent === agent.id;
          const copy = dictionary.dashboard.council[agent.id];
          const activate = () => setActiveAgent(agent.id);
          const deactivate = () => setActiveAgent(null);
          return (
            <g
              key={agent.id}
              role="img"
              tabIndex={0}
              aria-label={`${copy.name} ${agent.score}/100`}
              className="cursor-pointer outline-none"
              onMouseEnter={activate}
              onMouseLeave={deactivate}
              onFocus={activate}
              onBlur={deactivate}
            >
              <circle
                cx={agent.x}
                cy={agent.y}
                r="30"
                fill="transparent"
                stroke="transparent"
              />
              <line
                x1="210"
                y1="210"
                x2={agent.x}
                y2={agent.y}
                stroke={accent}
                strokeOpacity={isActive ? "0.4" : "0.16"}
              />
              <circle
                cx={agent.x}
                cy={agent.y}
                r={isActive ? 30 : 28}
                fill={palette.panel}
                stroke={accent}
                strokeOpacity={isActive ? "0.8" : "0.45"}
                strokeWidth="0.9"
              />
              <circle
                cx={agent.x}
                cy={agent.y}
                r="21"
                fill={accent}
                fillOpacity={isActive ? "0.16" : "0.075"}
                stroke={accent}
                strokeOpacity={isActive ? "0.4" : "0.2"}
              />
              <circle
                cx={agent.x}
                cy={agent.y - 26}
                r={isActive ? 6 : 2.2}
                fill={palette.cyan}
                filter="url(#radar-glow)"
              />
              <text
                x={agent.x}
                y={agent.y + 3.5}
                textAnchor="middle"
                fill={accent}
                fillOpacity={isActive ? 1 : 0.9}
                fontFamily="var(--font-mono), monospace"
                fontSize={language === "cn" ? 9 : 7.5}
                letterSpacing={language === "cn" ? 0.5 : 0.8}
              >
                {copy.short}
              </text>
            </g>
          );
        })}

        <g transform="translate(210 210)">
          <polygon
            points="0,-31 26.8,-15.5 26.8,15.5 0,31 -26.8,15.5 -26.8,-15.5"
            fill="url(#radar-hex)"
            stroke={`rgba(${palette.cyanRgb}, ${dark ? 0.48 : 0.55})`}
            strokeWidth="0.9"
          />
          <polygon
            points="0,-20 17.3,-10 17.3,10 0,20 -17.3,10 -17.3,-10"
            fill={`rgba(${palette.panelRgb}, 0.75)`}
            stroke={`rgba(${palette.violetRgb}, ${dark ? 0.28 : 0.32})`}
            strokeWidth="0.7"
          />
        </g>

        <text
          x="210"
          y="402"
          textAnchor="middle"
          fill={`rgba(${palette.inkRgb}, ${dark ? 0.46 : 0.55})`}
          fontFamily="var(--font-mono), monospace"
          fontSize="6.5"
          letterSpacing="2.2"
        >
          {t("dashboard.radar.threatSurface")}
        </text>
      </svg>

      {activeAgent
        ? (() => {
            const agent = AGENTS.find((item) => item.id === activeAgent);
            if (!agent) return null;
            const copy = dictionary.dashboard.council[agent.id];
            const above = agent.y >= 140;
            return (
              <div
                role="tooltip"
                className="pointer-events-none absolute z-50 w-44 rounded-xl border border-[#cbd5e1] bg-[#ffffff] p-3.5 text-[#0f172a] shadow-[0_8px_30px_rgb(0,0,0,0.12)] transition-all duration-150 dark:border-slate-700 dark:bg-slate-900/90 dark:text-slate-100 dark:backdrop-blur-md dark:shadow-2xl"
                style={{
                  left: `clamp(88px, ${(agent.x / 420) * 100}%, calc(100% - 88px))`,
                  top: `${(agent.y / 420) * 100}%`,
                  transform: above
                    ? "translate(-50%, calc(-100% - 40px))"
                    : "translate(-50%, 40px)",
                }}
              >
                <div className="mb-1.5 flex items-center justify-between gap-3 border-b border-[#f1f5f9] pb-2 dark:border-slate-800">
                  <span className="flex min-w-0 items-center gap-2 text-xs font-bold text-[#0f172a] dark:text-slate-100">
                    <span className="h-2 w-2 shrink-0 rounded-full bg-blue-600 shadow-[0_0_6px_rgba(37,99,235,0.4)]" />
                    <span className="truncate">{copy.name}</span>
                  </span>
                  <span className="shrink-0 text-sm font-extrabold text-blue-700 dark:text-blue-400">
                    {agent.score}
                    <span className="ml-0.5 text-[10px] font-normal text-[#94a3b8] dark:text-slate-400">
                      {language === "cn" ? "分" : "/100"}
                    </span>
                  </span>
                </div>
                <p className="text-[11px] leading-relaxed text-[#475569] dark:text-slate-300">
                  {copy.description}
                </p>
              </div>
            );
          })()
        : null}

      <div className="pointer-events-none absolute inset-0 grid place-items-center">
        <div className="relative grid h-11 w-11 place-items-center">
          <span className="absolute inset-0 animate-pulse-ring rounded-full border border-cyan-300/40" />
          <span className="absolute inset-0 rounded-full border border-cyan-300/20 bg-cyan-400/[0.08]" />
          <Shield className="relative h-4 w-4 text-cyan-200" strokeWidth={1.5} />
        </div>
      </div>

      <div className="absolute left-[6%] top-[12%] font-mono text-[7px] uppercase tracking-[0.2em] text-slate-700">
        {t("dashboard.radar.sector")}
      </div>
      <div className="absolute bottom-[14%] right-[5%] text-right font-mono text-[7px] uppercase tracking-[0.2em] text-slate-700">
        <p>{t("dashboard.radar.councilSync")}</p>
        <p className="mt-1 text-cyan-300/50">99.8%</p>
      </div>
    </div>
  );
}
