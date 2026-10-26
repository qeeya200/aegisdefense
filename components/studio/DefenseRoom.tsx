"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  FileBarChart2,
  FileText,
  Loader2,
  LockKeyhole,
  Radio,
  RotateCcw,
  Terminal,
} from "lucide-react";
import { CyberCard } from "@/components/CyberCard";
import { Badge } from "@/components/ui/Badge";
import { buttonVariants } from "@/components/ui/Button";
import { consumeDefenseStream, DefenseStreamError } from "@/lib/defense-stream";
import {
  getPersonaProfile,
  nextPersonaId,
} from "@/lib/personas";
import { loadProject } from "@/lib/session";
import { persistDefenseReport } from "@/lib/report-session";
import { createId } from "@/lib/utils";
import type {
  DefenseChatMessage,
  DefenseProject,
  DefenseProjectContext,
  DefenseReport,
  DefenseRoomMessage,
  DefenseRoomPhase,
  LeadAgentSelection,
  MentorPersonaId,
  MentorPersonaProfile,
} from "@/types";
import { DefenseComposer } from "./DefenseComposer";
import {
  DefenseReportDialog,
  type ReportStatus,
} from "./DefenseReportDialog";
import { DefenseTranscript } from "./DefenseTranscript";
import { DossierRail } from "./DossierRail";
import { PersonaPanel } from "./PersonaPanel";

const STATUS_BADGES: Record<
  DefenseRoomPhase,
  { tone: "neutral" | "amber" | "emerald" | "cyan" | "magenta"; label: string; pulse: boolean }
> = {
  staged: { tone: "neutral", label: "Session staged", pulse: false },
  thinking: { tone: "amber", label: "Formulating", pulse: true },
  streaming: { tone: "emerald", label: "Transmitting", pulse: true },
  awaiting: { tone: "cyan", label: "Awaiting reply", pulse: false },
  error: { tone: "magenta", label: "Link unstable", pulse: true },
};

function toProjectContext(project: DefenseProject): DefenseProjectContext {
  return {
    title: project.profile.title,
    domain: project.profile.domain,
    abstract: project.profile.abstract,
    techStack: project.profile.techStack,
    innovations: project.profile.innovations,
    documentExcerpt: project.document.content.slice(0, 9_000),
  };
}

function toChatHistory(items: DefenseRoomMessage[]): DefenseChatMessage[] {
  return items
    .filter((message) => message.content.trim().length > 0 && !message.failed)
    .map((message) => {
      const entry: DefenseChatMessage = {
        role: message.role,
        content: message.content,
      };
      if (message.agentId) entry.agentId = message.agentId;
      return entry;
    });
}

async function readReportFailure(response: Response): Promise<string> {
  try {
    const payload: unknown = await response.json();
    if (
      typeof payload === "object" &&
      payload !== null &&
      "error" in payload &&
      typeof (payload as { error?: unknown }).error === "object" &&
      (payload as { error?: { message?: unknown } }).error !== null
    ) {
      const message = (payload as { error?: { message?: unknown } }).error
        ?.message;
      if (typeof message === "string" && message.trim()) return message;
    }
  } catch {
    // The compiler answered without structured JSON; use the fallback below.
  }
  return "The report compiler could not seal a verdict. Retry the compilation.";
}

export function DefenseRoom() {
  const [project, setProject] = useState<DefenseProject | null | undefined>(
    undefined,
  );
  const [messages, setMessages] = useState<DefenseRoomMessage[]>([]);
  const [phase, setPhase] = useState<DefenseRoomPhase>("staged");
  const [activeAgent, setActiveAgent] =
    useState<MentorPersonaProfile | null>(null);
  const [leadSelection, setLeadSelection] =
    useState<LeadAgentSelection>("auto");
  const [turn, setTurn] = useState(1);
  const [model, setModel] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const [reportOpen, setReportOpen] = useState(false);
  const [reportStatus, setReportStatus] = useState<ReportStatus>("idle");
  const [report, setReport] = useState<DefenseReport | null>(null);
  const [reportError, setReportError] = useState<string | null>(null);

  const messagesRef = useRef<DefenseRoomMessage[]>([]);
  const abortRef = useRef<AbortController | null>(null);
  const reportAbortRef = useRef<AbortController | null>(null);
  const runIdRef = useRef(0);
  const lastHistoryRef = useRef<DefenseChatMessage[]>([]);

  useEffect(() => {
    setProject(loadProject());
    return () => {
      runIdRef.current += 1;
      abortRef.current?.abort();
      reportAbortRef.current?.abort();
    };
  }, []);

  const commitMessages = useCallback(
    (updater: (previous: DefenseRoomMessage[]) => DefenseRoomMessage[]) => {
      setMessages((previous) => {
        const next = updater(previous);
        messagesRef.current = next;
        return next;
      });
    },
    [],
  );

  const busy = phase === "thinking" || phase === "streaming";

  const runTurn = useCallback(
    async (history: DefenseChatMessage[]) => {
      if (!project || abortRef.current) return;

      const controller = new AbortController();
      const runId = ++runIdRef.current;
      const isCurrent = () => runIdRef.current === runId;

      abortRef.current = controller;
      lastHistoryRef.current = history;
      setError(null);
      setPhase("thinking");

      const assistantTurns = history.filter(
        (message) => message.role === "assistant",
      ).length;
      const expectedAgent =
        leadSelection === "auto"
          ? getPersonaProfile(nextPersonaId(assistantTurns))
          : getPersonaProfile(leadSelection);

      setActiveAgent(expectedAgent);
      setTurn(assistantTurns + 1);

      const context = toProjectContext(project);

      let agentForTurn = expectedAgent;
      let streamingId: string | null = null;
      let failedLocally = false;
      let doneReceived = false;

      const markStreamingState = (patch: Partial<DefenseRoomMessage>) => {
        if (!streamingId) return;
        const id = streamingId;
        commitMessages((previous) =>
          previous.map((message) =>
            message.id === id ? { ...message, ...patch } : message,
          ),
        );
      };

      try {
        const response = await fetch("/api/defense", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            project: context,
            messages: history,
            leadAgentId: leadSelection,
          }),
          signal: controller.signal,
        });

        await consumeDefenseStream(response, (event) => {
          if (!isCurrent()) return;

          if (event.type === "meta") {
            agentForTurn = event.agent;
            setActiveAgent(event.agent);
            setModel(event.model);
            setTurn(event.turn);
            return;
          }

          if (event.type === "delta") {
            if (!streamingId) {
              const id = createId("msg");
              streamingId = id;
              const agentId = agentForTurn.id;
              commitMessages((previous) => [
                ...previous,
                {
                  id,
                  role: "assistant",
                  agentId,
                  content: event.text,
                  streaming: true,
                },
              ]);
            } else {
              const id = streamingId;
              commitMessages((previous) =>
                previous.map((message) =>
                  message.id === id
                    ? { ...message, content: message.content + event.text }
                    : message,
                ),
              );
            }
            setPhase("streaming");
            return;
          }

          if (event.type === "done") {
            doneReceived = true;
            markStreamingState({ streaming: false });
            setPhase("awaiting");
            return;
          }

          if (event.type === "error") {
            failedLocally = true;
            setError(event.message);
            setPhase("error");
            markStreamingState({ streaming: false, failed: true });
            controller.abort();
          }
        });

        if (!isCurrent()) return;

        if (!doneReceived && !failedLocally) {
          markStreamingState({ streaming: false });
          setPhase("awaiting");
        }
      } catch (caught) {
        if (!isCurrent()) return;

        if (controller.signal.aborted) {
          if (!failedLocally) {
            markStreamingState({ streaming: false });
            setPhase("awaiting");
          }
          return;
        }

        setError(
          caught instanceof DefenseStreamError
            ? caught.message
            : "The defense uplink is unreachable. Check the channel and retry.",
        );
        setPhase("error");
        markStreamingState({ streaming: false, failed: true });
      } finally {
        if (abortRef.current === controller) {
          abortRef.current = null;
        }
      }
    },
    [project, leadSelection, commitMessages],
  );

  const invalidateReport = useCallback(() => {
    reportAbortRef.current?.abort();
    reportAbortRef.current = null;
    setReportOpen(false);
    setReportStatus("idle");
    setReport(null);
    setReportError(null);
  }, []);

  const handleGenerateReport = useCallback(async () => {
    if (!project || reportAbortRef.current) return;

    const history = toChatHistory(messagesRef.current);
    if (!history.some((message) => message.role === "assistant")) return;

    const controller = new AbortController();
    reportAbortRef.current = controller;

    setReportOpen(true);
    setReportStatus("loading");
    setReportError(null);

    try {
      const response = await fetch("/api/report", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          project: toProjectContext(project),
          messages: history,
          leadAgentId: "auto",
        }),
        signal: controller.signal,
      });

      if (!response.ok) {
        throw new Error(await readReportFailure(response));
      }

      const payload: unknown = await response.json();
      const nextReport =
        typeof payload === "object" && payload !== null && "report" in payload
          ? (payload as { report?: unknown }).report
          : null;

      if (!nextReport || typeof nextReport !== "object") {
        throw new Error(
          "The report compiler returned an empty verdict. Retry the compilation.",
        );
      }

      if (controller.signal.aborted) return;

      const generated = nextReport as DefenseReport;
      setReport(generated);
      setReportStatus("ready");
      persistDefenseReport(generated, toProjectContext(project));
    } catch (caught) {
      if (controller.signal.aborted) return;

      setReportError(
        caught instanceof Error
          ? caught.message
          : "The report compiler could not seal a verdict. Retry the compilation.",
      );
      setReportStatus("error");
    } finally {
      if (reportAbortRef.current === controller) {
        reportAbortRef.current = null;
      }
    }
  }, [project]);

  const handleOpenReport = () => {
    if (reportStatus === "ready" && report) {
      setReportOpen(true);
      return;
    }
    void handleGenerateReport();
  };

  const handleCloseReport = () => {
    setReportOpen(false);
    if (reportStatus === "loading" || reportStatus === "error") {
      reportAbortRef.current?.abort();
      reportAbortRef.current = null;
      setReportStatus("idle");
      setReportError(null);
    }
  };

  const handleOpen = () => {
    if (project && !busy) void runTurn([]);
  };

  const handleSend = () => {
    const text = draft.trim();
    if (!text || !project || busy) return;

    if (reportStatus !== "idle") invalidateReport();

    const userMessage: DefenseRoomMessage = {
      id: createId("msg"),
      role: "user",
      content: text,
    };
    const next = [...messagesRef.current, userMessage];

    commitMessages(() => next);
    setDraft("");
    void runTurn(toChatHistory(next));
  };

  const handleStop = () => {
    abortRef.current?.abort();
  };

  const handleRetry = () => {
    if (!project || busy) return;
    if (reportStatus !== "idle") invalidateReport();
    void runTurn(lastHistoryRef.current);
  };

  const handleReset = () => {
    runIdRef.current += 1;
    abortRef.current?.abort();
    abortRef.current = null;
    invalidateReport();
    messagesRef.current = [];
    lastHistoryRef.current = [];
    setMessages([]);
    setPhase("staged");
    setActiveAgent(null);
    setTurn(1);
    setModel(null);
    setError(null);
    setDraft("");
  };

  if (project === undefined) {
    return (
      <div className="grid gap-5 xl:grid-cols-12">
        <CyberCard className="h-[640px] animate-pulse xl:col-span-8" />
        <div className="space-y-5 xl:col-span-4">
          <CyberCard className="h-[420px] animate-pulse" />
          <CyberCard className="h-[240px] animate-pulse" />
        </div>
      </div>
    );
  }

  if (!project) {
    return <EmptyRoom />;
  }

  const completedTurns = messages.filter(
    (message) => message.role === "assistant" && !message.streaming,
  ).length;
  const nextLeadId: MentorPersonaId =
    leadSelection === "auto" ? nextPersonaId(completedTurns) : leadSelection;
  const openingAgent = getPersonaProfile(
    leadSelection === "auto" ? nextPersonaId(0) : leadSelection,
  );
  const status = STATUS_BADGES[phase];
  const canGenerateReport =
    !busy &&
    reportStatus !== "loading" &&
    messages.some(
      (message) =>
        message.role === "assistant" &&
        !message.streaming &&
        !message.failed &&
        message.content.trim().length > 0,
    );
  const reportLabel =
    reportStatus === "loading"
      ? "Compiling"
      : reportStatus === "ready"
        ? "Report ready"
        : "Generate report";

  return (
    <div className="space-y-5">
      <div className="grid gap-5 xl:grid-cols-12">
        <CyberCard
          accent="cyan"
          bracket
          scan
          className="flex h-[calc(100dvh-230px)] min-h-[620px] flex-col overflow-hidden xl:col-span-8"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.055] bg-white/[0.012] px-4 py-3 md:px-5">
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex shrink-0 items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-rose-400/70" />
                <span className="h-2 w-2 rounded-full bg-amber-300/70" />
                <span className="h-2 w-2 rounded-full bg-emerald-300/70" />
              </div>
              <span className="h-4 w-px shrink-0 bg-white/[0.08]" />
              <div className="min-w-0">
                <p className="truncate font-mono text-[9px] uppercase tracking-[0.2em] text-slate-500">
                  Defense chamber <span className="text-slate-700">{"//"}</span>{" "}
                  <span className="text-slate-400">room_01</span>
                </p>
                <p className="mt-0.5 truncate text-[10.5px] text-slate-500">
                  {project.profile.title}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleOpenReport}
                disabled={!canGenerateReport}
                title={
                  canGenerateReport
                    ? "Compile a committee report from this transcript"
                    : "At least one examiner question is required"
                }
                className={buttonVariants({
                  variant: reportStatus === "ready" ? "outline" : "subtle",
                  size: "sm",
                  className: "h-7 gap-1.5 px-2 font-mono text-[8px]",
                })}
              >
                {reportStatus === "loading" ? (
                  <Loader2 className="h-3 w-3 animate-spin" />
                ) : (
                  <FileBarChart2 className="h-3 w-3" />
                )}
                {reportLabel}
              </button>
              {messages.length > 0 ? (
                <button
                  type="button"
                  onClick={handleReset}
                  title="Reset session transcript"
                  aria-label="Reset session transcript"
                  className="grid h-7 w-7 place-items-center rounded border border-white/[0.07] bg-white/[0.02] text-slate-600 transition-colors hover:border-white/15 hover:text-slate-300"
                >
                  <RotateCcw className="h-3 w-3" />
                </button>
              ) : null}
              <Badge tone={status.tone} dot pulse={status.pulse}>
                {status.label}
              </Badge>
            </div>
          </div>

          <DefenseTranscript
            projectTitle={project.profile.title}
            messages={messages}
            phase={phase}
            activeAgent={activeAgent}
            openingAgent={openingAgent}
            error={error}
            busy={busy}
            onOpen={handleOpen}
            onRetry={handleRetry}
          />

          <DefenseComposer
            value={draft}
            onChange={setDraft}
            onSend={handleSend}
            onStop={handleStop}
            busy={busy}
            locked={messages.length === 0}
            round={turn}
          />
        </CyberCard>

        <div className="space-y-5 xl:col-span-4">
          <PersonaPanel
            phase={phase}
            activeAgentId={activeAgent?.id ?? null}
            leadSelection={leadSelection}
            nextLeadId={nextLeadId}
            onSelectLead={(id) => setLeadSelection(id)}
            onSelectAuto={() => setLeadSelection("auto")}
          />

          <DossierRail
            project={project}
            turn={turn}
            phase={phase}
            model={model}
          />

          <div className="flex items-center justify-between px-1">
            <span className="flex items-center gap-2 font-mono text-[8px] uppercase tracking-[0.16em] text-slate-700">
              <Terminal className="h-3 w-3 text-emerald-300/50" />
              Streaming uplink
            </span>
            <span className="flex items-center gap-1.5 font-mono text-[8px] uppercase tracking-[0.16em] text-emerald-300/50">
              <Radio className="h-3 w-3" />
              SSE active
            </span>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <Link
          href="/"
          className="flex items-center gap-2 font-mono text-[8px] uppercase tracking-[0.17em] text-slate-600 transition-colors hover:text-slate-300"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Command center
        </Link>
        <span className="flex items-center gap-2 font-mono text-[8px] uppercase tracking-[0.17em] text-slate-700">
          <span className="h-1 w-1 rounded-full bg-emerald-300/60" />
          Session-local transcript · 3 examiners
        </span>
      </div>

      <DefenseReportDialog
        open={reportOpen}
        status={reportStatus}
        report={report}
        error={reportError}
        onClose={handleCloseReport}
        onRetry={() => void handleGenerateReport()}
      />
    </div>
  );
}

function EmptyRoom() {
  return (
    <CyberCard accent="violet" bracket className="relative overflow-hidden">
      <div className="pointer-events-none absolute inset-0 bg-grid opacity-30 mask-fade" />
      <div className="relative flex min-h-[520px] flex-col items-center justify-center px-6 py-14 text-center">
        <div className="relative mb-7 grid h-24 w-24 place-items-center">
          <span className="absolute inset-0 rounded-full border border-white/[0.07]" />
          <span className="absolute inset-2 rounded-full border border-dashed border-white/[0.08] animate-[spin_22s_linear_infinite]" />
          <span className="absolute inset-5 rounded-full border border-violet-300/10" />
          <LockKeyhole className="h-7 w-7 text-slate-500" strokeWidth={1.4} />
        </div>
        <Badge tone="neutral">Room sealed</Badge>
        <h2 className="mt-4 text-2xl font-semibold tracking-[-0.03em] text-slate-200">
          No dossier has entered the room.
        </h2>
        <p className="mt-3 max-w-md text-sm leading-6 text-slate-500">
          The chamber needs an indexed project brief before the agent council
          can calibrate. Start with ingestion, then return to this room.
        </p>
        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/upload"
            className={buttonVariants({ variant: "primary", size: "lg" })}
          >
            <FileText className="h-4 w-4" />
            Ingest a dossier
          </Link>
          <Link
            href="/"
            className={buttonVariants({ variant: "outline", size: "lg" })}
          >
            <ArrowLeft className="h-4 w-4" />
            Command center
          </Link>
        </div>
      </div>
    </CyberCard>
  );
}
