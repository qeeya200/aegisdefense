"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  Clock3,
  Languages,
  Moon,
  Radio,
  Sun,
  UserRound,
} from "lucide-react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { useTheme } from "@/components/providers/ThemeProvider";
import { AegisBrand } from "@/components/ui/AegisBrand";
import { NAV_ITEMS, navItemForPath } from "@/lib/navigation";
import { cn } from "@/lib/utils";

export function Navbar() {
  const pathname = usePathname();
  const current = navItemForPath(pathname);
  const { language, dictionary, t, toggleLanguage } = useLanguage();
  const { theme, toggleTheme } = useTheme();

  const [clock, setClock] = useState("--:--:--");
  const [date, setDate] = useState("0000.00.00");

  useEffect(() => {
    const tick = () => {
      const now = new Date();
      setClock(
        new Intl.DateTimeFormat(language === "cn" ? "zh-CN" : "en-GB", {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: false,
        }).format(now),
      );
      setDate(
        `${now.getFullYear()}.${String(now.getMonth() + 1).padStart(2, "0")}.${String(
          now.getDate(),
        ).padStart(2, "0")}`,
      );
    };

    tick();
    const interval = window.setInterval(tick, 1000);
    return () => window.clearInterval(interval);
  }, [language]);

  const nextLanguageLabel =
    language === "en"
      ? t("common.switchToChinese")
      : t("common.switchToEnglish");
  const nextThemeLabel =
    theme === "dark" ? t("common.switchToLight") : t("common.switchToDark");

  return (
    <header className="sticky top-0 z-30 flex h-[68px] items-center border-b border-white/[0.055] bg-canvas/70 px-4 backdrop-blur-2xl md:px-6 lg:px-8">
      <div className="flex min-w-0 flex-1 items-center gap-4">
        <AegisBrand compact className="lg:hidden" />

        <div className="hidden items-center gap-2.5 font-mono text-[9px] uppercase tracking-[0.2em] lg:flex">
          <span className="text-slate-700">AEGIS</span>
          <span className="text-slate-700">/</span>
          <span className="text-slate-600">{current.code}</span>
          <span className="text-slate-700">/</span>
          <span className="text-slate-300">{dictionary.nav[current.key].label}</span>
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

      <div className="flex shrink-0 items-center gap-3 md:gap-5">
        <div className="hidden items-center gap-2 xl:flex">
          <Radio className="h-3.5 w-3.5 text-emerald-300/80" strokeWidth={1.7} />
          <span className="font-mono text-[9px] uppercase tracking-[0.18em] text-slate-500">
            {dictionary.nav[current.key].status}
          </span>
        </div>

        <div className="hidden h-5 w-px bg-white/[0.07] md:block" />

        <div className="flex items-center gap-1 rounded-md border border-white/[0.08] bg-white/[0.02] p-0.5">
          <button
            type="button"
            onClick={toggleLanguage}
            aria-label={nextLanguageLabel}
            title={nextLanguageLabel}
            className="flex h-7 items-center gap-1.5 rounded px-2 font-mono text-[9px] uppercase tracking-[0.12em] text-slate-400 transition-colors hover:bg-white/[0.05] hover:text-cyan-200"
          >
            <Languages className="h-3.5 w-3.5" strokeWidth={1.7} />
            <span>{language === "en" ? "EN" : "中文"}</span>
          </button>

          <span className="h-4 w-px bg-white/[0.08]" />

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={nextThemeLabel}
            title={nextThemeLabel}
            className="grid h-7 w-7 place-items-center rounded text-slate-400 transition-colors hover:bg-white/[0.05] hover:text-cyan-200"
          >
            {theme === "dark" ? (
              <Moon className="h-3.5 w-3.5" strokeWidth={1.7} />
            ) : (
              <Sun className="h-3.5 w-3.5" strokeWidth={1.7} />
            )}
          </button>
        </div>

        <div className="hidden items-center gap-2 font-mono text-[9px] tracking-[0.12em] text-slate-500 md:flex">
          <Clock3 className="h-3.5 w-3.5 text-slate-600" strokeWidth={1.6} />
          <span className="text-slate-600">{date}</span>
          <span className="text-slate-300">{clock}</span>
        </div>

        <div className="hidden h-5 w-px bg-white/[0.07] sm:block md:hidden" />

        <div className="flex items-center gap-2.5">
          <div className="hidden text-right sm:block">
            <p className="font-mono text-[8px] uppercase tracking-[0.2em] text-slate-600">
              {t("common.operator")}
            </p>
            <p className="mt-0.5 text-[11px] font-medium text-slate-300">
              {t("common.commander")}
            </p>
          </div>
          <div className="relative grid h-9 w-9 place-items-center rounded-md border border-white/10 bg-gradient-to-br from-cyan-400/[0.12] to-violet-500/[0.12]">
            <UserRound className="h-4 w-4 text-slate-300" strokeWidth={1.6} />
            <span className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full border border-canvas bg-emerald-300" />
          </div>
        </div>
      </div>
    </header>
  );
}
