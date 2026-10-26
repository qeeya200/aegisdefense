import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface PageHeaderProps {
  eyebrow: string;
  title: string;
  description: string;
  actions?: ReactNode;
  className?: string;
}

export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
  className,
}: PageHeaderProps) {
  return (
    <header
      className={cn(
        "flex flex-col gap-5 pb-7 md:flex-row md:items-end md:justify-between",
        className,
      )}
    >
      <div className="max-w-3xl">
        <div className="mb-3 flex items-center gap-2.5 font-mono text-[10px] uppercase tracking-[0.28em] text-slate-500">
          <span className="h-px w-7 bg-gradient-to-r from-cyan-400/70 to-transparent" />
          {eyebrow}
        </div>
        <h1 className="text-balance text-3xl font-semibold tracking-[-0.035em] text-white md:text-[2.6rem] md:leading-[1.08]">
          {title}
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-400">
          {description}
        </p>
      </div>
      {actions ? <div className="flex shrink-0 items-center gap-2">{actions}</div> : null}
    </header>
  );
}
