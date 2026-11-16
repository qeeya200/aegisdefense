"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  FileBarChart2,
  FileText,
  Loader2,
  LockKeyhole,
  Maximize2,
  Minimize2,
  Radio,
  Terminal,
} from "lucide-react";
import { CyberCard } from "@/components/CyberCard";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { Button, buttonVariants } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { EmptyState } from "@/components/ui/EmptyState";
import { StudioSkeleton } from "@/components/ui/PageSkeleton";
import { Toast, type ToastNotice, type ToastTone } from "@/components/ui/Toast";
import type { TranslationKey } from "@/lib/i18n";
import { AUTH_CHANGED_EVENT, fetchAuthState } from "@/lib/auth-client";
import { syncReportToCloud } from "@/lib/cloud-client";
import {
  ChatImageError,
  MAX_CHAT_IMAGES,
  prepareChatImage,
  type ChatImageErrorCode,
} from "@/lib/chat-images";
import { consumeDefenseStream, DefenseStreamError } from "@/lib/defense-stream";
import {
  fetchJudge,
  loadScenarioPanel,
  loadSelectedJudges,
  saveScenarioPanel,
  saveSelectedJudges,
} from "@/lib/judges-client";
import { SYSTEM_JUDGES, stripJudgeSpeakerTag } from "@/lib/judges";
import { loadProject } from "@/lib/session";
import { persistDefenseReport } from "@/lib/report-session";
import {
  getScenarioPanelJudges,
  isDefenseScenario,
} from "@/lib/scenario-judges";
import { createId, cn } from "@/lib/utils";
import type {
  AuthState,
  ChatImageAttachment,
  DefenseChatMessage,
  DefenseDeepInquiry,
  DefensePressure,
  DefenseProject,
  DefenseProjectContext,
  DefenseReport,
  DefenseRoomMessage,
  DefenseRoomPhase,
  DefenseScenario,
  JudgeProfile,
  MentorPersonaId,
} from "@/types";
import { DefenseCalibration } from "./DefenseCalibration";
import { DefenseComposer } from "./DefenseComposer";
import {
  DefenseReportDialog,
  type ReportStatus,
} from "./DefenseReportDialog";
import { DefenseTranscript } from "./DefenseTranscript";
import { DossierRail } from "./DossierRail";
import { JudgeSquadPanel } from "./JudgeSquadPanel";

function toProjectContext(project: DefenseProject): DefenseProjectContext {
  return {
    title: project.profile.title,
    domain: project.profile.domain,
    abstract: project.profile.abstract,
    techStack: project.profile.techStack,
    innovations: project.profile.innovations,
    documentExcerpt: project.document.content.slice(0, 9_000),
    figures: project.document.figures?.slice(0, 4),
  };
}

function countDialogueChars(items: DefenseRoomMessage[]): number {
  let total = 0;
  for (const message of items) {
    if (message.failed) continue;
    const content = message.judge
      ? stripJudgeSpeakerTag(message.content, message.judge)
      : message.content;
    total += content.trim().length;
  }
  return total;
}

function toChatHistory(items: DefenseRoomMessage[]): DefenseChatMessage[] {
  return items
    .filter(
      (message) =>
        !message.failed &&
        (message.content.trim().length > 0 ||
          (message.attachments?.length ?? 0) > 0),
    )
    .map((message) => {
      const entry: DefenseChatMessage = {
        role: message.role,
        content: message.judge
          ? stripJudgeSpeakerTag(message.content, message.judge)
          : message.content,
      };
      if (message.agentId) entry.agentId = message.agentId;
      if (message.judge) {
        entry.judgeId = message.judge.id;
        entry.judgeName = message.judge.name;
      }
      if (message.attachments?.length) {
        entry.attachments = message.attachments;
      }
      return entry;
    });
}

const IMAGE_ERROR_KEYS: Record<ChatImageErrorCode, TranslationKey> = {
  unsupported: "studio.composer.imageErrors.unsupported",
  "too-large": "studio.composer.imageErrors.tooLarge",
  decode: "studio.composer.imageErrors.decode",
};

async function readReportFailure(
  response: Response,
  fallback: string,
): Promise<{ message: string; code: string | null }> {
  try {
    const payload: unknown = await response.json();
    if (
      typeof payload === "object" &&
      payload !== null &&
      "error" in payload &&
      typeof (payload as { error?: unknown }).error === "object" &&
      (payload as { error?: { message?: unknown } }).error !== null
    ) {
      const error = (payload as {
        error?: { message?: unknown; code?: unknown };
      }).error;
      const message = error?.message;
      const code = error?.code;
      if (typeof message === "string" && message.trim()) {
        return {
          message,
          code: typeof code === "string" ? code : null,
        };
      }
    }
  } catch {
    // The compiler answered without structured JSON; use the fallback below.
  }
  return { message: fallback, code: null };
}

export function DefenseRoom() {
  const { t, language } = useLanguage();
  const router = useRouter();
  const [project, setProject] = useState<DefenseProject | null | undefined>(
    undefined,
  );
  const [messages, setMessages] = useState<DefenseRoomMessage[]>([]);
  const [phase, setPhase] = useState<DefenseRoomPhase>("staged");
  const [turn, setTurn] = useState(1);
  const [model, setModel] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [featureNotice, setFeatureNotice] = useState<
    (ToastNotice & { tone: ToastTone }) | null
  >(null);
  const [draft, setDraft] = useState("");
  const [attachments, setAttachments] = useState<ChatImageAttachment[]>([]);
  const [imageBusy, setImageBusy] = useState(false);
  const [imageNotice, setImageNotice] = useState<{
    id: number;
    message: string;
  } | null>(null);
  const [authState, setAuthState] = useState<AuthState | null>(null);
  const [selectedJudges, setSelectedJudges] = useState<JudgeProfile[]>([]);
  const [deepInquiry, setDeepInquiry] = useState<DefenseDeepInquiry | null>(
    null,
  );
  const [deepInquiryStartRounds, setDeepInquiryStartRounds] = useState<
    number[]
  >([]);
  const [reportOpen, setReportOpen] = useState(false);
  const [reportStatus, setReportStatus] = useState<ReportStatus>("idle");
  const [reportError, setReportError] = useState<string | null>(null);
  const [pendingHref, setPendingHref] = useState<string | null>(null);
  const [pendingJudge, setPendingJudge] = useState<JudgeProfile | null>(null);
  const [focusMode, setFocusMode] = useState(false);
  const [focusSwitching, setFocusSwitching] = useState(false);
  const [pressure, setPressure] = useState<DefensePressure>("standard");
  const [scenario, setScenario] = useState<DefenseScenario>(() => {
    if (typeof window === "undefined") return "thesis";
    const saved = window.localStorage.getItem("aegis.defense.scenario");
    return isDefenseScenario(saved) ? saved : "thesis";
  });
  const [calibrationDone, setCalibrationDone] = useState(false);

  const messagesRef = useRef<DefenseRoomMessage[]>([]);
  const imageNoticeIdRef = useRef(0);
  const abortRef = useRef<AbortController | null>(null);
  const reportAbortRef = useRef<AbortController | null>(null);
  const runIdRef = useRef(0);
  const lastHistoryRef = useRef<DefenseChatMessage[]>([]);
  const stoppedRef = useRef(false);
  const runTurnRef = useRef<
    ((history: DefenseChatMessage[], retryDepth?: number) => Promise<void>) | null
  >(null);

  useEffect(() => {
    setProject(loadProject());
    return () => {
      runIdRef.current += 1;
      abortRef.current?.abort();
      reportAbortRef.current?.abort();
    };
  }, []);

  // Panel pressure persists across reloads; it only shapes the next turn.
  useEffect(() => {
    const saved = window.localStorage.getItem("aegis.defense.pressure");
    if (saved === "calm" || saved === "relentless") setPressure(saved);
  }, []);

  const persistRoster = useCallback(
    (list: JudgeProfile[], scene: DefenseScenario) => {
      if (scene === "custom") saveSelectedJudges(list);
      else saveScenarioPanel(scene, list);
    },
    [],
  );

  const handleScenarioChange = useCallback(
    (next: DefenseScenario) => {
      // Keep the roster of the scene we are leaving so switching back restores
      // it; the custom scene shares the judge hub selection instead.
      if (next !== scenario) persistRoster(selectedJudges, scenario);

      setScenario(next);
      try {
        window.localStorage.setItem("aegis.defense.scenario", next);
      } catch {
        // Storage can be unavailable; the session still uses the new value.
      }

      const saved =
        next === "custom" ? loadSelectedJudges() : loadScenarioPanel(next);
      const roster =
        saved.length > 0
          ? saved
          : next === "custom"
            ? SYSTEM_JUDGES.slice(0, 3)
            : getScenarioPanelJudges(next);
      setSelectedJudges(roster);
      persistRoster(roster, next);
    },
    [scenario, selectedJudges, persistRoster],
  );

  const handlePressureChange = useCallback(
    (next: DefensePressure) => {
      setPressure(next);
      try {
        window.localStorage.setItem("aegis.defense.pressure", next);
      } catch {
        // Storage can be unavailable; the session still uses the new value.
      }
      setFeatureNotice({
        id: Date.now(),
        message: t("studio.room.pressure.changed").replace(
          "{level}",
          t(`studio.room.pressure.${next}` as TranslationKey),
        ),
        tone: "success",
      });
    },
    [t],
  );

  // Focus mode: restore for this tab, mirror onto <body> so the global rails
  // can hide, and drop everything again once the room unmounts.
  useEffect(() => {
    if (window.sessionStorage.getItem("aegis.focusMode") === "1") {
      setFocusMode(true);
    }
    return () => {
      delete document.body.dataset.focusMode;
      window.sessionStorage.removeItem("aegis.focusMode");
    };
  }, []);

  useEffect(() => {
    if (focusMode) {
      document.body.dataset.focusMode = "true";
    } else {
      delete document.body.dataset.focusMode;
    }
    window.sessionStorage.setItem("aegis.focusMode", focusMode ? "1" : "0");
    setFocusSwitching(true);
    const timer = window.setTimeout(() => setFocusSwitching(false), 320);
    return () => window.clearTimeout(timer);
  }, [focusMode]);

  useEffect(() => {
    const handleKey = (event: KeyboardEvent) => {
      if (
        (event.metaKey || event.ctrlKey) &&
        event.shiftKey &&
        event.key.toLowerCase() === "f"
      ) {
        event.preventDefault();
        setFocusMode((prev) => !prev);
        return;
      }
      if (event.key !== "Escape" || !focusMode) return;
      const active = document.activeElement as HTMLElement | null;
      if (
        active &&
        (active.tagName === "INPUT" ||
          active.tagName === "TEXTAREA" ||
          active.isContentEditable)
      ) {
        return;
      }
      setFocusMode(false);
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [focusMode]);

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
    // Each built-in scenario owns a saved roster; the custom scenario mirrors
    // the judge hub selection so picks made there survive the round trip.
    const stored =
      scenario === "custom"
        ? loadSelectedJudges()
        : loadScenarioPanel(scenario);
    if (stored.length === 0) {
      const panel =
        scenario === "custom"
          ? SYSTEM_JUDGES.slice(0, 3)
          : getScenarioPanelJudges(scenario);
      setSelectedJudges(panel);
      persistRoster(panel, scenario);
      return;
    }

    setSelectedJudges(stored);
    void Promise.all(stored.map((judge) => fetchJudge(judge.id))).then(
      (fresh) => {
        if (!active) return;
        const valid = fresh.filter(
          (judge): judge is JudgeProfile => judge !== null,
        );
        if (valid.length === 0) return;
        setSelectedJudges(valid);
        persistRoster(valid, scenario);
      },
    );

    return () => {
      active = false;
    };
  }, [persistRoster, scenario]);

  useEffect(() => {
    if (!authState || authState.authenticated) return;
    const allowed = selectedJudges.filter((judge) => judge.isSystem);
    if (allowed.length !== selectedJudges.length) {
      setSelectedJudges(allowed);
      persistRoster(allowed, scenario);
    }
  }, [authState, selectedJudges, scenario, persistRoster]);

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
  const sessionActive = busy || phase === "awaiting";

  useEffect(() => {
    if (!sessionActive) return;

    const warnBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };

    const interceptLink = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
        return;
      }

      const target = event.target;
      if (!(target instanceof Element)) return;

      const anchor = target.closest("a[href]");
      if (!anchor) return;
      // Explicit "view full report" links opt out of the leave guard.
      if (anchor.hasAttribute("data-defense-bypass")) return;

      let url: URL;
      try {
        url = new URL(anchor.getAttribute("href") ?? "", window.location.href);
      } catch {
        return;
      }

      if (url.origin !== window.location.origin) return;
      if (url.pathname === window.location.pathname) return;

      event.preventDefault();
      event.stopPropagation();
      setPendingHref(`${url.pathname}${url.search}${url.hash}`);
    };

    document.addEventListener("click", interceptLink, true);
    window.addEventListener("beforeunload", warnBeforeUnload);

    return () => {
      document.removeEventListener("click", interceptLink, true);
      window.removeEventListener("beforeunload", warnBeforeUnload);
    };
  }, [sessionActive]);

  const handleLeave = () => {
    if (!pendingHref) return;
    const nextHref = pendingHref;
    setPendingHref(null);
    stoppedRef.current = true;
    abortRef.current?.abort();
    router.push(nextHref);
  };

  const runTurn = useCallback(
    async (history: DefenseChatMessage[], retryDepth = 0) => {
      if (!project || abortRef.current) return;
      if (selectedJudges.length === 0) {
        setError(t("judges.squad.empty"));
        return;
      }

      // Fail fast when the visitor quota is spent; the server still enforces
      // the same limit, but this surfaces the reason without a network round
      // trip (and without misreporting it as a connection failure).
      if (
        authState &&
        !authState.authenticated &&
        authState.guest.turnsUsed >= authState.guest.limit
      ) {
        setError(t("studio.room.guestLimitReached"));
        setPhase("error");
        return;
      }

      const controller = new AbortController();
      const runId = ++runIdRef.current;
      const isCurrent = () => runIdRef.current === runId;

      abortRef.current = controller;
      lastHistoryRef.current = history;
      stoppedRef.current = false;
      setError(null);
      setPhase("thinking");

      const assistantTurns = history.filter(
        (message) => message.role === "assistant",
      ).length;

      setTurn(assistantTurns + 1);

      const context = toProjectContext(project);

      let agentIdForTurn: MentorPersonaId | undefined;
      let judgeForTurn: JudgeProfile | null = null;
      let streamingId: string | null = null;
      const createdIds: string[] = [];
      let failedLocally = false;
      let doneReceived = false;
      let wrapUpForTurn = false;
      let handoffReceived = false;
      let nextQuestionStarted = false;
      let wrapUpText = "";
      let wrapUpJudgeId: string | undefined;
      let wrapUpJudgeName: string | undefined;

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
            judgeIds: selectedJudges.map((judge) => judge.id),
            deepInquiry: deepInquiry ?? undefined,
            pressure,
            scenario,
            language,
          }),
          signal: controller.signal,
        });

        await consumeDefenseStream(response, (event) => {
          if (!isCurrent()) return;

          if (event.type === "meta") {
            agentIdForTurn = event.agent.id;
            judgeForTurn = event.judge ?? null;
            wrapUpForTurn = event.wrapUp;
            if (event.wrapUp && event.judge) {
              wrapUpJudgeId = event.judge.id;
              wrapUpJudgeName = event.judge.name;
            }
            setPendingJudge(event.judge ?? null);
            setModel(event.model);
            setTurn(event.turn);
            if (deepInquiry === null && event.deepInquiry) {
              setDeepInquiryStartRounds((previous) =>
                previous.includes(event.turn)
                  ? previous
                  : [...previous, event.turn],
              );
            }
            setDeepInquiry(event.deepInquiry);
            return;
          }

          if (event.type === "handoff") {
            // The server continues in the same stream: finalise the wrap-up
            // bubble and start a fresh bubble for the next examiner.
            handoffReceived = true;
            markStreamingState({ streaming: false });
            streamingId = null;
            wrapUpForTurn = false;
            agentIdForTurn = event.agent.id;
            judgeForTurn = event.judge ?? null;
            setPendingJudge(event.judge ?? null);
            setModel(event.model);
            setTurn(event.turn);
            setDeepInquiry(null);
            setPhase("thinking");
            return;
          }

          if (event.type === "delta") {
            setPendingJudge(null);
            // Snapshot the speaker for this chunk: the handoff event may arrive
            // later and mutate the loop variables before React runs the updater.
            const turnJudge = judgeForTurn;
            const turnAgent = agentIdForTurn;
            const turnWrapUp = wrapUpForTurn;

            if (!streamingId) {
              const id = createId("msg");
              streamingId = id;
              createdIds.push(id);
              commitMessages((previous) => [
                ...previous,
                {
                  id,
                  role: "assistant",
                  agentId: turnAgent,
                  judge: turnJudge ?? undefined,
                  content: stripJudgeSpeakerTag(event.text, turnJudge),
                  streaming: true,
                  wrapUp: turnWrapUp || undefined,
                  at: new Date().toISOString(),
                },
              ]);
            } else {
              const id = streamingId;
              commitMessages((previous) =>
                previous.map((message) =>
                  message.id === id
                    ? {
                        ...message,
                        content: stripJudgeSpeakerTag(
                          message.content + event.text,
                          turnJudge,
                        ),
                      }
                    : message,
                ),
              );
            }
            setPhase("streaming");
            if (wrapUpForTurn) wrapUpText += event.text;
            else if (handoffReceived) nextQuestionStarted = true;
            return;
          }

          if (event.type === "done") {
            doneReceived = true;
            setPendingJudge(null);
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
        }, language);

        if (!isCurrent()) return;

        if (!doneReceived && !failedLocally) {
          markStreamingState({ streaming: false });
          setPhase("awaiting");
        }
      } catch (caught) {
        if (!isCurrent()) return;

        if (controller.signal.aborted) {
          // Aborted by the user, an unmount, or a dropped connection. Do not
          // surface an error; the recovery block below decides whether to resume.
          if (!failedLocally) {
            markStreamingState({ streaming: false });
            setPhase("awaiting");
          }
        } else if (
          caught instanceof DefenseStreamError &&
          caught.code === "AI_MAINTENANCE"
        ) {
          setFeatureNotice({
            id: Date.now(),
            message: t("studio.room.aiMaintenance"),
            tone: "warning",
          });
          setError(null);
          setPhase("staged");
          markStreamingState({ streaming: false });
          return;
        } else {
          if (
            caught instanceof DefenseStreamError &&
            caught.code === "GUEST_JUDGE_FORBIDDEN"
          ) {
            const allowed = selectedJudges.filter((judge) => judge.isSystem);
            setSelectedJudges(allowed);
            persistRoster(allowed, scenario);
          }

          const willAutoRetry =
            createdIds.length > 0 && retryDepth === 0 && !stoppedRef.current;
          if (willAutoRetry) {
            // The turn was cut mid-answer; the block below regenerates it.
            markStreamingState({ streaming: false });
            setPhase("awaiting");
          } else {
            setError(
              caught instanceof DefenseStreamError
                ? caught.message
                : t("studio.room.errors.unreachable"),
            );
            setPhase("error");
            markStreamingState({ streaming: false, failed: true });
            // The request never streamed (quota exceeded, invalid judges,
            // upstream rejection). Mark it handled so the "premature stream"
            // fallback below does not overwrite this message.
            failedLocally = true;
          }
        }
      } finally {
        if (abortRef.current === controller) {
          abortRef.current = null;
        }
        if (isCurrent()) {
          void fetchAuthState().then((next) => {
            if (next && isCurrent()) setAuthState(next);
          });
        }
      }

      // Fallback: the stream ended before the server's `done` event, so the
      // last bubble is cut mid-sentence. Drop the partial output and regenerate
      // this turn once from the same history.
      const premature = !doneReceived && !failedLocally;
      if (premature && !stoppedRef.current && isCurrent()) {
        if (retryDepth === 0 && createdIds.length > 0) {
          commitMessages((previous) =>
            previous.filter((message) => !createdIds.includes(message.id)),
          );
          setPendingJudge(null);
          window.setTimeout(() => {
            if (runIdRef.current === runId) {
              void runTurnRef.current?.(history, 1);
            }
          }, 300);
          return;
        }

        setError(t("studio.room.errors.unreachable"));
        setPhase("error");
        markStreamingState({ streaming: false, failed: true });
        return;
      }

      // Recovery: the server normally chains the next examiner into the same
      // stream. If the connection was cut right after a wrap-up (dev recompile,
      // network drop), resume from the client instead of stalling the session.
      if (
        wrapUpText.trim() &&
        !nextQuestionStarted &&
        !failedLocally &&
        !stoppedRef.current &&
        isCurrent()
      ) {
        const nextHistory: DefenseChatMessage[] = [
          ...history,
          {
            role: "assistant",
            content: wrapUpText,
            judgeId: wrapUpJudgeId,
            judgeName: wrapUpJudgeName,
          },
        ];
        window.setTimeout(() => {
          if (runIdRef.current === runId) {
            void runTurnRef.current?.(nextHistory);
          }
        }, 300);
      }
    },
    [
      project,
      selectedJudges,
      authState,
      deepInquiry,
      pressure,
      scenario,
      persistRoster,
      commitMessages,
      t,
      language,
    ],
  );

  useEffect(() => {
    runTurnRef.current = runTurn;
  }, [runTurn]);

  const invalidateReport = useCallback(() => {
    reportAbortRef.current?.abort();
    reportAbortRef.current = null;
    setReportOpen(false);
    setReportStatus("idle");
    setReportError(null);
  }, []);

  const clearDefenseRecord = useCallback(() => {
    runIdRef.current += 1;
    abortRef.current?.abort();
    abortRef.current = null;
    messagesRef.current = [];
    lastHistoryRef.current = [];
    setMessages([]);
    setPhase("staged");
    setTurn(1);
    setModel(null);
    setError(null);
    setDraft("");
    setAttachments([]);
    setImageBusy(false);
    setImageNotice(null);
    setDeepInquiry(null);
    setDeepInquiryStartRounds([]);
    setPendingJudge(null);
    setCalibrationDone(false);
  }, []);

  const handleGenerateReport = useCallback(async () => {
    if (!project || reportAbortRef.current) return;

    const minDialogueChars = authState?.limits.minDialogueChars ?? 0;
    if (
      minDialogueChars > 0 &&
      countDialogueChars(messagesRef.current) < minDialogueChars
    ) {
      return;
    }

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
          judgeIds: selectedJudges.map((judge) => judge.id),
          pressure,
          scenario,
          language,
        }),
        signal: controller.signal,
      });

      if (!response.ok) {
        const failure = await readReportFailure(
          response,
          t("studio.room.errors.reportFailed"),
        );
        if (failure.code === "AI_MAINTENANCE") {
          setReportStatus("idle");
          setReportOpen(false);
          setFeatureNotice({
            id: Date.now(),
            message: t("studio.room.aiMaintenance"),
            tone: "warning",
          });
          return;
        }
        throw new Error(failure.message);
      }

      const payload: unknown = await response.json();
      const nextReport =
        typeof payload === "object" && payload !== null && "report" in payload
          ? (payload as { report?: unknown }).report
          : null;
      const archivedOnServer =
        typeof payload === "object" &&
        payload !== null &&
        (payload as { archived?: unknown }).archived === true;

      if (!nextReport || typeof nextReport !== "object") {
        throw new Error(t("studio.room.errors.reportEmpty"));
      }

      if (controller.signal.aborted) return;

      const generated = nextReport as DefenseReport;
      const stored = persistDefenseReport(
        generated,
        toProjectContext(project),
        messagesRef.current,
        deepInquiryStartRounds,
        pressure,
        scenario,
      );
      if (stored && !archivedOnServer) {
        // Guests, or servers that failed to archive, fall back to the client
        // queue. The report route already persisted signed-in sessions.
        await syncReportToCloud(stored);
      }

      clearDefenseRecord();
      setReportOpen(false);
      setReportStatus("idle");
      router.push("/report");
    } catch (caught) {
      if (controller.signal.aborted) return;

      setReportError(
        caught instanceof Error
          ? caught.message
          : t("studio.room.errors.reportFailed"),
      );
      setReportStatus("error");
    } finally {
      if (reportAbortRef.current === controller) {
        reportAbortRef.current = null;
      }
    }
  }, [
    project,
    t,
    language,
    authState,
    selectedJudges,
    deepInquiryStartRounds,
    pressure,
    scenario,
    router,
    clearDefenseRecord,
  ]);

  const handleOpenReport = () => {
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

  const handleConfirmCalibration = () => {
    if (!project || busy) return;
    setCalibrationDone(true);
    void runTurn([]);
  };

  const notifyImageNotice = useCallback((message: string) => {
    imageNoticeIdRef.current += 1;
    setImageNotice({ id: imageNoticeIdRef.current, message });
  }, []);

  const dismissImageNotice = useCallback(() => {
    setImageNotice(null);
  }, []);

  const handleAddImages = useCallback(
    async (files: File[]) => {
      if (files.length === 0) return;

      const slots = MAX_CHAT_IMAGES - attachments.length;
      if (slots <= 0) {
        notifyImageNotice(t("studio.composer.imageLimit"));
        return;
      }
      if (files.length > slots) {
        notifyImageNotice(t("studio.composer.imageLimit"));
      } else {
        setImageNotice(null);
      }

      setImageBusy(true);

      try {
        const prepared: ChatImageAttachment[] = [];

        for (const file of files.slice(0, slots)) {
          try {
            prepared.push(await prepareChatImage(file));
          } catch (caught) {
            notifyImageNotice(
              caught instanceof ChatImageError
                ? t(IMAGE_ERROR_KEYS[caught.code])
                : t("studio.composer.imageErrors.decode"),
            );
          }
        }

        if (prepared.length > 0) {
          setAttachments((previous) =>
            [...previous, ...prepared].slice(0, MAX_CHAT_IMAGES),
          );
        }
      } finally {
        setImageBusy(false);
      }
    },
    [attachments.length, notifyImageNotice, t],
  );

  const handleRemoveImage = useCallback((id: string) => {
    setAttachments((previous) => previous.filter((image) => image.id !== id));
  }, []);

  const handleSend = () => {
    const text = draft.trim();
    if ((!text && attachments.length === 0) || !project || busy || imageBusy) {
      return;
    }

    if (reportStatus !== "idle") invalidateReport();

    const userMessage: DefenseRoomMessage = {
      id: createId("msg"),
      role: "user",
      content: text,
      at: new Date().toISOString(),
    };
    if (attachments.length > 0) {
      userMessage.attachments = attachments;
    }
    const next = [...messagesRef.current, userMessage];

    commitMessages(() => next);
    setDraft("");
    setAttachments([]);
    setImageNotice(null);
    void runTurn(toChatHistory(next));
  };

  const handleStop = () => {
    stoppedRef.current = true;
    abortRef.current?.abort();
  };

  const handleRetry = () => {
    if (!project || busy) return;
    if (reportStatus !== "idle") invalidateReport();
    void runTurn(lastHistoryRef.current);
  };

  if (project === undefined) {
    return <StudioSkeleton />;
  }

  if (!project) {
    return <EmptyRoom />;
  }

  const completedTurns = messages.filter(
    (message) =>
      message.role === "assistant" && !message.streaming && !message.wrapUp,
  ).length;
  // While deep inquiry is active the floor stays with that examiner, so the
  // "up next" indicator must not advance with the round counter.
  const deepInquirySpeaker = deepInquiry
    ? selectedJudges.find((judge) => judge.id === deepInquiry.judgeId) ?? null
    : null;
  const nextSpeaker =
    deepInquirySpeaker ??
    (selectedJudges.length > 0
      ? selectedJudges[completedTurns % selectedJudges.length]
      : null);
  const minDialogueChars = authState?.limits.minDialogueChars ?? 0;
  const dialogueChars = countDialogueChars(messages);
  const meetsDialogueThreshold =
    minDialogueChars <= 0 || dialogueChars >= minDialogueChars;
  const canGenerateReport =
    !busy &&
    reportStatus !== "loading" &&
    meetsDialogueThreshold &&
    messages.some(
      (message) =>
        message.role === "assistant" &&
        !message.streaming &&
        !message.failed &&
        message.content.trim().length > 0,
    );
  const dialogueThresholdHint = t("studio.room.report.minDialogueHint")
    .replace("{chars}", String(dialogueChars))
    .replace("{threshold}", String(minDialogueChars));
  const reportLabel =
    reportStatus === "loading"
      ? t("studio.room.report.compiling")
      : t("studio.room.report.finish");

  return (
    <>
      <div
        className={cn(
          "grid gap-6 transition-all duration-300 ease-out",
          focusMode
            ? "mx-auto w-full max-w-[760px] grid-cols-1"
            : "xl:grid-cols-12",
          focusSwitching && "pointer-events-none",
        )}
      >
        <CyberCard
          accent="cyan"
          bracket
          scan
          className={cn(
            "flex flex-col overflow-hidden",
            focusMode
              ? "h-[calc(100dvh-140px)] min-h-[520px]"
              : "h-[calc(100dvh-230px)] min-h-[620px] xl:col-span-8",
          )}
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
                  {t("studio.room.chamber")}
                </p>
                <p className="mt-0.5 truncate text-[10.5px] text-slate-500">
                  {project.profile.title}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {focusMode ? (
                <span className="font-mono text-[7px] uppercase tracking-[0.16em] text-slate-500">
                  {t(`studio.room.pressure.${pressure}` as TranslationKey)}
                </span>
              ) : null}
              <Button
                type="button"
                variant="subtle"
                size="sm"
                onClick={() => setFocusMode((prev) => !prev)}
                aria-label={
                  focusMode
                    ? t("studio.room.focus.exit")
                    : t("studio.room.focus.enter")
                }
                aria-pressed={focusMode}
                className="h-7 gap-1.5 px-2 font-mono text-[8px]"
              >
                {focusMode ? (
                  <Minimize2 className="h-3 w-3" />
                ) : (
                  <Maximize2 className="h-3 w-3" />
                )}
                <span className="hidden sm:inline">
                  {focusMode
                    ? t("studio.room.focus.exit")
                    : t("studio.room.focus.enter")}
                </span>
              </Button>

              <Button
                type="button"
                variant="subtle"
                size="sm"
                onClick={handleOpenReport}
                disabled={!canGenerateReport}
                className="h-7 gap-1.5 px-2 font-mono text-[8px]"
              >
                {reportStatus === "loading" ? (
                  <Loader2 className="h-3 w-3 animate-spin" />
                ) : (
                  <FileBarChart2 className="h-3 w-3" />
                )}
                {reportLabel}
              </Button>
            </div>
          </div>

          {!meetsDialogueThreshold && messages.length > 0 ? (
            <div className="flex items-start gap-2 border-b border-white/[0.055] bg-amber-400/[0.04] px-4 py-2 md:px-5">
              <FileBarChart2 className="mt-0.5 h-3 w-3 shrink-0 text-amber-300/70" />
              <p className="text-[11px] leading-5 text-amber-200/75">
                {dialogueThresholdHint}
              </p>
            </div>
          ) : null}

          {authState && !authState.authenticated ? (
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.055] bg-amber-400/[0.04] px-4 py-2 md:px-5">
              <p className="flex items-center gap-2 font-mono text-[8px] uppercase tracking-[0.14em] text-slate-400">
                <LockKeyhole className="h-3 w-3 shrink-0 text-amber-300/70" />
                {t("studio.room.guestBanner")
                  .replace(
                    "{remaining}",
                    String(
                      Math.max(
                        0,
                        authState.guest.limit - authState.guest.turnsUsed,
                      ),
                    ),
                  )
                  .replace("{limit}", String(authState.guest.limit))}
              </p>
              <Link
                href="/login?next=/studio"
                className="shrink-0 font-mono text-[8px] uppercase tracking-[0.14em] text-[#2563eb] transition-opacity hover:opacity-80 dark:text-[#93c5fd]"
              >
                {t("account.signIn")} →
              </Link>
            </div>
          ) : null}

          <DefenseTranscript
            projectTitle={project.profile.title}
            viewer={authState?.user ?? null}
            judges={selectedJudges}
            activeJudge={nextSpeaker}
            judgingJudge={pendingJudge}
            deepInquiry={deepInquiry}
            deepInquiryStartRounds={deepInquiryStartRounds}
            messages={messages}
            chunks={project.document.chunks}
            phase={phase}
            error={error}
            busy={busy}
            onRetry={handleRetry}
          />

          {messages.length === 0 && !calibrationDone && phase === "staged" ? (
            <div className="pointer-events-none relative z-30 h-0">
              <div className="pointer-events-auto absolute inset-x-0 bottom-0 px-4 pb-3">
                <DefenseCalibration
                  scenario={scenario}
                  pressure={pressure}
                  onScenarioChange={handleScenarioChange}
                  onPressureChange={handlePressureChange}
                  onConfirm={handleConfirmCalibration}
                />
              </div>
            </div>
          ) : null}

          <DefenseComposer
            value={draft}
            onChange={setDraft}
            onSend={handleSend}
            onStop={handleStop}
            busy={busy}
            locked={messages.length === 0}
            round={turn}
            attachments={attachments}
            imageBusy={imageBusy}
            imageNotice={imageNotice}
            onAddImages={(files) => {
              void handleAddImages(files);
            }}
            onRemoveImage={handleRemoveImage}
            onDismissImageNotice={dismissImageNotice}
          />
        </CyberCard>

        {focusMode ? null : (
        <div className="space-y-6 xl:col-span-4">
          <JudgeSquadPanel
            judges={selectedJudges}
            activeJudgeId={pendingJudge?.id ?? null}
            phase={phase}
            pressure={pressure}
            onPressureChange={handlePressureChange}
            onRemove={(id) => {
              const next = selectedJudges.filter((judge) => judge.id !== id);
              setSelectedJudges(next);
              persistRoster(next, scenario);
            }}
            onReorder={(next) => {
              setSelectedJudges(next);
              persistRoster(next, scenario);
            }}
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
              {t("studio.room.uplink")}
            </span>
            <span className="flex items-center gap-1.5 font-mono text-[8px] uppercase tracking-[0.16em] text-emerald-300/50">
              <Radio className="h-3 w-3" />
              {t("studio.room.sse")}
            </span>
          </div>
        </div>
        )}
      </div>

      <DefenseReportDialog
        open={reportOpen}
        status={reportStatus}
        error={reportError}
        onClose={handleCloseReport}
        onRetry={() => void handleGenerateReport()}
      />

      <ConfirmDialog
        open={pendingHref !== null}
        title={t("studio.room.leaveGuard.title")}
        description={t("studio.room.leaveGuard.body")}
        cancelLabel={t("studio.room.leaveGuard.stay")}
        confirmLabel={t("studio.room.leaveGuard.leave")}
        onCancel={() => setPendingHref(null)}
        onConfirm={handleLeave}
      />

      {featureNotice ? (
        <div className="fixed bottom-5 right-5 z-[80] w-[min(92vw,22rem)]">
          <Toast
            notice={featureNotice}
            tone={featureNotice.tone}
            closeLabel={t("common.dismissNotice")}
            onClose={() => setFeatureNotice(null)}
          />
        </div>
      ) : null}
    </>
  );
}

function EmptyRoom() {
  const { t } = useLanguage();

  return (
    <EmptyState
      icon={<LockKeyhole className="h-7 w-7" strokeWidth={1.5} />}
      title={t("studio.room.empty.title")}
      description={t("studio.room.empty.body")}
    >
      <Link
        href="/upload"
        className={buttonVariants({ variant: "primary", size: "sm" })}
      >
        <FileText className="h-3.5 w-3.5" />
        {t("studio.room.empty.ingest")}
      </Link>
      <Link
        href="/"
        className={buttonVariants({ variant: "outline", size: "sm" })}
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        {t("nav.commandCenter.label")}
      </Link>
    </EmptyState>
  );
}
