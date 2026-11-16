import type { Metadata } from "next";
import { VideoStage } from "@/components/video/VideoStage";
import { getGlobalSettings } from "@/lib/db";

export const metadata: Metadata = {
  title: "介绍视频",
  description: "Vetrum 介绍视频",
};

export const dynamic = "force-dynamic";

export default async function VideoPage() {
  const settings = await getGlobalSettings();
  return (
    <VideoStage
      url={settings.video.url}
      processUrl={settings.video.processUrl}
    />
  );
}
