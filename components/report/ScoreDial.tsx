interface ScoreDialProps {
  score: number;
  hex: string;
  size?: number;
}

export function ScoreDial({ score, hex, size = 112 }: ScoreDialProps) {
  const radius = 42;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(100, score));
  const offset = circumference * (1 - clamped / 100);

  return (
    <div
      className="relative grid shrink-0 place-items-center"
      style={{ width: size, height: size }}
    >
      <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90">
        <circle
          cx="50"
          cy="50"
          r={radius}
          fill="none"
          stroke="rgba(148,163,184,0.12)"
          strokeWidth="6"
        />
        <circle
          cx="50"
          cy="50"
          r={radius}
          fill="none"
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{
            stroke: hex,
            color: hex,
            transition: "stroke-dashoffset 900ms cubic-bezier(0.22, 1, 0.36, 1)",
            filter: "drop-shadow(0 0 5px rgba(34,211,238,0.55))",
          }}
        />
      </svg>
      <div className="absolute inset-0 grid place-items-center text-center">
        <div>
          <p
            className="font-mono font-semibold leading-none tabular-nums"
            style={{ color: hex, fontSize: size * 0.286 }}
          >
            {clamped}
          </p>
          <p
            className="mt-1 font-mono uppercase tracking-[0.18em] text-slate-600"
            style={{ fontSize: Math.max(7, size * 0.067) }}
          >
            / 100
          </p>
        </div>
      </div>
    </div>
  );
}
