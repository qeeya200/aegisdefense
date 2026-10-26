import {
  FileText,
  LayoutDashboard,
  ShieldCheck,
  type LucideIcon,
} from "lucide-react";

export interface NavItem {
  href: string;
  label: string;
  shortLabel: string;
  code: string;
  icon: LucideIcon;
}

export const NAV_ITEMS: NavItem[] = [
  {
    href: "/",
    label: "Command Center",
    shortLabel: "Command",
    code: "CMD_01",
    icon: LayoutDashboard,
  },
  {
    href: "/upload",
    label: "Ingest Intel",
    shortLabel: "Ingest",
    code: "ING_02",
    icon: FileText,
  },
  {
    href: "/studio",
    label: "Defense Studio",
    shortLabel: "Studio",
    code: "DEF_03",
    icon: ShieldCheck,
  },
];

export const PAGE_META: Record<
  string,
  { label: string; code: string; status: string }
> = {
  "/": { label: "Command Center", code: "CMD_01", status: "Monitoring" },
  "/upload": { label: "Ingest Intel", code: "ING_02", status: "Parser online" },
  "/studio": { label: "Defense Studio", code: "DEF_03", status: "Room standby" },
};
