"use client";

import * as React from "react";
import { Button as HeroButton } from "@heroui/react";
import {
  buttonVariants,
  type ButtonSize,
  type ButtonVariant,
} from "@/components/ui/button-variants";
import { cn } from "@/lib/utils";

export { buttonVariants };
export type { ButtonSize, ButtonVariant };

export interface ButtonProps
  extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "color"> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
}

/**
 * Shared button primitive backed by HeroUI. The public API is unchanged so
 * every existing call site inherits the HeroUI look without touching its
 * business logic.
 */
const HERO_VARIANT: Record<
  ButtonVariant,
  "solid" | "bordered" | "light" | "flat"
> = {
  primary: "solid",
  violet: "solid",
  outline: "bordered",
  ghost: "light",
  subtle: "flat",
};

const HERO_COLOR: Record<ButtonVariant, "primary" | "default"> = {
  primary: "primary",
  violet: "primary",
  outline: "default",
  ghost: "default",
  subtle: "default",
};

const HERO_SIZE: Record<ButtonSize, "sm" | "md" | "lg"> = {
  sm: "sm",
  md: "md",
  lg: "lg",
  icon: "sm",
};

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = "primary",
      size = "md",
      loading = false,
      disabled,
      ...props
    },
    ref,
  ) => (
    <HeroButton
      ref={ref}
      color={HERO_COLOR[variant]}
      variant={HERO_VARIANT[variant]}
      size={HERO_SIZE[size]}
      isLoading={loading}
      isDisabled={disabled || loading}
      disableRipple
      className={cn(
        "shrink-0 whitespace-nowrap font-sans font-medium tracking-normal",
        size === "icon" && "h-9 w-9 min-w-9 px-0",
        className,
      )}
      {...(props as unknown as React.ComponentProps<typeof HeroButton>)}
    />
  ),
);

Button.displayName = "Button";
