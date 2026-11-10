"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  Check,
  Loader2,
  ShieldCheck,
  Smartphone,
} from "lucide-react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { Input, InputOtp } from "@heroui/react";
import { CyberCard } from "@/components/CyberCard";
import { Button } from "@/components/ui/Button";
import { Toast, type ToastNotice, type ToastTone } from "@/components/ui/Toast";
import { notifyAuthChanged } from "@/lib/auth-client";
import type { TranslationKey } from "@/lib/i18n";

const DEFAULT_COOLDOWN = 60;

const WARNING_CODES = new Set([
  "SMS_COOLDOWN",
  "SMS_RATE_LIMITED",
  "SMS_DISABLED",
  "SMS_NOT_WHITELISTED",
]);

function toneForCode(code: string | null): ToastTone {
  return code && WARNING_CODES.has(code) ? "warning" : "error";
}

const AUTH_ERROR_KEYS: Record<string, TranslationKey> = {
  INVALID_PHONE: "auth.errors.invalidPhone",
  SMS_COOLDOWN: "auth.errors.cooldown",
  SMS_RATE_LIMITED: "auth.errors.rateLimited",
  SMS_DISABLED: "auth.errors.smsDisabled",
  SMS_NOT_WHITELISTED: "auth.errors.notWhitelisted",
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

export function LoginForm({ guestLimit = 5 }: { guestLimit?: number }) {
  const { t } = useLanguage();
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = sanitizeNext(searchParams.get("next"));

  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [step, setStep] = useState<"phone" | "code">("phone");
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
  const maskedPhone = digits.replace(/^(\d{3})\d{4}(\d{4})$/, "$1 **** $2");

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
          // Maintenance mode: the server still issued a local code, keep the
          // operator login path available while the warning toast is shown.
          setCountdown(DEFAULT_COOLDOWN);
          setCode("");
          setStep("code");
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
      setCode("");
      setStep("code");
      if (debug) {
        console.info("[vetrum] SMS verification code:", debug);
      }
    } catch {
      showToast(t("auth.errors.sendFailed"), "error");
    } finally {
      setPhase("idle");
    }
  };

  const verify = async (valueOverride?: string) => {
    const candidate = (valueOverride ?? code).trim();
    if (!phoneValid || !/^\d{6}$/.test(candidate) || busy) return;

    setToast(null);
    setPhase("verifying");
    try {
      const response = await fetch("/api/auth/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone: digits, code: candidate }),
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
          {step === "phone" ? (
            <div className="animate-fade-up">
              <label
                htmlFor="login-phone"
                className="mb-1.5 block font-mono text-[9px] uppercase tracking-[0.14em] text-slate-500"
              >
                {t("auth.phoneLabel")}
              </label>
              <div className="flex items-center gap-2">
                <Input
                  id="login-phone"
                  inputMode="numeric"
                  autoComplete="tel-national"
                  autoFocus
                  value={digits}
                  onChange={(event) => {
                    setPhone(event.target.value);
                    setToast(null);
                  }}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") void sendCode();
                  }}
                  startContent={
                    <span className="border-r border-line/60 pr-3 font-mono text-[11px] text-slate-500">
                      +86
                    </span>
                  }
                  radius="lg"
                  variant="flat"
                  className="flex-1"
                  classNames={{
                    inputWrapper:
                      "h-10 min-h-10 rounded-lg border border-line/60 bg-canvas/60 px-3 shadow-none data-[hover=true]:bg-canvas/60 group-data-[focus=true]:border-cyan-400/40 group-data-[focus=true]:bg-canvas/60",
                    input:
                      "font-mono text-[13px] tracking-[0.04em] text-slate-200 placeholder:text-slate-600",
                  }}
                />
                <Button
                  type="button"
                  size="sm"
                  onClick={() => void sendCode()}
                  disabled={!phoneValid || busy || countdown > 0}
                  className="h-10 shrink-0 gap-1.5 px-4 font-mono text-[10px] uppercase tracking-[0.1em]"
                >
                  {phase === "sending" ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : null}
                  {countdown > 0
                    ? t("auth.resendIn").replace("{seconds}", String(countdown))
                    : t("auth.sendCode")}
                </Button>
              </div>
            </div>
          ) : (
            <div className="animate-fade-up space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div className="flex min-w-0 items-center gap-2.5">
                  <span className="relative flex h-1.5 w-1.5 shrink-0">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-cyan-300 opacity-60" />
                    <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-cyan-300" />
                  </span>
                  <span className="truncate font-mono text-[12px] tracking-[0.06em] text-slate-200">
                    +86 {maskedPhone}
                  </span>
                  <span className="shrink-0 font-mono text-[8px] uppercase tracking-[0.14em] text-slate-600">
                    {t("auth.codeLabel")}
                  </span>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => {
                    setStep("phone");
                    setCode("");
                    setToast(null);
                  }}
                  aria-label={t("auth.phoneLabel")}
                  title={t("auth.phoneLabel")}
                  className="h-7 w-7 min-w-7 shrink-0 rounded-md border border-line/60 text-slate-500 hover:border-line hover:text-slate-200"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                </Button>
              </div>

              <div
                onKeyDown={(event) => {
                  if (event.key === "Enter") void verify();
                }}
              >
                <InputOtp
                  length={6}
                  value={code}
                  onValueChange={(value) => {
                    const next = value.slice(0, 6);
                    setCode(next);
                    setToast(null);
                    if (next.length === 6) void verify(next);
                  }}
                  autoFocus
                  aria-label={t("auth.codeLabel")}
                  radius="md"
                  variant="flat"
                  size="md"
                  className="w-full"
                  classNames={{
                    segmentWrapper: "gap-x-2 py-0",
                    segment:
                      "border border-line/60 bg-canvas/60 font-mono !text-[14px] text-slate-200 transition-[border-color,box-shadow] data-[active=true]:border-cyan-400/50 data-[active=true]:bg-canvas/60 data-[active=true]:shadow-[0_0_0_3px_rgba(34,211,238,0.10)]",
                  }}
                />
              </div>

              <div className="flex items-center justify-between gap-2">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => void sendCode()}
                  disabled={countdown > 0 || busy}
                  className="h-7 px-2 font-mono text-[9px] uppercase tracking-[0.1em]"
                >
                  {countdown > 0
                    ? t("auth.resendIn").replace("{seconds}", String(countdown))
                    : t("auth.sendCode")}
                </Button>
                {phase === "verifying" ? (
                  <span className="flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.12em] text-cyan-300/80">
                    <Loader2 className="h-3 w-3 animate-spin" />
                    {t("auth.verifying")}
                  </span>
                ) : (
                  <span className="font-mono text-[8px] uppercase tracking-[0.14em] text-slate-600">
                    {t("auth.codePlaceholder")}
                  </span>
                )}
              </div>
            </div>
          )}
        </div>
      </CyberCard>

      <div className="space-y-4">
        <div className="rounded-xl border border-line/50 bg-panel p-5">
          <div className="flex items-center gap-2 font-mono text-[9px] uppercase tracking-[0.14em] text-slate-500">
            <ShieldCheck className="h-3.5 w-3.5" strokeWidth={1.7} />
            {t("auth.guestTitle")}
          </div>
          <p className="mt-2.5 text-[12px] leading-6 text-slate-400">
            {t("auth.guestBody").replace("{limit}", String(guestLimit))}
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
