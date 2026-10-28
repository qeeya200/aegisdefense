import * as React from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

type ButtonVariant = "primary" | "violet" | "outline" | "ghost" | "subtle";
type ButtonSize = "sm" | "md" | "lg" | "icon";

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
}

const variantStyles: Record<ButtonVariant, string> = {
  primary:
    "border border-cyan-300/60 bg-cyan-400 text-[#ffffff] shadow-[0_10px_26px_-12px_rgba(8,145,178,0.45)] hover:border-cyan-200 hover:bg-cyan-300 hover:text-[#ffffff] dark:text-[#041018] dark:shadow-[0_0_28px_-8px_rgba(34,211,238,0.8)] dark:hover:shadow-[0_0_36px_-5px_rgba(34,211,238,0.75)]",
  violet:
    "border border-violet-400/50 bg-violet-500/90 text-[#f8fafc] shadow-[0_0_28px_-8px_rgba(34,211,238,0.7)] hover:border-violet-300 hover:bg-violet-400",
  outline:
    "border border-white/10 bg-white/[0.025] text-slate-200 hover:border-cyan-400/40 hover:bg-cyan-400/[0.06] hover:text-cyan-100",
  ghost:
    "border border-transparent bg-transparent text-slate-400 hover:bg-white/[0.04] hover:text-slate-100",
  subtle:
    "border border-white/[0.06] bg-panel-light text-slate-300 hover:border-white/15 hover:bg-elevated hover:text-white",
};

const sizeStyles: Record<ButtonSize, string> = {
  sm: "h-8 gap-1.5 px-3 text-[10px]",
  md: "h-10 gap-2 px-4 text-[11px]",
  lg: "h-12 gap-2.5 px-5 text-[12px]",
  icon: "h-9 w-9 justify-center p-0",
};

export function buttonVariants({
  variant = "primary",
  size = "md",
  className,
}: {
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
} = {}) {
  return cn(
    "inline-flex shrink-0 items-center justify-center whitespace-nowrap rounded-md font-mono font-medium uppercase tracking-[0.14em] transition-all duration-200 disabled:pointer-events-none disabled:opacity-40",
    variantStyles[variant],
    sizeStyles[size],
    className,
  );
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = "primary",
      size = "md",
      loading = false,
      disabled,
      children,
      ...props
    },
    ref,
  ) => (
    <button
      ref={ref}
      className={buttonVariants({ variant, size, className })}
      disabled={disabled || loading}
      {...props}
    >
      {loading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : null}
      {children}
    </button>
  ),
);

Button.displayName = "Button";
