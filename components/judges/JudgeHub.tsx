"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  LockKeyhole,
  Search,
  Sparkles,
  Tag,
  Users,
} from "lucide-react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { Chip, Input, Pagination, Tab, Tabs } from "@heroui/react";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Toast, type ToastNotice, type ToastTone } from "@/components/ui/Toast";
import { JudgeCard } from "@/components/judges/JudgeCard";
import { JudgeEditor } from "@/components/judges/JudgeEditor";
import { JudgeLoginGate } from "@/components/judges/JudgeLoginGate";
import { CardGridSkeleton } from "@/components/ui/PageSkeleton";
import {
  AUTH_CHANGED_EVENT,
  fetchAuthState,
  readApiError,
} from "@/lib/auth-client";
import {
  fetchJudge,
  JUDGE_CREATE_EVENT,
  loadSelectedJudges,
  saveSelectedJudges,
} from "@/lib/judges-client";
import {
  DEFAULT_JUDGE_TAG_OPTIONS,
  judgeName,
  judgeTagDisplayLabel,
  type JudgeTagOption,
} from "@/lib/judges";
import { MAX_DEFENSE_JUDGES } from "@/lib/judge-constants";
import { cn } from "@/lib/utils";
import type {
  AuthState,
  JudgeProfile,
} from "@/types";

type HubTab = "system" | "mine" | "plaza";

const PAGE_SIZE = 6;

export function JudgeHub() {
  const { t, language } = useLanguage();
  const [authState, setAuthState] = useState<AuthState | null>(null);
  const [system, setSystem] = useState<JudgeProfile[]>([]);
  const [mine, setMine] = useState<JudgeProfile[]>([]);
  const [plaza, setPlaza] = useState<JudgeProfile[]>([]);
  const [tab, setTab] = useState<HubTab>("system");
  const [page, setPage] = useState(1);
  const [query, setQuery] = useState("");
  const [tagFilter, setTagFilter] = useState<string>("all");
  const [availableTags, setAvailableTags] = useState<readonly JudgeTagOption[]>(
    DEFAULT_JUDGE_TAG_OPTIONS,
  );
  const [selectedJudges, setSelectedJudges] = useState<JudgeProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [plazaLoading, setPlazaLoading] = useState(false);
  const [gateOpen, setGateOpen] = useState(false);
  const [editor, setEditor] = useState<{
    mode: "create" | "edit";
    judge: JudgeProfile | null;
  } | null>(null);
  const [importingId, setImportingId] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<JudgeProfile | null>(null);
  const [toast, setToast] = useState<
    (ToastNotice & { tone: ToastTone }) | null
  >(null);
  const createActionRef = useRef<() => void>(() => {});

  const authenticated = Boolean(authState?.authenticated);
  const isGuest = !authenticated;
  const authResolved = authState !== null;
  const currentUser = authState?.user ?? null;

  const notify = (message: string, tone: ToastTone) => {
    setToast({ id: Date.now(), message, tone });
  };

  useEffect(() => {
    let active = true;
    const loadAuth = () => {
      void fetchAuthState().then((next) => {
        if (active) setAuthState(next);
      });
    };

    loadAuth();
    window.addEventListener(AUTH_CHANGED_EVENT, loadAuth);
    return () => {
      active = false;
      window.removeEventListener(AUTH_CHANGED_EVENT, loadAuth);
    };
  }, []);

  useEffect(() => {
    let active = true;
    void fetch("/api/judge-tags", { cache: "no-store" })
      .then(async (response) => (response.ok ? await response.json() : null))
      .then((payload: unknown) => {
        if (!active || typeof payload !== "object" || payload === null) return;
        const tags = (payload as { tags?: unknown }).tags;
        if (!Array.isArray(tags)) return;
        setAvailableTags(
          tags
            .filter(
              (tag): tag is Record<string, unknown> =>
                typeof tag === "object" && tag !== null,
            )
            .map((tag) => ({
              value: typeof tag.value === "string" ? tag.value : "",
              zh: typeof tag.zh === "string" ? tag.zh : "",
              en: typeof tag.en === "string" ? tag.en : "",
            }))
            .filter((tag) => tag.value),
        );
      })
      .catch(() => undefined);

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const stored = loadSelectedJudges();
    if (stored.length === 0) return;

    setSelectedJudges(stored);
    void Promise.all(stored.map((judge) => fetchJudge(judge.id))).then(
      (fresh) => {
        const valid = fresh.filter(
          (judge): judge is JudgeProfile => judge !== null,
        );
        setSelectedJudges(valid);
        saveSelectedJudges(valid);
      },
    );
  }, []);

  useEffect(() => {
    let active = true;
    setLoading(true);
    void fetch("/api/judges", { cache: "no-store", credentials: "same-origin" })
      .then(async (response) => {
        if (!response.ok) {
          if (active) notify(t("judges.errors.loadFailed"), "error");
          return;
        }
        const payload: unknown = await response.json();
        if (!active || typeof payload !== "object" || payload === null) return;
        const nextSystem = (payload as { system?: unknown }).system;
        const nextMine = (payload as { mine?: unknown }).mine;
        setSystem(Array.isArray(nextSystem) ? (nextSystem as JudgeProfile[]) : []);
        setMine(Array.isArray(nextMine) ? (nextMine as JudgeProfile[]) : []);
      })
      .catch(() => {
        if (active) notify(t("judges.errors.loadFailed"), "error");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authenticated]);

  useEffect(() => {
    if (!authenticated) {
      setPlaza([]);
      return;
    }

    let active = true;
    setPlazaLoading(true);
    void fetch("/api/judges/plaza", {
      cache: "no-store",
      credentials: "same-origin",
    })
      .then(async (response) => {
        if (!response.ok) {
          if (active) notify(t("judges.errors.loadFailed"), "error");
          return;
        }
        const payload: unknown = await response.json();
        if (!active || typeof payload !== "object" || payload === null) return;
        const judges = (payload as { judges?: unknown }).judges;
        setPlaza(Array.isArray(judges) ? (judges as JudgeProfile[]) : []);
      })
      .catch(() => {
        if (active) notify(t("judges.errors.loadFailed"), "error");
      })
      .finally(() => {
        if (active) setPlazaLoading(false);
      });

    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authenticated]);

  useEffect(() => {
    if (isGuest && tab !== "system") setTab("system");
  }, [isGuest, tab]);

  useEffect(() => {
    if (!authState || authState.authenticated) return;
    const allowed = selectedJudges.filter((judge) => judge.isSystem);
    if (allowed.length !== selectedJudges.length) {
      setSelectedJudges(allowed);
      saveSelectedJudges(allowed);
    }
  }, [authState, selectedJudges]);

  useEffect(() => {
    setPage(1);
  }, [tab, query, tagFilter, authenticated]);

  const requireLogin = () => {
    setGateOpen(true);
    notify(t("judges.hub.guestToast"), "warning");
  };

  createActionRef.current = () => {
    if (isGuest) {
      setGateOpen(true);
      return;
    }
    setEditor({ mode: "create", judge: null });
  };

  useEffect(() => {
    const handler = () => createActionRef.current();
    window.addEventListener(JUDGE_CREATE_EVENT, handler);
    return () => window.removeEventListener(JUDGE_CREATE_EVENT, handler);
  }, []);

  const handleTab = (next: HubTab) => {
    if (isGuest && next !== "system") {
      notify(t("judges.hub.guestToast"), "warning");
      return;
    }
    setTab(next);
  };

  const handleSelect = (judge: JudgeProfile) => {
    if (isGuest && !judge.isSystem) {
      requireLogin();
      return;
    }

    const active = selectedJudges.some((entry) => entry.id === judge.id);
    if (!active && selectedJudges.length >= MAX_DEFENSE_JUDGES) {
      notify(
        t("judges.squad.limit").replace(
          "{count}",
          String(MAX_DEFENSE_JUDGES),
        ),
        "warning",
      );
      return;
    }

    const next = active
      ? selectedJudges.filter((entry) => entry.id !== judge.id)
      : [...selectedJudges, judge];

    setSelectedJudges(next);
    saveSelectedJudges(next);
    notify(
      (active
        ? t("judges.hub.removedToast")
        : t("judges.hub.selectedToast")
      ).replace("{name}", judgeName(judge, language)),
      active ? "warning" : "success",
    );
  };

  const handleImport = async (judge: JudgeProfile) => {
    if (isGuest) {
      requireLogin();
      return;
    }

    setImportingId(judge.id);
    try {
      const response = await fetch(
        `/api/judges/${encodeURIComponent(judge.id)}/import`,
        { method: "POST", credentials: "same-origin" },
      );
      if (!response.ok) {
        notify(
          await readApiError(response, t("judges.errors.importFailed")),
          "error",
        );
        return;
      }
      const payload: unknown = await response.json();
      const imported =
        typeof payload === "object" && payload !== null
          ? (payload as { judge?: JudgeProfile }).judge
          : undefined;
      if (!imported) {
        notify(t("judges.errors.importFailed"), "error");
        return;
      }
      setMine((current) => [
        imported,
        ...current.filter((entry) => entry.id !== imported.id),
      ]);
      notify(t("judges.hub.imported"), "success");
    } catch {
      notify(t("judges.errors.importFailed"), "error");
    } finally {
      setImportingId(null);
    }
  };

  const handleDelete = async (judge: JudgeProfile) => {
    setPendingDelete(null);

    try {
      const response = await fetch(`/api/judges/${judge.id}`, {
        method: "DELETE",
        credentials: "same-origin",
      });
      if (!response.ok) {
        notify(
          await readApiError(response, t("judges.errors.deleteFailed")),
          "error",
        );
        return;
      }
      setMine((current) => current.filter((entry) => entry.id !== judge.id));
      setSelectedJudges((current) => {
        const next = current.filter((entry) => entry.id !== judge.id);
        if (next.length !== current.length) saveSelectedJudges(next);
        return next;
      });
    } catch {
      notify(t("judges.errors.deleteFailed"), "error");
    }
  };

  const filteredPlaza = useMemo(() => {
    const q = query.trim().toLowerCase();
    return plaza.filter((judge) => {
      if (tagFilter !== "all" && !judge.tags.includes(tagFilter)) return false;
      if (!q) return true;
      const name = judgeName(judge, language).toLowerCase();
      return (
        name.includes(q) ||
        judge.bio.toLowerCase().includes(q) ||
        judge.tags.some((tag) =>
          judgeTagDisplayLabel(
            tag,
            availableTags,
            language,
            t,
          ).toLowerCase().includes(q),
        )
      );
    });
  }, [plaza, query, tagFilter, language, t, availableTags]);

  const visibleJudges =
    tab === "system" ? system : tab === "mine" ? mine : filteredPlaza;

  const totalPages = Math.max(1, Math.ceil(visibleJudges.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pagedJudges = visibleJudges.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );

  return (
    <div className="space-y-5">
      <section className="space-y-3">
        <div className="overflow-hidden rounded-xl border border-line/50 bg-panel/80 backdrop-blur-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.055] px-4 py-3">
          <Tabs
            aria-label={`${t("judges.hub.tabs.system")} / ${t("judges.hub.tabs.mine")} / ${t("judges.hub.tabs.plaza")}`}
            color="primary"
            variant="underlined"
            selectedKey={tab}
            onSelectionChange={(key) => handleTab(key as HubTab)}
            classNames={{ panel: "hidden" }}
          >
            {(
              [
                ["system", "judges.hub.tabs.system"],
                ["mine", "judges.hub.tabs.mine"],
                ["plaza", "judges.hub.tabs.plaza"],
              ] as const
            ).map(([key, labelKey]) => {
              const locked = isGuest && key !== "system";
              return (
                <Tab
                  key={key}
                  title={
                    <span
                      className={cn(
                        "flex items-center gap-1.5",
                        locked && "opacity-45",
                      )}
                      title={
                        locked ? t("judges.hub.lockedTab") : undefined
                      }
                    >
                      {locked ? <LockKeyhole className="h-3 w-3" /> : null}
                      {t(labelKey)}
                      {key === "system" && system.length > 0 ? (
                        <span className="rounded-full bg-elevated px-1.5 py-0.5 font-mono text-[7px] tracking-normal text-slate-500">
                          {system.length}
                        </span>
                      ) : null}
                    </span>
                  }
                />
              );
            })}
          </Tabs>

          {tab === "plaza" ? (
            <div className="flex items-center gap-2">
              <Input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={t("judges.hub.searchPlaceholder")}
                radius="md"
                variant="flat"
                size="sm"
                className="w-40"
                startContent={
                  <Search className="h-3.5 w-3.5 shrink-0 text-slate-500" />
                }
                classNames={{
                  inputWrapper:
                    "h-8 min-h-8 rounded-md border border-line/60 bg-canvas/60 px-2.5 shadow-none data-[hover=true]:bg-canvas/60 group-data-[focus=true]:border-cyan-400/40 group-data-[focus=true]:bg-canvas/60",
                  input:
                    "text-[11px] text-slate-200 placeholder:text-slate-600",
                }}
              />
            </div>
          ) : null}
        </div>

        {tab === "plaza" ? (
          <div className="flex flex-wrap items-center gap-1.5 border-b border-white/[0.05] px-4 py-2.5">
            <Chip
              as="button"
              type="button"
              onClick={() => setTagFilter("all")}
              variant={tagFilter === "all" ? "solid" : "bordered"}
              color={tagFilter === "all" ? "primary" : "default"}
              size="sm"
              radius="full"
              aria-pressed={tagFilter === "all"}
              classNames={{
                base: "h-5 cursor-pointer focus-visible:outline-none",
                content: "gap-0.5 px-1 text-[10px] [&_svg]:h-2.5 [&_svg]:w-2.5",
              }}
            >
              <span className="flex items-center gap-1">
                <Sparkles className="h-3 w-3 shrink-0" />
                {t("judges.hub.allTags")}
              </span>
            </Chip>
            {availableTags.map((tag) => (
              <Chip
                key={tag.value}
                as="button"
                type="button"
                onClick={() => setTagFilter(tag.value)}
                variant={tagFilter === tag.value ? "solid" : "bordered"}
                color={tagFilter === tag.value ? "primary" : "default"}
                size="sm"
                radius="full"
                aria-pressed={tagFilter === tag.value}
                classNames={{
                  base: "h-5 cursor-pointer focus-visible:outline-none",
                  content:
                    "gap-0.5 px-1 text-[10px] [&_svg]:h-2.5 [&_svg]:w-2.5",
                }}
              >
                <span className="flex items-center gap-1">
                  <Tag className="h-3 w-3 shrink-0" />
                  {judgeTagDisplayLabel(tag.value, availableTags, language, t)}
                </span>
              </Chip>
            ))}
          </div>
        ) : null}

        {isGuest && authResolved ? (
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.055] bg-[#2563eb]/[0.04] px-4 py-2.5">
            <p className="flex items-center gap-2 text-[10.5px] text-slate-500">
              <LockKeyhole className="h-3 w-3 shrink-0 text-[#2563eb] dark:text-[#93c5fd]" />
              {t("judges.hub.guestToast")}
            </p>
            <Link
              href="/login?next=/judges"
              className="shrink-0 font-mono text-[9px] uppercase tracking-[0.12em] text-[#2563eb] transition-opacity hover:opacity-80 dark:text-[#93c5fd]"
            >
              {t("judges.hub.loginAction")} →
            </Link>
          </div>
        ) : null}
        </div>

        <div className="pt-1">
          {loading ? (
            <CardGridSkeleton count={5} />
          ) : tab === "plaza" && plazaLoading ? (
            <CardGridSkeleton count={6} />
          ) : visibleJudges.length === 0 ? (
            <div className="grid h-40 place-items-center text-center">
              <div>
                <Users className="mx-auto h-6 w-6 text-slate-600" />
                <p className="mt-2 text-[12px] text-slate-500">
                  {tab === "mine"
                    ? t("judges.hub.emptyMine")
                    : tab === "plaza"
                      ? query || tagFilter !== "all"
                        ? t("judges.hub.noResults")
                        : t("judges.hub.emptyPlaza")
                      : t("judges.hub.noResults")}
                </p>
              </div>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {pagedJudges.map((judge) => (
                <JudgeCard
                  key={judge.id}
                  judge={judge}
                  mode={tab}
                  selected={selectedJudges.some(
                    (entry) => entry.id === judge.id,
                  )}
                  locked={isGuest && !judge.isSystem}
                  canEdit={Boolean(
                    currentUser && judge.creatorId === currentUser.id,
                  )}
                  importing={importingId === judge.id}
                  tagOptions={availableTags}
                  onSelect={() => handleSelect(judge)}
                  onEdit={() =>
                    setEditor({ mode: "edit", judge })
                  }
                  onDelete={() => setPendingDelete(judge)}
                  onImport={() => void handleImport(judge)}
                />
              ))}
            </div>
          )}
        </div>

        {!loading &&
        !(tab === "plaza" && plazaLoading) &&
        visibleJudges.length > 0 ? (
          <div className="flex justify-end px-1">
            <Pagination
              aria-label={t("judges.hub.pageOf")
                .replace("{page}", String(currentPage))
                .replace("{total}", String(totalPages))}
              total={totalPages}
              page={currentPage}
              onChange={setPage}
              size="sm"
              color="primary"
              showControls
              classNames={{ wrapper: "gap-1" }}
            />
          </div>
        ) : null}
      </section>

      <div className="!mt-2 flex items-center justify-between px-1">
        <p className="flex items-center gap-2 font-mono text-[8px] uppercase tracking-[0.16em] text-slate-700">
          <Sparkles className="h-3 w-3 text-[#2563eb]/50" />
          {t("judges.hub.note")}
        </p>
      </div>

      <JudgeLoginGate open={gateOpen} onClose={() => setGateOpen(false)} />

      {editor ? (
        <JudgeEditor
          key={`${editor.mode}-${editor.judge?.id ?? "new"}`}
          mode={editor.mode}
          judge={editor.judge}
          currentUser={currentUser}
          availableTags={availableTags}
          onClose={() => setEditor(null)}
          onSaved={(saved) => {
            setMine((current) => [
              saved,
              ...current.filter((entry) => entry.id !== saved.id),
            ]);
            setSelectedJudges((current) => {
              if (!current.some((entry) => entry.id === saved.id)) {
                return current;
              }
              const next = current.map((entry) =>
                entry.id === saved.id ? saved : entry,
              );
              saveSelectedJudges(next);
              return next;
            });
          }}
        />
      ) : null}

      <ConfirmDialog
        open={pendingDelete !== null}
        tone="danger"
        title={t("judges.hub.delete")}
        description={t("judges.hub.deleteConfirm")}
        cancelLabel={t("common.cancel")}
        confirmLabel={t("common.confirmDelete")}
        onCancel={() => setPendingDelete(null)}
        onConfirm={() => {
          if (pendingDelete) void handleDelete(pendingDelete);
        }}
      />

      {toast ? (
        <div className="fixed bottom-5 right-5 z-[80] w-[min(92vw,22rem)]">
          <Toast
            notice={toast}
            tone={toast.tone}
            closeLabel={t("common.dismissNotice")}
            onClose={() => setToast(null)}
          />
        </div>
      ) : null}
    </div>
  );
}
