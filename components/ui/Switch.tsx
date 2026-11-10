"use client";

import { Switch as HeroSwitch } from "@heroui/react";

interface SwitchProps {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
  disabled?: boolean;
}

/**
 * Accessible on/off switch backed by HeroUI Switch, keeping the blue accent
 * ramp in both themes.
 */
export function Switch({
  checked,
  onChange,
  label,
  disabled = false,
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
        wrapper:
          "border border-line/70 bg-elevated group-data-[selected=true]:border-[#2563eb] group-data-[selected=true]:bg-[#2563eb] dark:group-data-[selected=true]:border-[#3b82f6] dark:group-data-[selected=true]:bg-[#2563eb]",
        thumb: "bg-[#ffffff] shadow-[0_1px_2px_rgba(15,23,42,0.18)]",
      }}
    />
  );
}
