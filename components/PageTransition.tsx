"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

/**
 * Content-scoped route transition: a thin progress bar pinned to the top of
 * `<main>` plus a short fade/slide-in for the newly mounted route. The sidebar
 * and navbar stay static because this component only wraps the route content.
 */

const START_PROGRESS = 12;
const MID_PROGRESS = 68;
const LATE_PROGRESS = 88;

export function PageTransition({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [visible, setVisible] = useState(false);
  const [progress, setProgress] = useState(0);
  const timersRef = useRef<number[]>([]);
  const previousPathRef = useRef<string | null>(null);

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((timer) => window.clearTimeout(timer));
    timersRef.current = [];
  }, []);

  const start = useCallback(() => {
    clearTimers();
    setVisible(true);
    setProgress(START_PROGRESS);

    timersRef.current.push(
      window.setTimeout(() => setProgress(MID_PROGRESS), 160),
      window.setTimeout(() => setProgress(LATE_PROGRESS), 620),
    );
  }, [clearTimers]);

  const finish = useCallback(() => {
    clearTimers();
    setVisible(true);
    setProgress(100);

    timersRef.current.push(
      window.setTimeout(() => setVisible(false), 260),
      window.setTimeout(() => setProgress(0), 420),
    );
  }, [clearTimers]);

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
        return;
      }

      const target = event.target;
      if (!(target instanceof Element)) return;

      const anchor = target.closest("a[href]");
      if (!anchor) return;
      if (anchor.hasAttribute("data-transition-skip")) return;
      if (anchor.hasAttribute("download")) return;
      if (anchor.getAttribute("target") && anchor.getAttribute("target") !== "_self") {
        return;
      }

      let url: URL;
      try {
        url = new URL(anchor.getAttribute("href") ?? "", window.location.href);
      } catch {
        return;
      }

      if (url.origin !== window.location.origin) return;
      if (
        url.pathname === window.location.pathname &&
        url.search === window.location.search
      ) {
        return;
      }

      start();
    };

    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [start]);

  useEffect(() => {
    if (previousPathRef.current === null) {
      previousPathRef.current = pathname;
      return;
    }
    if (previousPathRef.current === pathname) return;

    previousPathRef.current = pathname;
    finish();
  }, [pathname, finish]);

  useEffect(() => clearTimers, [clearTimers]);

  return (
    <>
      <div
        aria-hidden="true"
        className={cn(
          "pointer-events-none fixed left-0 top-0 z-50 h-[2px] w-full overflow-hidden transition-colors duration-200",
          visible
            ? "bg-[#e2e8f0]/70 dark:bg-white/[0.06]"
            : "bg-transparent",
        )}
      >
        <div
          className={cn(
            "h-full origin-left rounded-r-full bg-[#2563eb] transition-[width,opacity] duration-300 ease-out dark:bg-[#3b82f6] dark:shadow-[0_0_14px_rgba(59,130,246,0.85),0_0_28px_rgba(37,99,235,0.45)]",
            visible ? "opacity-100" : "opacity-0",
          )}
          style={{ width: `${progress}%` }}
        />
      </div>

      <div key={pathname} className="page-transition-enter">
        {children}
      </div>
    </>
  );
}
