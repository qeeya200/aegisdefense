import type { Metadata } from "next";
import Link from "next/link";
import { Swords } from "lucide-react";
import { JudgeCreateButton } from "@/components/judges/JudgeCreateButton";
import { JudgeHub } from "@/components/judges/JudgeHub";
import { buttonVariants } from "@/components/ui/button-variants";
import { PageHeader } from "@/components/ui/PageHeader";
import { T } from "@/components/ui/T";

export const metadata: Metadata = {
  title: "Judge Hub",
};

export default function JudgesPage() {
  return (
    <div>
      <PageHeader
        titleKey="pages.judges.title"
        descriptionKey="pages.judges.description"
        actions={
          <div className="flex items-center gap-2">
            <JudgeCreateButton />
            <Link
              href="/studio"
              className={buttonVariants({ variant: "outline", size: "sm" })}
            >
              <Swords className="h-3.5 w-3.5" />
              <T k="nav.defenseStudio.label" />
            </Link>
          </div>
        }
      />

      <JudgeHub />
    </div>
  );
}
