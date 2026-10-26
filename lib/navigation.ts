import {
  FileBarChart2,
  FileText,
  LayoutDashboard,
  ShieldCheck,
  type LucideIcon,
} from "lucide-react";

export type NavKey =
  | "commandCenter"
  | "ingestIntel"
  | "defenseStudio"
  | "analysisReport";

export interface NavItem {
  href: string;
  key: NavKey;
  code: string;
  icon: LucideIcon;
}

export const NAV_ITEMS: NavItem[] = [
  {
    href: "/",
    key: "commandCenter",
    code: "CMD_01",
    icon: LayoutDashboard,
  },
  {
    href: "/upload",
    key: "ingestIntel",
    code: "ING_02",
    icon: FileText,
  },
  {
    href: "/studio",
    key: "defenseStudio",
    code: "DEF_03",
    icon: ShieldCheck,
  },
  {
    href: "/report",
    key: "analysisReport",
    code: "RPT_04",
    icon: FileBarChart2,
  },
];

export function navItemForPath(pathname: string): NavItem {
  return (
    NAV_ITEMS.find((item) =>
      item.href === "/" ? pathname === "/" : pathname.startsWith(item.href),
    ) ?? NAV_ITEMS[0]
  );
}
