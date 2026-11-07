"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import {
  ChevronDown,
  FolderOpen,
  Loader2,
  LogIn,
  LogOut,
  Pencil,
  Shield,
  UserRound,
  X,
} from "lucide-react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import {
  AUTH_CHANGED_EVENT,
  fetchAuthState,
  notifyAuthChanged,
  readApiError,
  signOut,
} from "@/lib/auth-client";
import { cn } from "@/lib/utils";
import type { AuthState } from "@/types";

function maskPhone(phone: string): string {
  if (phone.length !== 11) return phone;
  return `${phone.slice(0, 3)}****${phone.slice(7)}`;
}

export function AccountMenu() {
  const { t } = useLanguage();
  const [state, setState] = useState<AuthState | null>(null);
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [editing, setEditing] = useState(false);
  const [nicknameDraft, setNicknameDraft] = useState("");
  const [nicknameSaving, setNicknameSaving] = useState(false);
  const [nicknameError, setNicknameError] = useState<string | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    let active = true;
    const load = () => {
      void fetchAuthState().then((next) => {
        if (active) setState(next);
      });
    };

    load();
    window.addEventListener(AUTH_CHANGED_EVENT, load);
    return () => {
      active = false;
      window.removeEventListener(AUTH_CHANGED_EVENT, load);
    };
  }, []);

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (event: MouseEvent | TouchEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("touchstart", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("touchstart", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  if (!state) return null;

  if (!state.authenticated || !state.user) {
    return (
      <Link
        href="/login"
        className="flex h-7 items-center gap-1.5 rounded px-2 font-mono text-[9px] uppercase tracking-[0.12em] text-slate-400 transition-colors hover:bg-white/[0.05] hover:text-cyan-200"
      >
        <LogIn className="h-3.5 w-3.5" strokeWidth={1.7} />
        <span>{t("account.signIn")}</span>
      </Link>
    );
  }

  const user = state.user;
  const displayName = user.nickname?.trim() || maskPhone(user.phone);

  const openNicknameEditor = () => {
    setNicknameDraft(user.nickname ?? "");
    setNicknameError(null);
    setEditing(true);
    setOpen(false);
  };

  const closeNicknameEditor = () => {
    if (nicknameSaving) return;
    setEditing(false);
    setNicknameError(null);
  };

  const saveNickname = async () => {
    if (nicknameSaving) return;

    setNicknameSaving(true);
    setNicknameError(null);
    const nickname = nicknameDraft.trim().slice(0, 40);

    try {
      const response = await fetch("/api/auth/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ nickname }),
      });

      if (!response.ok) {
        setNicknameError(await readApiError(response, t("account.saveFailed")));
        return;
      }

      setState((current) =>
        current && current.user
          ? {
              ...current,
              user: { ...current.user, nickname: nickname || null },
            }
          : current,
      );
      notifyAuthChanged();
      setEditing(false);
    } catch {
      setNicknameError(t("account.saveFailed"));
    } finally {
      setNicknameSaving(false);
    }
  };

  return (
    <>
      <div ref={rootRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={t("account.menuLabel")}
        className={cn(
          "flex h-7 items-center gap-1.5 rounded px-2 font-mono text-[9px] tracking-[0.06em] text-slate-400 transition-colors hover:bg-white/[0.05] hover:text-cyan-200",
          open && "bg-white/[0.05] text-cyan-200",
        )}
      >
        <span className="grid h-4 w-4 place-items-center rounded-full bg-[#2563eb]/15 text-[8px] font-semibold text-[#2563eb] dark:text-[#93c5fd]">
          {user.role === "admin" ? (
            <Shield className="h-2.5 w-2.5" strokeWidth={2} />
          ) : (
            <UserRound className="h-2.5 w-2.5" strokeWidth={2} />
          )}
        </span>
        <span className="max-w-[96px] truncate normal-case">{displayName}</span>
        <ChevronDown
          className={cn(
            "h-3 w-3 transition-transform duration-200",
            open && "rotate-180",
          )}
        />
      </button>

      {open ? (
        <div
          role="menu"
          className="absolute right-0 top-full z-30 mt-2 w-52 overflow-hidden rounded-lg border border-line/70 bg-panel p-1 shadow-[0_16px_40px_-20px_rgba(15,23,42,0.35)]"
        >
          <div className="border-b border-line/50 px-2.5 py-2">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="truncate text-[12px] font-medium text-slate-100">
                  {displayName}
                </p>
                <p className="mt-0.5 font-mono text-[10px] tracking-[0.04em] text-slate-500">
                  +86 {maskPhone(user.phone)} ·{" "}
                  {user.role === "admin"
                    ? t("admin.users.roleAdmin")
                    : t("admin.users.roleUser")}
                </p>
              </div>
              <button
                type="button"
                onClick={openNicknameEditor}
                aria-label={t("account.editNickname")}
                title={t("account.editNickname")}
                className="grid h-6 w-6 shrink-0 place-items-center rounded text-slate-500 transition-colors hover:bg-elevated hover:text-slate-200"
              >
                <Pencil className="h-3 w-3" />
              </button>
            </div>
          </div>

          <Link
            href="/library"
            onClick={() => setOpen(false)}
            className="mt-1 flex items-center gap-2 rounded-md px-2.5 py-2 text-[12px] text-slate-400 transition-colors hover:bg-elevated hover:text-slate-100"
          >
            <FolderOpen className="h-3.5 w-3.5" strokeWidth={1.7} />
            {t("account.library")}
          </Link>

          {user.role === "admin" ? (
            <Link
              href="/admin"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2 rounded-md px-2.5 py-2 text-[12px] text-slate-400 transition-colors hover:bg-elevated hover:text-slate-100"
            >
              <Shield className="h-3.5 w-3.5" strokeWidth={1.7} />
              {t("account.admin")}
            </Link>
          ) : null}

          <button
            type="button"
            onClick={() => {
              void signOut().then(() => {
                setOpen(false);
                window.location.reload();
              });
            }}
            className="flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-left text-[12px] text-slate-400 transition-colors hover:bg-elevated hover:text-slate-100"
          >
            <LogOut className="h-3.5 w-3.5" strokeWidth={1.7} />
            {t("account.signOut")}
          </button>
        </div>
      ) : null}
      </div>

      {mounted && editing
        ? createPortal(
            <div className="fixed inset-0 z-[60] grid place-items-center px-4">
              <div
                className="absolute inset-0 bg-[#0b1220]/60 backdrop-blur-[2px]"
                onClick={closeNicknameEditor}
              />
              <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="nickname-dialog-title"
                className="relative w-full max-w-sm rounded-xl border border-line/70 bg-panel p-4 shadow-lg"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3
                      id="nickname-dialog-title"
                      className="text-[14px] font-semibold text-slate-100"
                    >
                      {t("account.editNickname")}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={closeNicknameEditor}
                    aria-label={t("account.cancel")}
                    className="grid h-6 w-6 shrink-0 place-items-center rounded text-slate-500 transition-colors hover:bg-elevated hover:text-slate-200"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>

                <input
                  autoFocus
                  value={nicknameDraft}
                  maxLength={40}
                  onChange={(event) => {
                    setNicknameDraft(event.target.value);
                    setNicknameError(null);
                  }}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") void saveNickname();
                    if (event.key === "Escape") closeNicknameEditor();
                  }}
                  className="mt-4 h-9 w-full rounded-lg border border-line/60 bg-canvas/60 px-3 text-[12.5px] text-slate-200 focus:border-cyan-400/40 focus:outline-none"
                />

                {nicknameError ? (
                  <p
                    role="alert"
                    className="mt-2 text-[11px] leading-5 text-rose-300/90"
                  >
                    {nicknameError}
                  </p>
                ) : null}

                <div className="mt-4 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={closeNicknameEditor}
                    disabled={nicknameSaving}
                    className="h-8 rounded-md border border-line/60 px-3 text-[11.5px] text-slate-400 transition-colors hover:text-slate-200 disabled:opacity-40"
                  >
                    {t("account.cancel")}
                  </button>
                  <button
                    type="button"
                    onClick={() => void saveNickname()}
                    disabled={nicknameSaving}
                    className="flex h-8 items-center gap-1.5 rounded-md bg-[#2563eb] px-3 text-[11.5px] text-[#ffffff] transition-opacity hover:opacity-90 disabled:opacity-40"
                  >
                    {nicknameSaving ? (
                      <Loader2 className="h-3 w-3 animate-spin" />
                    ) : null}
                    {t("account.save")}
                  </button>
                </div>
              </div>
            </div>,
            document.body,
          )
        : null}
    </>
  );
}
