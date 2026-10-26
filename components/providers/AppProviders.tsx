"use client";

import type { ReactNode } from "react";
import { DynamicMetadata } from "@/components/DynamicMetadata";
import { LanguageProvider } from "@/components/providers/LanguageProvider";
import { ThemeProvider } from "@/components/providers/ThemeProvider";

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <DynamicMetadata />
        {children}
      </LanguageProvider>
    </ThemeProvider>
  );
}
