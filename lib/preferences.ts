import type { Language } from "@/lib/i18n";

export type Theme = "dark" | "light";

export const THEME_STORAGE_KEY = "vetrum:theme";
export const LANGUAGE_STORAGE_KEY = "vetrum:lang";

export function isTheme(value: unknown): value is Theme {
  return value === "dark" || value === "light";
}

export function isLanguage(value: unknown): value is Language {
  return value === "en" || value === "cn";
}

export function readStoredTheme(): Theme | null {
  if (typeof window === "undefined") return null;
  try {
    const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
    return isTheme(stored) ? stored : null;
  } catch {
    return null;
  }
}

export function readStoredLanguage(): Language | null {
  if (typeof window === "undefined") return null;
  try {
    const stored = window.localStorage.getItem(LANGUAGE_STORAGE_KEY);
    return isLanguage(stored) ? stored : null;
  } catch {
    return null;
  }
}

export function preferredLanguage(): Language {
  if (typeof navigator === "undefined") return "en";
  const locale = navigator.language.toLowerCase();
  return locale.startsWith("zh") ? "cn" : "en";
}

const THEME_MEDIA_QUERY = "(prefers-color-scheme: dark)";

function themeMediaQuery(): MediaQueryList | null {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return null;
  }
  return window.matchMedia(THEME_MEDIA_QUERY);
}

export function systemTheme(): Theme {
  return themeMediaQuery()?.matches ? "dark" : "light";
}

export function watchSystemTheme(onChange: (theme: Theme) => void): () => void {
  const query = themeMediaQuery();
  if (!query) return () => {};
  const handler = (event: MediaQueryListEvent) => {
    onChange(event.matches ? "dark" : "light");
  };
  query.addEventListener("change", handler);
  return () => query.removeEventListener("change", handler);
}

export function applyThemeAttribute(theme: Theme): void {
  if (typeof document === "undefined") return;
  document.documentElement.dataset.theme = theme;
}

export function applyLanguageAttribute(language: Language): void {
  if (typeof document === "undefined") return;
  document.documentElement.lang = language === "cn" ? "zh-CN" : "en";
  document.documentElement.dataset.lang = language;
}

function flashTransitionClass(name: string, duration: number): void {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  root.classList.add(name);
  window.setTimeout(() => root.classList.remove(name), duration);
}

export function flashThemeTransition(): void {
  flashTransitionClass("theme-transition", 420);
}

export function flashLanguageTransition(): void {
  flashTransitionClass("lang-transition", 340);
}
