"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Cpu,
  FileLock2,
  FileSearch,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { AgentCouncil } from "@/components/dashboard/AgentCouncil";
import { CyberCard } from "@/components/CyberCard";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { Badge } from "@/components/ui/Badge";
import { ProjectDossier } from "@/components/ingestion/ProjectDossier";
import { TelemetryRail } from "@/components/ingestion/TelemetryRail";
import { UploadConsole, type IngestPhase, type InputMode } from "@/components/ingestion/UploadConsole";
import {
  createDefenseProject,
  DocumentIngestionError,
  parsePastedText,
  parseUploadedFile,
} from "@/lib/pdf-parser";
import { persistProject, setActiveCloudFileId } from "@/lib/session";
import type { DefenseProject, ProjectProfile } from "@/types";

export function IngestionWorkspace() {
  const router = useRouter();
  const { t } = useLanguage();
  const [phase, setPhase] = useState<IngestPhase>("idle");
  const [mode, setMode] = useState<InputMode>("upload");
  const [project, setProject] = useState<DefenseProject | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [parseStage, setParseStage] = useState(0);
  const [pendingFileName, setPendingFileName] = useState("");
  const navigationTimer = useRef<number | null>(null);

  useEffect(() => {
    router.prefetch("/studio");
    return () => {
      if (navigationTimer.current) {
        window.clearTimeout(navigationTimer.current);
      }
    };
  }, [router]);

  const ingestFile = async (file: File) => {
    if (phase === "parsing" || phase === "starting") return;
    await runIngestion(file.name, () => parseUploadedFile(file));
  };

  const ingestText = async (text: string) => {
    if (phase === "parsing" || phase === "starting") return;
    await runIngestion("raw-brief.txt", () => Promise.resolve(parsePastedText(text)));
  };

  const runIngestion = async (
    fileName: string,
    resolveSource: () => Promise<Awaited<ReturnType<typeof parseUploadedFile>>>,
  ) => {
    setPhase("parsing");
    setError(null);
    setProject(null);
    setParseStage(0);
    setPendingFileName(fileName);

    const startedAt = Date.now();
    const stageTimer = window.setInterval(() => {
      setParseStage((current) => Math.min(2, current + 1));
    }, 380);

    try {
      const source = await resolveSource();
      const nextProject = createDefenseProject(source);
      const elapsed = Date.now() - startedAt;

      if (elapsed < 950) {
        await wait(950 - elapsed);
      }

      window.clearInterval(stageTimer);
      setParseStage(3);
      await wait(240);
      setProject(nextProject);
      setPhase("ready");
    } catch (caught) {
      window.clearInterval(stageTimer);
      setError(
        caught instanceof DocumentIngestionError
          ? caught.message
          : t("upload.workspace.error.unexpected"),
      );
      setPhase("idle");
    }
  };

  const handleStart = () => {
    if (!project || phase === "starting") return;

    persistProject(project);
    setPhase("starting");

    // Signed-in users also archive the dossier in the cloud. Guests get a 401
    // and simply keep the browser-local handoff.
    void (async () => {
      try {
        const response = await fetch("/api/files", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "same-origin",
          body: JSON.stringify({ project }),
        });
        if (!response.ok) {
          setActiveCloudFileId(null);
          return;
        }
        const payload: unknown = await response.json();
        const id =
          typeof payload === "object" &&
          payload !== null &&
          typeof (payload as { file?: { id?: unknown } }).file?.id === "string"
            ? (payload as { file: { id: string } }).file.id
            : null;
        setActiveCloudFileId(id);
      } catch {
        setActiveCloudFileId(null);
      }
    })();

    navigationTimer.current = window.setTimeout(() => {
      router.push("/studio");
    }, 820);
  };

  const handleReset = () => {
    setProject(null);
    setPhase("idle");
    setError(null);
    setParseStage(0);
    setPendingFileName("");
  };

  const handleSaveProfile = (profile: ProjectProfile) => {
    setProject((current) =>
      current
        ? {
            ...current,
            profile,
            updatedAt: new Date().toISOString(),
          }
        : current,
    );
  };

  return (
    <>
      <div className="grid items-start gap-6 xl:grid-cols-12">
        <div className="xl:col-span-8">
          {project ? (
            <ProjectDossier
              project={project}
              isStarting={phase === "starting"}
              onSaveProfile={handleSaveProfile}
              onReset={handleReset}
              onStart={handleStart}
            />
          ) : (
            <UploadConsole
              phase={phase}
              mode={mode}
              error={error}
              parseStage={parseStage}
              pendingFileName={pendingFileName}
              onModeChange={setMode}
              onFile={ingestFile}
              onText={ingestText}
              onClearError={() => setError(null)}
            />
          )}
        </div>

        <aside className="space-y-6 xl:col-span-4">
          <TelemetryRail project={project} phase={phase} />

          <CyberCard className="overflow-hidden">
            <div className="flex items-center justify-between border-b border-white/[0.055] px-4 py-3.5">
              <div className="flex items-center gap-2">
                <Cpu className="h-3.5 w-3.5 text-cyan-300/80" strokeWidth={1.6} />
                <span className="font-mono text-[9px] uppercase tracking-[0.2em] text-slate-400">
                  {t("upload.workspace.routing.title")}
                </span>
              </div>
              <Badge
                tone={project ? "cyan" : "amber"}
                dot
                pulse={Boolean(project)}
              >
                {project
                  ? t("upload.workspace.routing.calibrated")
                  : t("upload.workspace.routing.standby")}
              </Badge>
            </div>
            <AgentCouncil dense calibrated={Boolean(project)} />
            <div className="border-t border-white/[0.05] px-4 py-3">
              <p className="text-[10px] leading-5 text-slate-600">
                {project
                  ? t("upload.workspace.routing.noteReady")
                  : t("upload.workspace.routing.noteIdle")}
              </p>
            </div>
          </CyberCard>

          <CyberCard className="p-4">
            <div className="mb-3 flex items-center gap-2">
              <FileLock2 className="h-3.5 w-3.5 text-slate-500" strokeWidth={1.6} />
              <span className="font-mono text-[8.5px] uppercase tracking-[0.2em] text-slate-500">
                {t("upload.workspace.notes.title")}
              </span>
            </div>
            <ul className="space-y-2.5">
              <Note icon={<FileSearch className="h-3 w-3" />}>
                {t("upload.workspace.notes.scanned")}
              </Note>
              <Note icon={<Sparkles className="h-3 w-3" />}>
                {t("upload.workspace.notes.sections")}
              </Note>
              <Note icon={<ShieldCheck className="h-3 w-3" />}>
                {t("upload.workspace.notes.session")}
              </Note>
            </ul>
          </CyberCard>
        </aside>
      </div>

      {phase === "starting" ? (
        <TransitionOverlay project={project} />
      ) : null}
    </>
  );
}

function Note({
  icon,
  children,
}: {
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <li className="flex items-start gap-2.5 text-[10px] leading-5 text-slate-600">
      <span className="mt-0.5 text-slate-700">{icon}</span>
      {children}
    </li>
  );
}

function TransitionOverlay({ project }: { project: DefenseProject | null }) {
  const { t } = useLanguage();

  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center overflow-hidden bg-canvas/90 px-6 backdrop-blur-xl"
      role="status"
      aria-live="assertive"
    >
      <div className="pointer-events-none absolute inset-0 bg-grid-pattern mask-fade" />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-24 animate-scan bg-gradient-to-b from-transparent via-cyan-300/[0.08] to-transparent" />
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-[440px] w-[440px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-cyan-400/[0.045] blur-[90px]" />

      <div className="relative w-full max-w-md animate-fade-up text-center">
        <div className="relative mx-auto grid h-28 w-28 place-items-center">
          <span className="absolute inset-0 rounded-full border border-cyan-300/15" />
          <span className="absolute inset-2 rounded-full border border-dashed border-cyan-300/35 animate-[spin_7s_linear_infinite]" />
          <span className="absolute inset-5 animate-pulse-ring rounded-full border border-cyan-300/30" />
          <span className="absolute inset-6 rounded-full border border-cyan-300/25 bg-cyan-400/[0.07]" />
          <ShieldCheck className="relative h-8 w-8 text-cyan-200" strokeWidth={1.4} />
        </div>

        <p className="mt-7 font-mono text-[9px] uppercase tracking-[0.35em] text-cyan-300/70">
          {t("upload.workspace.transition.establishing")}
        </p>
        <h2 className="mt-3 truncate text-xl font-medium tracking-[-0.025em] text-white">
          {project?.profile.title ?? t("upload.workspace.transition.opening")}
        </h2>
        <p className="mt-2 font-mono text-[8px] uppercase tracking-[0.2em] text-slate-600">
          {t("upload.workspace.transition.serializing")}
        </p>

        <div className="mx-auto mt-7 h-1 w-full max-w-xs overflow-hidden rounded-full bg-white/[0.055]">
          <div className="h-full w-2/3 animate-shimmer rounded-full bg-gradient-to-r from-cyan-400/35 via-cyan-300/80 to-cyan-400/45 bg-[length:200%_100%]" />
        </div>

        <div className="mt-7 flex items-center justify-center gap-2 font-mono text-[7.5px] uppercase tracking-[0.2em] text-slate-700">
          <span className="text-emerald-300/60">
            {t("upload.workspace.transition.secureHandoff")}
          </span>
          <span className="h-1 w-1 rounded-full bg-slate-700" />
          <span>{t("upload.workspace.transition.sessionLocal")}</span>
          <ArrowRight className="h-3 w-3" />
        </div>
      </div>
    </div>
  );
}

function wait(duration: number) {
  return new Promise((resolve) => {
    window.setTimeout(resolve, duration);
  });
}
