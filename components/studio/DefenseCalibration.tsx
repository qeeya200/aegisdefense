"use client";

import { ArrowRight, Compass } from "lucide-react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";
import type { DefensePressure, DefenseScenario } from "@/types";
import type { TranslationKey } from "@/lib/i18n";

const SCENARIOS: Array<{
  value: DefenseScenario;
  label: TranslationKey;
  hint: TranslationKey;
}> = [
  {
    value: "coursework",
    label: "studio.room.calibration.scenarioCoursework",
    hint: "studio.room.calibration.hintCoursework",
  },
  {
    value: "thesis",
    label: "studio.room.calibration.scenarioThesis",
    hint: "studio.room.calibration.hintThesis",
  },
  {
    value: "innovation",
    label: "studio.room.calibration.scenarioInnovation",
    hint: "studio.room.calibration.hintInnovation",
  },
  {
    value: "pitch",
    label: "studio.room.calibration.scenarioPitch",
    hint: "studio.room.calibration.hintPitch",
  },
  {
    value: "journal",
    label: "studio.room.calibration.scenarioJournal",
    hint: "studio.room.calibration.hintJournal",
  },
];

const LEVELS: Array<{
  value: DefensePressure;
  label: TranslationKey;
  hint: TranslationKey;
}> = [
  {
    value: "calm",
    label: "studio.room.calibration.severityCalm",
    hint: "studio.room.calibration.hintCalm",
  },
  {
    value: "standard",
    label: "studio.room.calibration.severityStandard",
    hint: "studio.room.calibration.hintStandard",
  },
  {
    value: "relentless",
    label: "studio.room.calibration.severityRelentless",
    hint: "studio.room.calibration.hintRelentless",
  },
];

interface DefenseCalibrationProps {
  scenario: DefenseScenario;
  pressure: DefensePressure;
  onScenarioChange: (next: DefenseScenario) => void;
  onPressureChange: (next: DefensePressure) => void;
  onConfirm: () => void;
}

export function DefenseCalibration({
  scenario,
  pressure,
  onScenarioChange,
  onPressureChange,
  onConfirm,
}: DefenseCalibrationProps) {
  const { t } = useLanguage();
  const activeScenario = SCENARIOS.find((item) => item.value === scenario);
  const activeLevel = LEVELS.find((item) => item.value === pressure);

  return (
    <div className="glass-surface mx-auto mb-4 w-full max-w-[560px] rounded-xl p-4">
      <div className="flex items-center gap-2">
        <Compass className="h-3.5 w-3.5 text-[#2563eb]" strokeWidth={1.8} />
        <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-slate-300">
          {t("studio.room.calibration.title")}
        </p>
      </div>
      <p className="mt-1.5 text-[11px] leading-5 text-slate-500">
        {t("studio.room.calibration.subtitle")}
      </p>

      <p className="mt-3 font-mono text-[8px] uppercase tracking-[0.16em] text-slate-500">
        {t("studio.room.calibration.scenarioLabel")}
      </p>
      <div className="mt-1.5 flex flex-wrap gap-1.5">
        {SCENARIOS.map((item) => (
          <button
            key={item.value}
            type="button"
            onClick={() => onScenarioChange(item.value)}
            aria-pressed={scenario === item.value}
            className={cn(
              "rounded-md border px-2 py-1 text-[10.5px] transition-colors",
              scenario === item.value
                ? "border-[#2563eb]/60 bg-[#2563eb]/12 text-[#2563eb] dark:text-[#93c5fd]"
                : "border-line/60 text-slate-500 hover:text-slate-300",
            )}
          >
            {t(item.label)}
          </button>
        ))}
      </div>
      {activeScenario ? (
        <p className="mt-1.5 text-[10px] leading-4 text-slate-600">
          {t(activeScenario.hint)}
        </p>
      ) : null}

      <p className="mt-3 font-mono text-[8px] uppercase tracking-[0.16em] text-slate-500">
        {t("studio.room.calibration.severityLabel")}
      </p>
      <div className="mt-1.5 flex flex-wrap gap-1.5">
        {LEVELS.map((item) => (
          <button
            key={item.value}
            type="button"
            onClick={() => onPressureChange(item.value)}
            aria-pressed={pressure === item.value}
            className={cn(
              "rounded-md border px-2 py-1 text-[10.5px] transition-colors",
              pressure === item.value
                ? "border-[#2563eb]/60 bg-[#2563eb]/12 text-[#2563eb] dark:text-[#93c5fd]"
                : "border-line/60 text-slate-500 hover:text-slate-300",
            )}
          >
            {t(item.label)}
          </button>
        ))}
      </div>
      {activeLevel ? (
        <p className="mt-1.5 text-[10px] leading-4 text-slate-600">
          {t(activeLevel.hint)}
        </p>
      ) : null}

      <Button
        type="button"
        variant="primary"
        size="sm"
        onClick={onConfirm}
        className="mt-3 w-full gap-1.5"
      >
        {t("studio.room.calibration.start")}
        <ArrowRight className="h-3 w-3" strokeWidth={2} />
      </Button>
    </div>
  );
}
