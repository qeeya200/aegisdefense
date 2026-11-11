"use client";

import { useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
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
import {
  Input,
  Modal,
  ModalContent,
  Select,
  SelectItem,
  Slider,
  Switch,
  Tab,
  Tabs,
  Textarea,
} from "@heroui/react";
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
import {
  JUDGE_STYLE_KEYS,
  JUDGE_STYLES,
  judgeStyles,
  judgeTagDisplayLabel,
  type JudgeTagOption,
} from "@/lib/judges";
import { cn } from "@/lib/utils";
import type {
  AccountUser,
  JudgeFileSummary,
  JudgeProfile,
  JudgeTag,
  JudgeStyle,
} from "@/types";

const EDITOR_INPUT_CLASSES = {
  inputWrapper:
    "h-9 min-h-9 rounded-lg border border-line/60 bg-canvas/60 px-3 shadow-none data-[hover=true]:bg-canvas/60 group-data-[focus=true]:border-cyan-400/40 group-data-[focus=true]:bg-canvas/60",
  input: "text-[12px] text-slate-200 placeholder:text-slate-600",
};

const LABEL_CLASS =
  "mb-1.5 block font-mono text-[9px] uppercase tracking-[0.12em] text-slate-500";

const SECONDARY_BUTTON_CLASS =
  "h-7 min-h-7 min-w-0 gap-1.5 rounded-md border border-line/60 bg-transparent px-2.5 font-sans text-[11px] font-normal text-slate-400 hover:border-[#2563eb]/40 hover:bg-transparent hover:text-slate-100";

const MAX_TAGS = 12;

interface JudgeEditorProps {
  mode: "create" | "edit";
  judge?: JudgeProfile | null;
  currentUser: AccountUser | null;
  availableTags: readonly JudgeTagOption[];
  onClose: () => void;
  onSaved: (judge: JudgeProfile) => void;
}

export function JudgeEditor({
  judge,
  currentUser,
  availableTags,
  onClose,
  onSaved,
}: JudgeEditorProps) {
  const { t, language } = useLanguage();
  const [name, setName] = useState(judge?.name ?? "");
  const [avatar, setAvatar] = useState<string | null>(judge?.avatar ?? null);
  const [bio, setBio] = useState(judge?.bio ?? "");
  const [tags, setTags] = useState<JudgeTag[]>(judge?.tags ?? []);
  const [aggressiveness, setAggressiveness] = useState(
    judge?.aggressiveness ?? 3,
  );
  const [styles, setStyles] = useState<JudgeStyle[]>(() =>
    judge ? judgeStyles(judge) : ["sharp"],
  );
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

  const isCreator = Boolean(
    workingJudge &&
      currentUser &&
      workingJudge.creatorId === currentUser.id,
  );

  const notify = (message: string, tone: ToastTone) => {
    noticeIdRef.current += 1;
    setNotice({ id: noticeIdRef.current, message, tone });
  };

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
    setTags((current) => {
      if (current.includes(tag)) {
        return current.filter((entry) => entry !== tag);
      }
      if (current.length >= MAX_TAGS) {
        notify(t("judges.editor.tagLimit"), "warning");
        return current;
      }
      return [...current, tag];
    });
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
      style: styles[0] ?? "sharp",
      styles,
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
      onClose();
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

  return (
    <>
      <Modal
        isOpen={mounted}
        onOpenChange={(isOpen) => {
          if (!isOpen) onClose();
        }}
        hideCloseButton
        size="2xl"
        placement="center"
        backdrop="blur"
        scrollBehavior="inside"
        classNames={{
          base: "max-w-2xl border border-line/70 bg-panel",
          backdrop: "modal-scrim",
        }}
      >
        <ModalContent className="p-0">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line/60 px-5 py-3.5">
          <div>
            <h2
              id="judge-editor-title"
              className="text-[14px] font-semibold text-slate-100"
            >
              {workingJudge
                ? t("judges.editor.titleEdit")
                : t("judges.editor.titleCreate")}
            </h2>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={onClose}
            aria-label={t("judges.editor.cancel")}
            className="h-7 w-7 min-w-7 rounded text-slate-500 hover:bg-elevated hover:text-slate-200"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>

        <Tabs
          aria-label={t("judges.editor.tabsLabel")}
          selectedKey={tab}
          onSelectionChange={(key) =>
            setTab(key as "profile" | "knowledge")
          }
          variant="solid"
          color="default"
          radius="md"
          classNames={{
            base: "w-full",
            tabList:
              "inline-flex w-full gap-1 rounded-lg border border-line/50 bg-default-100/50 p-1",
            cursor: "rounded-md bg-panel shadow-sm",
            tab: "h-7 gap-1.5 px-2.5 py-0 font-mono text-[9px] uppercase tracking-[0.12em] text-slate-500 data-[hover-unselected=true]:opacity-100",
            tabContent:
              "gap-1.5 group-data-[selected=true]:text-slate-100 group-data-[hover-unselected=true]:text-slate-300",
            panel: "hidden",
          }}
        >
          <Tab
            key="profile"
            title={
              <span className="flex items-center gap-1.5">
                <UserRound className="h-3 w-3" />
                {t("judges.editor.tabProfile")}
              </span>
            }
          />
          <Tab
            key="knowledge"
            title={
              <span className="flex items-center gap-1.5">
                <FileText className="h-3 w-3" />
                {t("judges.editor.tabKnowledge")}
              </span>
            }
          />
        </Tabs>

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
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => avatarInputRef.current?.click()}
                      disabled={avatarBusy}
                      className={SECONDARY_BUTTON_CLASS}
                    >
                      {avatarBusy ? (
                        <Loader2 className="h-3 w-3 animate-spin" />
                      ) : (
                        <ImagePlus className="h-3 w-3" />
                      )}
                      {t("judges.editor.uploadAvatar")}
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => setAvatar(null)}
                      disabled={!avatar || avatarBusy}
                      className={cn(SECONDARY_BUTTON_CLASS, "text-slate-500")}
                    >
                      <RotateCcw className="h-3 w-3" />
                      {t("judges.editor.resetAvatar")}
                    </Button>
                  </div>
                  <div className="mt-2 flex items-center gap-1.5">
                    {AVATAR_PRESETS.map((preset, index) => {
                      const value = `preset:${preset.id}`;
                      const selected = avatar === value;
                      return (
                        <Button
                          key={preset.id}
                          type="button"
                          variant="ghost"
                          size="icon"
                          onClick={() => setAvatar(value)}
                          aria-label={`${t("judges.editor.avatar")} ${index + 1}`}
                          aria-pressed={selected}
                          className={cn(
                            "h-6 w-6 min-w-6 rounded-full border p-0 transition-transform duration-200 hover:scale-105",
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
                <Input
                  id="judge-name"
                  value={name}
                  maxLength={48}
                  onChange={(event) => {
                    setName(event.target.value);
                    setError(null);
                  }}
                  placeholder={t("judges.editor.namePlaceholder")}
                  radius="lg"
                  variant="flat"
                  classNames={EDITOR_INPUT_CLASSES}
                />
              </div>

              <div>
                <label className={LABEL_CLASS} htmlFor="judge-bio">
                  {t("judges.editor.bio")}
                </label>
                <Textarea
                  id="judge-bio"
                  value={bio}
                  maxLength={300}
                  onChange={(event) => setBio(event.target.value)}
                  placeholder={t("judges.editor.bioPlaceholder")}
                  radius="lg"
                  variant="flat"
                  minRows={3}
                  classNames={{
                    ...EDITOR_INPUT_CLASSES,
                    inputWrapper: cn(
                      EDITOR_INPUT_CLASSES.inputWrapper,
                      "h-auto min-h-[80px] py-2",
                    ),
                    input: cn(
                      EDITOR_INPUT_CLASSES.input,
                      "leading-5",
                    ),
                  }}
                />
              </div>

              <div>
                <span className={LABEL_CLASS}>{t("judges.editor.tags")}</span>
                <div className="flex flex-wrap gap-1.5">
                  {availableTags.map((tag) => {
                    const active = tags.includes(tag.value);
                    return (
                      <Button
                        key={tag.value}
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => toggleTag(tag.value)}
                        aria-pressed={active}
                        className={cn(
                          "h-7 min-h-7 min-w-0 rounded-full border px-2.5 font-sans text-[11px] font-normal transition-colors hover:bg-transparent",
                          active
                            ? "border-[#2563eb]/45 bg-[#2563eb]/[0.1] text-[#2563eb] hover:bg-[#2563eb]/[0.1] dark:text-[#93c5fd]"
                            : "border-line/60 text-slate-500 hover:text-slate-200",
                        )}
                      >
                        {judgeTagDisplayLabel(tag.value, availableTags, language, t)}
                      </Button>
                    );
                  })}
                  {tags
                    .filter(
                      (tag) =>
                        !availableTags.some((option) => option.value === tag),
                    )
                    .map((tag) => (
                      <Button
                        key={tag}
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => toggleTag(tag)}
                        aria-pressed
                        className="h-7 min-h-7 min-w-0 rounded-full border border-[#2563eb]/45 bg-[#2563eb]/[0.1] px-2.5 font-sans text-[11px] font-normal text-[#2563eb] hover:bg-[#2563eb]/[0.1] dark:text-[#93c5fd]"
                      >
                        {judgeTagDisplayLabel(tag, availableTags, language, t)}
                      </Button>
                    ))}
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <span className={LABEL_CLASS}>
                    {t("judges.editor.aggressiveness")}
                  </span>
                  <Slider
                    aria-label={t("judges.editor.aggressiveness")}
                    minValue={1}
                    maxValue={5}
                    step={1}
                    value={aggressiveness}
                    onChange={(value) =>
                      setAggressiveness(
                        Array.isArray(value) ? value[0] : value,
                      )
                    }
                    size="sm"
                    className="mt-3"
                  />
                  <div className="mt-1 flex items-center justify-between text-[10px] text-slate-600">
                    <span>{t("judges.editor.aggressivenessLow")}</span>
                    <span>{t("judges.editor.aggressivenessHigh")}</span>
                  </div>
                </div>

                <div>
                  <span className={LABEL_CLASS}>
                    {t("judges.editor.style")}
                  </span>
                  <Select
                    aria-label={t("judges.editor.style")}
                    selectionMode="multiple"
                    disallowEmptySelection
                    selectedKeys={styles}
                    onSelectionChange={(keys) => {
                      const next = Array.from(keys) as JudgeStyle[];
                      if (next.length > 0) setStyles(next);
                    }}
                    size="sm"
                    radius="lg"
                    variant="flat"
                    placeholder={t("judges.editor.style")}
                    classNames={{
                      trigger:
                        "h-9 min-h-9 rounded-lg border border-line/60 bg-canvas/60 px-3 shadow-none data-[hover=true]:bg-canvas/60 group-data-[focus=true]:border-cyan-400/40 group-data-[focus=true]:bg-canvas/60",
                      value: "text-[12px] text-slate-200",
                      popoverContent: "border border-line/60 bg-panel",
                    }}
                  >
                    {JUDGE_STYLES.map((entry) => (
                      <SelectItem
                        key={entry}
                        textValue={t(JUDGE_STYLE_KEYS[entry])}
                      >
                        {t(JUDGE_STYLE_KEYS[entry])}
                      </SelectItem>
                    ))}
                  </Select>
                </div>
              </div>

              <div>
                <label className={LABEL_CLASS} htmlFor="judge-criteria">
                  {t("judges.editor.criteria")}
                </label>
                <Textarea
                  id="judge-criteria"
                  value={criteria}
                  maxLength={1_600}
                  onChange={(event) => setCriteria(event.target.value)}
                  placeholder={t("judges.editor.criteriaPlaceholder")}
                  radius="lg"
                  variant="flat"
                  minRows={4}
                  classNames={{
                    ...EDITOR_INPUT_CLASSES,
                    inputWrapper: cn(
                      EDITOR_INPUT_CLASSES.inputWrapper,
                      "h-auto min-h-[96px] py-2",
                    ),
                    input: cn(
                      EDITOR_INPUT_CLASSES.input,
                      "leading-5",
                    ),
                  }}
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className={LABEL_CLASS} htmlFor="judge-metrics">
                    {t("judges.editor.focusMetrics")}
                  </label>
                  <Input
                    id="judge-metrics"
                    value={focusMetrics}
                    maxLength={800}
                    onChange={(event) => setFocusMetrics(event.target.value)}
                    placeholder={t("judges.editor.focusMetricsPlaceholder")}
                    radius="lg"
                    variant="flat"
                    classNames={EDITOR_INPUT_CLASSES}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS} htmlFor="judge-triggers">
                    {t("judges.editor.testTriggers")}
                  </label>
                  <Input
                    id="judge-triggers"
                    value={testTriggers}
                    maxLength={800}
                    onChange={(event) => setTestTriggers(event.target.value)}
                    placeholder={t("judges.editor.testTriggersPlaceholder")}
                    radius="lg"
                    variant="flat"
                    classNames={EDITOR_INPUT_CLASSES}
                  />
                </div>
              </div>

              <Switch
                size="sm"
                isSelected={isShared}
                onValueChange={setIsShared}
                classNames={{
                  base: "group flex w-full max-w-none flex-row-reverse items-center justify-between gap-3 rounded-lg border border-line/60 bg-canvas/40 px-3.5 py-3 transition-colors hover:border-[#2563eb]/30",
                  wrapper:
                    "m-0 h-5 w-9 shrink-0 bg-slate-500/30 px-0.5 group-data-[selected=true]:bg-[#2563eb]",
                  thumb: "h-4 w-4 bg-[#ffffff] shadow-none",
                  label: "ms-0 w-full",
                }}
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
              </Switch>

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
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            onClick={() => setPendingDeleteFile(file)}
                            aria-label={t("judges.editor.deleteFile")}
                            title={t("judges.editor.deleteFile")}
                            className="h-6 w-6 min-w-6 shrink-0 rounded text-slate-500 hover:bg-elevated hover:text-[#b91c1c] dark:hover:text-[#fca5a5]"
                          >
                            <Trash2 className="h-3 w-3" />
                          </Button>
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
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onClose}
              disabled={saving}
              className="h-8 min-h-8 min-w-0 border-line/60 px-3 font-sans text-[11.5px] font-normal text-slate-400 hover:text-slate-200"
            >
              {t("judges.editor.cancel")}
            </Button>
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
        </ModalContent>
      </Modal>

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
    </>
  );
}
