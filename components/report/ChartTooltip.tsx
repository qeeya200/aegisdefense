"use client";

import type { ReactNode } from "react";

export interface ChartTooltipCardProps {
  title: ReactNode;
  value: ReactNode;
  unit?: ReactNode;
  hint?: ReactNode;
}

/**
 * Single tooltip shell for every recharts surface in the report. Colors come
 * from theme variables so dark/light stay in sync without per-chart palettes.
 */
export function ChartTooltipCard({
  title,
  value,
  unit,
  hint,
}: ChartTooltipCardProps) {
  return (
    <div className="chart-tooltip">
      <p className="chart-tooltip__title">{title}</p>
      <p className="chart-tooltip__value">
        {value}
        {unit ? <span className="chart-tooltip__unit">{unit}</span> : null}
      </p>
      {hint ? <p className="chart-tooltip__hint">{hint}</p> : null}
    </div>
  );
}
