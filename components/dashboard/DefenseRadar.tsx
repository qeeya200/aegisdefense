import { Shield } from "lucide-react";
import { cn } from "@/lib/utils";

const AGENTS = [
  { callsign: "AXIOM", x: 210, y: 68, accent: "#22d3ee" },
  { callsign: "NOVA", x: 347, y: 166, accent: "#a78bfa" },
  { callsign: "FORGE", x: 294, y: 326, accent: "#34d399" },
  { callsign: "SENTRY", x: 126, y: 326, accent: "#e879f9" },
  { callsign: "VECTOR", x: 73, y: 166, accent: "#fbbf24" },
];

const TICKS = Array.from({ length: 48 }, (_, index) => index * 7.5);

export function DefenseRadar({ className }: { className?: string }) {
  return (
    <div className={cn("relative mx-auto aspect-square w-full max-w-[470px]", className)}>
      <div className="absolute inset-[18%] rounded-full bg-cyan-400/[0.035] blur-3xl" />
      <div className="absolute inset-[30%] rounded-full bg-violet-500/[0.04] blur-2xl" />

      <svg
        viewBox="0 0 420 420"
        className="relative h-full w-full overflow-visible"
        aria-hidden="true"
      >
        <defs>
          <radialGradient id="radar-core" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#22d3ee" stopOpacity="0.16" />
            <stop offset="52%" stopColor="#8b5cf6" stopOpacity="0.055" />
            <stop offset="100%" stopColor="#04060b" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="radar-line" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#22d3ee" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#a78bfa" stopOpacity="0.08" />
          </linearGradient>
          <linearGradient id="radar-hex" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#22d3ee" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#8b5cf6" stopOpacity="0.12" />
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
          stroke="rgba(148,163,184,0.13)"
          strokeWidth="0.8"
        />
        <circle
          cx="210"
          cy="210"
          r="158"
          fill="none"
          stroke="rgba(148,163,184,0.10)"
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
                  ? "rgba(34,211,238,0.42)"
                  : "rgba(148,163,184,0.16)"
              }
              strokeWidth={angle % 45 === 0 ? 1.2 : 0.7}
            />
          );
        })}

        <circle cx="210" cy="210" r="134" fill="none" stroke="url(#radar-line)" />
        <circle cx="210" cy="210" r="98" fill="none" stroke="rgba(148,163,184,0.09)" strokeDasharray="3 5" />
        <circle cx="210" cy="210" r="58" fill="none" stroke="rgba(34,211,238,0.12)" />

        <g
          className="animate-[spin_32s_linear_infinite]"
          style={{ transformOrigin: "210px 210px" }}
        >
          <circle
            cx="210"
            cy="210"
            r="134"
            fill="none"
            stroke="rgba(34,211,238,0.28)"
            strokeWidth="1"
            strokeDasharray="1 14 38 9"
          />
          <circle cx="344" cy="210" r="2.4" fill="#22d3ee" filter="url(#radar-glow)" />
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
            stroke="rgba(167,139,250,0.22)"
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
              stroke="rgba(148,163,184,0.10)"
              strokeDasharray="2 6"
            />
          );
        })}

        {AGENTS.map((agent) => (
          <g key={agent.callsign}>
            <line
              x1="210"
              y1="210"
              x2={agent.x}
              y2={agent.y}
              stroke={agent.accent}
              strokeOpacity="0.16"
            />
            <circle
              cx={agent.x}
              cy={agent.y}
              r="28"
              fill="#070c15"
              stroke={agent.accent}
              strokeOpacity="0.45"
              strokeWidth="0.9"
            />
            <circle
              cx={agent.x}
              cy={agent.y}
              r="21"
              fill={agent.accent}
              fillOpacity="0.075"
              stroke={agent.accent}
              strokeOpacity="0.2"
            />
            <circle
              cx={agent.x}
              cy={agent.y - 26}
              r="2.2"
              fill={agent.accent}
              filter="url(#radar-glow)"
            />
            <text
              x={agent.x}
              y={agent.y + 3.5}
              textAnchor="middle"
              fill={agent.accent}
              fillOpacity="0.9"
              fontFamily="var(--font-mono), monospace"
              fontSize="7.5"
              letterSpacing="0.8"
            >
              {agent.callsign}
            </text>
          </g>
        ))}

        <g transform="translate(210 210)">
          <polygon
            points="0,-31 26.8,-15.5 26.8,15.5 0,31 -26.8,15.5 -26.8,-15.5"
            fill="url(#radar-hex)"
            stroke="rgba(103,232,249,0.48)"
            strokeWidth="0.9"
          />
          <polygon
            points="0,-20 17.3,-10 17.3,10 0,20 -17.3,10 -17.3,-10"
            fill="rgba(4,6,11,0.75)"
            stroke="rgba(167,139,250,0.28)"
            strokeWidth="0.7"
          />
        </g>

        <text
          x="210"
          y="402"
          textAnchor="middle"
          fill="rgba(148,163,184,0.46)"
          fontFamily="var(--font-mono), monospace"
          fontSize="6.5"
          letterSpacing="2.2"
        >
          THREAT SURFACE MODEL // LIVE
        </text>
      </svg>

      <div className="pointer-events-none absolute inset-0 grid place-items-center">
        <div className="relative grid h-11 w-11 place-items-center">
          <span className="absolute inset-0 animate-pulse-ring rounded-full border border-cyan-300/40" />
          <span className="absolute inset-0 rounded-full border border-cyan-300/20 bg-cyan-400/[0.08]" />
          <Shield className="relative h-4 w-4 text-cyan-200" strokeWidth={1.5} />
        </div>
      </div>

      <div className="absolute left-[6%] top-[12%] font-mono text-[7px] uppercase tracking-[0.2em] text-slate-700">
        Sector 01
      </div>
      <div className="absolute bottom-[14%] right-[5%] text-right font-mono text-[7px] uppercase tracking-[0.2em] text-slate-700">
        <p>Council sync</p>
        <p className="mt-1 text-cyan-300/50">99.8%</p>
      </div>
    </div>
  );
}
