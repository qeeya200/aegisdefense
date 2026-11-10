"use client";

import {
  Check,
  Download,
  Pencil,
  ScrollText,
  Trash2,
} from "lucide-react";
import {
  Card,
  CardBody,
  CardHeader,
} from "@heroui/react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { UserAvatar } from "@/components/ui/UserAvatar";
import { judgeBio, judgeName } from "@/lib/judges";
import { cn } from "@/lib/utils";
import type { TranslationKey } from "@/lib/i18n";
import type { JudgeProfile, JudgeStyle, JudgeTag } from "@/types";

const TAG_KEYS: Record<JudgeTag, TranslationKey> = {
  security: "judges.tags.security",
  architecture: "judges.tags.architecture",
  pitch: "judges.tags.pitch",
  code: "judges.tags.code",
  research: "judges.tags.research",
  business: "judges.tags.business",
};

const STYLE_KEYS: Record<JudgeStyle, TranslationKey> = {
  sharp: "judges.styles.sharp",
  encouraging: "judges.styles.encouraging",
  technical: "judges.styles.technical",
};

interface JudgeCardProps {
  judge: JudgeProfile;
  mode: "system" | "mine" | "plaza";
  selected: boolean;
  locked: boolean;
  canEdit: boolean;
  importing?: boolean;
  onSelect: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
  onImport?: () => void;
}

export function JudgeCard({
  judge,
  mode,
  selected,
  locked,
  canEdit,
  importing = false,
  onSelect,
  onEdit,
  onDelete,
  onImport,
}: JudgeCardProps) {
  const { t, language } = useLanguage();
  const name = judgeName(judge, language);
  const bio = judgeBio(judge, language);
  const aggressionLabel = t("judges.hub.aggressive").replace(
    "{level}",
    String(judge.aggressiveness),
  );

  return (
    <Card
      shadow="none"
      radius="lg"
      classNames={{
        base: cn(
          "group relative flex h-full flex-col overflow-hidden border bg-panel transition-[border-color,box-shadow,background-color] duration-200",
          selected
            ? "border-line shadow-soft"
            : "border-line/50 hover:border-[#2563eb]/35 hover:shadow-soft",
        ),
      }}
    >
      <span className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#2563eb]/30 to-transparent" />

      <CardHeader className="flex items-start gap-3 px-4 pb-3 pt-4">
        <UserAvatar
          user={{ id: judge.id, nickname: name, avatar: judge.avatar }}
          size="md"
        />
        <div className="min-w-0 flex-1">
          <div className="flex min-w-0 items-center gap-2">
            <h3 className="truncate text-[13px] font-semibold tracking-[-0.01em] text-slate-100">
              {name}
            </h3>
            {judge.isSystem ? (
              <Badge tone="cyan" size="xs">
                {t("judges.hub.systemBadge")}
              </Badge>
            ) : judge.isShared ? (
              <Badge tone="emerald" size="xs">
                {t("judges.hub.sharedBadge")}
              </Badge>
            ) : null}
          </div>

          <div className="mt-1 flex items-center gap-2">
            <span className="font-mono text-[9px] uppercase tracking-[0.12em] text-slate-500">
              {t(STYLE_KEYS[judge.style])}
            </span>
            <span
              aria-label={aggressionLabel}
              title={aggressionLabel}
              className="flex items-center gap-0.5"
            >
              {[1, 2, 3, 4, 5].map((level) => (
                <span
                  key={level}
                  className={cn(
                    "h-1 w-2.5 rounded-full transition-colors",
                    level <= judge.aggressiveness
                      ? "bg-[#2563eb]"
                      : "bg-slate-500/20",
                  )}
                />
              ))}
            </span>
          </div>
        </div>

        {mode === "mine" && canEdit ? (
          <div className="flex shrink-0 items-center gap-1">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={onEdit}
              aria-label={t("judges.hub.edit")}
              title={t("judges.hub.edit")}
              className="h-7 w-7 min-w-7 rounded-md border border-transparent text-slate-500 hover:border-line/60 hover:text-[#2563eb] dark:hover:text-[#93c5fd]"
            >
              <Pencil className="h-3.5 w-3.5" />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={onDelete}
              aria-label={t("judges.hub.delete")}
              title={t("judges.hub.delete")}
              className="h-7 w-7 min-w-7 rounded-md border border-transparent text-slate-500 hover:border-line/60 hover:text-[#b45309] dark:hover:text-[#fcd34d]"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </Button>
          </div>
        ) : null}
      </CardHeader>

      <CardBody className="flex flex-1 flex-col gap-3 px-4 pb-4 pt-0">
        <p className="line-clamp-3 min-h-[60px] text-[11.5px] leading-5 text-slate-500">
          {bio || t("judges.editor.bioPlaceholder")}
        </p>

        <div className="flex flex-wrap gap-1.5">
          {judge.tags.map((tag) => (
            <Badge key={tag} tone="neutral" size="tag">
              {t(TAG_KEYS[tag])}
            </Badge>
          ))}
        </div>

        {mode === "plaza" && judge.fileCount > 0 ? (
          <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-line/60 bg-[#2563eb]/[0.05] px-2 py-1 text-[9.5px] text-slate-500">
            <ScrollText className="h-3 w-3 text-[#2563eb] dark:text-[#93c5fd]" />
            {t("judges.editor.readOnlyBadge").replace(
              "{count}",
              String(judge.fileCount),
            )}
          </span>
        ) : null}

        {mode === "plaza" ? (
          <div className="flex items-center gap-2">
            <UserAvatar
              user={{
                id: judge.creatorId ?? undefined,
                nickname: judge.creatorName,
                avatar: judge.creatorAvatar,
                status: judge.creatorStatus,
              }}
              size="xs"
              showStatus
            />
            <span className="truncate text-[10px] text-slate-500">
              {judge.creatorName
                ? t("judges.hub.creator").replace("{name}", judge.creatorName)
                : t("judges.hub.communityCreator")}
            </span>
          </div>
        ) : null}

        <div className="mt-auto space-y-3 border-t border-white/[0.05] pt-3">
          <div className="flex items-center justify-between gap-2 font-mono text-[8px] uppercase tracking-[0.12em] text-slate-600">
            <span>
              {t("judges.hub.usedTimes").replace(
                "{count}",
                String(judge.usageCount),
              )}
            </span>
            {!judge.isSystem ? (
              <span className="flex items-center gap-1">
                <ScrollText className="h-3 w-3" />
                {t("judges.hub.documents").replace(
                  "{count}",
                  String(judge.fileCount),
                )}
              </span>
            ) : null}
          </div>

          {mode === "plaza" ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="w-full justify-center gap-1.5"
              onClick={onImport}
              disabled={importing}
              title={locked ? t("judges.hub.lockedTab") : undefined}
            >
              <Download className="h-3.5 w-3.5" />
              {importing
                ? t("judges.editor.saving")
                : t("judges.hub.importToMine")}
            </Button>
          ) : (
            <Button
              type="button"
              variant={selected ? "outline" : "primary"}
              size="sm"
              className="w-full justify-center gap-1.5"
              onClick={onSelect}
              title={locked ? t("judges.hub.lockedTab") : undefined}
              aria-pressed={selected}
            >
              {selected ? <Check className="h-3.5 w-3.5" /> : null}
              {selected
                ? t("judges.hub.selected")
                : t("judges.hub.selectForDefense")}
            </Button>
          )}
        </div>
      </CardBody>
    </Card>
  );
}
