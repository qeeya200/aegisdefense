"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Languages, Moon, Sun } from "lucide-react";
import { AccountMenu } from "@/components/auth/AccountMenu";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { useTheme } from "@/components/providers/ThemeProvider";
import { HistoryLauncher } from "@/components/history/HistoryLauncher";
import { AegisBrand } from "@/components/ui/AegisBrand";
import { NAV_ITEMS, navItemForPath } from "@/lib/navigation";
import { cn } from "@/lib/utils";

export function Navbar() {
  const pathname = usePathname();
  const current = navItemForPath(pathname);
  const { language, dictionary, t, toggleLanguage } = useLanguage();
  const { theme, toggleTheme } = useTheme();

  const nextLanguageLabel =
    language === "en"
      ? t("common.switchToChinese")
      : t("common.switchToEnglish");
  const nextThemeLabel =
    theme === "dark" ? t("common.switchToLight") : t("common.switchToDark");

  return (
    <header className="print:hidden sticky top-0 z-30 flex h-[68px] items-center border-b border-white/[0.055] bg-canvas/70 px-4 backdrop-blur-2xl md:px-6 lg:px-8">
      <div className="flex min-w-0 flex-1 items-center gap-4">
        <AegisBrand compact className="lg:hidden" />

        <div className="hidden items-center gap-2.5 font-mono text-[9px] uppercase tracking-[0.2em] lg:flex">
          <span className="h-1 w-1 rounded-full bg-cyan-400/60" />
          <span className="text-slate-400">{dictionary.nav[current.key].label}</span>
        </div>

        <nav
          className="no-scrollbar ml-1 flex items-center gap-1 overflow-x-auto lg:hidden"
          aria-label="Mobile navigation"
        >
          {NAV_ITEMS.map((item) => {
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-label={dictionary.nav[item.key].label}
                className={cn(
                  "flex h-8 items-center gap-1.5 rounded-md px-2.5 text-[10px] font-medium transition-colors",
                  active
                    ? "bg-cyan-400/10 text-cyan-200"
                    : "text-slate-500 hover:bg-white/[0.04] hover:text-slate-200",
                )}
              >
                <Icon className="h-3.5 w-3.5" strokeWidth={1.8} />
                <span className="hidden sm:inline">
                  {dictionary.nav[item.key].short}
                </span>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="flex shrink-0 items-center">
        <div className="flex items-center gap-0.5 rounded-md border border-white/[0.08] bg-white/[0.02] p-0.5">
          <HistoryLauncher />

          <span className="h-4 w-px bg-white/[0.08]" />

          <button
            type="button"
            onClick={toggleLanguage}
            aria-label={nextLanguageLabel}
            title={nextLanguageLabel}
            className="flex h-7 items-center gap-1.5 rounded px-2 font-mono text-[9px] uppercase tracking-[0.12em] text-slate-400 transition-colors hover:bg-white/[0.05] hover:text-cyan-200"
          >
            <Languages className="h-3.5 w-3.5" strokeWidth={1.7} />
            <span className="hidden sm:inline">
              {language === "en" ? "EN" : "中文"}
            </span>
          </button>

          <span className="h-4 w-px bg-white/[0.08]" />

          <button
            type="button"
            onClick={(event) =>
              toggleTheme({ x: event.clientX, y: event.clientY })
            }
            aria-label={nextThemeLabel}
            title={nextThemeLabel}
            className="grid h-7 w-7 place-items-center rounded text-slate-400 transition-colors hover:bg-white/[0.05] hover:text-[#2563eb] dark:hover:text-[#93c5fd]"
          >
            {theme === "dark" ? (
              <Moon className="h-3.5 w-3.5" strokeWidth={1.7} />
            ) : (
              <Sun className="h-3.5 w-3.5" strokeWidth={1.7} />
            )}
          </button>

          <span className="h-4 w-px bg-white/[0.08]" />

          <AccountMenu />
        </div>
      </div>
    </header>
  );
}
