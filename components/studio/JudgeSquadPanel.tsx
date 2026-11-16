"use client";

import { useState } from "react";
import Link from "next/link";
import { Gauge, GripVertical, Users, X } from "lucide-react";
import {
  Card,
  CardBody,
  CardHeader,
  Select,
  SelectItem,
} from "@heroui/react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { Button } from "@/components/ui/Button";
import { UserAvatar } from "@/components/ui/UserAvatar";
import { judgeName } from "@/lib/judges";
import type { TranslationKey } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import type {
  DefensePressure,
  DefenseRoomPhase,
  JudgeProfile,
  JudgeStyle,
} from "@/types";

const PRESSURE_LEVELS: Array<{
  value: DefensePressure;
  key: TranslationKey;
}> = [
  { value: "calm", key: "judges.squad.pressureCalm" },
  { value: "standard", key: "judges.squad.pressureStandard" },
  { value: "relentless", key: "judges.squad.pressureRelentless" },
];

const STYLE_KEYS: Record<JudgeStyle, TranslationKey> = {
  sharp: "judges.styles.sharp",
  encouraging: "judges.styles.encouraging",
  technical: "judges.styles.technical",
  socratic: "judges.styles.socratic",
  pragmatic: "judges.styles.pragmatic",
  empathetic: "judges.styles.empathetic",
};

interface JudgeSquadPanelProps {
  judges: JudgeProfile[];
  onRemove: (id: string) => void;
  onReorder: (next: JudgeProfile[]) => void;
  activeJudgeId?: string | null;
  phase?: DefenseRoomPhase;
  pressure?: DefensePressure;
  onPressureChange?: (next: DefensePressure) => void;
}

export function JudgeSquadPanel({
  judges,
  onRemove,
  onReorder,
  activeJudgeId = null,
  phase = "staged",
  pressure = "standard",
  onPressureChange,
}: JudgeSquadPanelProps) {
  const { t, language } = useLanguage();
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [overId, setOverId] = useState<string | null>(null);
  const sortable = judges.length > 1;

  const move = (id: string, direction: -1 | 1) => {
    const index = judges.findIndex((judge) => judge.id === id);
    const target = index + direction;
    if (index < 0 || target < 0 || target >= judges.length) return;

    const next = [...judges];
    const [entry] = next.splice(index, 1);
    next.splice(target, 0, entry);
    onReorder(next);
  };

  const dropOn = (targetId: string) => {
    const sourceId = draggingId;
    setDraggingId(null);
    setOverId(null);
    if (!sourceId || sourceId === targetId) return;

    const from = judges.findIndex((judge) => judge.id === sourceId);
    const to = judges.findIndex((judge) => judge.id === targetId);
    if (from < 0 || to < 0) return;

    const next = [...judges];
    const [entry] = next.splice(from, 1);
    next.splice(to, 0, entry);
    onReorder(next);
  };

  return (
    <Card
      shadow="none"
      radius="lg"
      classNames={{
        base: "glass-surface overflow-hidden",
      }}
    >
      <CardHeader className="flex items-center gap-2 border-b border-white/[0.055] bg-white/[0.012] px-4 py-3.5">
        <Users className="h-3.5 w-3.5 text-[#2563eb] dark:text-[#93c5fd]" />
        <span className="font-mono text-[9px] uppercase tracking-[0.2em] text-slate-400">
          {t("judges.squad.title")}
        </span>
        {onPressureChange ? (
          <Select
            aria-label={t("judges.squad.pressureLabel")}
            disallowEmptySelection
            size="sm"
            radius="lg"
            variant="flat"
            selectedKeys={[pressure]}
            onSelectionChange={(keys) => {
              if (keys === "all") return;
              const [next] = Array.from(keys);
              if (typeof next === "string") {
                onPressureChange(next as DefensePressure);
              }
            }}
            className="ml-auto w-[88px]"
            classNames={{
              mainWrapper: "h-6 min-h-6",
              trigger:
                "h-6 min-h-6 rounded-md border border-line/60 bg-white/[0.02] px-1.5 shadow-none data-[hover=true]:bg-white/[0.02] group-data-[focus=true]:border-[#2563eb]/40 group-data-[focus=true]:bg-white/[0.02]",
              innerWrapper: "min-h-6 py-0",
              value:
                "whitespace-nowrap font-mono text-[8px] tracking-[0.02em] text-[#2563eb] dark:text-[#93c5fd]",
              selectorIcon: "h-3 w-3 text-slate-500",
              popoverContent: "min-w-[120px] border border-line/60 bg-panel p-1",
            }}
          >
            {PRESSURE_LEVELS.map((level) => (
              <SelectItem
                key={level.value}
                textValue={t(level.key)}
                classNames={{
                  base: "min-h-0 gap-1.5 rounded px-2 py-1 data-[hover=true]:bg-white/[0.04]",
                  title:
                    "font-mono text-[10.5px] tracking-[0.04em] text-slate-700 dark:text-slate-200",
                  selectedIcon: "h-3 w-3 text-[#2563eb] dark:text-[#93c5fd]",
                }}
              >
                {t(level.key)}
              </SelectItem>
            ))}
          </Select>
        ) : null}
        {sortable ? (
          <span
            className={cn(
              "hidden font-mono text-[7px] uppercase tracking-[0.14em] text-slate-600 lg:inline",
              onPressureChange ? "" : "ml-auto",
            )}
          >
            {t("judges.squad.reorder")}
          </span>
        ) : null}
      </CardHeader>

      {judges.length === 0 ? (
        <CardBody className="p-3.5">
          <div className="rounded-lg border border-dashed border-line/70 bg-white/[0.012] px-4 py-6 text-center">
            <Users className="mx-auto h-5 w-5 text-slate-600" />
            <p className="mt-2.5 text-[11px] leading-5 text-slate-500">
              {t("judges.squad.empty")}
            </p>
            <Link
              href="/judges"
              className="mt-3 inline-flex items-center gap-1 text-[11px] text-[#2563eb] transition-opacity hover:opacity-80 dark:text-[#93c5fd]"
            >
              {t("judges.squad.pick")} →
            </Link>
          </div>
        </CardBody>
      ) : (
        <CardBody className="p-0">
          <div className="divide-y divide-white/[0.045]">
            {judges.map((judge) => {
              const name = judgeName(judge, language);
              const holdsFloor = activeJudgeId === judge.id;
              const activity = holdsFloor
                ? phase === "streaming"
                  ? "speaking"
                  : phase === "thinking"
                    ? "thinking"
                    : "idle"
                : "idle";

              return (
                <div
                  key={judge.id}
                  draggable={sortable}
                  onDragStart={(event) => {
                    if (!sortable) return;
                    setDraggingId(judge.id);
                    event.dataTransfer.effectAllowed = "move";
                    event.dataTransfer.setData("text/plain", judge.id);
                  }}
                  onDragOver={(event) => {
                    if (!draggingId || draggingId === judge.id) return;
                    event.preventDefault();
                    event.dataTransfer.dropEffect = "move";
                    setOverId(judge.id);
                  }}
                  onDragLeave={() => {
                    setOverId((current) =>
                      current === judge.id ? null : current,
                    );
                  }}
                  onDrop={(event) => {
                    event.preventDefault();
                    dropOn(judge.id);
                  }}
                  onDragEnd={() => {
                    setDraggingId(null);
                    setOverId(null);
                  }}
                  className={cn(
                    "group flex items-center gap-2.5 px-3 py-3.5 transition-colors hover:bg-white/[0.018]",
                    sortable && "cursor-grab active:cursor-grabbing",
                    holdsFloor && "judge-row-active",
                    draggingId === judge.id && "opacity-40",
                    overId === judge.id &&
                      "bg-[#2563eb]/[0.06] shadow-[inset_2px_0_0_0_rgba(37,99,235,0.65)]",
                  )}
                >
                  {sortable ? (
                    <span
                      role="button"
                      tabIndex={0}
                      aria-label={t("judges.squad.reorder")}
                      title={t("judges.squad.reorder")}
                      onKeyDown={(event) => {
                        if (event.key === "ArrowUp") {
                          event.preventDefault();
                          move(judge.id, -1);
                        } else if (event.key === "ArrowDown") {
                          event.preventDefault();
                          move(judge.id, 1);
                        }
                      }}
                      className="grid h-7 w-4 shrink-0 cursor-grab place-items-center rounded text-slate-500 transition-colors hover:text-slate-300 active:cursor-grabbing"
                    >
                      <GripVertical className="h-3.5 w-3.5" />
                    </span>
                  ) : null}
                  <UserAvatar
                    user={{ id: judge.id, nickname: name, avatar: judge.avatar }}
                    size="sm"
                    activity={activity}
                    className="h-8 w-8"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[12px] font-medium text-slate-100">
                      {name}
                    </p>
                    <p className="mt-1 flex items-center gap-1.5 font-mono text-[8px] uppercase tracking-[0.1em] text-slate-500">
                      <Gauge className="h-2.5 w-2.5 shrink-0" />
                      {t(STYLE_KEYS[judge.style])} · {judge.aggressiveness}/5
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => onRemove(judge.id)}
                    aria-label={t("judges.squad.remove")}
                    title={t("judges.squad.remove")}
                    className="h-7 w-7 min-w-7 shrink-0 rounded text-slate-500 opacity-0 hover:bg-elevated hover:text-slate-200 focus-visible:opacity-100 group-hover:opacity-100 [@media(hover:none)]:opacity-100"
                  >
                    <X className="h-3 w-3" />
                  </Button>
                </div>
              );
            })}
          </div>
        </CardBody>
      )}
    </Card>
  );
}
