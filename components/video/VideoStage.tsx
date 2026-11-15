"use client";

import { ExternalLink, PlayCircle, VideoOff } from "lucide-react";
import { useLanguage } from "@/components/providers/LanguageProvider";

const INLINE_MEDIA = /\.(mp4|m4v|webm|ogg|ogv|mov)(\?.*)?$/i;

interface VideoStageProps {
  url: string;
}

/** Renders the configured briefing video, or a neutral empty state. */
export function VideoStage({ url }: VideoStageProps) {
  const { t } = useLanguage();
  const playable = url.trim().length > 0;
  const inlineMedia = playable && INLINE_MEDIA.test(url);

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-5 py-2">
      <div>
        <div className="flex items-center gap-2.5">
          <PlayCircle className="h-4 w-4 text-cyan-400" strokeWidth={1.6} />
          <h1 className="text-lg font-semibold tracking-[-0.02em] text-slate-100">
            {t("video.title")}
          </h1>
        </div>
        <p className="mt-1.5 text-[11.5px] leading-5 text-slate-400">
          {t("video.subtitle")}
        </p>
      </div>

      {playable ? (
        <>
          <div className="overflow-hidden rounded-xl border border-line/70 bg-black">
            {inlineMedia ? (
              <video
                className="aspect-video w-full"
                src={url}
                controls
                playsInline
                preload="metadata"
              >
                {t("video.unsupported")}
              </video>
            ) : (
              <iframe
                className="aspect-video w-full"
                src={url}
                title={t("video.title")}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
                allowFullScreen
                referrerPolicy="strict-origin-when-cross-origin"
              />
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-[10.5px] leading-4 text-slate-500">
              {inlineMedia ? t("video.cardHint") : t("video.embeddedHint")}
            </p>
            <a
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-slate-500 transition-colors hover:text-cyan-400"
            >
              {t("video.openExternal")}
              <ExternalLink className="h-3 w-3" />
            </a>
          </div>
        </>
      ) : (
        <div className="glass-surface flex min-h-[240px] flex-col items-center justify-center rounded-xl px-6 py-12 text-center">
          <span className="grid h-11 w-11 place-items-center rounded-full border border-line/60">
            <VideoOff className="h-4 w-4 text-slate-500" strokeWidth={1.6} />
          </span>
          <p className="mt-4 text-sm font-semibold text-slate-200">
            {t("video.emptyTitle")}
          </p>
          <p className="mt-1.5 max-w-sm text-[11.5px] leading-5 text-slate-500">
            {t("video.emptyHint")}
          </p>
        </div>
      )}
    </div>
  );
}
