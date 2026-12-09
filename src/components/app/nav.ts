import {
  BarChart3, Bookmark, BookOpen, Calculator, CalendarDays, Flame, History, House, Layers, Sigma, Sparkles, Target, Trophy,
  type LucideIcon,
} from "lucide-react";

export type NavItem = { label: string; href: string; icon: LucideIcon; match?: string[] };

export const primaryNav: NavItem[] = [
  { label: "Home", href: "/dashboard", icon: House },
  { label: "Practice", href: "/practice", icon: Target, match: ["/practice", "/adaptive", "/sprint"] },
  { label: "Grand tests", href: "/mocks", icon: Layers },
  { label: "Events", href: "/events", icon: Trophy },
  { label: "Raynuc", href: "/raynuc", icon: Sparkles },
];

export const studyNav: NavItem[] = [
  { label: "Topic mastery", href: "/topics", icon: Flame },
  { label: "Formula sheets", href: "/formula-sheets", icon: Sigma },
  { label: "Library", href: "/library", icon: BookOpen },
  { label: "Study plan", href: "/study-plan", icon: CalendarDays },
  { label: "Progress", href: "/progress", icon: BarChart3 },
  { label: "Test history", href: "/history", icon: History, match: ["/history", "/results"] },
  { label: "Bookmarks", href: "/bookmarks", icon: Bookmark },
  { label: "Merit calculator", href: "/merit-calculator", icon: Calculator },
];

export function isActive(pathname: string, item: NavItem) {
  const keys = item.match ?? [item.href];
  return keys.some((k) => pathname === k || pathname.startsWith(k + "/"));
}
