"use client";

import { useEffect, useState, type MouseEvent } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import {
  ArrowDownRight,
  ArrowUpRight,
  History,
  Trash2,
  X,
} from "lucide-react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { Badge } from "@/components/ui/Badge";
import { cn } from "@/lib/utils";
import {
  deleteHistoryRecord,
  HISTORY_CHANGED_EVENT,
  loadHistory,
  openHistoryRecord,
  type HistoryRecord,
} from "@/lib/history";

const VERDICT_TONE: Record<HistoryRecord["verdict"], "emerald" | "amber"> = {
  pass: "emerald",
  conditional: "emerald",
  revise: "amber",
};

const TRIGGER_CLASS =
  "flex h-7 items-center gap-1.5 rounded px-2 font-mono text-[9px] uppercase tracking-[0.12em] text-slate-400 transition-colors hover:bg-white/[0.05] hover:text-cyan-200";

function formatDelta(value: number): string {
  if (value > 0) return `+${value}`;
  if (value < 0) return `${value}`;
  return "±0";
}

function deltaClass(value: number): string {
  if (value > 0) return "text-[#2563eb] dark:text-[#93c5fd]";
  if (value < 0) return "text-[#b45309] dark:text-[#fcd34d]";
  return "text-slate-500";
}

function scoreTextClass(score: number): string {
  if (score >= 80) return "text-[#15803d] dark:text-[#86efac]";
  if (score >= 60) return "text-[#2563eb] dark:text-[#93c5fd]";
  return "text-[#b45309] dark:text-[#fcd34d]";
}

export function HistoryLauncher() {
  const { language, dictionary, t } = useLanguage();
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [open, setOpen] = useState(false);
  const [records, setRecords] = useState<HistoryRecord[]>([]);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!open) return;

    setRecords(loadHistory());

    const refresh = () => setRecords(loadHistory());
    window.addEventListener(HISTORY_CHANGED_EVENT, refresh);
    window.addEventListener("storage", refresh);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", handleKeyDown);

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      window.removeEventListener(HISTORY_CHANGED_EVENT, refresh);
      window.removeEventListener("storage", refresh);
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [open]);

  const handleOpenRecord = (id: string) => {
    const record = openHistoryRecord(id);
    if (!record) return;

    setOpen(false);
    router.push("/report");
  };

  const handleDelete = (
    event: MouseEvent<HTMLButtonElement>,
    id: string,
  ) => {
    event.stopPropagation();
    deleteHistoryRecord(id);
    setRecords(loadHistory());
  };

  const latestDelta =
    records.length > 1 ? records[0].score - records[1].score : null;
  const dateFormatter = new Intl.DateTimeFormat(
    language === "cn" ? "zh-CN" : "en-US",
    { dateStyle: "medium", timeStyle: "short" },
  );

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={t("history.trigger")}
        title={t("history.trigger")}
        className={TRIGGER_CLASS}
      >
        <History className="h-3.5 w-3.5" strokeWidth={1.7} />
        <span className="hidden sm:inline">{t("history.trigger")}</span>
      </button>

      {mounted && open
        ? createPortal(
            <div className="print:hidden fixed inset-0 z-50">
              <div
                className="absolute inset-0 bg-slate-950/50 backdrop-blur-[2px]"
                onClick={() => setOpen(false)}
              />

              <aside
                role="dialog"
                aria-modal="true"
                aria-label={t("history.title")}
                className="history-drawer absolute inset-y-0 right-0 flex w-full max-w-[360px] flex-col border-l border-line/70 bg-panel shadow-2xl"
              >
                <header className="flex items-start justify-between gap-3 border-b border-line/60 px-5 py-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="text-[15px] font-semibold text-slate-100">
                        {t("history.title")}
                      </h2>
                      <span className="text-[11px] font-normal text-slate-500">
                        {t("history.countPrefix")}
                        {records.length}
                        {t("history.countSuffix")}
                      </span>
                    </div>
                    <p className="mt-1 text-[11px] text-slate-500">
                      {t("history.description")}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setOpen(false)}
                    aria-label={t("history.close")}
                    className="grid h-7 w-7 shrink-0 place-items-center rounded text-slate-500 transition-colors hover:bg-elevated hover:text-slate-200"
                  >
                    <X className="h-4 w-4" strokeWidth={1.7} />
                  </button>
                </header>

                {latestDelta !== null ? (
                  <div className="flex items-center justify-between border-b border-line/60 px-5 py-2.5">
                    <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-slate-500">
                      {t("history.vsPrevious")}
                    </span>
                    <span
                      className={cn(
                        "flex items-center gap-1 font-mono text-[12px]",
                        deltaClass(latestDelta),
                      )}
                    >
                      {latestDelta > 0 ? (
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      ) : latestDelta < 0 ? (
                        <ArrowDownRight className="h-3.5 w-3.5" />
                      ) : null}
                      {formatDelta(latestDelta)}
                    </span>
                  </div>
                ) : null}

                <div className="flex-1 overflow-y-auto p-3">
                  {records.length === 0 ? (
                    <div className="flex h-full flex-col items-center justify-center px-6 text-center">
                      <History className="h-6 w-6 text-slate-600" />
                      <p className="mt-3 text-[12.5px] text-slate-400">
                        {t("history.empty")}
                      </p>
                      <p className="mt-1 text-[11px] leading-relaxed text-slate-600">
                        {t("history.emptyHint")}
                      </p>
                    </div>
                  ) : (
                    <ul className="space-y-2">
                      {records.map((record, index) => {
                        const delta =
                          index < records.length - 1
                            ? record.score - records[index + 1].score
                            : null;

                        return (
                          <li
                            key={record.id}
                            className="relative rounded-lg border border-line/60 bg-elevated/40 transition-colors hover:border-[#2563eb]/30"
                          >
                            <button
                              type="button"
                              onClick={() => handleOpenRecord(record.id)}
                              aria-label={`${t("history.open")}: ${record.title}`}
                              className="w-full rounded-lg px-3 py-3 pr-11 text-left focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#2563eb]"
                            >
                              <div className="flex items-start justify-between gap-2">
                                <div className="min-w-0">
                                  <p className="truncate text-[12.5px] font-medium text-slate-100">
                                    {record.title}
                                  </p>
                                  <p className="mt-0.5 font-mono text-[10px] text-slate-500">
                                    {dateFormatter.format(
                                      new Date(record.createdAt),
                                    )}
                                  </p>
                                </div>
                                <span
                                  className={cn(
                                    "shrink-0 font-mono text-[13px] font-semibold tabular-nums",
                                    scoreTextClass(record.score),
                                  )}
                                >
                                  {record.score}
                                  <span className="ml-0.5 text-[10px] font-normal text-slate-500">
                                    {t("history.scoreSuffix")}
                                  </span>
                                </span>
                              </div>

                              <div className="mt-2 flex flex-wrap items-center gap-1.5">
                                <Badge tone={VERDICT_TONE[record.verdict]} dot>
                                  {dictionary.verdict[record.verdict].label}
                                </Badge>
                                {delta !== null ? (
                                  <span
                                    className={cn(
                                      "font-mono text-[10px]",
                                      deltaClass(delta),
                                    )}
                                  >
                                    {formatDelta(delta)}
                                  </span>
                                ) : null}
                              </div>
                            </button>

                            <button
                              type="button"
                              onClick={(event) => handleDelete(event, record.id)}
                              aria-label={`${t("history.delete")}: ${record.title}`}
                              className="absolute right-2 top-2 grid h-6 w-6 place-items-center rounded text-slate-500 transition-colors hover:bg-[#b45309]/10 hover:text-[#b45309] dark:hover:text-[#fcd34d]"
                            >
                              <Trash2 className="h-3.5 w-3.5" strokeWidth={1.7} />
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </div>

                <footer className="border-t border-line/60 px-5 py-3">
                  <p className="text-[10px] leading-relaxed text-slate-600">
                    {t("history.footer")}
                  </p>
                </footer>
              </aside>
            </div>,
            document.body,
          )
        : null}
    </>
  );
}
