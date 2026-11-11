"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { ChevronRight } from "lucide-react";
import { Listbox, ListboxItem } from "@heroui/react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { VetrumBrand } from "@/components/ui/VetrumBrand";
import { NAV_ITEMS } from "@/lib/navigation";
import { cn } from "@/lib/utils";

export function Sidebar() {
  const pathname = usePathname();
  const { dictionary, t } = useLanguage();

  // A tab switch can restore focus to the last clicked nav link and paint a
  // system focus ring on return. Drop that restored focus; clicking still
  // navigates first, and the active state keeps the current page obvious.
  useEffect(() => {
    const clearRestoredFocus = () => {
      const active = document.activeElement as HTMLElement | null;
      if (active?.closest(".nav-no-focus-ring")) active.blur();
    };
    const handleVisibility = () => {
      if (document.visibilityState === "visible") clearRestoredFocus();
    };

    window.addEventListener("focus", clearRestoredFocus);
    document.addEventListener("visibilitychange", handleVisibility);
    return () => {
      window.removeEventListener("focus", clearRestoredFocus);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, []);

  return (
    <aside className="print:hidden fixed inset-y-0 left-0 z-40 hidden w-[248px] flex-col border-r border-white/[0.055] bg-canvas/10 backdrop-blur-2xl lg:flex">
      <div className="flex h-[86px] items-center px-6">
        <VetrumBrand />
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-5">
        <p className="mb-2 px-3 text-[10px] uppercase tracking-[0.2em] text-slate-500">
          {t("common.systemModules")}
        </p>

        <Listbox
          aria-label="Primary navigation"
          selectionMode="none"
          variant="light"
          classNames={{ base: "p-0", list: "gap-1" }}
        >
          {NAV_ITEMS.map((item) => {
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);
            const Icon = item.icon;
            const copy = dictionary.nav[item.key];

            return (
              <ListboxItem
                key={item.href}
                as={Link}
                href={item.href}
                aria-current={active ? "page" : undefined}
                startContent={
                  <Icon
                    className={cn(
                      "h-[17px] w-[17px] shrink-0 transition-colors",
                      active
                        ? "text-[#2563eb] dark:text-[#93c5fd]"
                        : "text-slate-600 group-hover:text-slate-300",
                    )}
                    strokeWidth={1.7}
                  />
                }
                endContent={
                  active ? (
                    <ChevronRight className="h-3 w-3 text-[#2563eb]/60 dark:text-[#93c5fd]/70" />
                  ) : null
                }
                className={cn(
                  "nav-no-focus-ring group relative rounded-lg px-3 py-2.5 transition-all duration-200",
                  active
                    ? "bg-[#2563eb]/[0.08] text-white dark:bg-[#3b82f6]/[0.12]"
                    : "text-slate-500 data-[hover=true]:bg-white/[0.035] data-[hover=true]:text-slate-200",
                )}
                classNames={{
                  title: "flex-1 text-[12px] font-medium tracking-[0.01em]",
                }}
              >
                {copy.label}
              </ListboxItem>
            );
          })}
        </Listbox>
      </div>

      <div className="border-t border-line/40 px-5 py-4">
        <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.14em] text-slate-500">
          <span>{t("common.vetrumCore")}</span>
        </div>
      </div>
    </aside>
  );
}
