"use client";

import type { ReactNode } from "react";
import { useRouter } from "next/navigation";
import { HeroUIProvider, ToastProvider } from "@heroui/react";
import { DynamicMetadata } from "@/components/DynamicMetadata";
import { LanguageProvider } from "@/components/providers/LanguageProvider";
import { ThemeProvider } from "@/components/providers/ThemeProvider";

export function AppProviders({ children }: { children: ReactNode }) {
  const router = useRouter();

  return (
    <HeroUIProvider navigate={router.push}>
      <ThemeProvider>
        <LanguageProvider>
          <DynamicMetadata />
          {children}
          <ToastProvider placement="bottom-right" maxVisibleToasts={4} />
        </LanguageProvider>
      </ThemeProvider>
    </HeroUIProvider>
  );
}
