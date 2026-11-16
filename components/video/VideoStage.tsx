"use client";

import { useState } from "react";
import { ExternalLink, PlayCircle, Sparkles, VideoOff } from "lucide-react";
import { Tab, Tabs } from "@heroui/react";
import { useLanguage } from "@/components/providers/LanguageProvider";

const INLINE_MEDIA = /\.(mp4|m4v|webm|ogg|ogv|mov)(\?.*)?$/i;

type VideoTab = "demo" | "process";

interface VideoStageProps {
  url: string;
  processUrl: string;
}

interface VideoFrameProps {
  url: string;
  title: string;
  emptyTitle: string;
  emptyHint: string;
}

/** Renders one configured video, or a neutral empty state. */
function VideoFrame({ url, title, emptyTitle, emptyHint }: VideoFrameProps) {
  const { t } = useLanguage();
  const playable = url.trim().length > 0;
  const inlineMedia = playable && INLINE_MEDIA.test(url);

  if (!playable) {
    return (
      <div className="flex min-h-[240px] flex-col items-center justify-center rounded-xl border border-line/70 bg-panel px-6 py-12 text-center">
        <span className="grid h-11 w-11 place-items-center rounded-full border border-line/60">
          <VideoOff className="h-4 w-4 text-slate-500" strokeWidth={1.6} />
        </span>
        <p className="mt-4 text-sm font-semibold text-slate-200">
          {emptyTitle}
        </p>
        <p className="mt-1.5 max-w-sm text-[11.5px] leading-5 text-slate-500">
          {emptyHint}
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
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
            title={title}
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
    </div>
  );
}

/** Video page with a demo video and the AI collaboration replay. */
export function VideoStage({ url, processUrl }: VideoStageProps) {
  const { t } = useLanguage();
  const [tab, setTab] = useState<VideoTab>("demo");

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

      <Tabs
        aria-label={`${t("video.tabDemo")} / ${t("video.tabProcess")}`}
        color="primary"
        variant="underlined"
        selectedKey={tab}
        onSelectionChange={(key) => setTab(key as VideoTab)}
        classNames={{ tabList: "gap-5", panel: "pt-4" }}
      >
        <Tab
          key="demo"
          title={
            <span className="flex items-center gap-1.5">
              <PlayCircle className="h-3.5 w-3.5" strokeWidth={1.7} />
              {t("video.tabDemo")}
            </span>
          }
        >
          <VideoFrame
            url={url}
            title={t("video.tabDemo")}
            emptyTitle={t("video.emptyTitle")}
            emptyHint={t("video.emptyHint")}
          />
        </Tab>
        <Tab
          key="process"
          title={
            <span className="flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5" strokeWidth={1.7} />
              {t("video.tabProcess")}
            </span>
          }
        >
          <VideoFrame
            url={processUrl}
            title={t("video.tabProcess")}
            emptyTitle={t("video.processEmptyTitle")}
            emptyHint={t("video.processEmptyHint")}
          />
        </Tab>
      </Tabs>
    </div>
  );
}
