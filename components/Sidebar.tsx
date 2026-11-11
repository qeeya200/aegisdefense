"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  ChevronRight,
  PanelLeftClose,
  PanelLeftOpen,
} from "lucide-react";
import { Button, Listbox, ListboxItem, Tooltip } from "@heroui/react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { VetrumBrand } from "@/components/ui/VetrumBrand";
import { NAV_ITEMS } from "@/lib/navigation";
import { cn } from "@/lib/utils";

const SIDEBAR_STORAGE_KEY = "vetrum:sidebar-collapsed";

export function Sidebar() {
  const pathname = usePathname();
  const { dictionary, t } = useLanguage();
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    const stored = window.localStorage.getItem(SIDEBAR_STORAGE_KEY);
    const next =
      stored === null ? root.dataset.sidebar === "collapsed" : stored === "1";
    setCollapsed(next);
    root.dataset.sidebar = next ? "collapsed" : "expanded";
  }, []);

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

  const toggle = () => {
    setCollapsed((prev) => {
      const next = !prev;
      window.localStorage.setItem(SIDEBAR_STORAGE_KEY, next ? "1" : "0");
      document.documentElement.dataset.sidebar = next
        ? "collapsed"
        : "expanded";
      return next;
    });
  };

  return (
    <aside className="print:hidden fixed inset-y-0 left-0 z-40 hidden w-[var(--sidebar-width)] flex-col border-r border-white/[0.055] bg-canvas/10 backdrop-blur-2xl transition-[width] duration-300 ease-out lg:flex">
      <div
        className={cn(
          "flex h-[86px] shrink-0 items-center",
          collapsed ? "justify-center px-0" : "px-6",
        )}
      >
        <VetrumBrand compact={collapsed} />
      </div>

      <div
        className={cn(
          "min-h-0 flex-1 overflow-y-auto pb-5",
          collapsed ? "px-2.5" : "px-4",
        )}
      >
        {collapsed ? null : (
          <p className="mb-2 px-3 font-mono text-[9px] uppercase tracking-[0.2em] text-slate-500">
            {t("common.systemModules")}
          </p>
        )}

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
                aria-label={copy.label}
                title={collapsed ? copy.label : undefined}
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
                  active && !collapsed ? (
                    <ChevronRight className="h-3 w-3 text-[#2563eb]/60 dark:text-[#93c5fd]/70" />
                  ) : null
                }
                className={cn(
                  "nav-no-focus-ring group relative rounded-lg transition-all duration-200",
                  collapsed ? "justify-center px-2 py-2.5" : "px-3 py-2.5",
                  active
                    ? "bg-[#2563eb]/[0.08] text-white dark:bg-[#3b82f6]/[0.12]"
                    : "text-slate-500 data-[hover=true]:bg-white/[0.035] data-[hover=true]:text-slate-200",
                )}
                classNames={{
                  title: collapsed
                    ? "hidden"
                    : "flex-1 text-[12px] font-medium tracking-[0.01em]",
                }}
              >
                {copy.label}
              </ListboxItem>
            );
          })}
        </Listbox>
      </div>

      <div
        className={cn(
          "shrink-0 border-t border-line/40",
          collapsed ? "px-2.5 py-3" : "px-4 py-3",
        )}
      >
        {collapsed ? (
          <div className="flex justify-center">
            <Tooltip
              content={t("common.expandNav")}
              placement="right"
              offset={12}
            >
              <Button
                isIconOnly
                variant="light"
                size="sm"
                radius="md"
                onPress={toggle}
                aria-label={t("common.expandNav")}
                className="h-7 w-7 min-w-7 text-slate-500 hover:text-slate-200"
              >
                <PanelLeftOpen className="h-3.5 w-3.5" strokeWidth={1.7} />
              </Button>
            </Tooltip>
          </div>
        ) : (
          <div className="flex items-center justify-between">
            <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-slate-500">
              {t("common.vetrumCore")}
            </span>
            <Button
              isIconOnly
              variant="light"
              size="sm"
              radius="md"
              onPress={toggle}
              aria-label={t("common.collapseNav")}
              className="h-7 w-7 min-w-7 text-slate-500 hover:text-slate-200"
            >
              <PanelLeftClose className="h-3.5 w-3.5" strokeWidth={1.7} />
            </Button>
          </div>
        )}
      </div>
    </aside>
  );
}
