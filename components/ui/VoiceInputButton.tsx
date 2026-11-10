"use client";

import { useEffect, useRef, useState } from "react";
import { Mic } from "lucide-react";
import { addToast } from "@heroui/react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  length: number;
  [index: number]: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionResultListLike {
  length: number;
  [index: number]: SpeechRecognitionResultLike;
}

interface SpeechRecognitionEventLike extends Event {
  resultIndex: number;
  results: SpeechRecognitionResultListLike;
}

interface SpeechRecognitionErrorEventLike extends Event {
  error: string;
}

interface SpeechRecognitionLike extends EventTarget {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  start(): void;
  stop(): void;
  abort(): void;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
}

type SpeechRecognitionConstructor = new () => SpeechRecognitionLike;

function getRecognitionConstructor(): SpeechRecognitionConstructor | null {
  if (typeof window === "undefined") return null;

  const scopedWindow = window as Window & {
    SpeechRecognition?: SpeechRecognitionConstructor;
    webkitSpeechRecognition?: SpeechRecognitionConstructor;
  };

  return scopedWindow.SpeechRecognition ?? scopedWindow.webkitSpeechRecognition ?? null;
}

export interface VoiceInputButtonProps {
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  maxLength?: number;
  className?: string;
}

/**
 * Browser-native speech-to-text. Transcripts stream into the owning input so
 * the user can review and edit before submitting. Nothing is uploaded by this
 * component; recognition itself is delegated to the browser.
 */
export function VoiceInputButton({
  value,
  onChange,
  disabled = false,
  maxLength,
  className,
}: VoiceInputButtonProps) {
  const { language, t } = useLanguage();
  const [listening, setListening] = useState(false);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const baseRef = useRef("");
  const finalRef = useRef("");

  const notify = (message: string) => {
    addToast({
      title: message,
      color: "warning",
      timeout: 4_000,
      classNames: {
        base: "border border-line/70 bg-panel",
        title: "text-[11px] leading-5 text-[#b45309] dark:text-[#fcd34d]",
      },
    });
  };

  useEffect(() => {
    return () => {
      recognitionRef.current?.abort();
      recognitionRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (disabled && listening) {
      recognitionRef.current?.stop();
      setListening(false);
    }
  }, [disabled, listening]);

  const emit = (transcript: string) => {
    const base = baseRef.current;
    const separator = base.length > 0 && !base.endsWith(" ") ? " " : "";
    const next = `${base}${separator}${transcript}`;

    onChange(maxLength ? next.slice(0, maxLength) : next);
  };

  const toggle = () => {
    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
      return;
    }

    const Recognition = getRecognitionConstructor();
    if (!Recognition) {
      notify(t("voice.unsupported"));
      return;
    }

    const recognition = recognitionRef.current ?? new Recognition();
    recognitionRef.current = recognition;
    recognition.lang = language === "cn" ? "zh-CN" : "en-US";
    recognition.continuous = true;
    recognition.interimResults = true;

    baseRef.current = value;
    finalRef.current = "";

    recognition.onresult = (event) => {
      let finalChunk = "";
      let interim = "";

      for (let index = event.resultIndex; index < event.results.length; index += 1) {
        const result = event.results[index];
        const transcript = result[0]?.transcript ?? "";

        if (result.isFinal) {
          finalChunk += transcript;
        } else {
          interim += transcript;
        }
      }

      if (finalChunk) finalRef.current += finalChunk;
      emit(`${finalRef.current}${interim}`);
    };

    recognition.onerror = (event) => {
      if (event.error === "aborted") return;

      const messages: Record<string, string> = {
        "not-allowed": t("voice.denied"),
        "service-not-allowed": t("voice.denied"),
        "audio-capture": t("voice.noMic"),
        "no-speech": t("voice.noSpeech"),
        network: t("voice.network"),
      };

      notify(messages[event.error] ?? t("voice.error"));
      setListening(false);
    };

    recognition.onend = () => {
      setListening(false);
    };

    try {
      recognition.start();
      setListening(true);
    } catch {
      notify(t("voice.error"));
      setListening(false);
    }
  };

  return (
    <Button
      type="button"
      size="icon"
      variant={listening ? "subtle" : "ghost"}
      onClick={toggle}
      disabled={disabled}
      aria-label={listening ? t("voice.stop") : t("voice.start")}
      aria-pressed={listening}
      title={listening ? t("voice.stop") : t("voice.start")}
      className={cn(
        "relative h-7 w-7 min-w-7 rounded-md",
        listening
          ? "border-[#2563eb]/40 bg-[#2563eb]/10 text-[#2563eb] data-[hover=true]:bg-[#2563eb]/15 dark:border-[#3b82f6]/40 dark:bg-[#3b82f6]/15 dark:text-[#93c5fd] dark:data-[hover=true]:bg-[#3b82f6]/20"
          : "border-transparent text-slate-500 hover:bg-elevated hover:text-[#2563eb] dark:hover:text-[#93c5fd]",
        disabled && "cursor-not-allowed opacity-50",
        className,
      )}
    >
      {listening ? (
        <span className="pointer-events-none absolute inset-0 animate-ping rounded-md bg-[#2563eb]/10" />
      ) : null}
      <Mic className="relative h-3.5 w-3.5" strokeWidth={1.7} />
    </Button>
  );
}
