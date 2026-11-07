import {
  FileBarChart2,
  FileText,
  FolderOpen,
  LayoutDashboard,
  ShieldCheck,
  Users,
  type LucideIcon,
} from "lucide-react";

export type NavKey =
  | "commandCenter"
  | "ingestIntel"
  | "judgeHub"
  | "defenseStudio"
  | "analysisReport"
  | "library";

export interface NavItem {
  href: string;
  key: NavKey;
  icon: LucideIcon;
}

export const NAV_ITEMS: NavItem[] = [
  {
    href: "/",
    key: "commandCenter",
    icon: LayoutDashboard,
  },
  {
    href: "/upload",
    key: "ingestIntel",
    icon: FileText,
  },
  {
    href: "/judges",
    key: "judgeHub",
    icon: Users,
  },
  {
    href: "/studio",
    key: "defenseStudio",
    icon: ShieldCheck,
  },
  {
    href: "/report",
    key: "analysisReport",
    icon: FileBarChart2,
  },
  {
    href: "/library",
    key: "library",
    icon: FolderOpen,
  },
];

export function navItemForPath(pathname: string): NavItem {
  return (
    NAV_ITEMS.find((item) =>
      item.href === "/" ? pathname === "/" : pathname.startsWith(item.href),
    ) ?? NAV_ITEMS[0]
  );
}
