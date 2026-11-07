"use client";

import { Plus } from "lucide-react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { Button } from "@/components/ui/Button";
import { JUDGE_CREATE_EVENT } from "@/lib/judges-client";

/** Page-header action. The actual gate/editor lives in JudgeHub. */
export function JudgeCreateButton() {
  const { t } = useLanguage();

  return (
    <Button
      type="button"
      size="md"
      onClick={() => {
        window.dispatchEvent(new Event(JUDGE_CREATE_EVENT));
      }}
    >
      <Plus className="h-3.5 w-3.5" />
      {t("judges.hub.create")}
    </Button>
  );
}
