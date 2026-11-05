"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { flushSync } from "react-dom";
import {
  applyThemeAttribute,
  flashThemeTransition,
  readStoredTheme,
  systemTheme,
  THEME_STORAGE_KEY,
  watchSystemTheme,
  type Theme,
} from "@/lib/preferences";

export interface ThemeTransitionOrigin {
  x: number;
  y: number;
}

interface ThemeContextValue {
  theme: Theme;
  setTheme: (theme: Theme, origin?: ThemeTransitionOrigin) => void;
  toggleTheme: (origin?: ThemeTransitionOrigin) => void;
  mounted: boolean;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

const RIPPLE_DURATION = 420;

interface ViewTransitionLike {
  ready: Promise<void>;
  finished: Promise<void>;
}

function runThemeRipple(
  apply: () => void,
  origin: ThemeTransitionOrigin | undefined,
): boolean {
  if (typeof document === "undefined") return false;

  const doc = document as Document & {
    startViewTransition?: (callback: () => void) => ViewTransitionLike;
  };

  if (
    typeof doc.startViewTransition !== "function" ||
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    return false;
  }

  const transition = doc.startViewTransition(apply);

  transition.ready
    .then(() => {
      const viewportWidth = window.innerWidth;
      const viewportHeight = window.innerHeight;
      const x = origin?.x ?? viewportWidth / 2;
      const y = origin?.y ?? viewportHeight / 2;
      const radius = Math.hypot(
        Math.max(x, viewportWidth - x),
        Math.max(y, viewportHeight - y),
      );

      document.documentElement.animate(
        {
          clipPath: [
            `circle(0px at ${x}px ${y}px)`,
            `circle(${radius}px at ${x}px ${y}px)`,
          ],
        },
        {
          duration: RIPPLE_DURATION,
          easing: "ease-in-out",
          pseudoElement: "::view-transition-new(root)",
        } as KeyframeAnimationOptions,
      );
    })
    .catch(() => {
      // A skipped or interrupted transition still leaves the new theme applied.
    });

  return true;
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<Theme>("dark");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const initial = readStoredTheme() ?? systemTheme();
    setThemeState(initial);
    applyThemeAttribute(initial);
    setMounted(true);

    // Follow OS theme changes only while the user has not chosen a theme manually.
    return watchSystemTheme((next) => {
      if (readStoredTheme()) return;
      setThemeState(next);
      applyThemeAttribute(next);
      flashThemeTransition();
    });
  }, []);

  const setTheme = useCallback(
    (next: Theme, origin?: ThemeTransitionOrigin) => {
      const apply = () => {
        flushSync(() => setThemeState(next));
        applyThemeAttribute(next);
      };

      const animated = runThemeRipple(apply, origin);
      if (!animated) {
        apply();
        flashThemeTransition();
      }

      try {
        window.localStorage.setItem(THEME_STORAGE_KEY, next);
      } catch {
        // Storage can be unavailable in private windows; the in-memory theme still applies.
      }
    },
    [],
  );

  const toggleTheme = useCallback(
    (origin?: ThemeTransitionOrigin) => {
      setTheme(theme === "dark" ? "light" : "dark", origin);
    },
    [setTheme, theme],
  );

  return (
    <ThemeContext.Provider value={{ theme, setTheme, toggleTheme, mounted }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme(): ThemeContextValue {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme must be used inside ThemeProvider");
  }
  return context;
}
