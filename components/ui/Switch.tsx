"use client";

import { cn } from "@/lib/utils";

interface SwitchProps {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
  disabled?: boolean;
}

/**
 * Accessible on/off switch. Uses the blue accent ramp in both themes; the
 * dark variant adds a soft glow so the control stays legible on the dark panel.
 */
export function Switch({ checked, onChange, label, disabled = false }: SwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={cn(
        "relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563eb]/35 disabled:cursor-not-allowed disabled:opacity-40",
        checked
          ? "border-[#2563eb] bg-[#2563eb] dark:border-[#3b82f6] dark:bg-[#2563eb] dark:shadow-[0_0_12px_rgba(59,130,246,0.45)]"
          : "border-line/70 bg-elevated",
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "absolute left-0.5 h-5 w-5 rounded-full bg-[#ffffff] shadow-[0_1px_2px_rgba(15,23,42,0.18)] transition-transform duration-200",
          checked && "translate-x-5",
        )}
      />
    </button>
  );
}
