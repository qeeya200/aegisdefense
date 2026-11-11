"use client";

import { useCallback, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { usePathname } from "next/navigation";
import { Sparkles } from "lucide-react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { Card } from "@heroui/react";
import { Button } from "@/components/ui/Button";

const ONBOARDING_KEY = "vetrum_first_visit_completed";
const TOOLTIP_WIDTH = 300;

interface TooltipPosition {
  top: number;
  left: number;
}

interface AnchorRect {
  top: number;
  left: number;
  width: number;
  height: number;
}

/**
 * First-visit tooltip anchored to the visible "File Import" entry. Dismissing
 * it (button, Escape, or navigating through the highlighted link) records
 * completion in localStorage so it never shows again.
 */
export function OnboardingHint() {
  const { t } = useLanguage();
  const pathname = usePathname();
  const [visible, setVisible] = useState(false);
  const [position, setPosition] = useState<TooltipPosition | null>(null);
  const [rect, setRect] = useState<AnchorRect | null>(null);
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);

  const dismiss = useCallback(() => {
    try {
      window.localStorage.setItem(ONBOARDING_KEY, "1");
    } catch {
      // Storage can be unavailable in private windows; the hint still closes.
    }
    setVisible(false);
  }, []);

  useEffect(() => {
    let completed = false;
    try {
      completed = window.localStorage.getItem(ONBOARDING_KEY) === "1";
    } catch {
      completed = true;
    }

    if (completed) return;

    const frame = window.requestAnimationFrame(() => {
      const candidates = Array.from(
        document.querySelectorAll<HTMLElement>('a[href="/upload"]'),
      );
      const target = candidates.find((candidate) => {
        const rect = candidate.getBoundingClientRect();
        return rect.width > 0 && rect.height > 0;
      });

      if (!target) return;

      const rect = target.getBoundingClientRect();
      const left = Math.min(
        Math.max(16, rect.left),
        Math.max(16, window.innerWidth - TOOLTIP_WIDTH - 16),
      );

      setAnchor(target);
      setRect({
        top: rect.top,
        left: rect.left,
        width: rect.width,
        height: rect.height,
      });
      setPosition({ top: rect.bottom + 10, left });
      setVisible(true);
    });

    return () => window.cancelAnimationFrame(frame);
  }, [pathname]);

  useEffect(() => {
    if (!visible) return;

    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") dismiss();
    };

    const handleAnchorClick = () => dismiss();

    window.addEventListener("keydown", handleKey);
    anchor?.addEventListener("click", handleAnchorClick);

    return () => {
      window.removeEventListener("keydown", handleKey);
      anchor?.removeEventListener("click", handleAnchorClick);
    };
  }, [anchor, dismiss, visible]);

  useEffect(() => {
    if (!visible || !anchor) return;

    const reposition = () => {
      const next = anchor.getBoundingClientRect();
      setRect({
        top: next.top,
        left: next.left,
        width: next.width,
        height: next.height,
      });
      setPosition({
        top: next.bottom + 10,
        left: Math.min(
          Math.max(16, next.left),
          Math.max(16, window.innerWidth - TOOLTIP_WIDTH - 16),
        ),
      });
    };

    window.addEventListener("resize", reposition);
    window.addEventListener("scroll", reposition, true);
    return () => {
      window.removeEventListener("resize", reposition);
      window.removeEventListener("scroll", reposition, true);
    };
  }, [anchor, visible]);

  if (!visible || !position || !rect || typeof document === "undefined") {
    return null;
  }

  return createPortal(
    <>
      {/* Fixed ring rendered at the page root, so scroll containers such as the
          sidebar can never clip its glow at either side. */}
      <div
        aria-hidden
        className="pointer-events-none fixed z-[9998] rounded-[10px] shadow-[0_0_0_2px_rgba(37,99,235,0.35),0_0_0_6px_rgba(37,99,235,0.08)]"
        style={{
          top: rect.top,
          left: rect.left,
          width: rect.width,
          height: rect.height,
        }}
      />
      <Card
        role="dialog"
        aria-label={t("onboarding.title")}
        shadow="none"
        radius="lg"
        style={{ top: position.top, left: position.left }}
        classNames={{
          base: "fixed z-[9999] w-[300px] border border-line/50 bg-panel p-4 shadow-soft",
        }}
      >
        <div className="flex items-start gap-2.5">
          <span className="grid h-6 w-6 shrink-0 place-items-center rounded-md bg-[#2563eb]/10 text-[#2563eb] dark:text-[#93c5fd]">
            <Sparkles className="h-3.5 w-3.5" strokeWidth={1.7} />
          </span>
          <div className="min-w-0">
            <h2 className="text-[13px] font-semibold text-slate-100">
              {t("onboarding.title")}
            </h2>
            <p className="mt-1 text-[11.5px] leading-5 text-slate-500">
              {t("onboarding.body")}
            </p>
          </div>
        </div>

        <div className="mt-3 flex justify-end">
          <Button size="sm" onClick={dismiss}>
            {t("onboarding.start")}
          </Button>
        </div>
      </Card>
    </>,
    document.body,
  );
}
