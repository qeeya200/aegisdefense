"use client";

import { useState } from "react";
import {
  ArrowRight,
  Check,
  FileText,
  Layers,
  PenLine,
  RefreshCw,
  ScanLine,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react";
import { CyberCard } from "@/components/CyberCard";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { Input, Textarea } from "@heroui/react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import type { TranslationKey } from "@/lib/i18n";
import { cn, formatBytes, formatNumber } from "@/lib/utils";
import type { DefenseProject, ProjectProfile } from "@/types";

interface ProjectDossierProps {
  project: DefenseProject;
  isStarting: boolean;
  onSaveProfile: (profile: ProjectProfile) => void;
  onReset: () => void;
  onStart: () => void;
}

interface ProfileDraft {
  title: string;
  domain: string;
  techStack: string;
  abstract: string;
  innovations: string;
}

const FIELD_CLASSES = {
  inputWrapper:
    "rounded-md border border-white/[0.08] bg-black/25 px-3 shadow-none data-[hover=true]:bg-black/25 group-data-[focus=true]:border-cyan-400/40 group-data-[focus=true]:bg-cyan-400/[0.025]",
  input: "text-[12px] leading-5 text-slate-200 placeholder:text-slate-600",
};

export function ProjectDossier({
  project,
  isStarting,
  onSaveProfile,
  onReset,
  onStart,
}: ProjectDossierProps) {
  const { t } = useLanguage();
  const [editing, setEditing] = useState(false);
  const [formError, setFormError] = useState<TranslationKey | "">("");
  const [draft, setDraft] = useState<ProfileDraft>(() =>
    profileToDraft(project.profile),
  );

  const confidence = Math.round(project.analysis.confidence * 100);

  const enterEdit = () => {
    setDraft(profileToDraft(project.profile));
    setFormError("");
    setEditing(true);
  };

  const save = () => {
    if (draft.title.trim().length < 3) {
      setFormError("upload.dossier.edit.errors.title");
      return;
    }
    if (draft.abstract.trim().length < 20) {
      setFormError("upload.dossier.edit.errors.abstract");
      return;
    }

    onSaveProfile({
      title: draft.title.trim(),
      domain: draft.domain.trim() || t("upload.dossier.edit.defaultDomain"),
      techStack: draft.techStack
        .split(/[,;\n]/)
        .map((item) => item.trim())
        .filter(Boolean),
      abstract: draft.abstract.trim(),
      innovations: draft.innovations
        .split("\n")
        .map((item) => item.replace(/^[-*•]\s*/, "").trim())
        .filter(Boolean),
    });
    setEditing(false);
    setFormError("");
  };

  return (
    <CyberCard
      accent="cyan"
      bracket
      scan
      className="animate-fade-up overflow-hidden"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.055] bg-white/[0.012] px-4 py-3 md:px-5">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-rose-400/70" />
            <span className="h-2 w-2 rounded-full bg-amber-300/70" />
            <span className="h-2 w-2 rounded-full bg-emerald-300/70" />
          </div>
          <span className="h-4 w-px bg-white/[0.08]" />
          <span className="font-mono text-[9px] uppercase tracking-[0.2em] text-slate-500">
            {t("upload.dossier.header.title")}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <Badge
            tone={isStarting ? "cyan" : "emerald"}
            dot
            pulse={isStarting}
          >
            {isStarting
              ? t("upload.dossier.header.arming")
              : t("upload.dossier.header.ready")}
          </Badge>
          {!editing ? (
            <>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={enterEdit}
                aria-label={t("upload.dossier.header.edit")}
                className="h-7 w-7 min-w-7 rounded border border-white/[0.07] text-slate-500 hover:border-cyan-400/30 hover:bg-cyan-400/[0.05] hover:text-cyan-200"
              >
                <PenLine className="h-3 w-3" />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={onReset}
                aria-label={t("upload.dossier.header.replace")}
                className="h-7 w-7 min-w-7 rounded border border-white/[0.07] text-slate-500 hover:border-white/15 hover:bg-white/[0.04] hover:text-slate-200"
              >
                <RefreshCw className="h-3 w-3" />
              </Button>
            </>
          ) : null}
        </div>
      </div>

      <div className="relative p-5 md:p-7">
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-cyan-400/[0.025] to-transparent"
          aria-hidden="true"
        />

        {editing ? (
          <div className="relative space-y-5">
            <div>
              <div className="mb-2 flex items-center justify-between">
                <span className="font-mono text-[8px] uppercase tracking-[0.2em] text-cyan-300/70">
                  {t("upload.dossier.edit.eyebrow")}
                </span>
                <span className="font-mono text-[8px] uppercase tracking-[0.14em] text-slate-700">
                  {t("upload.dossier.edit.sessionNote")}
                </span>
              </div>
              <h2 className="text-lg font-medium tracking-[-0.02em] text-slate-200">
                {t("upload.dossier.edit.heading")}
              </h2>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field label={t("upload.dossier.edit.title")}>
                <Input
                  value={draft.title}
                  onChange={(event) =>
                    setDraft((current) => ({
                      ...current,
                      title: event.target.value,
                    }))
                  }
                  placeholder={t("upload.dossier.edit.titlePlaceholder")}
                  radius="md"
                  variant="flat"
                  classNames={FIELD_CLASSES}
                />
              </Field>
              <Field label={t("upload.dossier.edit.domain")}>
                <Input
                  value={draft.domain}
                  onChange={(event) =>
                    setDraft((current) => ({
                      ...current,
                      domain: event.target.value,
                    }))
                  }
                  placeholder={t("upload.dossier.edit.domainPlaceholder")}
                  radius="md"
                  variant="flat"
                  classNames={FIELD_CLASSES}
                />
              </Field>
            </div>

            <Field
              label={t("upload.dossier.edit.techStack")}
              hint={t("upload.dossier.edit.techStackHint")}
            >
              <Input
                value={draft.techStack}
                onChange={(event) =>
                  setDraft((current) => ({
                    ...current,
                    techStack: event.target.value,
                  }))
                }
                placeholder={t("upload.dossier.edit.techStackPlaceholder")}
                radius="md"
                variant="flat"
                classNames={FIELD_CLASSES}
              />
            </Field>

            <Field label={t("upload.dossier.edit.abstract")}>
              <Textarea
                value={draft.abstract}
                onChange={(event) =>
                  setDraft((current) => ({
                    ...current,
                    abstract: event.target.value,
                  }))
                }
                placeholder={t("upload.dossier.edit.abstractPlaceholder")}
                radius="md"
                variant="flat"
                minRows={4}
                classNames={{
                  ...FIELD_CLASSES,
                  inputWrapper: cn(
                    FIELD_CLASSES.inputWrapper,
                    "min-h-[128px] py-2.5",
                  ),
                }}
              />
            </Field>

            <Field
              label={t("upload.dossier.edit.innovations")}
              hint={t("upload.dossier.edit.innovationsHint")}
            >
              <Textarea
                value={draft.innovations}
                onChange={(event) =>
                  setDraft((current) => ({
                    ...current,
                    innovations: event.target.value,
                  }))
                }
                placeholder={t("upload.dossier.edit.innovationsPlaceholder")}
                radius="md"
                variant="flat"
                minRows={3}
                classNames={{
                  ...FIELD_CLASSES,
                  inputWrapper: cn(
                    FIELD_CLASSES.inputWrapper,
                    "min-h-[110px] py-2.5",
                  ),
                  input: cn(FIELD_CLASSES.input, "font-mono text-[11px]"),
                }}
              />
            </Field>

            {formError ? (
              <p className="rounded border border-rose-400/20 bg-rose-400/[0.05] px-3 py-2 font-mono text-[9px] tracking-[0.08em] text-rose-200/80">
                {t(formError)}
              </p>
            ) : null}

            <div className="flex flex-wrap items-center justify-end gap-2 border-t border-white/[0.055] pt-4">
              <Button
                type="button"
                variant="ghost"
                onClick={() => {
                  setEditing(false);
                  setFormError("");
                }}
              >
                <X className="h-3.5 w-3.5" />
                {t("upload.dossier.edit.cancel")}
              </Button>
              <Button type="button" onClick={save}>
                <Check className="h-3.5 w-3.5" />
                {t("upload.dossier.edit.save")}
              </Button>
            </div>
          </div>
        ) : (
          <>
            <div className="relative">
              <div className="flex flex-wrap items-center gap-2.5">
                <Badge tone="violet">{project.profile.domain}</Badge>
                <span className="font-mono text-[8px] uppercase tracking-[0.18em] text-slate-600">
                  {t("upload.dossier.analysis.confidence")}
                </span>
                <span className="font-mono text-[9px] text-cyan-200">
                  {confidence}%
                </span>
                <span className="hidden h-1 w-1 rounded-full bg-slate-700 sm:block" />
                <span className="hidden font-mono text-[8px] uppercase tracking-[0.15em] text-slate-600 sm:block">
                  {project.document.kind}{" "}
                  {t("upload.dossier.analysis.sourceSuffix")}
                </span>
              </div>

              <h2 className="mt-4 max-w-4xl text-balance text-2xl font-semibold leading-tight tracking-[-0.035em] text-white md:text-[2rem]">
                {project.profile.title}
              </h2>

              <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px] text-slate-500">
                <span className="flex items-center gap-1.5">
                  <FileText className="h-3 w-3 text-slate-600" />
                  {project.document.fileName}
                </span>
                <span className="hidden h-1 w-1 rounded-full bg-slate-700 sm:block" />
                <span>{formatBytes(project.document.size)}</span>
                <span className="hidden h-1 w-1 rounded-full bg-slate-700 sm:block" />
                <span>
                  {project.document.pageCount}{" "}
                  {project.document.pageCount === 1
                    ? t("upload.dossier.analysis.page")
                    : t("upload.dossier.analysis.pages")}
                </span>
                <span className="hidden h-1 w-1 rounded-full bg-slate-700 sm:block" />
                <span>
                  {formatNumber(project.document.wordCount)}{" "}
                  {t("upload.dossier.analysis.words")}
                </span>
              </div>
            </div>

            <div className="mt-7 grid gap-5 lg:grid-cols-12">
              <section className="overflow-hidden rounded-lg border border-white/[0.06] bg-black/20 p-4 lg:col-span-7 md:p-5">
                <SectionTitle icon={<ScanLine className="h-3 w-3" />}>
                  {t("upload.dossier.sections.abstract")}
                </SectionTitle>
                <p className="mt-3 text-[12.5px] leading-6 text-slate-400">
                  {project.profile.abstract}
                </p>
              </section>

              <section className="overflow-hidden rounded-lg border border-white/[0.06] bg-black/20 p-4 lg:col-span-5 md:p-5">
                <SectionTitle icon={<Layers className="h-3 w-3" />}>
                  {t("upload.dossier.sections.stack")}
                </SectionTitle>

                {project.profile.techStack.length > 0 ? (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {project.profile.techStack.map((technology) => (
                      <Badge key={technology} tone="plain" size="tag">
                        {technology}
                      </Badge>
                    ))}
                  </div>
                ) : (
                  <p className="mt-3 text-[11px] leading-5 text-slate-600">
                    {t("upload.dossier.stackEmpty")}
                  </p>
                )}

                <div className="mt-5 border-t border-white/[0.05] pt-4">
                  <div className="flex items-center justify-between font-mono text-[8px] uppercase tracking-[0.16em]">
                    <span className="text-slate-600">
                      {t("upload.dossier.readiness")}
                    </span>
                    <span className="text-emerald-300/70">
                      {t("upload.dossier.indexed")}
                    </span>
                  </div>
                  <div className="mt-2.5 h-1 overflow-hidden rounded-full bg-white/[0.05]">
                    <div className="h-full w-full bg-gradient-to-r from-cyan-500/60 via-cyan-400/60 to-cyan-300/50" />
                  </div>
                  <div className="mt-2 flex items-center justify-between font-mono text-[7.5px] uppercase tracking-[0.13em] text-slate-700">
                    <span>
                      {project.document.chunks.length}{" "}
                      {t("upload.dossier.chunks")}
                    </span>
                    <span>
                      {formatNumber(
                        project.document.chunks.reduce(
                          (total, chunk) => total + chunk.tokenEstimate,
                          0,
                        ),
                      )}{" "}
                      {t("upload.dossier.estTokens")}
                    </span>
                  </div>
                </div>
              </section>
            </div>

            <section className="mt-5">
              <div className="mb-3 flex items-center justify-between">
                <SectionTitle icon={<Sparkles className="h-3 w-3" />}>
                  {t("upload.dossier.sections.innovations")}
                </SectionTitle>
                <span className="font-mono text-[8px] uppercase tracking-[0.16em] text-slate-700">
                  {String(project.profile.innovations.length).padStart(2, "0")}{" "}
                  {t("upload.dossier.signals")}
                </span>
              </div>

              {project.profile.innovations.length > 0 ? (
                <div className="grid gap-2.5 md:grid-cols-2">
                  {project.profile.innovations.map((innovation, index) => (
                    <div
                      key={`${innovation.slice(0, 24)}-${index}`}
                      className="group flex gap-3 overflow-hidden rounded-lg border border-white/[0.055] bg-white/[0.018] p-3.5 transition-colors hover:border-cyan-400/20 hover:bg-cyan-400/[0.025]"
                    >
                      <span className="font-mono text-[9px] tracking-[0.1em] text-cyan-300/55">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <p className="text-[11px] leading-5 text-slate-400">
                        {innovation}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="overflow-hidden rounded-lg border border-dashed border-white/[0.08] bg-black/20 px-4 py-5 text-center text-[11px] text-slate-600">
                  {t("upload.dossier.innovationEmpty")}
                </div>
              )}
            </section>

            {project.analysis.detectedSections.length > 0 ? (
              <div className="mt-5 flex flex-wrap items-center gap-2">
                <span className="font-mono text-[7.5px] uppercase tracking-[0.16em] text-slate-700">
                  {t("upload.dossier.sections.detected")}
                </span>
                {project.analysis.detectedSections.map((section) => (
                  <Badge key={section} tone="emerald" size="tag">
                    {section}
                  </Badge>
                ))}
              </div>
            ) : null}
          </>
        )}
      </div>

      {!editing ? (
        <div className="border-t border-white/[0.055] bg-black/20">
          <div className="grid grid-cols-2 divide-x divide-white/[0.045] sm:grid-cols-4">
            <DossierMetric
              label={t("upload.dossier.metrics.words")}
              value={formatNumber(project.document.wordCount)}
            />
            <DossierMetric
              label={t("upload.dossier.metrics.chunks")}
              value={formatNumber(project.document.chunks.length)}
            />
            <DossierMetric
              label={t("upload.dossier.metrics.pages")}
              value={String(project.document.pageCount)}
            />
            <DossierMetric
              label={t("upload.dossier.metrics.source")}
              value={
                project.document.source === "paste"
                  ? t("upload.dossier.metrics.rawText")
                  : project.document.kind.toUpperCase()
              }
            />
          </div>

          <div className="flex flex-col gap-3 border-t border-white/[0.05] p-4 sm:flex-row sm:items-center sm:justify-between md:px-5">
            <div className="flex items-center gap-2 font-mono text-[8px] uppercase tracking-[0.15em] text-slate-600">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-300/60" />
              {t("upload.dossier.ready")}
            </div>
            <Button
              type="button"
              size="lg"
              loading={isStarting}
              onClick={onStart}
              className="w-full sm:w-auto"
            >
              {isStarting
                ? t("upload.dossier.starting")
                : t("upload.dossier.start")}
              {!isStarting ? <ArrowRight className="h-4 w-4" /> : null}
            </Button>
          </div>
        </div>
      ) : null}
    </CyberCard>
  );
}

function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 flex items-center justify-between font-mono text-[8px] uppercase tracking-[0.16em] text-slate-500">
        {label}
        {hint ? <span className="text-slate-700">{hint}</span> : null}
      </span>
      {children}
    </label>
  );
}

function SectionTitle({
  icon,
  children,
}: {
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-center gap-2 font-mono text-[8.5px] uppercase tracking-[0.2em] text-slate-500">
      <span className="text-cyan-300/60">{icon}</span>
      {children}
    </div>
  );
}

function DossierMetric({ label, value }: { label: string; value: string }) {
  return (
    <div className="px-4 py-3">
      <p className="font-mono text-[7.5px] uppercase tracking-[0.16em] text-slate-600">
        {label}
      </p>
      <p className="mt-1 font-mono text-[11px] text-slate-300">{value}</p>
    </div>
  );
}

function profileToDraft(profile: ProjectProfile): ProfileDraft {
  return {
    title: profile.title,
    domain: profile.domain,
    techStack: profile.techStack.join(", "),
    abstract: profile.abstract,
    innovations: profile.innovations.join("\n"),
  };
}
