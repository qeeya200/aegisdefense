"use client";

import { Switch as HeroSwitch } from "@heroui/react";
import { cn } from "@/lib/utils";

interface SwitchProps {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
  disabled?: boolean;
  compact?: boolean;
}

/**
 * Accessible on/off switch backed by HeroUI Switch, keeping the blue accent
 * ramp in both themes. `compact` renders a slightly smaller track for dense
 * table rows.
 */
export function Switch({
  checked,
  onChange,
  label,
  disabled = false,
  compact = false,
}: SwitchProps) {
  return (
    <HeroSwitch
      isSelected={checked}
      onValueChange={onChange}
      isDisabled={disabled}
      size="sm"
      aria-label={label}
      classNames={{
        base: "group m-0",
        wrapper: cn(
          "border border-line/70 bg-elevated group-data-[selected=true]:border-[#2563eb] group-data-[selected=true]:bg-[#2563eb] dark:group-data-[selected=true]:border-[#3b82f6] dark:group-data-[selected=true]:bg-[#2563eb]",
          compact && "h-5 w-8 px-0.5",
        ),
        thumb: cn(
          "bg-[#ffffff] shadow-[0_1px_2px_rgba(15,23,42,0.18)]",
          compact && "h-3.5 w-3.5 group-data-[selected=true]:ms-3",
        ),
      }}
    />
  );
}
