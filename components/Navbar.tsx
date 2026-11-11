"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Languages, Moon, Sun } from "lucide-react";
import {
  Navbar as HeroNavbar,
  NavbarBrand,
  NavbarContent,
  NavbarItem,
} from "@heroui/react";
import { AccountMenu } from "@/components/auth/AccountMenu";
import { Button } from "@/components/ui/Button";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { useTheme } from "@/components/providers/ThemeProvider";
import { VetrumBrand } from "@/components/ui/VetrumBrand";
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
    <HeroNavbar
      maxWidth="full"
      height="68px"
      isBordered={false}
      isBlurred={false}
      classNames={{
        base: "print:hidden sticky top-0 z-30 border-b border-white/[0.055] bg-canvas/10 backdrop-blur-2xl",
        wrapper: "h-[68px] max-w-none px-4 md:px-6 lg:px-8",
      }}
    >
      <NavbarBrand className="min-w-0 flex-1 basis-auto gap-4">
        <VetrumBrand compact className="lg:hidden" />

        <div className="hidden items-center gap-2.5 font-mono text-[9px] uppercase tracking-[0.2em] lg:flex">
          <span className="h-1 w-1 rounded-full bg-cyan-400/60" />
          <span className="text-slate-400">
            {dictionary.nav[current.key].label}
          </span>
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
                  "nav-no-focus-ring flex h-8 items-center gap-1.5 rounded-md px-2.5 text-[10px] font-medium transition-colors",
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
      </NavbarBrand>

      <NavbarContent justify="end" className="shrink-0 basis-auto gap-0">
        <NavbarItem className="p-0">
          <div className="flex items-center gap-0.5 rounded-md border border-white/[0.08] bg-white/[0.02] p-0.5">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={toggleLanguage}
              aria-label={nextLanguageLabel}
              title={nextLanguageLabel}
              className="h-7 min-w-0 gap-1.5 rounded px-2 font-mono text-[9px] uppercase tracking-[0.12em] text-slate-400 hover:bg-white/[0.05] hover:text-cyan-200"
            >
              <Languages className="h-3.5 w-3.5" strokeWidth={1.7} />
              <span className="hidden sm:inline">
                {language === "en" ? "EN" : "中文"}
              </span>
            </Button>

            <span className="h-4 w-px bg-white/[0.08]" />

            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={(event) =>
                toggleTheme({ x: event.clientX, y: event.clientY })
              }
              aria-label={nextThemeLabel}
              title={nextThemeLabel}
              className="h-7 w-7 min-w-7 rounded text-slate-400 hover:bg-white/[0.05] hover:text-[#2563eb] dark:hover:text-[#93c5fd]"
            >
              {theme === "dark" ? (
                <Moon className="h-3.5 w-3.5" strokeWidth={1.7} />
              ) : (
                <Sun className="h-3.5 w-3.5" strokeWidth={1.7} />
              )}
            </Button>

            <span className="h-4 w-px bg-white/[0.08]" />

            <AccountMenu />
          </div>
        </NavbarItem>
      </NavbarContent>
    </HeroNavbar>
  );
}
