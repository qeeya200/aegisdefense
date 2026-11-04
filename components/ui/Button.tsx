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
    "border border-[#2563eb] bg-[#2563eb] text-[#ffffff] hover:border-[#1d4ed8] hover:bg-[#1d4ed8] hover:text-[#ffffff] dark:border-[#3b82f6] dark:bg-[#2563eb] dark:hover:bg-[#1d4ed8]",
  violet:
    "border border-[#2563eb] bg-[#2563eb] text-[#ffffff] hover:bg-[#1d4ed8] hover:text-[#ffffff] dark:border-[#3b82f6]",
  outline:
    "border border-slate-300/70 bg-transparent text-slate-400 hover:border-[#2563eb] hover:text-[#2563eb] dark:border-white/[0.14] dark:hover:border-[#3b82f6] dark:hover:text-[#93c5fd]",
  ghost:
    "border border-transparent bg-transparent text-slate-400 hover:bg-elevated hover:text-slate-100",
  subtle:
    "border border-line/70 bg-elevated text-slate-400 hover:border-line hover:text-slate-100",
};

const sizeStyles: Record<ButtonSize, string> = {
  sm: "h-9 gap-1.5 px-3.5 text-[12px]",
  md: "h-10 gap-2 px-4 text-[13px]",
  lg: "h-12 gap-2.5 px-5 text-[15px]",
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
    "inline-flex shrink-0 items-center justify-center whitespace-nowrap rounded-lg font-sans font-medium tracking-normal transition-colors duration-200 disabled:pointer-events-none disabled:opacity-40",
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
