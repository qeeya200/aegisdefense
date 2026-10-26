import {
  BriefcaseBusiness,
  Cpu,
  GraduationCap,
  type LucideIcon,
} from "lucide-react";
import type { MentorPersonaId } from "@/types";

export const PERSONA_ICONS: Record<MentorPersonaId, LucideIcon> = {
  "tech-geek": Cpu,
  academic: GraduationCap,
  product: BriefcaseBusiness,
};
