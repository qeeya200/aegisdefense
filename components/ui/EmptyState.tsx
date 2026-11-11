import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface EmptyStateProps {
  icon: ReactNode;
  title: string;
  description: string;
  children: ReactNode;
  className?: string;
}

/**
 * Shared empty / unmounted state used by the defense room and the report page.
 * Neutral outline icon, subtle grid texture, and identical container metrics so
 * both surfaces read as the same component.
 */
export function EmptyState({
  icon,
  title,
  description,
  children,
  className,
}: EmptyStateProps) {
  return (
    <section
      className={cn(
        "relative overflow-hidden rounded-xl border border-line/50 bg-panel/80 backdrop-blur-sm",
        className,
      )}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-grid-pattern mask-fade"
      />
      <div className="relative flex min-h-[440px] flex-col items-center justify-center px-6 py-16 text-center">
        <span className="text-slate-400">{icon}</span>
        <h2 className="mt-5 text-[1.35rem] font-semibold leading-tight tracking-[-0.02em] text-slate-100">
          {title}
        </h2>
        <p className="mt-2 max-w-[420px] text-[12.5px] leading-6 text-slate-500">
          {description}
        </p>
        <div className="mt-7 flex flex-wrap items-center justify-center gap-2">
          {children}
        </div>
      </div>
    </section>
  );
}
