"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  AlertTriangle,
  Check,
  ChevronDown,
  FileText,
  ImagePlus,
  Loader2,
  RotateCcw,
  Share2,
  Trash2,
  UploadCloud,
  UserRound,
  X,
} from "lucide-react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Toast, type ToastNotice, type ToastTone } from "@/components/ui/Toast";
import { UserAvatar } from "@/components/ui/UserAvatar";
import { readApiError } from "@/lib/auth-client";
import {
  AVATAR_PRESETS,
  MAX_AVATAR_SOURCE_BYTES,
} from "@/lib/avatars";
import {
  ChatImageError,
  isSupportedChatImage,
  prepareChatImage,
} from "@/lib/chat-images";
import { extractDocxText } from "@/lib/docx";
import { parseUploadedFile } from "@/lib/pdf-parser";
import {
  JUDGE_FILE_ACCEPT,
  MAX_JUDGE_FILE_BYTES,
  MAX_JUDGE_FILE_CONTENT_CHARS,
  MAX_JUDGE_FILES,
} from "@/lib/judge-constants";
import { JUDGE_STYLES, JUDGE_TAGS } from "@/lib/judges";
import { cn } from "@/lib/utils";
import type { TranslationKey } from "@/lib/i18n";
import type {
  AccountUser,
  JudgeFileSummary,
  JudgeProfile,
  JudgeTag,
  JudgeStyle,
} from "@/types";

const FIELD_CLASS =
  "h-9 w-full rounded-lg border border-line/60 bg-canvas/60 px-3 text-[12px] text-slate-200 placeholder:text-slate-600 focus:border-cyan-400/40 focus:outline-none";

const LABEL_CLASS =
  "mb-1.5 block font-mono text-[9px] uppercase tracking-[0.12em] text-slate-500";

const TAG_KEYS: Record<JudgeTag, TranslationKey> = {
  security: "judges.tags.security",
  architecture: "judges.tags.architecture",
  pitch: "judges.tags.pitch",
  code: "judges.tags.code",
  research: "judges.tags.research",
  business: "judges.tags.business",
};

const STYLE_KEYS: Record<JudgeStyle, TranslationKey> = {
  sharp: "judges.styles.sharp",
  encouraging: "judges.styles.encouraging",
  technical: "judges.styles.technical",
};

interface JudgeEditorProps {
  mode: "create" | "edit";
  judge?: JudgeProfile | null;
  currentUser: AccountUser | null;
  onClose: () => void;
  onSaved: (judge: JudgeProfile) => void;
}

export function JudgeEditor({
  mode,
  judge,
  currentUser,
  onClose,
  onSaved,
}: JudgeEditorProps) {
  const { t } = useLanguage();
  const [name, setName] = useState(judge?.name ?? "");
  const [avatar, setAvatar] = useState<string | null>(judge?.avatar ?? null);
  const [bio, setBio] = useState(judge?.bio ?? "");
  const [tags, setTags] = useState<JudgeTag[]>(judge?.tags ?? []);
  const [aggressiveness, setAggressiveness] = useState(
    judge?.aggressiveness ?? 3,
  );
  const [style, setStyle] = useState<JudgeStyle>(judge?.style ?? "sharp");
  const [criteria, setCriteria] = useState(judge?.criteria ?? "");
  const [focusMetrics, setFocusMetrics] = useState(judge?.focusMetrics ?? "");
  const [testTriggers, setTestTriggers] = useState(judge?.testTriggers ?? "");
  const [isShared, setIsShared] = useState(judge?.isShared ?? false);

  const [mounted, setMounted] = useState(false);
  const [tab, setTab] = useState<"profile" | "knowledge">("profile");
  const [workingJudge, setWorkingJudge] = useState<JudgeProfile | null>(
    judge ?? null,
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [avatarBusy, setAvatarBusy] = useState(false);
  const [styleOpen, setStyleOpen] = useState(false);
  const [styleMenu, setStyleMenu] = useState<{
    top: number;
    left: number;
    width: number;
  } | null>(null);

  const [files, setFiles] = useState<JudgeFileSummary[]>([]);
  const [filesLoading, setFilesLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [pendingDeleteFile, setPendingDeleteFile] =
    useState<JudgeFileSummary | null>(null);
  const [dragging, setDragging] = useState(false);
  const [notice, setNotice] = useState<
    (ToastNotice & { tone: ToastTone }) | null
  >(null);
  const noticeIdRef = useRef(0);

  const avatarInputRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const styleTriggerRef = useRef<HTMLButtonElement>(null);

  const isCreator = Boolean(
    workingJudge &&
      currentUser &&
      workingJudge.creatorId === currentUser.id,
  );
  const intensityPercent = ((aggressiveness - 1) / 4) * 100;

  const notify = (message: string, tone: ToastTone) => {
    noticeIdRef.current += 1;
    setNotice({ id: noticeIdRef.current, message, tone });
  };

  const toggleStyleMenu = () => {
    if (styleOpen) {
      setStyleOpen(false);
      return;
    }
    const rect = styleTriggerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const menuHeight = JUDGE_STYLES.length * 36 + 8;
    const top =
      window.innerHeight - rect.bottom < menuHeight
        ? rect.top - menuHeight - 4
        : rect.bottom + 4;
    setStyleMenu({ top, left: rect.left, width: rect.width });
    setStyleOpen(true);
  };

  useEffect(() => {
    if (!styleOpen) return;
    const close = () => setStyleOpen(false);
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setStyleOpen(false);
    };
    window.addEventListener("resize", close);
    window.addEventListener("scroll", close, true);
    document.addEventListener("keydown", handleKey);
    return () => {
      window.removeEventListener("resize", close);
      window.removeEventListener("scroll", close, true);
      document.removeEventListener("keydown", handleKey);
    };
  }, [styleOpen]);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!workingJudge || !isCreator) {
      setFiles([]);
      return;
    }

    let active = true;
    setFilesLoading(true);
    void fetch(`/api/judges/${workingJudge.id}/files`, {
      cache: "no-store",
      credentials: "same-origin",
    })
      .then(async (response) => {
        if (!response.ok) {
          if (active) notify(t("judges.editor.loadFailed"), "error");
          return;
        }
        const payload: unknown = await response.json();
        if (!active) return;
        if (
          typeof payload === "object" &&
          payload !== null &&
          Array.isArray((payload as { files?: unknown }).files)
        ) {
          setFiles((payload as { files: JudgeFileSummary[] }).files);
        }
      })
      .catch(() => {
        if (active) notify(t("judges.editor.loadFailed"), "error");
      })
      .finally(() => {
        if (active) setFilesLoading(false);
      });

    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [workingJudge?.id, isCreator]);

  const toggleTag = (tag: JudgeTag) => {
    setTags((current) =>
      current.includes(tag)
        ? current.filter((entry) => entry !== tag)
        : [...current, tag],
    );
  };

  const handleAvatarFile = async (file: File | undefined) => {
    if (!file || avatarBusy) return;
    if (!isSupportedChatImage(file)) {
      notify(t("judges.editor.avatarInvalid"), "error");
      return;
    }
    if (file.size > MAX_AVATAR_SOURCE_BYTES) {
      notify(t("judges.editor.avatarTooLarge"), "warning");
      return;
    }

    setAvatarBusy(true);
    try {
      const prepared = await prepareChatImage(file);
      setAvatar(prepared.dataUrl);
    } catch (caught) {
      notify(
        caught instanceof ChatImageError && caught.code === "too-large"
          ? t("judges.editor.avatarTooLarge")
          : t("judges.editor.avatarInvalid"),
        "error",
      );
    } finally {
      setAvatarBusy(false);
    }
  };

  const save = async () => {
    if (saving) return;
    if (name.trim().length < 2) {
      setError(t("judges.editor.nameRequired"));
      return;
    }

    setSaving(true);
    setError(null);

    const payload = {
      name: name.trim(),
      avatar,
      bio: bio.trim(),
      tags,
      aggressiveness,
      style,
      criteria: criteria.trim(),
      focusMetrics: focusMetrics.trim(),
      testTriggers: testTriggers.trim(),
      isShared,
    };

    try {
      const response = await fetch(
        workingJudge ? `/api/judges/${workingJudge.id}` : "/api/judges",
        {
          method: workingJudge ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "same-origin",
          body: JSON.stringify(payload),
        },
      );

      if (!response.ok) {
        setError(await readApiError(response, t("judges.editor.saveFailed")));
        return;
      }

      const parsed: unknown = await response.json();
      const saved =
        typeof parsed === "object" && parsed !== null
          ? (parsed as { judge?: JudgeProfile }).judge
          : undefined;
      if (!saved) {
        setError(t("judges.editor.saveFailed"));
        return;
      }

      setWorkingJudge(saved);
      onSaved(saved);
      if (mode === "create") setTab("knowledge");
    } catch {
      setError(t("judges.editor.saveFailed"));
    } finally {
      setSaving(false);
    }
  };

  const parseFileText = async (file: File): Promise<string> => {
    const lower = file.name.toLowerCase();
    if (lower.endsWith(".docx")) return extractDocxText(file);
    if (lower.endsWith(".pdf")) {
      const parsed = await parseUploadedFile(file);
      return parsed.text;
    }
    if (
      lower.endsWith(".md") ||
      lower.endsWith(".markdown") ||
      lower.endsWith(".txt") ||
      lower.endsWith(".text")
    ) {
      return file.text();
    }
    throw new Error("unsupported");
  };

  const handleFiles = async (incoming: File[]) => {
    if (!workingJudge || !isCreator || uploading) return;

    const remaining = MAX_JUDGE_FILES - files.length;
    if (incoming.length > remaining) {
      notify(t("judges.editor.fileLimit"), "warning");
      if (remaining <= 0) return;
    }

    setUploading(true);
    let nextFiles = files;

    for (const file of incoming.slice(0, Math.max(0, remaining))) {
      if (file.size > MAX_JUDGE_FILE_BYTES) {
        notify(t("judges.editor.fileSize"), "warning");
        continue;
      }
      if (
        !JUDGE_FILE_ACCEPT.split(",").some((suffix) =>
          file.name.toLowerCase().endsWith(suffix),
        )
      ) {
        notify(t("judges.editor.fileType"), "warning");
        continue;
      }

      try {
        const content = (await parseFileText(file))
          .trim()
          .slice(0, MAX_JUDGE_FILE_CONTENT_CHARS);
        if (content.length < 40) {
          notify(t("judges.editor.fileTooShort"), "warning");
          continue;
        }

        const response = await fetch(
          `/api/judges/${workingJudge.id}/files`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            credentials: "same-origin",
            body: JSON.stringify({
              title: file.name,
              mimeType: file.type || "text/plain",
              size: file.size,
              content,
            }),
          },
        );

        if (!response.ok) {
          notify(
            await readApiError(response, t("judges.editor.uploadFailed")),
            "error",
          );
          continue;
        }

        const parsed: unknown = await response.json();
        const saved =
          typeof parsed === "object" && parsed !== null
            ? (parsed as { file?: JudgeFileSummary }).file
            : undefined;
        if (saved) {
          nextFiles = [saved, ...nextFiles];
          setFiles(nextFiles);
        }
      } catch {
        notify(t("judges.editor.fileFailed"), "error");
      }
    }

    setUploading(false);
  };

  const deleteFile = async (file: JudgeFileSummary) => {
    if (!workingJudge) return;
    setPendingDeleteFile(null);

    try {
      const response = await fetch(
        `/api/judges/${workingJudge.id}/files/${file.id}`,
        { method: "DELETE", credentials: "same-origin" },
      );
      if (!response.ok) {
        notify(
          await readApiError(response, t("judges.editor.fileDeleteFailed")),
          "error",
        );
        return;
      }
      setFiles((current) => current.filter((entry) => entry.id !== file.id));
      setWorkingJudge((current) =>
        current ? { ...current, fileCount: Math.max(0, current.fileCount - 1) } : current,
      );
    } catch {
      notify(t("judges.editor.fileDeleteFailed"), "error");
    }
  };

  if (!mounted) return null;

  return createPortal(
    <div className="fixed inset-0 z-[75] grid place-items-center px-4 py-6">
      <button
        type="button"
        aria-label={t("judges.editor.cancel")}
        className="absolute inset-0 bg-[#0b1220]/60 backdrop-blur-[2px]"
        onClick={onClose}
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="judge-editor-title"
        className="relative flex max-h-[88vh] w-full max-w-2xl flex-col overflow-hidden rounded-xl border border-line/70 bg-panel shadow-lg"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line/60 px-5 py-3.5">
          <div>
            <p className="font-mono text-[8px] uppercase tracking-[0.18em] text-slate-500">
              {t("judges.hub.tabs.mine")}
            </p>
            <h2
              id="judge-editor-title"
              className="mt-0.5 text-[14px] font-semibold text-slate-100"
            >
              {workingJudge
                ? t("judges.editor.titleEdit")
                : t("judges.editor.titleCreate")}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t("judges.editor.cancel")}
            className="grid h-7 w-7 place-items-center rounded text-slate-500 transition-colors hover:bg-elevated hover:text-slate-200"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex items-center gap-1 border-b border-line/60 px-4 py-2">
          {(["profile", "knowledge"] as const).map((entry) => (
            <button
              key={entry}
              type="button"
              onClick={() => setTab(entry)}
              className={cn(
                "flex h-7 items-center gap-1.5 rounded-md px-2.5 font-mono text-[9px] uppercase tracking-[0.12em] transition-colors",
                tab === entry
                  ? "bg-[#2563eb]/[0.1] text-[#2563eb] dark:text-[#93c5fd]"
                  : "text-slate-500 hover:text-slate-200",
              )}
            >
              {entry === "profile" ? (
                <UserRound className="h-3 w-3" />
              ) : (
                <FileText className="h-3 w-3" />
              )}
              {entry === "profile"
                ? t("judges.editor.tabProfile")
                : t("judges.editor.tabKnowledge")}
            </button>
          ))}
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto p-5">
          {tab === "profile" ? (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-4 rounded-lg border border-line/50 bg-canvas/40 p-3.5">
                <UserAvatar
                  user={{
                    id: workingJudge?.id ?? "new-judge",
                    nickname: name || null,
                    avatar,
                  }}
                  size="lg"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => avatarInputRef.current?.click()}
                      disabled={avatarBusy}
                      className="flex h-7 items-center gap-1.5 rounded-md border border-line/60 px-2.5 text-[11px] text-slate-400 transition-colors hover:border-[#2563eb]/40 hover:text-slate-100 disabled:opacity-40"
                    >
                      {avatarBusy ? (
                        <Loader2 className="h-3 w-3 animate-spin" />
                      ) : (
                        <ImagePlus className="h-3 w-3" />
                      )}
                      {t("judges.editor.uploadAvatar")}
                    </button>
                    <button
                      type="button"
                      onClick={() => setAvatar(null)}
                      disabled={!avatar || avatarBusy}
                      className="flex h-7 items-center gap-1.5 rounded-md border border-line/60 px-2.5 text-[11px] text-slate-500 transition-colors hover:text-slate-200 disabled:opacity-30"
                    >
                      <RotateCcw className="h-3 w-3" />
                      {t("judges.editor.resetAvatar")}
                    </button>
                  </div>
                  <div className="mt-2 flex items-center gap-1.5">
                    {AVATAR_PRESETS.map((preset, index) => {
                      const value = `preset:${preset.id}`;
                      const selected = avatar === value;
                      return (
                        <button
                          key={preset.id}
                          type="button"
                          onClick={() => setAvatar(value)}
                          aria-label={`${t("judges.editor.avatar")} ${index + 1}`}
                          aria-pressed={selected}
                          className={cn(
                            "h-6 w-6 rounded-full border transition-transform duration-200 hover:scale-105",
                            selected
                              ? "border-[#2563eb] shadow-[0_0_0_2px_rgba(37,99,235,0.25)]"
                              : "border-line/60",
                          )}
                          style={{
                            backgroundImage: `linear-gradient(135deg, ${preset.from}, ${preset.to})`,
                          }}
                        />
                      );
                    })}
                  </div>
                </div>
                <input
                  ref={avatarInputRef}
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

              <div>
                <label className={LABEL_CLASS} htmlFor="judge-name">
                  {t("judges.editor.name")}
                </label>
                <input
                  id="judge-name"
                  value={name}
                  maxLength={48}
                  onChange={(event) => {
                    setName(event.target.value);
                    setError(null);
                  }}
                  placeholder={t("judges.editor.namePlaceholder")}
                  className={FIELD_CLASS}
                />
              </div>

              <div>
                <label className={LABEL_CLASS} htmlFor="judge-bio">
                  {t("judges.editor.bio")}
                </label>
                <textarea
                  id="judge-bio"
                  value={bio}
                  maxLength={300}
                  onChange={(event) => setBio(event.target.value)}
                  placeholder={t("judges.editor.bioPlaceholder")}
                  className={cn(FIELD_CLASS, "h-20 resize-y py-2 leading-5")}
                />
              </div>

              <div>
                <span className={LABEL_CLASS}>{t("judges.editor.tags")}</span>
                <div className="flex flex-wrap gap-1.5">
                  {JUDGE_TAGS.map((tag) => {
                    const active = tags.includes(tag);
                    return (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => toggleTag(tag)}
                        aria-pressed={active}
                        className={cn(
                          "h-7 rounded-full border px-2.5 text-[11px] transition-colors",
                          active
                            ? "border-[#2563eb]/45 bg-[#2563eb]/[0.1] text-[#2563eb] dark:text-[#93c5fd]"
                            : "border-line/60 text-slate-500 hover:text-slate-200",
                        )}
                      >
                        {t(TAG_KEYS[tag])}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    className={LABEL_CLASS}
                    htmlFor="judge-aggressiveness"
                  >
                    {t("judges.editor.aggressiveness")}
                  </label>
                  <input
                    id="judge-aggressiveness"
                    type="range"
                    min={1}
                    max={5}
                    step={1}
                    value={aggressiveness}
                    onChange={(event) =>
                      setAggressiveness(Number(event.target.value))
                    }
                    style={{
                      background: `linear-gradient(to right, #2563eb 0%, #2563eb ${intensityPercent}%, rgba(148, 163, 184, 0.3) ${intensityPercent}%, rgba(148, 163, 184, 0.3) 100%)`,
                    }}
                    className="mt-3 h-[3px] w-full cursor-pointer appearance-none rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563eb]/30 [&::-moz-range-thumb]:h-3 [&::-moz-range-thumb]:w-3 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:bg-[#2563eb] [&::-moz-range-track]:h-[3px] [&::-moz-range-track]:bg-transparent [&::-webkit-slider-runnable-track]:h-[3px] [&::-webkit-slider-runnable-track]:bg-transparent [&::-webkit-slider-thumb]:-mt-[4.5px] [&::-webkit-slider-thumb]:h-3 [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-[#2563eb] [&::-webkit-slider-thumb]:shadow-[0_0_0_3px_rgba(37,99,235,0.15)]"
                  />
                  <div className="mt-1 flex items-center justify-between text-[10px] text-slate-600">
                    <span>{t("judges.editor.aggressivenessLow")}</span>
                    <span>{t("judges.editor.aggressivenessHigh")}</span>
                  </div>
                </div>

                <div>
                  <label className={LABEL_CLASS} htmlFor="judge-style">
                    {t("judges.editor.style")}
                  </label>
                  <button
                    ref={styleTriggerRef}
                    id="judge-style"
                    type="button"
                    aria-haspopup="listbox"
                    aria-expanded={styleOpen}
                    onClick={toggleStyleMenu}
                    className={cn(
                      "mt-1 flex h-9 w-full items-center justify-between rounded-md bg-elevated/60 pl-3 pr-2.5 text-left text-[12px] text-slate-200 transition-colors hover:bg-elevated focus:outline-none",
                      styleOpen && "bg-elevated",
                    )}
                  >
                    {t(STYLE_KEYS[style])}
                    <ChevronDown
                      className={cn(
                        "h-3.5 w-3.5 text-slate-500 transition-transform duration-200",
                        styleOpen && "rotate-180",
                      )}
                    />
                  </button>
                </div>
              </div>

              <div>
                <label className={LABEL_CLASS} htmlFor="judge-criteria">
                  {t("judges.editor.criteria")}
                </label>
                <textarea
                  id="judge-criteria"
                  value={criteria}
                  maxLength={1_600}
                  onChange={(event) => setCriteria(event.target.value)}
                  placeholder={t("judges.editor.criteriaPlaceholder")}
                  className={cn(FIELD_CLASS, "h-24 resize-y py-2 leading-5")}
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className={LABEL_CLASS} htmlFor="judge-metrics">
                    {t("judges.editor.focusMetrics")}
                  </label>
                  <input
                    id="judge-metrics"
                    value={focusMetrics}
                    maxLength={800}
                    onChange={(event) => setFocusMetrics(event.target.value)}
                    placeholder={t("judges.editor.focusMetricsPlaceholder")}
                    className={FIELD_CLASS}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS} htmlFor="judge-triggers">
                    {t("judges.editor.testTriggers")}
                  </label>
                  <input
                    id="judge-triggers"
                    value={testTriggers}
                    maxLength={800}
                    onChange={(event) => setTestTriggers(event.target.value)}
                    placeholder={t("judges.editor.testTriggersPlaceholder")}
                    className={FIELD_CLASS}
                  />
                </div>
              </div>

              <button
                type="button"
                role="switch"
                aria-checked={isShared}
                onClick={() => setIsShared((value) => !value)}
                className="flex w-full items-center justify-between gap-3 rounded-lg border border-line/60 bg-canvas/40 px-3.5 py-3 text-left transition-colors hover:border-[#2563eb]/30"
              >
                <span className="flex items-center gap-2.5">
                  <Share2 className="h-4 w-4 text-slate-500" />
                  <span>
                    <span className="block text-[12px] text-slate-200">
                      {t("judges.editor.share")}
                    </span>
                    <span className="mt-0.5 block text-[10px] text-slate-600">
                      {t("judges.editor.shareHint")}
                    </span>
                  </span>
                </span>
                <span
                  className={cn(
                    "relative h-5 w-9 shrink-0 rounded-full transition-colors",
                    isShared ? "bg-[#2563eb]" : "bg-slate-500/30",
                  )}
                >
                  <span
                    className={cn(
                      "absolute top-0.5 h-4 w-4 rounded-full bg-[#ffffff] transition-[left]",
                      isShared ? "left-[18px]" : "left-0.5",
                    )}
                  />
                </span>
              </button>

              {error ? (
                <p
                  role="alert"
                  className="flex items-center gap-2 rounded-md border border-[#b91c1c]/25 bg-[#b91c1c]/[0.06] px-3 py-2 text-[11px] text-[#b91c1c] dark:text-[#fca5a5]"
                >
                  <AlertTriangle className="h-3.5 w-3.5" />
                  {error}
                </p>
              ) : null}
            </div>
          ) : (
            <div className="space-y-4">
              {!workingJudge ? (
                <p className="rounded-lg border border-dashed border-line/70 bg-canvas/40 px-4 py-6 text-center text-[12px] text-slate-500">
                  {t("judges.editor.knowledgeHintNew")}
                </p>
              ) : !isCreator ? (
                <div className="rounded-lg border border-line/60 bg-canvas/40 px-4 py-5">
                  <span className="inline-flex items-center gap-2 rounded-full bg-[#2563eb]/[0.08] px-2.5 py-1 text-[11px] text-[#2563eb] dark:text-[#93c5fd]">
                    <FileText className="h-3 w-3" />
                    {t("judges.editor.readOnlyBadge").replace(
                      "{count}",
                      String(workingJudge.fileCount),
                    )}
                  </span>
                </div>
              ) : (
                <>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-[11px] leading-5 text-slate-500">
                      {t("judges.editor.knowledgeHint")}
                    </p>
                    <span className="font-mono text-[9px] uppercase tracking-[0.12em] text-slate-600">
                      {t("judges.editor.filesUsed").replace(
                        "{count}",
                        `${files.length} / ${MAX_JUDGE_FILES}`,
                      )}
                    </span>
                  </div>

                  <label
                    onDragOver={(event) => {
                      event.preventDefault();
                      setDragging(true);
                    }}
                    onDragLeave={() => setDragging(false)}
                    onDrop={(event) => {
                      event.preventDefault();
                      setDragging(false);
                      void handleFiles(Array.from(event.dataTransfer.files));
                    }}
                    className={cn(
                      "flex cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border border-dashed px-4 py-7 text-center transition-colors",
                      dragging
                        ? "border-[#2563eb]/60 bg-[#2563eb]/[0.06]"
                        : "border-line/70 bg-canvas/40 hover:border-[#2563eb]/35",
                      (uploading || files.length >= MAX_JUDGE_FILES) &&
                        "pointer-events-none opacity-50",
                    )}
                  >
                    {uploading ? (
                      <Loader2 className="h-5 w-5 animate-spin text-[#2563eb] dark:text-[#93c5fd]" />
                    ) : (
                      <UploadCloud className="h-5 w-5 text-slate-500" />
                    )}
                    <span className="text-[12px] text-slate-300">
                      {t("judges.editor.dropzone")}
                    </span>
                    <span className="font-mono text-[9px] uppercase tracking-[0.12em] text-slate-600">
                      {t("judges.editor.fileType")}
                    </span>
                    <input
                      ref={fileInputRef}
                      type="file"
                      multiple
                      accept={JUDGE_FILE_ACCEPT}
                      className="hidden"
                      onChange={(event) => {
                        const picked = Array.from(event.target.files ?? []);
                        event.target.value = "";
                        void handleFiles(picked);
                      }}
                    />
                  </label>

                  {filesLoading ? (
                    <div className="grid h-20 place-items-center">
                      <Loader2 className="h-4 w-4 animate-spin text-slate-500" />
                    </div>
                  ) : files.length === 0 ? (
                    <p className="text-[11px] text-slate-600">
                      {t("judges.editor.noKnowledge")}
                    </p>
                  ) : (
                    <ul className="space-y-1.5">
                      {files.map((file) => (
                        <li
                          key={file.id}
                          className="flex items-center gap-2.5 rounded-md border border-line/50 bg-canvas/40 px-3 py-2.5"
                        >
                          <FileText className="h-3.5 w-3.5 shrink-0 text-slate-500" />
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-[11.5px] text-slate-300">
                              {file.title}
                            </p>
                            <p className="mt-0.5 font-mono text-[8px] uppercase tracking-[0.1em] text-slate-600">
                              {(file.size / 1024).toFixed(0)} KB
                            </p>
                          </div>
                          <span
                            className={cn(
                              "shrink-0 rounded-full px-2 py-0.5 text-[9px]",
                              file.status === "indexed"
                                ? "bg-[#16a34a]/10 text-[#15803d] dark:text-[#86efac]"
                                : file.status === "error"
                                  ? "bg-[#b91c1c]/10 text-[#b91c1c] dark:text-[#fca5a5]"
                                  : "bg-[#d97706]/10 text-[#b45309] dark:text-[#fcd34d]",
                            )}
                          >
                            {t(
                              file.status === "indexed"
                                ? "judges.editor.indexed"
                                : file.status === "error"
                                  ? "judges.editor.error"
                                  : "judges.editor.vectorizing",
                            )}
                          </span>
                          <button
                            type="button"
                            onClick={() => setPendingDeleteFile(file)}
                            aria-label={t("judges.editor.deleteFile")}
                            title={t("judges.editor.deleteFile")}
                            className="grid h-6 w-6 shrink-0 place-items-center rounded text-slate-500 transition-colors hover:bg-elevated hover:text-[#b91c1c] dark:hover:text-[#fca5a5]"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </>
              )}
            </div>
          )}
        </div>

        {tab === "profile" ? (
          <div className="flex items-center justify-end gap-2 border-t border-line/60 px-5 py-3">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="h-8 rounded-md border border-line/60 px-3 text-[11.5px] text-slate-400 transition-colors hover:text-slate-200 disabled:opacity-40"
            >
              {t("judges.editor.cancel")}
            </button>
            <Button
              type="button"
              size="sm"
              onClick={() => void save()}
              disabled={saving}
            >
              {saving ? <Loader2 className="h-3 w-3 animate-spin" /> : null}
              {saving
                ? t("judges.editor.saving")
                : t("judges.editor.save")}
            </Button>
          </div>
        ) : null}
      </div>

      {notice ? (
        <div className="fixed bottom-5 right-5 z-[80] w-[min(92vw,22rem)]">
          <Toast
            notice={notice}
            tone={notice.tone}
            closeLabel={t("common.dismissNotice")}
            onClose={() => setNotice(null)}
          />
        </div>
      ) : null}

      {styleOpen && styleMenu
        ? createPortal(
            <>
              <div
                className="fixed inset-0 z-[80]"
                onClick={() => setStyleOpen(false)}
              />
              <div
                role="listbox"
                aria-label={t("judges.editor.style")}
                className="fixed z-[85] overflow-hidden rounded-lg border border-line/70 bg-panel p-1 shadow-[0_16px_40px_-20px_rgba(15,23,42,0.35)]"
                style={{
                  top: styleMenu.top,
                  left: styleMenu.left,
                  width: styleMenu.width,
                }}
              >
                {JUDGE_STYLES.map((entry) => {
                  const active = style === entry;
                  return (
                    <button
                      key={entry}
                      type="button"
                      role="option"
                      aria-selected={active}
                      onClick={() => {
                        setStyle(entry);
                        setStyleOpen(false);
                      }}
                      className={cn(
                        "flex w-full items-center justify-between rounded-md px-2.5 py-2 text-left text-[12px] transition-colors",
                        active
                          ? "bg-[#2563eb]/[0.1] text-[#2563eb] dark:text-[#93c5fd]"
                          : "text-slate-400 hover:bg-elevated hover:text-slate-100",
                      )}
                    >
                      {t(STYLE_KEYS[entry])}
                      {active ? <Check className="h-3 w-3" /> : null}
                    </button>
                  );
                })}
              </div>
            </>,
            document.body,
          )
        : null}

      <ConfirmDialog
        open={pendingDeleteFile !== null}
        tone="danger"
        title={t("judges.editor.deleteFile")}
        description={
          pendingDeleteFile
            ? `${pendingDeleteFile.title}?`
            : ""
        }
        cancelLabel={t("judges.editor.cancel")}
        confirmLabel={t("common.confirmDelete")}
        onCancel={() => setPendingDeleteFile(null)}
        onConfirm={() => {
          if (pendingDeleteFile) void deleteFile(pendingDeleteFile);
        }}
      />
    </div>,
    document.body,
  );
}
