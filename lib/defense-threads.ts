export interface ThreadMessageLike {
  id?: string;
  role: string;
  content: string;
  wrapUp?: boolean;
  at?: string;
}

export type ThreadStatus = "awaiting-answer" | "answered" | "closed";

export interface TranscriptThread<T extends ThreadMessageLike> {
  id: string;
  judgeId: string | null;
  /** The first examiner question — anchors the thread. */
  rootQuestion: T;
  /** Messages in original transcript order: judge question, answer, follow-up… */
  messages: T[];
  /** Number of non-wrap-up examiner turns in this thread. */
  rounds: number;
  lastAt: string | null;
  status: ThreadStatus;
}

function isAssistant(message: ThreadMessageLike): boolean {
  return message.role !== "user";
}

/**
 * Group a flat transcript into examiner threads.
 *
 * A thread opens on an examiner question and keeps absorbing messages until a
 * different examiner speaks. User answers always join the thread above them;
 * leading user messages (no examiner yet) are ignored so the transcript never
 * starts with an orphan group.
 */
export function groupTranscriptByThread<T extends ThreadMessageLike>(
  messages: T[],
  getJudgeId: (message: T) => string | null,
): TranscriptThread<T>[] {
  const threads: TranscriptThread<T>[] = [];

  messages.forEach((message, index) => {
    if (!isAssistant(message)) {
      const current = threads[threads.length - 1];
      if (current) current.messages.push(message);
      return;
    }

    const judgeId = getJudgeId(message);
    const current = threads[threads.length - 1];

    if (current && current.judgeId === judgeId) {
      current.messages.push(message);
      return;
    }

    threads.push({
      id: `thread-${message.id ?? index}`,
      judgeId,
      rootQuestion: message,
      messages: [message],
      rounds: 0,
      lastAt: null,
      status: "awaiting-answer",
    });
  });

  return threads.map((thread) => finalizeThread(thread));
}

function finalizeThread<T extends ThreadMessageLike>(
  thread: TranscriptThread<T>,
): TranscriptThread<T> {
  const rounds = thread.messages.filter(
    (message) => isAssistant(message) && !message.wrapUp,
  ).length;
  const last = thread.messages[thread.messages.length - 1];
  const dated = [...thread.messages]
    .reverse()
    .find((message) => Boolean(message.at));
  const status: ThreadStatus =
    last.wrapUp === true
      ? "closed"
      : isAssistant(last)
        ? "awaiting-answer"
        : "answered";

  return {
    ...thread,
    rounds,
    lastAt: dated?.at ?? null,
    status,
  };
}

export interface CollapsedThreadWindow<T> {
  /** Always shown: the opening question. */
  head: T[];
  /** Reserved for callers that want a pinned tail; currently always empty. */
  tail: T[];
  /** Examiner turns hidden behind the expand control. */
  hiddenCount: number;
}

/**
 * Collapsed view keeps only the opening question; everything after it folds
 * away. When a thread has a single message there is nothing to collapse.
 */
export function collapseThreadWindow<T extends ThreadMessageLike>(
  messages: T[],
): CollapsedThreadWindow<T> {
  if (messages.length <= 1) {
    return { head: messages, tail: [], hiddenCount: 0 };
  }

  const rest = messages.slice(1);
  const hiddenCount = rest.filter(
    (message) => isAssistant(message) && !message.wrapUp,
  ).length;

  return { head: messages.slice(0, 1), tail: [], hiddenCount };
}
