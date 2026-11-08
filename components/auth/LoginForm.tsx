"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowRight,
  Check,
  Loader2,
  ShieldCheck,
  Smartphone,
} from "lucide-react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { CyberCard } from "@/components/CyberCard";
import { Toast, type ToastNotice, type ToastTone } from "@/components/ui/Toast";
import { notifyAuthChanged } from "@/lib/auth-client";
import type { TranslationKey } from "@/lib/i18n";

const DEFAULT_COOLDOWN = 60;

const WARNING_CODES = new Set([
  "SMS_COOLDOWN",
  "SMS_RATE_LIMITED",
  "SMS_DISABLED",
]);

function toneForCode(code: string | null): ToastTone {
  return code && WARNING_CODES.has(code) ? "warning" : "error";
}

const AUTH_ERROR_KEYS: Record<string, TranslationKey> = {
  INVALID_PHONE: "auth.errors.invalidPhone",
  SMS_COOLDOWN: "auth.errors.cooldown",
  SMS_RATE_LIMITED: "auth.errors.rateLimited",
  SMS_DISABLED: "auth.errors.smsDisabled",
  SMS_SEND_FAILED: "auth.errors.sendFailed",
  SMS_CLIENT_FAILED: "auth.errors.sendFailed",
  SMS_UNAVAILABLE: "auth.errors.sendFailed",
  SMS_CODE_MISSING: "auth.errors.codeMissing",
  SMS_CODE_EXPIRED: "auth.errors.codeExpired",
  SMS_TOO_MANY_ATTEMPTS: "auth.errors.tooManyAttempts",
  SMS_CODE_INVALID: "auth.errors.codeInvalid",
  INVALID_CODE: "auth.errors.codeInvalid",
  ACCOUNT_DISABLED: "auth.errors.accountDisabled",
  AUTH_FAILED: "auth.errors.verifyFailed",
};

interface ApiErrorDetail {
  code: string | null;
  message: string;
  retryAfter: number;
  debugCode: string | null;
}

async function readErrorDetail(response: Response): Promise<ApiErrorDetail> {
  try {
    const data: unknown = await response.json();
    if (typeof data === "object" && data !== null) {
      const error = (data as {
        error?: {
          code?: unknown;
          message?: unknown;
          retryAfter?: unknown;
          debugCode?: unknown;
        };
      }).error;
      return {
        code: typeof error?.code === "string" ? error.code : null,
        message: typeof error?.message === "string" ? error.message : "",
        retryAfter:
          typeof error?.retryAfter === "number" ? error.retryAfter : 0,
        debugCode:
          typeof error?.debugCode === "string" ? error.debugCode : null,
      };
    }
  } catch {
    // Non-JSON failures fall through to the caller's fallback copy.
  }

  return { code: null, message: "", retryAfter: 0, debugCode: null };
}

function sanitizeNext(value: string | null): string {
  if (!value || !value.startsWith("/") || value.startsWith("//")) return "/";
  return value;
}

export function LoginForm() {
  const { t } = useLanguage();
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = sanitizeNext(searchParams.get("next"));

  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [phase, setPhase] = useState<"idle" | "sending" | "verifying">("idle");
  const [countdown, setCountdown] = useState(0);
  const [toast, setToast] = useState<
    (ToastNotice & { tone: ToastTone }) | null
  >(null);
  const toastIdRef = useRef(0);

  const showToast = useCallback((message: string, tone: ToastTone) => {
    toastIdRef.current += 1;
    setToast({ id: toastIdRef.current, message, tone });
  }, []);

  const dismissToast = useCallback(() => setToast(null), []);

  const digits = useMemo(
    () => phone.replace(/\D/g, "").replace(/^86/, "").slice(0, 11),
    [phone],
  );
  const phoneValid = /^1[3-9]\d{9}$/.test(digits);
  const busy = phase !== "idle";

  const resolveAuthError = (
    detail: ApiErrorDetail,
    fallbackKey: TranslationKey,
  ): string => {
    const key = detail.code ? AUTH_ERROR_KEYS[detail.code] : undefined;
    if (!key) return detail.message || t(fallbackKey);

    const template = t(key);
    if (detail.code === "SMS_COOLDOWN" || detail.code === "SMS_RATE_LIMITED") {
      const fallback =
        detail.code === "SMS_RATE_LIMITED" ? 60 * 60 : DEFAULT_COOLDOWN;
      return template.replace(
        "{seconds}",
        String(detail.retryAfter || fallback),
      );
    }
    return template;
  };

  const countingDown = countdown > 0;

  useEffect(() => {
    if (!countingDown) return;
    const timer = window.setInterval(() => {
      setCountdown((value) => {
        if (value <= 1) {
          window.clearInterval(timer);
          return 0;
        }
        return value - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [countingDown]);

  const sendCode = async () => {
    if (!phoneValid || busy || countdown > 0) return;

    setToast(null);
    setPhase("sending");
    try {
      const response = await fetch("/api/auth/sms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone: digits }),
      });

      if (!response.ok) {
        const detail = await readErrorDetail(response);
        if (detail.retryAfter > 0) setCountdown(detail.retryAfter);
        if (detail.debugCode) {
          console.info("[vetrum] SMS verification code:", detail.debugCode);
        }
        showToast(
          resolveAuthError(detail, "auth.errors.sendFailed"),
          toneForCode(detail.code),
        );
        return;
      }

      const payload: unknown = await response.json();
      const cooldown =
        typeof payload === "object" &&
        payload !== null &&
        typeof (payload as { cooldownSeconds?: unknown }).cooldownSeconds ===
          "number"
          ? (payload as { cooldownSeconds: number }).cooldownSeconds
          : DEFAULT_COOLDOWN;
      const debug =
        typeof payload === "object" &&
        payload !== null &&
        typeof (payload as { debugCode?: unknown }).debugCode === "string"
          ? (payload as { debugCode: string }).debugCode
          : null;

      setCountdown(cooldown);
      if (debug) {
        console.info("[vetrum] SMS verification code:", debug);
      }
    } catch {
      showToast(t("auth.errors.sendFailed"), "error");
    } finally {
      setPhase("idle");
    }
  };

  const verify = async () => {
    if (!phoneValid || !/^\d{6}$/.test(code) || busy) return;

    setToast(null);
    setPhase("verifying");
    try {
      const response = await fetch("/api/auth/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone: digits, code }),
      });

      if (!response.ok) {
        const detail = await readErrorDetail(response);
        showToast(
          resolveAuthError(detail, "auth.errors.verifyFailed"),
          toneForCode(detail.code),
        );
        return;
      }

      notifyAuthChanged();
      router.replace(nextPath);
      router.refresh();
    } catch {
      showToast(t("auth.errors.verifyFailed"), "error");
    } finally {
      setPhase("idle");
    }
  };

  const benefits = [
    t("auth.benefits.history"),
    t("auth.benefits.files"),
    t("auth.benefits.export"),
  ];

  return (
    <div className="grid w-full max-w-4xl gap-6 py-6 lg:grid-cols-[minmax(0,1fr)_320px] lg:py-10">
      <CyberCard accent="cyan" className="p-5 sm:p-7">
        <div className="flex items-center gap-3">
          <span className="grid h-9 w-9 place-items-center rounded-lg border border-line/60 bg-elevated text-[#2563eb] dark:text-[#93c5fd]">
            <Smartphone className="h-4 w-4" strokeWidth={1.7} />
          </span>
          <div>
            <h2 className="text-[15px] font-semibold tracking-[-0.01em] text-slate-100">
              {t("auth.title")}
            </h2>
            <p className="mt-1 text-[11.5px] leading-5 text-slate-500">
              {t("auth.subtitle")}
            </p>
          </div>
        </div>

        <div className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="login-phone"
              className="mb-1.5 block font-mono text-[9px] uppercase tracking-[0.14em] text-slate-500"
            >
              {t("auth.phoneLabel")}
            </label>
            <div className="flex items-center gap-2">
              <div className="flex h-10 flex-1 items-center overflow-hidden rounded-lg border border-line/60 bg-canvas/60 focus-within:border-cyan-400/40">
                <span className="flex h-full items-center border-r border-line/60 px-3 font-mono text-[11px] text-slate-500">
                  +86
                </span>
                <input
                  id="login-phone"
                  inputMode="numeric"
                  autoComplete="tel-national"
                  value={digits}
                  onChange={(event) => {
                    setPhone(event.target.value);
                    setToast(null);
                  }}
                  className="h-full w-full bg-transparent px-3 font-mono text-[13px] tracking-[0.04em] text-slate-200 placeholder:text-slate-600 focus:outline-none"
                />
              </div>
              <button
                type="button"
                onClick={() => void sendCode()}
                disabled={!phoneValid || busy || countdown > 0}
                className="flex h-10 shrink-0 items-center gap-1.5 rounded-lg border border-line/60 px-3 font-mono text-[10px] uppercase tracking-[0.1em] text-slate-400 transition-colors hover:border-cyan-400/40 hover:text-cyan-200 disabled:cursor-not-allowed disabled:opacity-40"
              >
                {phase === "sending" ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : null}
                {countdown > 0
                  ? t("auth.resendIn").replace("{seconds}", String(countdown))
                  : t("auth.sendCode")}
              </button>
            </div>
          </div>

          <div>
            <label
              htmlFor="login-code"
              className="mb-1.5 block font-mono text-[9px] uppercase tracking-[0.14em] text-slate-500"
            >
              {t("auth.codeLabel")}
            </label>
            <div className="flex items-center gap-2">
              <input
                id="login-code"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={6}
                value={code}
                onChange={(event) => {
                  setCode(event.target.value.replace(/\D/g, "").slice(0, 6));
                  setToast(null);
                }}
                onKeyDown={(event) => {
                  if (event.key === "Enter") void verify();
                }}
                placeholder={t("auth.codePlaceholder")}
                className="h-10 flex-1 rounded-lg border border-line/60 bg-canvas/60 px-3 font-mono text-[13px] tracking-[0.28em] text-slate-200 placeholder:tracking-normal placeholder:text-slate-600 focus:border-cyan-400/40 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => void verify()}
                disabled={!phoneValid || !/^\d{6}$/.test(code) || busy}
                className="flex h-10 shrink-0 items-center gap-1.5 rounded-lg bg-[#2563eb] px-4 text-[12px] font-medium text-[#ffffff] transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
              >
                {phase === "verifying" ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <ArrowRight className="h-3.5 w-3.5" />
                )}
                {phase === "verifying"
                  ? t("auth.verifying")
                  : t("auth.verify")}
              </button>
            </div>
          </div>
        </div>
      </CyberCard>

      <div className="space-y-4">
        <div className="rounded-xl border border-line/50 bg-panel p-5">
          <div className="flex items-center gap-2 font-mono text-[9px] uppercase tracking-[0.14em] text-slate-500">
            <ShieldCheck className="h-3.5 w-3.5" strokeWidth={1.7} />
            {t("auth.guestTitle")}
          </div>
          <p className="mt-2.5 text-[12px] leading-6 text-slate-400">
            {t("auth.guestBody").replace("{limit}", "5")}
          </p>
        </div>

        <div className="rounded-xl border border-line/50 bg-panel p-5">
          <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-slate-500">
            {t("auth.benefitsTitle")}
          </p>
          <ul className="mt-3 space-y-2">
            {benefits.map((benefit) => (
              <li
                key={benefit}
                className="flex items-start gap-2 text-[12px] leading-5 text-slate-400"
              >
                <Check
                  className="mt-0.5 h-3 w-3 shrink-0 text-[#2563eb] dark:text-[#93c5fd]"
                  strokeWidth={2.2}
                />
                {benefit}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {toast ? (
        <div className="fixed bottom-5 right-5 z-[70] w-[min(92vw,22rem)]">
          <Toast
            notice={toast}
            tone={toast.tone}
            closeLabel={t("common.dismissNotice")}
            onClose={dismissToast}
          />
        </div>
      ) : null}
    </div>
  );
}
