import type { Metadata } from "next";
import { ExternalLink, PlayCircle } from "lucide-react";

const VIDEO_URL =
  "https://chuanzhi-1258983377.cos.ap-guangzhou.myqcloud.com/%E4%BB%8B%E7%BB%8D%E8%A7%86%E9%A2%91.mp4";

export const metadata: Metadata = {
  title: "介绍视频",
  description: "AegisDefense 介绍视频",
};

export default function VideoPage() {
  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-5 py-2">
      <div className="flex items-center gap-2.5">
        <PlayCircle className="h-4 w-4 text-cyan-400" strokeWidth={1.6} />
        <h1 className="text-lg font-semibold tracking-[-0.02em] text-slate-100">
          介绍视频
        </h1>
      </div>

      <div className="overflow-hidden rounded-xl border border-line/70 bg-black">
        <video
          className="aspect-video w-full"
          src={VIDEO_URL}
          controls
          playsInline
          preload="metadata"
        >
          当前浏览器不支持内嵌视频播放。
        </video>
      </div>

      <a
        href={VIDEO_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-slate-500 transition-colors hover:text-cyan-400"
      >
        在新窗口打开视频
        <ExternalLink className="h-3 w-3" />
      </a>
    </div>
  );
}
