import { CalendarDays, House, Layers, Sparkles, Target, UserRound, type LucideIcon } from "lucide-react";

export type NavItem = { label: string; href: string; icon: LucideIcon; match?: string[] };
export type SubItem = { label: string; href: string; match?: string[] };

/** Six places. Everything else lives one level down as section tabs. */
export const primaryNav: (NavItem & { sub: SubItem[] })[] = [
  { label: "Today", href: "/dashboard", icon: House, sub: [] },
  {
    label: "Practice",
    href: "/practice",
    icon: Target,
    match: ["/practice", "/adaptive", "/sprint", "/formula-sheets", "/library"],
    sub: [
      { label: "By topic", href: "/practice", match: ["/practice"] },
      { label: "Timed sprint", href: "/sprint" },
      { label: "Adaptive", href: "/adaptive" },
      { label: "Formula sheets", href: "/formula-sheets" },
      { label: "Library", href: "/library" },
    ],
  },
  {
    label: "Tests",
    href: "/mocks",
    icon: Layers,
    match: ["/mocks", "/events", "/merit-calculator"],
    sub: [
      { label: "Grand tests", href: "/mocks" },
      { label: "Events", href: "/events" },
      { label: "Merit calculator", href: "/merit-calculator" },
    ],
  },
  {
    label: "Plan",
    href: "/plan",
    icon: CalendarDays,
    match: ["/plan", "/study-plan"],
    sub: [
      { label: "Day", href: "/plan", match: [] },
      { label: "Week", href: "/plan/week" },
      { label: "Habits", href: "/plan/habits" },
      { label: "Suggested plan", href: "/study-plan" },
    ],
  },
  { label: "Raynuc", href: "/raynuc", icon: Sparkles, sub: [] },
  {
    label: "You",
    href: "/you",
    icon: UserRound,
    match: ["/you", "/progress", "/topics", "/history", "/results", "/bookmarks", "/billing", "/profile"],
    sub: [
      { label: "Overview", href: "/you", match: [] },
      { label: "Progress", href: "/progress" },
      { label: "Topic mastery", href: "/topics" },
      { label: "Test history", href: "/history", match: ["/history", "/results"] },
      { label: "Bookmarks", href: "/bookmarks" },
      { label: "Billing", href: "/billing" },
      { label: "Profile", href: "/profile" },
    ],
  },
];

export function isActive(pathname: string, item: { href: string; match?: string[] }) {
  if (pathname === item.href) return true;
  const keys = item.match ?? [item.href];
  return keys.some((k) => pathname === k || pathname.startsWith(k + "/"));
}

export function sectionFor(pathname: string) {
  return primaryNav.find((i) => isActive(pathname, i)) ?? null;
}
