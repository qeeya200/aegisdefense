"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ChevronDown,
  FolderOpen,
  ImagePlus,
  Loader2,
  LogIn,
  LogOut,
  Pencil,
  RotateCcw,
  Shield,
  X,
} from "lucide-react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import {
  Dropdown,
  DropdownItem,
  DropdownMenu,
  DropdownTrigger,
  Input,
  Modal,
  ModalContent,
} from "@heroui/react";
import { Button, buttonVariants } from "@/components/ui/Button";
import { UserAvatar } from "@/components/ui/UserAvatar";
import {
  AUTH_CHANGED_EVENT,
  fetchAuthState,
  notifyAuthChanged,
  readApiError,
  signOut,
} from "@/lib/auth-client";
import {
  AVATAR_PRESETS,
  MAX_AVATAR_SOURCE_BYTES,
} from "@/lib/avatars";
import {
  ChatImageError,
  isSupportedChatImage,
  prepareChatImage,
} from "@/lib/chat-images";
import { cn } from "@/lib/utils";
import type { AccountUser, AuthState } from "@/types";

function maskPhone(phone: string): string {
  if (phone.length !== 11) return phone;
  return `${phone.slice(0, 3)}****${phone.slice(7)}`;
}

function presetStyle(from: string, to: string): string {
  return `linear-gradient(135deg, ${from}, ${to})`;
}

export function AccountMenu() {
  const { t } = useLanguage();
  const router = useRouter();
  const [state, setState] = useState<AuthState | null>(null);
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [editing, setEditing] = useState(false);
  const [nicknameDraft, setNicknameDraft] = useState("");
  const [avatarDraft, setAvatarDraft] = useState<string | null>(null);
  const [avatarBusy, setAvatarBusy] = useState(false);
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileError, setProfileError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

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

  const authenticated = Boolean(state?.authenticated);

  // Presence: one heartbeat per minute while signed in, and an immediate
  // "away" beat whenever the tab becomes hidden or visible again.
  useEffect(() => {
    if (!authenticated) return;

    let active = true;
    const send = (away: boolean) => {
      if (!active) return;
      void fetch("/api/auth/heartbeat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ away }),
      })
        .then((response) => {
          if (!active) return;

          // A disabled account loses its session server-side; send the user
          // back to the sign-in screen instead of silently running as a guest.
          if (response.status === 401) {
            notifyAuthChanged();
            if (!window.location.pathname.startsWith("/login")) {
              const next = `${window.location.pathname}${window.location.search}`;
              window.location.assign(
                `/login?next=${encodeURIComponent(next)}`,
              );
            }
            return;
          }

          if (!response.ok) return;
          setState((current) =>
            current && current.user
              ? {
                  ...current,
                  user: {
                    ...current.user,
                    status: away ? "away" : "online",
                    lastSeenAt: new Date().toISOString(),
                  },
                }
              : current,
          );
        })
        .catch(() => undefined);
    };

    const report = () => send(document.visibilityState === "hidden");
    report();

    const timer = window.setInterval(report, 45_000);
    document.addEventListener("visibilitychange", report);

    return () => {
      active = false;
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", report);
    };
  }, [authenticated]);

  // Closing the tab/browser does not wait for the next heartbeat: send a
  // beacon so presence flips to offline immediately.
  useEffect(() => {
    if (!authenticated) return;

    const handlePageHide = (event: PageTransitionEvent) => {
      if (event.persisted) return;
      navigator.sendBeacon(
        "/api/auth/heartbeat",
        JSON.stringify({ offline: true }),
      );
    };

    window.addEventListener("pagehide", handlePageHide);
    return () => window.removeEventListener("pagehide", handlePageHide);
  }, [authenticated]);

  if (!state) return null;

  if (!state.authenticated || !state.user) {
    return (
      <Link
        href="/login"
        className={buttonVariants({
          variant: "ghost",
          size: "sm",
          className:
            "h-7 gap-1.5 rounded px-2 font-mono text-[9px] uppercase tracking-[0.12em] hover:bg-white/[0.05] hover:text-cyan-200",
        })}
      >
        <LogIn className="h-3.5 w-3.5" strokeWidth={1.7} />
        <span>{t("account.signIn")}</span>
      </Link>
    );
  }

  const user = state.user;
  const displayName = user.nickname?.trim() || maskPhone(user.phone);
  const previewName = nicknameDraft.trim() || maskPhone(user.phone);

  const openProfileEditor = () => {
    setNicknameDraft(user.nickname ?? "");
    setAvatarDraft(user.avatar ?? null);
    setAvatarBusy(false);
    setProfileError(null);
    setEditing(true);
    setOpen(false);
  };

  const closeProfileEditor = () => {
    if (profileSaving || avatarBusy) return;
    setEditing(false);
    setProfileError(null);
  };

  const handleAvatarFile = async (file: File | undefined) => {
    if (!file || avatarBusy) return;

    setProfileError(null);

    if (!isSupportedChatImage(file)) {
      setProfileError(t("account.profile.invalidType"));
      return;
    }
    if (file.size > MAX_AVATAR_SOURCE_BYTES) {
      setProfileError(t("account.profile.tooLarge"));
      return;
    }

    setAvatarBusy(true);
    try {
      const prepared = await prepareChatImage(file);
      setAvatarDraft(prepared.dataUrl);
    } catch (caught) {
      setProfileError(
        caught instanceof ChatImageError && caught.code === "too-large"
          ? t("account.profile.tooLarge")
          : t("account.profile.invalidType"),
      );
    } finally {
      setAvatarBusy(false);
    }
  };

  const saveProfile = async () => {
    if (profileSaving || avatarBusy) return;

    setProfileSaving(true);
    setProfileError(null);
    const nickname = nicknameDraft.trim().slice(0, 40);

    try {
      const response = await fetch("/api/auth/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ nickname, avatar: avatarDraft }),
      });

      if (!response.ok) {
        setProfileError(
          await readApiError(response, t("account.profile.saveFailed")),
        );
        return;
      }

      const payload: unknown = await response.json();
      const savedUser =
        typeof payload === "object" && payload !== null
          ? (payload as { user?: AccountUser }).user
          : undefined;

      setState((current) =>
        current && current.user
          ? {
              ...current,
              user: savedUser ?? {
                ...current.user,
                nickname: nickname || null,
                avatar: avatarDraft,
              },
            }
          : current,
      );
      notifyAuthChanged();
      setEditing(false);
    } catch {
      setProfileError(t("account.profile.saveFailed"));
    } finally {
      setProfileSaving(false);
    }
  };

  const dismissEditor = () => {
    if (profileSaving || avatarBusy) return;
    setEditing(false);
    setProfileError(null);
  };

  return (
    <>
      <Dropdown
        placement="bottom-end"
        isOpen={open}
        onOpenChange={setOpen}
        classNames={{
          content: "border border-line/70 bg-panel",
        }}
      >
        <DropdownTrigger>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            aria-label={t("account.menuLabel")}
            className={cn(
              "h-7 min-h-7 min-w-0 gap-1.5 rounded px-1.5 font-mono text-[9px] tracking-[0.06em] text-slate-400 hover:bg-white/[0.05] hover:text-cyan-200",
              open && "bg-white/[0.05] text-cyan-200",
            )}
          >
            <UserAvatar user={user} size="xs" showStatus />
            <span className="hidden max-w-[96px] truncate font-sans normal-case sm:inline">
              {displayName}
            </span>
            <ChevronDown
              className={cn(
                "h-3 w-3 transition-transform duration-200",
                open && "rotate-180",
              )}
            />
          </Button>
        </DropdownTrigger>

        <DropdownMenu
          aria-label={t("account.menuLabel")}
          className="w-64"
          itemClasses={{
            base: "gap-2.5 rounded-md px-2.5 py-2 data-[hover=true]:bg-elevated",
            title: "text-[12px] text-slate-400",
            description: "font-mono text-[10px] text-slate-500",
          }}
        >
          <DropdownItem
            key="profile"
            startContent={<UserAvatar user={user} size="md" />}
            description={
              user.nickname?.trim() ? maskPhone(user.phone) : undefined
            }
            endContent={<Pencil className="h-3 w-3" />}
            onPress={openProfileEditor}
            classNames={{
              base: "account-hero-bg gap-3 rounded-lg px-3.5 py-3",
              title:
                "text-[13px] font-semibold tracking-[-0.01em] text-slate-100",
              description: "font-mono text-[10px] text-slate-200/90",
            }}
          >
            {displayName}
          </DropdownItem>

          <DropdownItem
            key="library"
            startContent={
              <FolderOpen
                className="h-3.5 w-3.5 text-slate-500"
                strokeWidth={1.7}
              />
            }
            onPress={() => router.push("/library")}
          >
            {t("account.library")}
          </DropdownItem>

          {user.role === "admin" ? (
            <DropdownItem
              key="admin"
              startContent={
                <Shield className="h-3.5 w-3.5 text-slate-500" strokeWidth={1.7} />
              }
              onPress={() => router.push("/admin")}
            >
              {t("account.admin")}
            </DropdownItem>
          ) : null}

          <DropdownItem
            key="signout"
            color="danger"
            startContent={<LogOut className="h-3.5 w-3.5" strokeWidth={1.7} />}
            onPress={() => {
              void signOut().then(() => {
                setOpen(false);
                window.location.reload();
              });
            }}
          >
            {t("account.signOut")}
          </DropdownItem>
        </DropdownMenu>
      </Dropdown>

      {mounted && editing ? (
        <Modal
          isOpen
          onOpenChange={(open) => {
            if (!open) dismissEditor();
          }}
          hideCloseButton
          size="md"
          placement="center"
          backdrop="blur"
          classNames={{
            base: "max-w-md border border-line/70 bg-panel",
            backdrop: "modal-scrim",
          }}
        >
          <ModalContent className="p-4">
                <div className="flex items-start justify-between gap-3">
                  <h3
                    id="profile-dialog-title"
                    className="text-[14px] font-semibold text-slate-100"
                  >
                    {t("account.profile.title")}
                  </h3>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={closeProfileEditor}
                    aria-label={t("account.cancel")}
                    className="h-6 w-6 min-w-6 shrink-0 rounded text-slate-500 hover:bg-elevated hover:text-slate-200"
                  >
                    <X className="h-3.5 w-3.5" />
                  </Button>
                </div>

                <div className="mt-4 flex items-center gap-3.5">
                  <UserAvatar
                    user={{
                      ...user,
                      nickname: nicknameDraft || null,
                      avatar: avatarDraft,
                    }}
                    size="lg"
                    showStatus
                  />
                  <div className="min-w-0">
                    <p className="truncate text-[12.5px] font-medium text-slate-100">
                      {previewName}
                    </p>
                    <p className="mt-0.5 font-mono text-[10px] text-slate-500">
                      {maskPhone(user.phone)}
                    </p>
                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => fileInputRef.current?.click()}
                        disabled={avatarBusy}
                        className="h-7 min-h-7 min-w-0 gap-1.5 rounded-md border border-line/60 bg-transparent px-2.5 font-sans text-[11px] font-normal text-slate-400 hover:border-[#2563eb]/40 hover:bg-transparent hover:text-slate-100"
                      >
                        {avatarBusy ? (
                          <Loader2 className="h-3 w-3 animate-spin" />
                        ) : (
                          <ImagePlus className="h-3 w-3" />
                        )}
                        {t("account.profile.upload")}
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => setAvatarDraft(null)}
                        disabled={!avatarDraft || avatarBusy}
                        className="h-7 min-h-7 min-w-0 gap-1.5 rounded-md border border-line/60 bg-transparent px-2.5 font-sans text-[11px] font-normal text-slate-500 hover:bg-transparent hover:text-slate-200"
                      >
                        <RotateCcw className="h-3 w-3" />
                        {t("account.profile.reset")}
                      </Button>
                    </div>
                  </div>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/gif,image/bmp"
                    className="hidden"
                    onChange={(event) => {
                      const file = event.target.files?.[0];
                      event.target.value = "";
                      void handleAvatarFile(file);
                    }}
                  />
                </div>

                <div className="mt-4">
                  <p className="mb-1.5 font-mono text-[9px] uppercase tracking-[0.12em] text-slate-500">
                    {t("account.profile.presets")}
                  </p>
                  <div className="flex items-center gap-2">
                    {AVATAR_PRESETS.map((preset, index) => {
                      const value = `preset:${preset.id}`;
                      const selected = avatarDraft === value;
                      return (
                        <Button
                          key={preset.id}
                          type="button"
                          variant="ghost"
                          size="icon"
                          onClick={() => setAvatarDraft(value)}
                          aria-label={`${t("account.profile.presets")} ${
                            index + 1
                          }`}
                          aria-pressed={selected}
                          className={cn(
                            "h-8 w-8 min-w-8 rounded-full border p-0 transition-[transform,box-shadow,border-color] duration-200 hover:scale-105",
                            selected
                              ? "border-[#2563eb] shadow-[0_0_0_2px_rgba(37,99,235,0.25)]"
                              : "border-line/60 hover:border-[#2563eb]/50",
                          )}
                          style={{
                            backgroundImage: presetStyle(
                              preset.from,
                              preset.to,
                            ),
                          }}
                        />
                      );
                    })}
                  </div>
                </div>

                <div className="mt-4">
                  <label
                    htmlFor="profile-nickname"
                    className="mb-1.5 block font-mono text-[9px] uppercase tracking-[0.12em] text-slate-500"
                  >
                    {t("account.editNickname")}
                  </label>
                  <Input
                    id="profile-nickname"
                    autoFocus
                    value={nicknameDraft}
                    maxLength={40}
                    onChange={(event) => {
                      setNicknameDraft(event.target.value);
                      setProfileError(null);
                    }}
                    onKeyDown={(event) => {
                      if (event.key === "Enter") void saveProfile();
                      if (event.key === "Escape") closeProfileEditor();
                    }}
                    radius="lg"
                    variant="flat"
                    classNames={{
                      inputWrapper:
                        "h-9 min-h-9 rounded-lg border border-line/60 bg-canvas/60 px-3 shadow-none data-[hover=true]:bg-canvas/60 group-data-[focus=true]:border-cyan-400/40 group-data-[focus=true]:bg-canvas/60",
                      input: "text-[12.5px] text-slate-200",
                    }}
                  />
                </div>

                {profileError ? (
                  <p
                    role="alert"
                    className="mt-2 text-[11px] leading-5 text-[#b91c1c] dark:text-[#fca5a5]"
                  >
                    {profileError}
                  </p>
                ) : null}

                <div className="mt-4 flex justify-end gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={closeProfileEditor}
                    disabled={profileSaving || avatarBusy}
                  >
                    {t("account.cancel")}
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => void saveProfile()}
                    disabled={profileSaving || avatarBusy}
                    className="gap-1.5"
                  >
                    {profileSaving ? (
                      <Loader2 className="h-3 w-3 animate-spin" />
                    ) : null}
                    {t("account.save")}
                  </Button>
                </div>
          </ModalContent>
        </Modal>
      ) : null}
    </>
  );
}
