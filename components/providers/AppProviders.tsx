"use client";

import type { ReactNode } from "react";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { HeroUIProvider, ToastProvider } from "@heroui/react";
import { DynamicMetadata } from "@/components/DynamicMetadata";
import { LanguageProvider } from "@/components/providers/LanguageProvider";
import { ThemeProvider } from "@/components/providers/ThemeProvider";

export function AppProviders({ children }: { children: ReactNode }) {
  const router = useRouter();

  useEffect(() => {
    // Release any body-level iframe the Netlify HUD guard is holding back; by
    // the time this effect runs React owns the DOM, so extra nodes are safe.
    window.dispatchEvent(new Event("vetrum:hydrated"));
  }, []);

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
