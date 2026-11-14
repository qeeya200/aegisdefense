"use client";

import { useCallback, useEffect, useState } from "react";
import type { ReactNode } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  FileBarChart2,
  FileText,
  FolderOpen,
  Loader2,
  LogIn,
  MessagesSquare,
  Pencil,
  Trash2,
  X,
} from "lucide-react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { Input, Modal, ModalContent, Tab, Tabs } from "@heroui/react";
import { CyberCard } from "@/components/CyberCard";
import { META_TAG_CLASS } from "@/components/studio/DefenseTranscript";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { flushPendingReports } from "@/lib/cloud-client";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { ListSkeleton } from "@/components/ui/PageSkeleton";
import { UserAvatar } from "@/components/ui/UserAvatar";
import { readApiError } from "@/lib/auth-client";
import { activateStoredReport } from "@/lib/history";
import { persistProject, setActiveCloudFileId } from "@/lib/session";
import type { TranslationKey } from "@/lib/i18n";
import type { StoredDefenseReport } from "@/lib/report-session";
import type { DefenseProject, JudgeStyle } from "@/types";

type LibraryTab = "files" | "reports" | "logs" | "logins";

const STYLE_KEYS: Record<JudgeStyle, TranslationKey> = {
  sharp: "judges.styles.sharp",
  encouraging: "judges.styles.encouraging",
  technical: "judges.styles.technical",
  socratic: "judges.styles.socratic",
  pragmatic: "judges.styles.pragmatic",
  empathetic: "judges.styles.empathetic",
};

interface LibraryFile {
  id: string;
  title: string;
  domain: string;
  createdAt: string;
  updatedAt: string;
}

interface LibraryReport {
  id: string;
  title: string;
  score: number;
  verdict: string;
  createdAt: string;
  updatedAt: string;
  fileId: string | null;
}

interface LibraryLog {
  id: string;
  title: string;
  messageCount: number;
  createdAt: string;
  updatedAt: string;
  fileId: string | null;
}

interface LibraryLogin {
  id: number;
  loginAt: string;
  ip: string;
}

interface LogMessage {
  role: "user" | "assistant";
  content: string;
  agentId?: string;
  judgeName?: string;
  judgeNameZh?: string | null;
  judgeStyle?: "sharp" | "encouraging" | "technical";
  at?: string;
}

interface RenameState {
  kind: LibraryTab;
  id: string;
  value: string;
}

const ROW_CLASS =
  "flex flex-wrap items-center justify-between gap-3 border-t border-line/50 px-1 py-3";

export function LibraryWorkspace() {
  const { t, language } = useLanguage();
  const router = useRouter();
  const [tab, setTab] = useState<LibraryTab>("files");
  const [files, setFiles] = useState<LibraryFile[]>([]);
  const [reports, setReports] = useState<LibraryReport[]>([]);
  const [logs, setLogs] = useState<LibraryLog[]>([]);
  const [logins, setLogins] = useState<LibraryLogin[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [rename, setRename] = useState<RenameState | null>(null);
  const [pendingDelete, setPendingDelete] = useState<{
    kind: LibraryTab;
    item: { id: string; title: string };
  } | null>(null);
  const [saving, setSaving] = useState(false);
  const [viewer, setViewer] = useState<{
    title: string;
    messages: LogMessage[];
  } | null>(null);

  const locale = language === "cn" ? "zh-CN" : "en-US";

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      // Drain archives queued by a session that was closed before its upload
      // finished, so they show up in history on this load.
      await flushPendingReports();

      const [filesResponse, reportsResponse, logsResponse, loginsResponse] =
        await Promise.all([
          fetch("/api/files", { cache: "no-store", credentials: "same-origin" }),
          fetch("/api/reports", {
            cache: "no-store",
            credentials: "same-origin",
          }),
          fetch("/api/logs", { cache: "no-store", credentials: "same-origin" }),
          fetch("/api/auth/logins", {
            cache: "no-store",
            credentials: "same-origin",
          }),
        ]);

      if (
        !filesResponse.ok ||
        !reportsResponse.ok ||
        !logsResponse.ok ||
        !loginsResponse.ok
      ) {
        setError(t("library.loadFailed"));
        return;
      }

      const filesPayload: unknown = await filesResponse.json();
      const reportsPayload: unknown = await reportsResponse.json();
      const logsPayload: unknown = await logsResponse.json();
      const loginsPayload: unknown = await loginsResponse.json();

      if (
        typeof filesPayload === "object" &&
        filesPayload !== null &&
        Array.isArray((filesPayload as { files?: unknown }).files)
      ) {
        setFiles((filesPayload as { files: LibraryFile[] }).files);
      }
      if (
        typeof reportsPayload === "object" &&
        reportsPayload !== null &&
        Array.isArray((reportsPayload as { reports?: unknown }).reports)
      ) {
        setReports((reportsPayload as { reports: LibraryReport[] }).reports);
      }
      if (
        typeof logsPayload === "object" &&
        logsPayload !== null &&
        Array.isArray((logsPayload as { logs?: unknown }).logs)
      ) {
        setLogs((logsPayload as { logs: LibraryLog[] }).logs);
      }
      if (
        typeof loginsPayload === "object" &&
        loginsPayload !== null &&
        Array.isArray((loginsPayload as { logins?: unknown }).logins)
      ) {
        setLogins((loginsPayload as { logins: LibraryLogin[] }).logins);
      }
    } catch {
      setError(t("library.loadFailed"));
    } finally {
      setLoading(false);
    }
  }, [t]);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  const formatDate = (value: string) => {
    try {
      return new Intl.DateTimeFormat(locale, {
        dateStyle: "medium",
        timeStyle: "short",
      }).format(new Date(value));
    } catch {
      return value;
    }
  };

  const openFile = async (file: LibraryFile) => {
    setBusy(file.id);
    setError(null);
    try {
      const response = await fetch(`/api/files/${file.id}`, {
        cache: "no-store",
        credentials: "same-origin",
      });
      if (!response.ok) {
        setError(await readApiError(response, t("library.actionFailed")));
        return;
      }
      const payload: unknown = await response.json();
      if (
        typeof payload !== "object" ||
        payload === null ||
        !(payload as { project?: unknown }).project
      ) {
        setError(t("library.actionFailed"));
        return;
      }
      persistProject((payload as { project: DefenseProject }).project);
      setActiveCloudFileId(file.id);
      router.push("/studio");
    } catch {
      setError(t("library.actionFailed"));
    } finally {
      setBusy(null);
    }
  };

  const openReport = async (report: LibraryReport) => {
    setBusy(report.id);
    setError(null);
    try {
      const response = await fetch(`/api/reports/${report.id}`, {
        cache: "no-store",
        credentials: "same-origin",
      });
      if (!response.ok) {
        setError(await readApiError(response, t("library.actionFailed")));
        return;
      }
      const payload: unknown = await response.json();
      const stored =
        typeof payload === "object" && payload !== null
          ? (payload as { payload?: StoredDefenseReport }).payload
          : null;
      if (!stored || !activateStoredReport(stored)) {
        setError(t("library.actionFailed"));
        return;
      }
      router.push("/report");
    } catch {
      setError(t("library.actionFailed"));
    } finally {
      setBusy(null);
    }
  };

  const viewLog = async (log: LibraryLog) => {
    setBusy(log.id);
    setError(null);
    try {
      const response = await fetch(`/api/logs/${log.id}`, {
        cache: "no-store",
        credentials: "same-origin",
      });
      if (!response.ok) {
        setError(await readApiError(response, t("library.actionFailed")));
        return;
      }
      const payload: unknown = await response.json();
      const messages =
        typeof payload === "object" && payload !== null
          ? (payload as { messages?: LogMessage[] }).messages
          : null;
      if (!Array.isArray(messages)) {
        setError(t("library.actionFailed"));
        return;
      }
      setViewer({ title: log.title, messages });
    } catch {
      setError(t("library.actionFailed"));
    } finally {
      setBusy(null);
    }
  };

  const submitRename = async () => {
    if (!rename || saving) return;
    const title = rename.value.trim();
    if (!title) return;

    setSaving(true);
    setError(null);
    try {
      const endpoint =
        rename.kind === "files"
          ? `/api/files/${rename.id}`
          : rename.kind === "reports"
            ? `/api/reports/${rename.id}`
            : `/api/logs/${rename.id}`;
      const response = await fetch(endpoint, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ title }),
      });
      if (!response.ok) {
        setError(await readApiError(response, t("library.actionFailed")));
        return;
      }

      if (rename.kind === "files") {
        setFiles((current) =>
          current.map((entry) =>
            entry.id === rename.id ? { ...entry, title } : entry,
          ),
        );
      } else if (rename.kind === "reports") {
        setReports((current) =>
          current.map((entry) =>
            entry.id === rename.id ? { ...entry, title } : entry,
          ),
        );
      } else {
        setLogs((current) =>
          current.map((entry) =>
            entry.id === rename.id ? { ...entry, title } : entry,
          ),
        );
      }
      setRename(null);
    } catch {
      setError(t("library.actionFailed"));
    } finally {
      setSaving(false);
    }
  };

  const removeItem = async (kind: LibraryTab, item: { id: string; title: string }) => {
    setPendingDelete(null);
    setBusy(item.id);
    setError(null);
    try {
      const endpoint =
        kind === "files"
          ? `/api/files/${item.id}`
          : kind === "reports"
            ? `/api/reports/${item.id}`
            : `/api/logs/${item.id}`;
      const response = await fetch(endpoint, {
        method: "DELETE",
        credentials: "same-origin",
      });
      if (!response.ok) {
        setError(await readApiError(response, t("library.actionFailed")));
        return;
      }

      if (kind === "files") {
        setFiles((current) => current.filter((entry) => entry.id !== item.id));
      } else if (kind === "reports") {
        setReports((current) =>
          current.filter((entry) => entry.id !== item.id),
        );
      } else {
        setLogs((current) => current.filter((entry) => entry.id !== item.id));
      }
    } catch {
      setError(t("library.actionFailed"));
    } finally {
      setBusy(null);
    }
  };

  const loadingNode = <ListSkeleton rows={6} />;

  const errorNode = error ? (
    <p
      role="alert"
      className="mb-3 rounded-lg border border-line/60 bg-elevated/60 px-3 py-2 text-[11.5px] text-slate-300"
    >
      {error}
    </p>
  ) : null;

  return (
    <>
      <CyberCard className="p-5">
        <Tabs
          aria-label={t("library.title")}
          color="primary"
          variant="underlined"
          selectedKey={tab}
          onSelectionChange={(key) => setTab(key as LibraryTab)}
        >
          <Tab
            key="files"
            title={
              <div className="flex items-center gap-2">
                <FolderOpen className="h-4 w-4" />
                <span>{t("library.tabs.files")}</span>
                <span className="rounded-full bg-elevated px-1.5 py-0.5 font-mono text-[7px] tracking-normal text-slate-500">
                  {files.length}
                </span>
              </div>
            }
          >
            {errorNode}
            {loading
              ? loadingNode
              : files.length === 0
                ? (
                    <EmptyRow icon={<FolderOpen className="h-5 w-5" />} text={t("library.empty.files")} />
                  )
                : (
                    files.map((file) => (
                      <div key={file.id} className={ROW_CLASS}>
                        <div className="flex min-w-0 items-start gap-3">
                          <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-line/60 text-[#2563eb] dark:text-[#93c5fd]">
                            <FileText className="h-4 w-4" strokeWidth={1.7} />
                          </span>
                          <div className="min-w-0">
                            <p className="truncate text-[12.5px] font-medium text-slate-100">
                              {file.title}
                            </p>
                            <p className="mt-0.5 flex flex-wrap items-center gap-2 font-mono text-[10px] text-slate-500">
                              {file.domain ? <span>{file.domain}</span> : null}
                              <span>{formatDate(file.createdAt)}</span>
                            </p>
                          </div>
                        </div>
                        <RowActions
                          busy={busy === file.id}
                          onOpen={() => void openFile(file)}
                          onRename={() =>
                            setRename({ kind: "files", id: file.id, value: file.title })
                          }
                          onDelete={() =>
                            setPendingDelete({ kind: "files", item: file })
                          }
                          openLabel={t("library.open")}
                        />
                      </div>
                    ))
                  )}
          </Tab>

          <Tab
            key="reports"
            title={
              <div className="flex items-center gap-2">
                <FileBarChart2 className="h-4 w-4" />
                <span>{t("library.tabs.reports")}</span>
                <span className="rounded-full bg-elevated px-1.5 py-0.5 font-mono text-[7px] tracking-normal text-slate-500">
                  {reports.length}
                </span>
              </div>
            }
          >
            {errorNode}
            {loading
              ? loadingNode
              : reports.length === 0
                ? (
                    <EmptyRow icon={<FileBarChart2 className="h-5 w-5" />} text={t("library.empty.reports")} />
                  )
                : (
                    reports.map((report) => (
                      <div key={report.id} className={ROW_CLASS}>
                        <div className="flex min-w-0 items-start gap-3">
                          <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-line/60 text-[#2563eb] dark:text-[#93c5fd]">
                            <FileBarChart2 className="h-4 w-4" strokeWidth={1.7} />
                          </span>
                          <div className="min-w-0">
                            <p className="truncate text-[12.5px] font-medium text-slate-100">
                              {report.title}
                            </p>
                            <p className="mt-0.5 flex flex-wrap items-center gap-2 font-mono text-[10px] text-slate-500">
                              <Badge
                                tone={report.score >= 60 ? "emerald" : "neutral"}
                                size="xs"
                              >
                                {t("library.score").replace(
                                  "{score}",
                                  String(report.score),
                                )}
                              </Badge>
                              <span>{formatDate(report.createdAt)}</span>
                            </p>
                          </div>
                        </div>
                        <RowActions
                          busy={busy === report.id}
                          onOpen={() => void openReport(report)}
                          onRename={() =>
                            setRename({
                              kind: "reports",
                              id: report.id,
                              value: report.title,
                            })
                          }
                          onDelete={() =>
                            setPendingDelete({ kind: "reports", item: report })
                          }
                          openLabel={t("library.open")}
                        />
                      </div>
                    ))
                  )}
          </Tab>

          <Tab
            key="logs"
            title={
              <div className="flex items-center gap-2">
                <MessagesSquare className="h-4 w-4" />
                <span>{t("library.tabs.logs")}</span>
                <span className="rounded-full bg-elevated px-1.5 py-0.5 font-mono text-[7px] tracking-normal text-slate-500">
                  {logs.length}
                </span>
              </div>
            }
          >
            {errorNode}
            {loading
              ? loadingNode
              : logs.length === 0
                ? (
                    <EmptyRow icon={<MessagesSquare className="h-5 w-5" />} text={t("library.empty.logs")} />
                  )
                : (
                    logs.map((log) => (
                      <div key={log.id} className={ROW_CLASS}>
                        <div className="flex min-w-0 items-start gap-3">
                          <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-line/60 text-[#2563eb] dark:text-[#93c5fd]">
                            <MessagesSquare className="h-4 w-4" strokeWidth={1.7} />
                          </span>
                          <div className="min-w-0">
                            <p className="truncate text-[12.5px] font-medium text-slate-100">
                              {log.title}
                            </p>
                            <p className="mt-0.5 flex flex-wrap items-center gap-2 font-mono text-[10px] text-slate-500">
                              <span>
                                {t("library.messages").replace(
                                  "{count}",
                                  String(log.messageCount),
                                )}
                              </span>
                              <span>{formatDate(log.createdAt)}</span>
                            </p>
                          </div>
                        </div>
                        <RowActions
                          busy={busy === log.id}
                          onOpen={() => void viewLog(log)}
                          onRename={() =>
                            setRename({ kind: "logs", id: log.id, value: log.title })
                          }
                          onDelete={() =>
                            setPendingDelete({ kind: "logs", item: log })
                          }
                          openLabel={t("library.view")}
                        />
                      </div>
                    ))
                  )}
          </Tab>

          <Tab
            key="logins"
            title={
              <div className="flex items-center gap-2">
                <LogIn className="h-4 w-4" />
                <span>{t("library.tabs.logins")}</span>
                <span className="rounded-full bg-elevated px-1.5 py-0.5 font-mono text-[7px] tracking-normal text-slate-500">
                  {logins.length}
                </span>
              </div>
            }
          >
            {errorNode}
            {loading
              ? loadingNode
              : logins.length === 0
                ? (
                    <EmptyRow icon={<LogIn className="h-5 w-5" />} text={t("library.empty.logins")} />
                  )
                : (
                    logins.map((record) => (
                      <div key={record.id} className={ROW_CLASS}>
                        <div className="flex min-w-0 items-start gap-3">
                          <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-line/60 text-[#2563eb] dark:text-[#93c5fd]">
                            <LogIn className="h-4 w-4" strokeWidth={1.7} />
                          </span>
                          <div className="min-w-0">
                            <p className="truncate text-[12.5px] font-medium text-slate-100">
                              {formatDate(record.loginAt)}
                            </p>
                            <p className="mt-0.5 font-mono text-[10px] text-slate-500">
                              {record.ip || "—"}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
          </Tab>
        </Tabs>
      </CyberCard>

      {rename ? (
        <Modal
          isOpen
          onOpenChange={(open) => {
            if (!open) setRename(null);
          }}
          hideCloseButton
          size="sm"
          placement="center"
          backdrop="blur"
          classNames={{
            base: "border border-line/70 bg-panel",
            backdrop: "modal-scrim",
          }}
        >
          <ModalContent className="p-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-[14px] font-semibold text-slate-100">
                  {t("library.renameTitle")}
                </h3>
                <p className="mt-1 text-[11px] text-slate-500">
                  {t("library.renameHint")}
                </p>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => setRename(null)}
                aria-label={t("library.cancel")}
                className="h-6 w-6 min-w-6 rounded text-slate-500 hover:bg-elevated hover:text-slate-200"
              >
                <X className="h-3.5 w-3.5" />
              </Button>
            </div>
            <Input
              autoFocus
              value={rename.value}
              onChange={(event) =>
                setRename({ ...rename, value: event.target.value })
              }
              onKeyDown={(event) => {
                if (event.key === "Enter") void submitRename();
                if (event.key === "Escape") setRename(null);
              }}
              radius="lg"
              variant="flat"
              className="mt-4"
              classNames={{
                inputWrapper:
                  "h-9 min-h-9 rounded-lg border border-line/60 bg-canvas/60 px-3 shadow-none data-[hover=true]:bg-canvas/60 group-data-[focus=true]:border-cyan-400/40 group-data-[focus=true]:bg-canvas/60",
                input: "text-[12.5px] text-slate-200",
              }}
            />
            <div className="mt-4 flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setRename(null)}
              >
                {t("library.cancel")}
              </Button>
              <Button
                type="button"
                size="sm"
                onClick={() => void submitRename()}
                disabled={saving || !rename.value.trim()}
                className="gap-1.5"
              >
                {saving ? (
                  <Loader2 className="h-3 w-3 animate-spin" />
                ) : null}
                {saving ? t("library.saving") : t("library.save")}
              </Button>
            </div>
          </ModalContent>
        </Modal>
      ) : null}

      {viewer ? (
        <Modal
          isOpen
          onOpenChange={(open) => {
            if (!open) setViewer(null);
          }}
          hideCloseButton
          size="3xl"
          placement="center"
          backdrop="blur"
          scrollBehavior="inside"
          classNames={{
            base: "max-w-2xl border border-line/70 bg-panel",
            backdrop: "modal-scrim",
          }}
        >
          <ModalContent className="p-0">
            <div className="flex items-center justify-between gap-3 border-b border-line/60 px-4 py-3">
              <div className="min-w-0">
                <p className="truncate text-[13px] font-semibold text-slate-100">
                  {viewer.title}
                </p>
                <p className="mt-0.5 font-mono text-[9px] uppercase tracking-[0.12em] text-slate-500">
                  {t("library.transcript")}
                </p>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => setViewer(null)}
                aria-label={t("library.closeTranscript")}
                className="h-7 w-7 min-w-7 shrink-0 rounded text-slate-500 hover:bg-elevated hover:text-slate-200"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
            <div className="min-h-0 flex-1 space-y-5 overflow-y-auto p-4">
              {viewer.messages.map((message, index) => {
                const isUser = message.role === "user";
                const speakerName = isUser
                  ? null
                  : (language === "cn"
                      ? message.judgeNameZh || message.judgeName
                      : message.judgeName) ?? null;
                const styleLabel =
                  !isUser && message.judgeStyle
                    ? t(STYLE_KEYS[message.judgeStyle])
                    : null;

                if (isUser) {
                  return (
                    <div
                      key={`${message.role}-${index}`}
                      className="flex animate-fade-up justify-end"
                    >
                      <div className="max-w-[88%]">
                        <div className="mb-1.5 flex items-center justify-end">
                          <span className="font-mono text-[7.5px] uppercase tracking-[0.18em] text-slate-600">
                            {t("studio.transcript.candidate")}
                          </span>
                        </div>
                        <div className="flex items-start gap-2.5">
                          <div className="min-w-0 flex-1 rounded-xl border border-cyan-400/25 bg-cyan-400/[0.065] px-4 py-3 text-[13px] leading-6 text-cyan-50/90 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.04)]">
                            <p className="whitespace-pre-wrap break-words">
                              {message.content}
                            </p>
                          </div>
                          <UserAvatar
                            user={{
                              id: "candidate",
                              nickname: t("studio.transcript.candidate"),
                            }}
                            size="md"
                          />
                        </div>
                      </div>
                    </div>
                  );
                }

                return (
                  <div
                    key={`${message.role}-${index}`}
                    className="flex animate-fade-up gap-3"
                  >
                    <UserAvatar
                      user={{
                        id: message.agentId ?? "judge",
                        nickname: speakerName,
                      }}
                      size="md"
                      className="mt-0.5"
                    />
                    <div className="min-w-0 max-w-[86%] flex-1">
                      <div className="mb-1.5 flex flex-wrap items-center gap-x-2 gap-y-1">
                        <span className="font-mono text-[8px] font-semibold uppercase tracking-[0.18em] text-cyan-300">
                          {speakerName ?? t("report.transcript.judge")}
                        </span>
                        {styleLabel ? (
                          <span className={META_TAG_CLASS}>{styleLabel}</span>
                        ) : null}
                      </div>
                      <div className="rounded-xl border border-cyan-400/30 bg-white/[0.018] px-4 py-3 text-[13px] leading-6 text-slate-200 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.03)]">
                        <p className="whitespace-pre-wrap break-words">
                          {message.content}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </ModalContent>
        </Modal>
      ) : null}

      <ConfirmDialog
        open={pendingDelete !== null}
        tone="danger"
        title={t("library.delete")}
        description={
          pendingDelete
            ? t("library.confirmDelete").replace(
                "{title}",
                pendingDelete.item.title,
              )
            : ""
        }
        cancelLabel={t("common.cancel")}
        confirmLabel={t("common.confirmDelete")}
        onCancel={() => setPendingDelete(null)}
        onConfirm={() => {
          if (pendingDelete) {
            void removeItem(pendingDelete.kind, pendingDelete.item);
          }
        }}
      />
    </>
  );
}

function EmptyRow({ icon, text }: { icon: ReactNode; text: string }) {
  return (
    <div className="flex flex-col items-center justify-center border-t border-line/50 py-12 text-center">
      <span className="grid h-10 w-10 place-items-center rounded-full border border-line/60 text-slate-600">
        {icon}
      </span>
      <p className="mt-3 text-[12px] text-slate-500">{text}</p>
    </div>
  );
}

function RowActions({
  busy,
  onOpen,
  onRename,
  onDelete,
  openLabel,
}: {
  busy: boolean;
  onOpen: () => void;
  onRename: () => void;
  onDelete: () => void;
  openLabel: string;
}) {
  const { t } = useLanguage();

  return (
    <div className="flex shrink-0 items-center gap-1.5">
      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={onOpen}
        disabled={busy}
        className="h-8 gap-1.5 px-2.5 text-[11px]"
      >
        {busy ? (
          <Loader2 className="h-3 w-3 animate-spin" />
        ) : (
          <ArrowRight className="h-3 w-3" />
        )}
        {openLabel}
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        onClick={onRename}
        disabled={busy}
        aria-label={t("library.rename")}
        title={t("library.rename")}
        className="h-8 w-8 min-w-8 rounded-md border border-line/60 text-slate-500"
      >
        <Pencil className="h-3.5 w-3.5" />
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        onClick={onDelete}
        disabled={busy}
        aria-label={t("library.delete")}
        title={t("library.delete")}
        className="h-8 w-8 min-w-8 rounded-md border border-line/60 text-slate-500"
      >
        <Trash2 className="h-3.5 w-3.5" />
      </Button>
    </div>
  );
}
