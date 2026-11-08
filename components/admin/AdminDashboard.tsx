"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Ban,
  FolderOpen,
  Loader2,
  RefreshCw,
  Shield,
  Trash2,
  UserCheck,
  UserRound,
  X,
} from "lucide-react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Switch } from "@/components/ui/Switch";
import { Toast, type ToastNotice, type ToastTone } from "@/components/ui/Toast";
import { UserAvatar } from "@/components/ui/UserAvatar";
import { CyberCard } from "@/components/CyberCard";
import { readApiError } from "@/lib/auth-client";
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

const FIELD_CLASS =
  "h-9 w-full rounded-lg border border-line/60 bg-canvas/60 px-3 text-[12px] text-slate-200 placeholder:text-slate-600 focus:border-cyan-400/40 focus:outline-none";

const LABEL_CLASS =
  "mb-1.5 block font-mono text-[9px] uppercase tracking-[0.12em] text-slate-500";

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
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<
    (ToastNotice & { tone: ToastTone }) | null
  >(null);
  const toastIdRef = useRef(0);
  const [contentUser, setContentUser] = useState<AdminUser | null>(null);
  const [contentLoading, setContentLoading] = useState(false);
  const [contentError, setContentError] = useState<string | null>(null);
  const [contentFiles, setContentFiles] = useState<AdminFile[]>([]);
  const [contentReports, setContentReports] = useState<AdminReport[]>([]);
  const [contentLogs, setContentLogs] = useState<AdminLog[]>([]);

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
        setSettings((settingsPayload as { settings: AdminSettings }).settings);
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
  }) => {
    setSettings((current) =>
      current
        ? {
            ai: { ...current.ai, ...(patch.ai ?? {}) },
            sms: { ...current.sms, ...(patch.sms ?? {}) },
            features: { ...current.features, ...(patch.features ?? {}) },
          }
        : current,
    );
  };

  const saveSettings = async () => {
    if (!settings || saving) return;
    setSaving(true);
    setError(null);
    try {
      const response = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ ai: settings.ai, sms: settings.sms }),
      });

      if (!response.ok) {
        showToast(
          await readApiError(response, t("admin.settings.failed")),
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
      showToast(t("admin.settings.saved"), "success");
    } catch {
      showToast(t("admin.settings.failed"), "error");
    } finally {
      setSaving(false);
    }
  };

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
      setContentFiles(Array.isArray(files) ? (files as AdminFile[]) : []);
      setContentReports(Array.isArray(reports) ? (reports as AdminReport[]) : []);
      setContentLogs(Array.isArray(logs) ? (logs as AdminLog[]) : []);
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
    return (
      <CyberCard className="grid h-64 place-items-center">
        <Loader2 className="h-5 w-5 animate-spin text-slate-500" />
      </CyberCard>
    );
  }

  return (
    <div className="space-y-6">
      {statsCards.length > 0 ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {statsCards.map((card) => (
            <div
              key={card.label}
              className="rounded-xl border border-line/50 bg-panel px-3.5 py-3"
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
                  className="flex items-center justify-between gap-4 rounded-xl border border-line/60 bg-elevated/40 px-4 py-3.5"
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
              <h3 className="font-mono text-[9px] uppercase tracking-[0.14em] text-slate-500">
                {t("admin.settings.aiTitle")}
              </h3>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className={LABEL_CLASS} htmlFor="admin-api-key">
                    {t("admin.settings.apiKey")}
                  </label>
                  <input
                    id="admin-api-key"
                    autoComplete="off"
                    value={settings.ai.apiKey}
                    onChange={(event) =>
                      patchSettings({ ai: { apiKey: event.target.value } })
                    }
                    className={cn(FIELD_CLASS, "font-mono")}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className={LABEL_CLASS} htmlFor="admin-model">
                    {t("admin.settings.model")}
                  </label>
                  <input
                    id="admin-model"
                    value={settings.ai.model}
                    onChange={(event) =>
                      patchSettings({ ai: { model: event.target.value } })
                    }
                    placeholder="deepseek-flash"
                    className={FIELD_CLASS}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className={LABEL_CLASS} htmlFor="admin-base-url">
                    {t("admin.settings.baseUrl")}
                  </label>
                  <input
                    id="admin-base-url"
                    value={settings.ai.baseUrl}
                    onChange={(event) =>
                      patchSettings({ ai: { baseUrl: event.target.value } })
                    }
                    placeholder="https://api.deepseek.com"
                    className={FIELD_CLASS}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS} htmlFor="admin-temperature">
                    {t("admin.settings.temperature")}
                  </label>
                  <input
                    id="admin-temperature"
                    type="number"
                    min={0}
                    max={2}
                    step={0.05}
                    value={settings.ai.temperature}
                    onChange={(event) =>
                      patchSettings({
                        ai: { temperature: Number(event.target.value) },
                      })
                    }
                    className={FIELD_CLASS}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS} htmlFor="admin-max-tokens">
                    {t("admin.settings.maxTokens")}
                  </label>
                  <input
                    id="admin-max-tokens"
                    type="number"
                    min={128}
                    max={8000}
                    step={32}
                    value={settings.ai.maxTokens}
                    onChange={(event) =>
                      patchSettings({
                        ai: { maxTokens: Number(event.target.value) },
                      })
                    }
                    className={FIELD_CLASS}
                  />
                </div>
              </div>
            </section>

            <section>
              <h3 className="font-mono text-[9px] uppercase tracking-[0.14em] text-slate-500">
                {t("admin.settings.smsTitle")}
              </h3>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <div>
                  <label className={LABEL_CLASS} htmlFor="admin-ak-id">
                    {t("admin.settings.accessKeyId")}
                  </label>
                  <input
                    id="admin-ak-id"
                    value={settings.sms.accessKeyId}
                    onChange={(event) =>
                      patchSettings({ sms: { accessKeyId: event.target.value } })
                    }
                    className={FIELD_CLASS}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS} htmlFor="admin-ak-secret">
                    {t("admin.settings.accessKeySecret")}
                  </label>
                  <input
                    id="admin-ak-secret"
                    value={settings.sms.accessKeySecret}
                    onChange={(event) =>
                      patchSettings({
                        sms: { accessKeySecret: event.target.value },
                      })
                    }
                    className={FIELD_CLASS}
                  />
                  {settings.sms.accessKeySecretSet ? (
                    <p className="mt-1 text-[10px] text-slate-600">
                      {t("admin.settings.secretKept")}
                    </p>
                  ) : null}
                </div>
                <div>
                  <label className={LABEL_CLASS} htmlFor="admin-sign-name">
                    {t("admin.settings.signName")}
                  </label>
                  <input
                    id="admin-sign-name"
                    value={settings.sms.signName}
                    onChange={(event) =>
                      patchSettings({ sms: { signName: event.target.value } })
                    }
                    className={FIELD_CLASS}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS} htmlFor="admin-template">
                    {t("admin.settings.templateCode")}
                  </label>
                  <input
                    id="admin-template"
                    value={settings.sms.templateCode}
                    onChange={(event) =>
                      patchSettings({
                        sms: { templateCode: event.target.value },
                      })
                    }
                    placeholder="100001"
                    className={FIELD_CLASS}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className={LABEL_CLASS} htmlFor="admin-template-param">
                    {t("admin.settings.templateParam")}
                  </label>
                  <input
                    id="admin-template-param"
                    value={settings.sms.templateParam}
                    onChange={(event) =>
                      patchSettings({
                        sms: { templateParam: event.target.value },
                      })
                    }
                    placeholder='{"code":"##code##","min":"5"}'
                    className={cn(FIELD_CLASS, "font-mono")}
                  />
                </div>
              </div>
            </section>
          </div>

          <div className="mt-5 border-t border-line/60 pt-4">
            <Button
              type="button"
              size="sm"
              onClick={() => void saveSettings()}
              disabled={saving}
            >
              {saving ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : null}
              {saving
                ? t("admin.settings.saving")
                : t("admin.settings.save")}
            </Button>
          </div>
        </CyberCard>
      ) : null}

      <CyberCard className="p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-[14px] font-semibold text-slate-100">
            {t("admin.users.title")}
          </h2>
          <div className="flex items-center gap-2">
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") void loadUsers(query.trim());
              }}
              placeholder={t("admin.users.search")}
              className={cn(FIELD_CLASS, "h-8 w-56")}
            />
            <button
              type="button"
              onClick={() => void loadUsers(query.trim())}
              aria-label={t("admin.users.search")}
              className="grid h-8 w-8 place-items-center rounded-lg border border-line/60 text-slate-500 transition-colors hover:text-slate-200"
            >
              <RefreshCw className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[720px] border-separate border-spacing-0">
            <thead>
              <tr className="text-left font-mono text-[9px] uppercase tracking-[0.12em] text-slate-500">
                <th className="pb-2 pr-3 font-normal">
                  {t("admin.users.phone")}
                </th>
                <th className="pb-2 pr-3 font-normal">
                  {t("admin.users.nickname")}
                </th>
                <th className="pb-2 pr-3 font-normal">{t("admin.users.role")}</th>
                <th className="pb-2 pr-3 font-normal">
                  {t("admin.users.status")}
                </th>
                <th className="pb-2 pr-3 font-normal">
                  {t("admin.users.usage")}
                </th>
                <th className="pb-2 pr-3 font-normal">
                  {t("admin.users.lastLogin")}
                </th>
                <th className="pb-2 font-normal" />
              </tr>
            </thead>
            <tbody>
              {users.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="border-t border-line/50 py-6 text-center text-[12px] text-slate-500"
                  >
                    {t("admin.users.empty")}
                  </td>
                </tr>
              ) : (
                users.map((user) => (
                  <tr key={user.id} className="text-[12px] text-slate-300">
                    <td className="border-t border-line/50 py-2.5 pr-3">
                      <div className="flex items-center gap-2.5">
                        <UserAvatar user={user} size="sm" showStatus />
                        <span className="font-mono">+86 {user.phone}</span>
                      </div>
                    </td>
                    <td className="border-t border-line/50 py-2.5 pr-3 text-slate-400">
                      {user.nickname?.trim() || "—"}
                    </td>
                    <td className="border-t border-line/50 py-2.5 pr-3">
                      <Badge
                        tone={user.role === "admin" ? "cyan" : "neutral"}
                        size="xs"
                      >
                        {user.role === "admin"
                          ? t("admin.users.roleAdmin")
                          : t("admin.users.roleUser")}
                      </Badge>
                    </td>
                    <td className="border-t border-line/50 py-2.5 pr-3">
                      <Badge
                        size="xs"
                        className={cn(
                          user.disabled
                            ? "bg-[#fff1f2] text-[#e11d48] dark:bg-[#4c0519]/40 dark:text-[#fb7185]"
                            : "bg-[#ecfdf5] text-[#059669] dark:bg-[#022c22]/40 dark:text-[#34d399]",
                        )}
                      >
                        {user.disabled
                          ? t("admin.users.disabled")
                          : t("admin.users.active")}
                      </Badge>
                    </td>
                    <td className="border-t border-line/50 py-2.5 pr-3 font-mono text-slate-400">
                      {user.usage.files} / {user.usage.reports} / {user.usage.logs}
                    </td>
                    <td className="border-t border-line/50 py-2.5 pr-3 font-mono text-[11px] text-slate-500">
                      {formatDate(user.lastLoginAt, locale)}
                    </td>
                    <td className="border-t border-line/50 py-2.5">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => void openContent(user)}
                          title={t("admin.users.content")}
                          aria-label={t("admin.users.content")}
                          className="grid h-7 w-7 place-items-center rounded-md border border-line/60 text-slate-500 transition-colors hover:text-slate-200"
                        >
                          <FolderOpen className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            void changeRole(
                              user,
                              user.role === "admin" ? "user" : "admin",
                            )
                          }
                          disabled={busyUser === user.id || user.id === currentUserId}
                          title={
                            user.role === "admin"
                              ? t("admin.users.demote")
                              : t("admin.users.promote")
                          }
                          aria-label={
                            user.role === "admin"
                              ? t("admin.users.demote")
                              : t("admin.users.promote")
                          }
                          className="grid h-7 w-7 place-items-center rounded-md border border-line/60 text-slate-500 transition-colors hover:text-slate-200 disabled:cursor-not-allowed disabled:opacity-30"
                        >
                          {user.role === "admin" ? (
                            <UserRound className="h-3.5 w-3.5" />
                          ) : (
                            <Shield className="h-3.5 w-3.5" />
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            void changeDisabled(user, !user.disabled)
                          }
                          disabled={busyUser === user.id || user.id === currentUserId}
                          title={
                            user.disabled
                              ? t("admin.users.enable")
                              : t("admin.users.disable")
                          }
                          aria-label={
                            user.disabled
                              ? t("admin.users.enable")
                              : t("admin.users.disable")
                          }
                          className={cn(
                            "grid h-7 w-7 place-items-center rounded-md border border-line/60 transition-colors disabled:cursor-not-allowed disabled:opacity-30",
                            user.disabled
                              ? "text-[#059669] hover:text-[#047857] dark:text-[#34d399]"
                              : "text-slate-500 hover:text-[#e11d48] dark:hover:text-[#fb7185]",
                          )}
                        >
                          {user.disabled ? (
                            <UserCheck className="h-3.5 w-3.5" />
                          ) : (
                            <Ban className="h-3.5 w-3.5" />
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => setPendingDeleteUser(user)}
                          disabled={busyUser === user.id || user.id === currentUserId}
                          title={t("admin.users.delete")}
                          aria-label={t("admin.users.delete")}
                          className="grid h-7 w-7 place-items-center rounded-md border border-line/60 text-slate-500 transition-colors hover:text-[#b45309] dark:hover:text-[#fcd34d] disabled:cursor-not-allowed disabled:opacity-30"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </CyberCard>

      {contentUser ? (
        <div className="fixed inset-0 z-50 grid place-items-center px-4 py-6">
          <div
            className="absolute inset-0 bg-[#0b1220]/60 backdrop-blur-[2px]"
            onClick={closeContent}
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-label={t("admin.users.contentTitle")}
            className="relative flex max-h-[80vh] w-full max-w-2xl flex-col overflow-hidden rounded-xl border border-line/70 bg-panel shadow-lg"
          >
            <div className="flex items-center justify-between gap-3 border-b border-line/60 px-4 py-3">
              <div className="min-w-0">
                <p className="truncate text-[13px] font-semibold text-slate-100">
                  +86 {contentUser.phone}
                  {contentUser.nickname?.trim()
                    ? ` · ${contentUser.nickname.trim()}`
                    : ""}
                </p>
                <p className="mt-0.5 font-mono text-[9px] uppercase tracking-[0.12em] text-slate-500">
                  {t("admin.users.contentTitle")}
                </p>
              </div>
              <button
                type="button"
                onClick={closeContent}
                aria-label={t("admin.users.contentClose")}
                className="grid h-7 w-7 shrink-0 place-items-center rounded text-slate-500 transition-colors hover:bg-elevated hover:text-slate-200"
              >
                <X className="h-4 w-4" />
              </button>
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
                    rows={contentFiles.map((file) => ({
                      key: file.id,
                      title: file.title,
                      meta: `${file.domain || "—"} · ${formatDate(file.createdAt, locale)}`,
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
                </>
              )}
            </div>
          </div>
        </div>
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
}: {
  title: string;
  empty: string;
  rows: Array<{ key: string; title: string; meta: string }>;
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
              <span className="shrink-0 font-mono text-[10px] text-slate-500">
                {row.meta}
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
