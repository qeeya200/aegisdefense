"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Download,
  FolderOpen,
  Loader2,
  MessageSquareText,
  Search,
  Shield,
  ShieldAlert,
  Sparkles,
  Trash2,
  UserRound,
  Video,
  X,
} from "lucide-react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import {
  Input,
  Modal,
  ModalContent,
  Table,
  TableBody,
  TableCell,
  TableColumn,
  TableHeader,
  TableRow,
  Textarea,
  Tooltip,
} from "@heroui/react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { AdminSkeleton } from "@/components/ui/PageSkeleton";
import { Switch } from "@/components/ui/Switch";
import { Toast, type ToastNotice, type ToastTone } from "@/components/ui/Toast";
import { UserAvatar } from "@/components/ui/UserAvatar";
import { CyberCard } from "@/components/CyberCard";
import { readApiError } from "@/lib/auth-client";
import type { JudgeTagOption } from "@/lib/judges";
import { cn } from "@/lib/utils";
import type { OnlineStatus } from "@/types";

interface AdminSettings {
  ai: {
    apiKey: string;
    apiKeySet: boolean;
    model: string;
    baseUrl: string;
    temperature: number;
    maxTokens: number;
  };
  sms: {
    accessKeyId: string;
    accessKeySecret: string;
    accessKeySecretSet: boolean;
    configured: boolean;
    signName: string;
    templateCode: string;
    templateParam: string;
  };
  features: {
    ai: boolean;
    sms: boolean;
  };
  guest: {
    turnLimit: number;
    windowHours: number;
  };
  defense: {
    minDialogueChars: number;
  };
  smsGuard: {
    whitelistEnabled: boolean;
    whitelist: string[];
  };
  judge: {
    tags: JudgeTagOption[];
  };
  video: {
    url: string;
    processUrl: string;
  };
}

interface AdminStats {
  users: number;
  admins: number;
  files: number;
  reports: number;
  logs: number;
  newUsers7d: number;
  newReports7d: number;
  newLogs7d: number;
}

interface AdminUser {
  id: string;
  phone: string;
  nickname: string | null;
  role: "user" | "admin";
  avatar?: string | null;
  status?: OnlineStatus;
  disabled: boolean;
  lastSeenAt?: string | null;
  createdAt: string;
  lastLoginAt: string | null;
  usage: { files: number; reports: number; logs: number };
}

interface AdminFile {
  id: string;
  title: string;
  domain: string;
  createdAt: string;
  updatedAt: string;
}

interface AdminReport {
  id: string;
  title: string;
  score: number;
  verdict: string;
  createdAt: string;
  updatedAt: string;
  fileId: string | null;
}

interface AdminLog {
  id: string;
  title: string;
  messageCount: number;
  createdAt: string;
  updatedAt: string;
  fileId: string | null;
}

interface AdminLogin {
  id: number;
  loginAt: string;
  ip: string;
}

const INPUT_CLASSES = {
  inputWrapper:
    "h-9 min-h-9 w-full rounded-lg border border-line/60 bg-canvas/60 px-3 shadow-none data-[hover=true]:bg-canvas/60 group-data-[focus=true]:border-cyan-400/40 group-data-[focus=true]:bg-canvas/60",
  input: "text-[12px] text-slate-200 placeholder:text-slate-600",
};

const LABEL_CLASS =
  "mb-1.5 block font-mono text-[9px] uppercase tracking-[0.12em] text-slate-500";

const TOOLTIP_CLASSES = {
  content:
    "border border-line/70 bg-panel px-2 py-1 text-[10px] leading-4 text-slate-300 shadow-none",
};

function parsePhoneWhitelist(value: string): string[] {
  const seen = new Set<string>();
  for (const entry of value.split(/[\s,;，；]+/)) {
    const digits = entry
      .replace(/[\s-]/g, "")
      .replace(/^\+?86/, "")
      .trim();
    if (/^1[3-9]\d{9}$/.test(digits)) seen.add(digits);
  }
  return [...seen];
}

function formatDate(value: string | null, locale: string): string {
  if (!value) return "—";
  try {
    return new Intl.DateTimeFormat(locale, {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date(value));
  } catch {
    return value;
  }
}

export function AdminDashboard({ currentUserId }: { currentUserId: string }) {
  const { t, language } = useLanguage();
  const [settings, setSettings] = useState<AdminSettings | null>(null);
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savingFeature, setSavingFeature] = useState<"ai" | "sms" | null>(null);
  const [busyUser, setBusyUser] = useState<string | null>(null);
  const [pendingDeleteUser, setPendingDeleteUser] = useState<AdminUser | null>(
    null,
  );
  const [pendingPromoteUser, setPendingPromoteUser] =
    useState<AdminUser | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<
    (ToastNotice & { tone: ToastTone }) | null
  >(null);
  const toastIdRef = useRef(0);
  const savingRef = useRef(false);
  const settingsRef = useRef<AdminSettings | null>(null);
  const savedSnapshotRef = useRef<string | null>(null);
  const autoSaveTimerRef = useRef<number | null>(null);
  const saveSettingsRef = useRef<() => Promise<void>>(async () => {});
  const [contentUser, setContentUser] = useState<AdminUser | null>(null);
  const [contentLoading, setContentLoading] = useState(false);
  const [contentError, setContentError] = useState<string | null>(null);
  const [contentFiles, setContentFiles] = useState<AdminFile[]>([]);
  const [contentReports, setContentReports] = useState<AdminReport[]>([]);
  const [contentLogs, setContentLogs] = useState<AdminLog[]>([]);
  const [contentLogins, setContentLogins] = useState<AdminLogin[]>([]);
  const [guardWhitelistText, setGuardWhitelistText] = useState("");

  const locale = language === "cn" ? "zh-CN" : "en-US";

  const loadUsers = useCallback(
    async (search: string) => {
      const response = await fetch(
        `/api/admin/users${search ? `?query=${encodeURIComponent(search)}` : ""}`,
        { cache: "no-store", credentials: "same-origin" },
      );
      if (!response.ok) {
        setError(await readApiError(response, t("admin.users.loadFailed")));
        return;
      }
      const payload: unknown = await response.json();
      if (
        typeof payload === "object" &&
        payload !== null &&
        Array.isArray((payload as { users?: unknown }).users)
      ) {
        setUsers((payload as { users: AdminUser[] }).users);
      }
    },
    [t],
  );

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [settingsResponse, statsResponse] = await Promise.all([
        fetch("/api/admin/settings", {
          cache: "no-store",
          credentials: "same-origin",
        }),
        fetch("/api/admin/stats", {
          cache: "no-store",
          credentials: "same-origin",
        }),
      ]);

      if (!settingsResponse.ok || !statsResponse.ok) {
        setError(t("admin.settings.failed"));
        return;
      }

      const settingsPayload: unknown = await settingsResponse.json();
      const statsPayload: unknown = await statsResponse.json();

      if (
        typeof settingsPayload === "object" &&
        settingsPayload !== null &&
        (settingsPayload as { settings?: unknown }).settings
      ) {
        const loadedSettings = (settingsPayload as { settings: AdminSettings })
          .settings;
        setSettings(loadedSettings);
        setGuardWhitelistText(loadedSettings.smsGuard.whitelist.join("\n"));
        savedSnapshotRef.current = JSON.stringify({
          ai: loadedSettings.ai,
          sms: loadedSettings.sms,
          guest: loadedSettings.guest,
          defense: loadedSettings.defense,
          smsGuard: loadedSettings.smsGuard,
          judge: loadedSettings.judge,
        });
      }
      if (
        typeof statsPayload === "object" &&
        statsPayload !== null &&
        (statsPayload as { stats?: unknown }).stats
      ) {
        setStats((statsPayload as { stats: AdminStats }).stats);
      }

      await loadUsers("");
    } finally {
      setLoading(false);
    }
  }, [loadUsers, t]);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  // Presence goes stale between manual refreshes; poll the list while visible.
  useEffect(() => {
    const refresh = () => {
      if (document.visibilityState !== "visible") return;
      void loadUsers(query.trim());
    };
    const timer = window.setInterval(refresh, 30_000);
    window.addEventListener("focus", refresh);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener("focus", refresh);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [loadUsers, query]);

  const showToast = useCallback((message: string, tone: ToastTone) => {
    toastIdRef.current += 1;
    setToast({ id: toastIdRef.current, message, tone });
  }, []);

  const dismissToast = useCallback(() => setToast(null), []);

  const statsCards = useMemo(
    () =>
      stats
        ? [
            { label: t("admin.stats.users"), value: stats.users },
            { label: t("admin.stats.admins"), value: stats.admins },
            { label: t("admin.stats.files"), value: stats.files },
            { label: t("admin.stats.reports"), value: stats.reports },
            { label: t("admin.stats.logs"), value: stats.logs },
            { label: t("admin.stats.newUsers7d"), value: stats.newUsers7d },
          ]
        : [],
    [stats, t],
  );

  const patchSettings = (patch: {
    ai?: Partial<AdminSettings["ai"]>;
    sms?: Partial<AdminSettings["sms"]>;
    features?: Partial<AdminSettings["features"]>;
    guest?: Partial<AdminSettings["guest"]>;
    defense?: Partial<AdminSettings["defense"]>;
    smsGuard?: Partial<AdminSettings["smsGuard"]>;
    judge?: Partial<AdminSettings["judge"]>;
    video?: Partial<AdminSettings["video"]>;
  }) => {
    const current = settingsRef.current;
    if (!current) return;

    const next: AdminSettings = {
      ai: { ...current.ai, ...(patch.ai ?? {}) },
      sms: { ...current.sms, ...(patch.sms ?? {}) },
      features: { ...current.features, ...(patch.features ?? {}) },
      guest: { ...current.guest, ...(patch.guest ?? {}) },
      defense: { ...current.defense, ...(patch.defense ?? {}) },
      smsGuard: { ...current.smsGuard, ...(patch.smsGuard ?? {}) },
      judge: { ...current.judge, ...(patch.judge ?? {}) },
      video: { ...current.video, ...(patch.video ?? {}) },
    };

    settingsRef.current = next;
    setSettings(next);
    scheduleAutoSave();
  };

  const scheduleAutoSave = useCallback(() => {
    if (autoSaveTimerRef.current) {
      window.clearTimeout(autoSaveTimerRef.current);
    }
    autoSaveTimerRef.current = window.setTimeout(() => {
      autoSaveTimerRef.current = null;
      void saveSettingsRef.current();
    }, 700);
  }, []);

  const updateJudgeTag = (value: string, patch: Partial<JudgeTagOption>) => {
    const current = settingsRef.current?.judge.tags ?? [];
    patchSettings({
      judge: {
        tags: current.map((tag) =>
          tag.value === value ? { ...tag, ...patch } : tag,
        ),
      },
    });
  };

  const addJudgeTag = () => {
    const current = settingsRef.current?.judge.tags ?? [];
    if (current.length >= 40) return;
    const value = `custom-${Date.now().toString(36)}`;
    patchSettings({
      judge: { tags: [...current, { value, zh: "", en: "" }] },
    });
  };

  const removeJudgeTag = (value: string) => {
    const current = settingsRef.current?.judge.tags ?? [];
    patchSettings({
      judge: { tags: current.filter((tag) => tag.value !== value) },
    });
  };

  const saveSettings = async () => {
    const current = settingsRef.current;
    if (!current || savingRef.current) return;

    // Guard the debounced write against half-typed numbers (empty -> 0, etc.).
    const ai = {
      ...current.ai,
      temperature: Number.isFinite(current.ai.temperature)
        ? Math.min(2, Math.max(0, current.ai.temperature))
        : current.ai.temperature,
      maxTokens: Number.isFinite(current.ai.maxTokens)
        ? Math.min(8000, Math.max(128, Math.round(current.ai.maxTokens)))
        : current.ai.maxTokens,
    };
    const guest = {
      turnLimit: Number.isFinite(current.guest.turnLimit)
        ? Math.min(100, Math.max(0, Math.round(current.guest.turnLimit)))
        : current.guest.turnLimit,
      windowHours: Number.isFinite(current.guest.windowHours)
        ? Math.min(168, Math.max(1, Math.round(current.guest.windowHours)))
        : current.guest.windowHours,
    };
    const defense = {
      minDialogueChars: Number.isFinite(current.defense.minDialogueChars)
        ? Math.min(
            20_000,
            Math.max(0, Math.round(current.defense.minDialogueChars)),
          )
        : current.defense.minDialogueChars,
    };
    const snapshot = JSON.stringify({
      ai,
      sms: current.sms,
      guest,
      defense,
      smsGuard: current.smsGuard,
      judge: current.judge,
      video: current.video,
    });
    if (snapshot === savedSnapshotRef.current) return;

    savingRef.current = true;
    setSaving(true);
    setError(null);
    try {
      const response = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({
          ai,
          sms: current.sms,
          guest,
          defense,
          smsGuard: current.smsGuard,
          judge: current.judge,
          video: current.video,
        }),
      });

      if (!response.ok) {
        showToast(
          await readApiError(response, t("admin.settings.failed")),
          "error",
        );
        return;
      }

      savedSnapshotRef.current = snapshot;
      if (
        ai.maxTokens !== current.ai.maxTokens ||
        ai.temperature !== current.ai.temperature ||
        guest.turnLimit !== current.guest.turnLimit ||
        guest.windowHours !== current.guest.windowHours ||
        defense.minDialogueChars !== current.defense.minDialogueChars
      ) {
        const clamped = { ...current, ai, guest, defense };
        settingsRef.current = clamped;
        setSettings(clamped);
      }
      showToast(t("admin.settings.saved"), "success");
    } catch {
      showToast(t("admin.settings.failed"), "error");
    } finally {
      savingRef.current = false;
      setSaving(false);

      const latest = settingsRef.current;
      if (
        latest &&
        JSON.stringify({
          ai: latest.ai,
          sms: latest.sms,
          guest: latest.guest,
          defense: latest.defense,
          smsGuard: latest.smsGuard,
          judge: latest.judge,
          video: latest.video,
        }) !== savedSnapshotRef.current
      ) {
        scheduleAutoSave();
      }
    }
  };

  saveSettingsRef.current = saveSettings;
  settingsRef.current = settings;

  useEffect(
    () => () => {
      if (autoSaveTimerRef.current) {
        window.clearTimeout(autoSaveTimerRef.current);
      }
    },
    [],
  );

  const toggleFeature = async (key: "ai" | "sms") => {
    if (!settings || savingFeature) return;

    const previous = settings.features;
    const next = { ...settings.features, [key]: !settings.features[key] };

    setSettings({ ...settings, features: next });
    setSavingFeature(key);
    try {
      const response = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ features: next }),
      });

      if (!response.ok) {
        setSettings((current) =>
          current ? { ...current, features: previous } : current,
        );
        showToast(
          await readApiError(response, t("admin.settings.toggleFailed")),
          "error",
        );
        return;
      }

      const payload: unknown = await response.json();
      if (
        typeof payload === "object" &&
        payload !== null &&
        (payload as { settings?: unknown }).settings
      ) {
        setSettings((payload as { settings: AdminSettings }).settings);
      }
    } catch {
      setSettings((current) =>
        current ? { ...current, features: previous } : current,
      );
      showToast(t("admin.settings.toggleFailed"), "error");
    } finally {
      setSavingFeature(null);
    }
  };

  const changeRole = async (user: AdminUser, role: "user" | "admin") => {
    setBusyUser(user.id);
    setError(null);
    try {
      const response = await fetch(`/api/admin/users/${user.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ role }),
      });
      if (!response.ok) {
        setError(await readApiError(response, t("admin.users.roleFailed")));
        return;
      }
      setUsers((current) =>
        current.map((entry) =>
          entry.id === user.id ? { ...entry, role } : entry,
        ),
      );
    } catch {
      setError(t("admin.users.roleFailed"));
    } finally {
      setBusyUser(null);
    }
  };

  const changeDisabled = async (user: AdminUser, disabled: boolean) => {
    setBusyUser(user.id);
    setError(null);
    try {
      const response = await fetch(`/api/admin/users/${user.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ disabled }),
      });
      if (!response.ok) {
        setError(await readApiError(response, t("admin.users.statusFailed")));
        return;
      }
      setUsers((current) =>
        current.map((entry) =>
          entry.id === user.id ? { ...entry, disabled } : entry,
        ),
      );
      showToast(
        disabled
          ? t("admin.users.disabledToast")
          : t("admin.users.enabledToast"),
        "success",
      );
    } catch {
      setError(t("admin.users.statusFailed"));
    } finally {
      setBusyUser(null);
    }
  };

  const deleteUser = async (user: AdminUser) => {
    setPendingDeleteUser(null);
    setBusyUser(user.id);
    setError(null);
    try {
      const response = await fetch(`/api/admin/users/${user.id}`, {
        method: "DELETE",
        credentials: "same-origin",
      });
      if (!response.ok) {
        setError(await readApiError(response, t("admin.users.deleteFailed")));
        return;
      }
      setUsers((current) => current.filter((entry) => entry.id !== user.id));
    } catch {
      setError(t("admin.users.deleteFailed"));
    } finally {
      setBusyUser(null);
    }
  };

  const openContent = async (user: AdminUser) => {
    setContentUser(user);
    setContentLoading(true);
    setContentError(null);
    setContentFiles([]);
    setContentReports([]);
    setContentLogs([]);
    setContentLogins([]);

    try {
      const response = await fetch(`/api/admin/users/${user.id}/content`, {
        cache: "no-store",
        credentials: "same-origin",
      });
      if (!response.ok) {
        setContentError(await readApiError(response, t("admin.users.contentFailed")));
        return;
      }
      const payload: unknown = await response.json();
      if (typeof payload !== "object" || payload === null) {
        setContentError(t("admin.users.contentFailed"));
        return;
      }

      const files = (payload as { files?: unknown }).files;
      const reports = (payload as { reports?: unknown }).reports;
      const logs = (payload as { logs?: unknown }).logs;
      const logins = (payload as { logins?: unknown }).logins;
      setContentFiles(Array.isArray(files) ? (files as AdminFile[]) : []);
      setContentReports(Array.isArray(reports) ? (reports as AdminReport[]) : []);
      setContentLogs(Array.isArray(logs) ? (logs as AdminLog[]) : []);
      setContentLogins(Array.isArray(logins) ? (logins as AdminLogin[]) : []);
    } catch {
      setContentError(t("admin.users.contentFailed"));
    } finally {
      setContentLoading(false);
    }
  };

  const closeContent = () => {
    setContentUser(null);
    setContentError(null);
  };

  if (loading && !settings) {
    return <AdminSkeleton />;
  }

  return (
    <div className="space-y-6">
      {statsCards.length > 0 ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {statsCards.map((card) => (
            <div
              key={card.label}
              className="rounded-xl border border-line/50 bg-panel/80 px-3.5 py-3 backdrop-blur-sm"
            >
              <p className="font-mono text-[9px] uppercase tracking-[0.12em] text-slate-500">
                {card.label}
              </p>
              <p className="mt-1 font-mono text-[18px] font-semibold text-slate-100">
                {card.value}
              </p>
            </div>
          ))}
        </div>
      ) : null}

      {error ? (
        <p
          role="alert"
          className="rounded-lg border border-line/60 bg-elevated/60 px-3.5 py-2.5 text-[11.5px] text-slate-300"
        >
          {error}
        </p>
      ) : null}

      {settings ? (
        <CyberCard className="p-5">
          <div>
            <h2 className="text-[14px] font-semibold text-slate-100">
              {t("admin.settings.title")}
            </h2>
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            {(
              [
                ["ai", "admin.settings.aiToggle"],
                ["sms", "admin.settings.smsToggle"],
              ] as const
            ).map(([key, titleKey]) => {
              const enabled = settings.features[key];
              return (
                <div
                  key={key}
                  className="flex items-center justify-between gap-4 rounded-xl bg-panel/80 px-4 py-3.5 backdrop-blur-sm"
                >
                  <div className="min-w-0">
                    <p className="text-[12.5px] font-medium text-slate-100">
                      {t(titleKey)}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2.5">
                    <Switch
                      checked={enabled}
                      onChange={() => void toggleFeature(key)}
                      disabled={savingFeature !== null}
                      label={t(titleKey)}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-5 grid gap-5 lg:grid-cols-2">
            <section>
              <div className="flex items-center gap-2">
                <Sparkles
                  className="h-3.5 w-3.5 shrink-0 text-[#2563eb] dark:text-[#93c5fd]"
                  strokeWidth={1.8}
                />
                <h3 className="text-[13px] font-semibold tracking-[-0.01em] text-slate-100">
                  {t("admin.settings.aiTitle")}
                </h3>
              </div>
              <p className="mt-1.5 max-w-xl text-[11px] leading-5 text-slate-400">
                {t("admin.settings.aiHint")}
              </p>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className={LABEL_CLASS} htmlFor="admin-api-key">
                    {t("admin.settings.apiKey")}
                  </label>
                  <Input
                    id="admin-api-key"
                    autoComplete="off"
                    value={settings.ai.apiKey}
                    onChange={(event) =>
                      patchSettings({ ai: { apiKey: event.target.value } })
                    }
                    radius="lg"
                    variant="flat"
                    classNames={{
                      ...INPUT_CLASSES,
                      input: cn(INPUT_CLASSES.input, "font-mono"),
                    }}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className={LABEL_CLASS} htmlFor="admin-model">
                    {t("admin.settings.model")}
                  </label>
                  <Input
                    id="admin-model"
                    value={settings.ai.model}
                    onChange={(event) =>
                      patchSettings({ ai: { model: event.target.value } })
                    }
                    placeholder="deepseek-flash"
                    radius="lg"
                    variant="flat"
                    classNames={INPUT_CLASSES}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className={LABEL_CLASS} htmlFor="admin-base-url">
                    {t("admin.settings.baseUrl")}
                  </label>
                  <Input
                    id="admin-base-url"
                    value={settings.ai.baseUrl}
                    onChange={(event) =>
                      patchSettings({ ai: { baseUrl: event.target.value } })
                    }
                    placeholder="https://api.deepseek.com"
                    radius="lg"
                    variant="flat"
                    classNames={INPUT_CLASSES}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS} htmlFor="admin-temperature">
                    {t("admin.settings.temperature")}
                  </label>
                  <Input
                    id="admin-temperature"
                    type="number"
                    min={0}
                    max={2}
                    step={0.05}
                    value={String(settings.ai.temperature)}
                    onChange={(event) =>
                      patchSettings({
                        ai: { temperature: Number(event.target.value) },
                      })
                    }
                    radius="lg"
                    variant="flat"
                    classNames={INPUT_CLASSES}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS} htmlFor="admin-max-tokens">
                    {t("admin.settings.maxTokens")}
                  </label>
                  <Input
                    id="admin-max-tokens"
                    type="number"
                    min={128}
                    max={8000}
                    step={4}
                    value={String(settings.ai.maxTokens)}
                    onChange={(event) =>
                      patchSettings({
                        ai: { maxTokens: Number(event.target.value) },
                      })
                    }
                    radius="lg"
                    variant="flat"
                    classNames={INPUT_CLASSES}
                  />
                </div>
              </div>
            </section>

            <section>
              <div className="flex items-center gap-2">
                <MessageSquareText
                  className="h-3.5 w-3.5 shrink-0 text-[#2563eb] dark:text-[#93c5fd]"
                  strokeWidth={1.8}
                />
                <h3 className="text-[13px] font-semibold tracking-[-0.01em] text-slate-100">
                  {t("admin.settings.smsTitle")}
                </h3>
              </div>
              <p className="mt-1.5 max-w-xl text-[11px] leading-5 text-slate-400">
                {t("admin.settings.smsHint")}
              </p>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <div>
                  <label className={LABEL_CLASS} htmlFor="admin-ak-id">
                    {t("admin.settings.accessKeyId")}
                  </label>
                  <Input
                    id="admin-ak-id"
                    value={settings.sms.accessKeyId}
                    onChange={(event) =>
                      patchSettings({ sms: { accessKeyId: event.target.value } })
                    }
                    radius="lg"
                    variant="flat"
                    classNames={INPUT_CLASSES}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS} htmlFor="admin-ak-secret">
                    {t("admin.settings.accessKeySecret")}
                  </label>
                  <Input
                    id="admin-ak-secret"
                    value={settings.sms.accessKeySecret}
                    onChange={(event) =>
                      patchSettings({
                        sms: { accessKeySecret: event.target.value },
                      })
                    }
                    radius="lg"
                    variant="flat"
                    classNames={{
                      ...INPUT_CLASSES,
                      input: cn(INPUT_CLASSES.input, "font-mono"),
                    }}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS} htmlFor="admin-sign-name">
                    {t("admin.settings.signName")}
                  </label>
                  <Input
                    id="admin-sign-name"
                    value={settings.sms.signName}
                    onChange={(event) =>
                      patchSettings({ sms: { signName: event.target.value } })
                    }
                    radius="lg"
                    variant="flat"
                    classNames={INPUT_CLASSES}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS} htmlFor="admin-template">
                    {t("admin.settings.templateCode")}
                  </label>
                  <Input
                    id="admin-template"
                    value={settings.sms.templateCode}
                    onChange={(event) =>
                      patchSettings({
                        sms: { templateCode: event.target.value },
                      })
                    }
                    placeholder="100001"
                    radius="lg"
                    variant="flat"
                    classNames={INPUT_CLASSES}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className={LABEL_CLASS} htmlFor="admin-template-param">
                    {t("admin.settings.templateParam")}
                  </label>
                  <Input
                    id="admin-template-param"
                    value={settings.sms.templateParam}
                    onChange={(event) =>
                      patchSettings({
                        sms: { templateParam: event.target.value },
                      })
                    }
                    placeholder='{"code":"##code##","min":"5"}'
                    radius="lg"
                    variant="flat"
                    classNames={{
                      ...INPUT_CLASSES,
                      input: cn(INPUT_CLASSES.input, "font-mono"),
                    }}
                  />
                </div>
              </div>
            </section>
          </div>

          <div className="mt-5 grid gap-5 lg:grid-cols-2">
            <section>
              <h3 className="font-mono text-[9px] uppercase tracking-[0.14em] text-slate-500">
                {t("admin.settings.guestTitle")}
              </h3>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <div>
                  <label
                    className={LABEL_CLASS}
                    htmlFor="admin-guest-turn-limit"
                  >
                    {t("admin.settings.guestTurnLimit")}
                  </label>
                  <Input
                    id="admin-guest-turn-limit"
                    type="number"
                    min={0}
                    max={100}
                    step={1}
                    value={String(settings.guest.turnLimit)}
                    onChange={(event) =>
                      patchSettings({
                        guest: { turnLimit: Number(event.target.value) },
                      })
                    }
                    radius="lg"
                    variant="flat"
                    classNames={INPUT_CLASSES}
                  />
                  <p className="mt-1.5 text-[10px] leading-4 text-slate-600">
                    {t("admin.settings.guestTurnLimitHint")}
                  </p>
                </div>
                <div>
                  <label
                    className={LABEL_CLASS}
                    htmlFor="admin-guest-window-hours"
                  >
                    {t("admin.settings.guestWindowHours")}
                  </label>
                  <Input
                    id="admin-guest-window-hours"
                    type="number"
                    min={1}
                    max={168}
                    step={1}
                    value={String(settings.guest.windowHours)}
                    onChange={(event) =>
                      patchSettings({
                        guest: { windowHours: Number(event.target.value) },
                      })
                    }
                    radius="lg"
                    variant="flat"
                    classNames={INPUT_CLASSES}
                  />
                  <p className="mt-1.5 text-[10px] leading-4 text-slate-600">
                    {t("admin.settings.guestWindowHoursHint")}
                  </p>
                </div>
              </div>
            </section>

            <section>
              <h3 className="font-mono text-[9px] uppercase tracking-[0.14em] text-slate-500">
                {t("admin.settings.defenseTitle")}
              </h3>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <div>
                  <label
                    className={LABEL_CLASS}
                    htmlFor="admin-min-dialogue-chars"
                  >
                    {t("admin.settings.minDialogueChars")}
                  </label>
                  <Input
                    id="admin-min-dialogue-chars"
                    type="number"
                    min={0}
                    max={20000}
                    step={10}
                    value={String(settings.defense.minDialogueChars)}
                    onChange={(event) =>
                      patchSettings({
                        defense: {
                          minDialogueChars: Number(event.target.value),
                        },
                      })
                    }
                    radius="lg"
                    variant="flat"
                    classNames={INPUT_CLASSES}
                  />
                  <p className="mt-1.5 text-[10px] leading-4 text-slate-600">
                    {t("admin.settings.minDialogueCharsHint")}
                  </p>
                </div>
              </div>
            </section>
          </div>

          <section className="mt-5 border-t border-line/50 pt-4">
            <div className="flex items-center gap-2">
              <Video
                className="h-3.5 w-3.5 shrink-0 text-[#2563eb] dark:text-[#93c5fd]"
                strokeWidth={1.8}
              />
              <h3 className="text-[13px] font-semibold tracking-[-0.01em] text-slate-100">
                {t("admin.settings.videoTitle")}
              </h3>
            </div>
            <p className="mt-1.5 max-w-xl text-[11px] leading-5 text-slate-400">
              {t("admin.settings.videoHint")}
            </p>
            <div className="mt-3">
              <label className={LABEL_CLASS} htmlFor="admin-video-url">
                {t("admin.settings.videoUrl")}
              </label>
              <Input
                id="admin-video-url"
                value={settings.video.url}
                onChange={(event) =>
                  patchSettings({ video: { url: event.target.value } })
                }
                placeholder="https://example.com/intro.mp4"
                radius="lg"
                variant="flat"
                classNames={{
                  ...INPUT_CLASSES,
                  input: cn(INPUT_CLASSES.input, "font-mono"),
                }}
              />
              <p className="mt-1.5 text-[10px] leading-4 text-slate-600">
                {t("admin.settings.videoUrlHint")}
              </p>
              {settings.video.url ? (
                <a
                  href={settings.video.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2 inline-flex items-center gap-1 font-mono text-[9px] uppercase tracking-[0.12em] text-[#2563eb] transition-opacity hover:opacity-80 dark:text-[#93c5fd]"
                >
                  {t("admin.settings.videoPreview")}
                </a>
              ) : null}
            </div>
            <div className="mt-3">
              <label className={LABEL_CLASS} htmlFor="admin-video-process-url">
                {t("admin.settings.processVideoUrl")}
              </label>
              <Input
                id="admin-video-process-url"
                value={settings.video.processUrl}
                onChange={(event) =>
                  patchSettings({ video: { processUrl: event.target.value } })
                }
                placeholder="https://example.com/process.mp4"
                radius="lg"
                variant="flat"
                classNames={{
                  ...INPUT_CLASSES,
                  input: cn(INPUT_CLASSES.input, "font-mono"),
                }}
              />
              <p className="mt-1.5 text-[10px] leading-4 text-slate-600">
                {t("admin.settings.processVideoUrlHint")}
              </p>
              {settings.video.processUrl ? (
                <a
                  href={settings.video.processUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2 inline-flex items-center gap-1 font-mono text-[9px] uppercase tracking-[0.12em] text-[#2563eb] transition-opacity hover:opacity-80 dark:text-[#93c5fd]"
                >
                  {t("admin.settings.processVideoPreview")}
                </a>
              ) : null}
            </div>
          </section>

          <section className="mt-5 border-t border-line/50 pt-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <ShieldAlert
                    className="h-3.5 w-3.5 shrink-0 text-[#2563eb] dark:text-[#93c5fd]"
                    strokeWidth={1.8}
                  />
                  <h3 className="text-[13px] font-semibold tracking-[-0.01em] text-slate-100">
                    {t("admin.settings.smsGuardTitle")}
                  </h3>
                </div>
                <p className="mt-1.5 max-w-xl text-[11px] leading-5 text-slate-400">
                  {t("admin.settings.smsGuardHint")}
                </p>
              </div>
              <Switch
                checked={settings.smsGuard.whitelistEnabled}
                onChange={(next) =>
                  patchSettings({ smsGuard: { whitelistEnabled: next } })
                }
                label={t("admin.settings.smsGuardToggle")}
              />
            </div>

            <div className="mt-3">
              <label className={LABEL_CLASS} htmlFor="admin-sms-whitelist">
                {t("admin.settings.smsWhitelist")}
              </label>
              <Textarea
                id="admin-sms-whitelist"
                value={guardWhitelistText}
                onChange={(event) => {
                  const value = event.target.value;
                  setGuardWhitelistText(value);
                  patchSettings({
                    smsGuard: { whitelist: parsePhoneWhitelist(value) },
                  });
                }}
                minRows={3}
                maxRows={6}
                radius="lg"
                variant="flat"
                aria-label={t("admin.settings.smsWhitelist")}
                classNames={{
                  inputWrapper:
                    "rounded-lg border border-line/60 bg-canvas/60 px-3 py-1 shadow-none data-[hover=true]:bg-canvas/60 group-data-[focus=true]:border-cyan-400/40 group-data-[focus=true]:bg-canvas/60",
                  input:
                    "font-mono text-[12px] leading-5 text-slate-200 placeholder:text-slate-600",
                }}
              />
            </div>
          </section>

          <section className="mt-5 border-t border-line/50 pt-4">
            <div className="flex items-center gap-2">
              <UserRound className="h-3.5 w-3.5 shrink-0 text-[#2563eb] dark:text-[#93c5fd]" />
              <h3 className="text-[13px] font-semibold tracking-[-0.01em] text-slate-100">
                {t("admin.settings.judgeTagsTitle")}
              </h3>
            </div>
            <p className="mt-1 text-[11px] leading-5 text-slate-500">
              {t("admin.settings.judgeTagsHint")}
            </p>
            <div className="mt-3 overflow-x-auto">
              <Table
                aria-label={t("admin.settings.judgeTagsTitle")}
                removeWrapper
                classNames={{
                  table: "min-w-[520px] border-separate border-spacing-0",
                  th: "h-auto rounded-none bg-transparent px-0 pb-2 pr-3 text-start align-middle font-mono text-[9px] font-normal uppercase tracking-[0.12em] text-slate-500 last:pr-0",
                  td: "border-t border-line/50 px-0 py-2 pr-3 align-middle text-[12px] font-normal text-slate-300 last:pr-0",
                  emptyWrapper:
                    "h-auto border-t border-line/50 py-6 text-center text-[12px] text-slate-500",
                }}
              >
                <TableHeader>
                  <TableColumn key="value">
                    {t("admin.settings.judgeTagsIndex")}
                  </TableColumn>
                  <TableColumn key="zh">
                    {t("admin.settings.judgeTagsZh")}
                  </TableColumn>
                  <TableColumn key="en">
                    {t("admin.settings.judgeTagsEn")}
                  </TableColumn>
                  <TableColumn key="actions">
                    <span className="sr-only">
                      {t("admin.settings.judgeTagsDelete")}
                    </span>
                  </TableColumn>
                </TableHeader>
                <TableBody
                  items={settings?.judge.tags ?? []}
                  emptyContent={t("admin.settings.judgeTagsEmpty")}
                >
                  {(tag) => (
                    <TableRow key={tag.value}>
                      <TableCell>
                        <span className="font-mono text-[11px] text-slate-500">
                          {(settings?.judge.tags ?? []).findIndex(
                            (entry) => entry.value === tag.value,
                          ) + 1}
                        </span>
                      </TableCell>
                      <TableCell>
                        <Input
                          value={tag.zh}
                          maxLength={24}
                          onChange={(event) =>
                            updateJudgeTag(tag.value, {
                              zh: event.target.value,
                            })
                          }
                          aria-label={t("admin.settings.judgeTagsZh")}
                          size="sm"
                          radius="lg"
                          variant="flat"
                          classNames={{
                            ...INPUT_CLASSES,
                            inputWrapper: cn(
                              INPUT_CLASSES.inputWrapper,
                              "h-8 min-h-8",
                            ),
                          }}
                        />
                      </TableCell>
                      <TableCell>
                        <Input
                          value={tag.en}
                          maxLength={24}
                          onChange={(event) =>
                            updateJudgeTag(tag.value, {
                              en: event.target.value,
                            })
                          }
                          aria-label={t("admin.settings.judgeTagsEn")}
                          size="sm"
                          radius="lg"
                          variant="flat"
                          classNames={{
                            ...INPUT_CLASSES,
                            inputWrapper: cn(
                              INPUT_CLASSES.inputWrapper,
                              "h-8 min-h-8",
                            ),
                          }}
                        />
                      </TableCell>
                      <TableCell>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          onClick={() => removeJudgeTag(tag.value)}
                          aria-label={t("admin.settings.judgeTagsDelete")}
                          title={t("admin.settings.judgeTagsDelete")}
                          className="h-8 w-8 min-w-8 rounded-md border border-line/60 text-slate-500 hover:text-slate-200"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
            <div className="mt-3">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={addJudgeTag}
                disabled={(settings?.judge.tags.length ?? 0) >= 40}
                className="h-8 rounded-md border border-dashed border-line/60 px-3 text-[11px] text-slate-400 hover:text-slate-200"
              >
                {t("admin.settings.judgeTagsAdd")}
              </Button>
            </div>
          </section>

          <div className="mt-4 flex min-h-[16px] items-center gap-2 font-mono text-[8px] uppercase tracking-[0.14em] text-slate-600">
            {saving ? (
              <>
                <Loader2 className="h-3 w-3 animate-spin" />
                {t("admin.settings.saving")}
              </>
            ) : null}
          </div>
        </CyberCard>
      ) : null}

      <CyberCard className="p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-[14px] font-semibold text-slate-100">
            {t("admin.users.title")}
          </h2>
          <div className="flex items-center gap-2">
            <Input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") void loadUsers(query.trim());
              }}
              placeholder={t("admin.users.search")}
              radius="lg"
              variant="flat"
              classNames={{
                ...INPUT_CLASSES,
                inputWrapper: cn(INPUT_CLASSES.inputWrapper, "h-8 min-h-8 w-56"),
              }}
            />
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => void loadUsers(query.trim())}
              aria-label={t("admin.users.search")}
              className="h-8 w-8 min-w-8 rounded-lg border border-line/60 text-slate-500 hover:text-slate-200"
            >
              <Search className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>

        <div className="mt-4 overflow-x-auto">
          <Table
            aria-label={t("admin.users.title")}
            removeWrapper
            classNames={{
              table: "min-w-[720px] border-separate border-spacing-0",
              th: "h-auto rounded-none bg-transparent px-0 pb-2 pr-3 text-start align-middle font-mono text-[9px] font-normal uppercase tracking-[0.12em] text-slate-500 last:pr-0",
              td: "border-t border-line/50 px-0 py-2.5 pr-3 align-middle text-[12px] font-normal text-slate-300 last:pr-0",
              emptyWrapper:
                "h-auto border-t border-line/50 py-6 text-center text-[12px] text-slate-500",
            }}
          >
            <TableHeader>
              <TableColumn key="phone">{t("admin.users.phone")}</TableColumn>
              <TableColumn key="nickname">
                {t("admin.users.nickname")}
              </TableColumn>
              <TableColumn key="role">{t("admin.users.role")}</TableColumn>
              <TableColumn key="status">{t("admin.users.status")}</TableColumn>
              <TableColumn key="usage">{t("admin.users.usage")}</TableColumn>
              <TableColumn key="lastLogin">
                {t("admin.users.lastLogin")}
              </TableColumn>
              <TableColumn key="actions">
                <span className="sr-only">{t("admin.users.actions")}</span>
              </TableColumn>
            </TableHeader>
            <TableBody items={users} emptyContent={t("admin.users.empty")}>
              {(user) => (
                <TableRow key={user.id}>
                  <TableCell>
                    <div className="flex items-center gap-2.5">
                      <UserAvatar user={user} size="sm" showStatus />
                      <span className="font-mono">{user.phone}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <span className="text-slate-400">
                      {user.nickname?.trim() || "—"}
                    </span>
                  </TableCell>
                  <TableCell>
                    <Badge
                      tone={user.role === "admin" ? "cyan" : "neutral"}
                      size="xs"
                    >
                      {user.role === "admin"
                        ? t("admin.users.roleAdmin")
                        : t("admin.users.roleUser")}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Switch
                      checked={!user.disabled}
                      onChange={(next) => void changeDisabled(user, !next)}
                      disabled={busyUser === user.id || user.id === currentUserId}
                      label={
                        user.disabled
                          ? t("admin.users.enable")
                          : t("admin.users.disable")
                      }
                      compact
                    />
                  </TableCell>
                  <TableCell>
                    <span className="font-mono text-slate-400">
                      {user.usage.files} / {user.usage.reports} /{" "}
                      {user.usage.logs}
                    </span>
                  </TableCell>
                  <TableCell>
                    <span className="font-mono text-[11px] text-slate-500">
                      {formatDate(user.lastLoginAt, locale)}
                    </span>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center justify-end gap-1">
                      <Tooltip
                        content={t("admin.users.content")}
                        placement="top"
                        delay={200}
                        classNames={TOOLTIP_CLASSES}
                      >
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          onClick={() => void openContent(user)}
                          aria-label={t("admin.users.content")}
                          className="h-7 w-7 min-w-7 rounded-md border border-line/60 text-slate-500 hover:text-slate-200"
                        >
                          <FolderOpen className="h-3.5 w-3.5" />
                        </Button>
                      </Tooltip>
                      <Tooltip
                        content={
                          user.role === "admin"
                            ? t("admin.users.demote")
                            : t("admin.users.promote")
                        }
                        placement="top"
                        delay={200}
                        classNames={TOOLTIP_CLASSES}
                      >
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          onClick={() => {
                            if (user.role === "admin") {
                              void changeRole(user, "user");
                            } else {
                              setPendingPromoteUser(user);
                            }
                          }}
                          disabled={
                            busyUser === user.id || user.id === currentUserId
                          }
                          aria-label={
                            user.role === "admin"
                              ? t("admin.users.demote")
                              : t("admin.users.promote")
                          }
                          className="h-7 w-7 min-w-7 rounded-md border border-line/60 text-slate-500 hover:text-slate-200"
                        >
                          {user.role === "admin" ? (
                            <UserRound className="h-3.5 w-3.5" />
                          ) : (
                            <Shield className="h-3.5 w-3.5" />
                          )}
                        </Button>
                      </Tooltip>
                      <Tooltip
                        content={t("admin.users.delete")}
                        placement="top"
                        delay={200}
                        classNames={TOOLTIP_CLASSES}
                      >
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          onClick={() => setPendingDeleteUser(user)}
                          disabled={
                            busyUser === user.id || user.id === currentUserId
                          }
                          aria-label={t("admin.users.delete")}
                          className="h-7 w-7 min-w-7 rounded-md border border-line/60 text-slate-500 hover:text-slate-200"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </Tooltip>
                    </div>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </CyberCard>

      {contentUser ? (
        <Modal
          isOpen
          onOpenChange={(open) => {
            if (!open) closeContent();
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
                  {contentUser.phone}
                  {contentUser.nickname?.trim()
                    ? ` · ${contentUser.nickname.trim()}`
                    : ""}
                </p>
                <p className="mt-0.5 font-mono text-[9px] uppercase tracking-[0.12em] text-slate-500">
                  {t("admin.users.contentTitle")}
                </p>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={closeContent}
                aria-label={t("admin.users.contentClose")}
                className="h-7 w-7 min-w-7 shrink-0 rounded text-slate-500 hover:bg-elevated hover:text-slate-200"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>

            <div className="min-h-0 flex-1 space-y-5 overflow-y-auto p-4">
              {contentLoading ? (
                <div className="grid h-32 place-items-center">
                  <Loader2 className="h-5 w-5 animate-spin text-slate-500" />
                </div>
              ) : contentError ? (
                <p role="alert" className="text-[12px] text-slate-300">
                  {contentError}
                </p>
              ) : (
                <>
                  <AdminContentSection
                    title={t("admin.users.contentFiles")}
                    empty={t("admin.users.contentEmpty")}
                    downloadLabel={t("admin.users.download")}
                    rows={contentFiles.map((file) => ({
                      key: file.id,
                      title: file.title,
                      meta: `${file.domain || "—"} · ${formatDate(file.createdAt, locale)}`,
                      href: `/api/admin/files/${encodeURIComponent(file.id)}/download`,
                    }))}
                  />
                  <AdminContentSection
                    title={t("admin.users.contentReports")}
                    empty={t("admin.users.contentEmpty")}
                    rows={contentReports.map((report) => ({
                      key: report.id,
                      title: report.title,
                      meta: `${report.score} · ${formatDate(report.createdAt, locale)}`,
                    }))}
                  />
                  <AdminContentSection
                    title={t("admin.users.contentLogs")}
                    empty={t("admin.users.contentEmpty")}
                    rows={contentLogs.map((log) => ({
                      key: log.id,
                      title: log.title,
                      meta: `${t("library.messages").replace("{count}", String(log.messageCount))} · ${formatDate(log.createdAt, locale)}`,
                    }))}
                  />
                  <AdminContentSection
                    title={t("admin.users.contentLogins")}
                    empty={t("admin.users.contentEmpty")}
                    rows={contentLogins.map((record) => ({
                      key: String(record.id),
                      title: formatDate(record.loginAt, locale),
                      meta: record.ip || "—",
                    }))}
                  />
                </>
              )}
            </div>
          </ModalContent>
        </Modal>
      ) : null}

      <ConfirmDialog
        open={pendingDeleteUser !== null}
        tone="danger"
        title={t("admin.users.delete")}
        description={t("admin.users.confirmDelete")}
        cancelLabel={t("common.cancel")}
        confirmLabel={t("common.confirmDelete")}
        onCancel={() => setPendingDeleteUser(null)}
        onConfirm={() => {
          if (pendingDeleteUser) void deleteUser(pendingDeleteUser);
        }}
      />

      <ConfirmDialog
        open={pendingPromoteUser !== null}
        title={t("admin.users.promote")}
        description={t("admin.users.confirmPromote")}
        cancelLabel={t("common.cancel")}
        confirmLabel={t("admin.users.promote")}
        onCancel={() => setPendingPromoteUser(null)}
        onConfirm={() => {
          const target = pendingPromoteUser;
          setPendingPromoteUser(null);
          if (target) void changeRole(target, "admin");
        }}
      />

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

function AdminContentSection({
  title,
  empty,
  rows,
  downloadLabel,
}: {
  title: string;
  empty: string;
  downloadLabel?: string;
  rows: Array<{
    key: string;
    title: string;
    meta: string;
    href?: string;
  }>;
}) {
  return (
    <section>
      <h4 className="font-mono text-[9px] uppercase tracking-[0.12em] text-slate-500">
        {title}
      </h4>
      {rows.length === 0 ? (
        <p className="mt-2 text-[11.5px] text-slate-500">{empty}</p>
      ) : (
        <ul className="mt-2 space-y-1.5">
          {rows.map((row) => (
            <li
              key={row.key}
              className="flex items-start justify-between gap-3 border-t border-line/50 pt-1.5"
            >
              <span className="min-w-0 truncate text-[12px] text-slate-300">
                {row.title}
              </span>
              <span className="flex shrink-0 items-center gap-2">
                <span className="font-mono text-[10px] text-slate-500">
                  {row.meta}
                </span>
                {row.href ? (
                  <a
                    href={row.href}
                    download
                    title={downloadLabel}
                    aria-label={downloadLabel}
                    className="inline-flex h-6 shrink-0 items-center gap-1 rounded border border-line/60 px-1.5 font-mono text-[9px] text-slate-500 transition-colors hover:text-slate-200"
                  >
                    <Download className="h-3 w-3" />
                    {downloadLabel}
                  </a>
                ) : null}
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
