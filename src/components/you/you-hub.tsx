"use client";

import { useQuery } from "@tanstack/react-query";
import { BarChart3, Bookmark, ChevronRight, CreditCard, Flame, History, Moon, Sun, Target, UserRound } from "lucide-react";
import { useTheme } from "next-themes";
import Link from "next/link";
import { api } from "@/lib/api/client";
import { useAuth } from "@/lib/auth";
import { cn, initials, pct } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

const LINKS = [
  { href: "/progress", label: "Progress", desc: "Scores, accuracy and time over time", icon: BarChart3, tone: "bg-pl-blue-soft text-pl-blue-ink" },
  { href: "/topics", label: "Topic mastery", desc: "Every topic, from shaky to solid", icon: Target, tone: "bg-pl-green-soft text-pl-green-ink" },
  { href: "/history", label: "Test history", desc: "Every session and paper, with review", icon: History, tone: "bg-pl-purple-soft text-pl-purple-ink" },
  { href: "/bookmarks", label: "Bookmarks", desc: "Questions you saved for later", icon: Bookmark, tone: "bg-pl-orange-soft text-pl-orange-ink" },
  { href: "/billing", label: "Plan and billing", desc: "Free or Pro, receipts and status", icon: CreditCard, tone: "bg-pl-pink-soft text-pl-pink-ink" },
  { href: "/profile", label: "Profile", desc: "Name, targets, photo, password", icon: UserRound, tone: "bg-pl-teal-soft text-pl-teal-ink" },
];

export function YouHub() {
  const { user } = useAuth();
  const { resolvedTheme, setTheme } = useTheme();
  const overview = useQuery({ queryKey: ["analytics", "overview"], queryFn: api.overview });
  if (!user) return null;
  const o = overview.data;
  const stats = [
    { l: "Questions answered", v: o?.questions_answered },
    { l: "Accuracy", v: o ? (o.questions_answered ? pct(o.accuracy) : "—") : undefined },
    { l: "Grand tests", v: o?.mocks_taken },
    { l: "Day streak", v: user.streak.current },
  ];
  return (
    <div className="space-y-5">
      <Card className="flex flex-col gap-5 p-6 sm:flex-row sm:items-center">
        <span className="grid size-16 shrink-0 place-items-center rounded-full bg-brand text-[1.375rem] font-bold text-brand-fg">{initials(user.name)}</span>
        <div className="min-w-0 flex-1">
          <p className="text-[1.375rem] font-bold">{user.name}</p>
          <p className="truncate text-[0.875rem] text-muted">{user.email}</p>
          <div className="mt-2 flex flex-wrap gap-2">
            <Badge variant={user.plan.is_pro ? "pro" : "default"}>{user.plan.name} plan</Badge>
            {user.target_universities.map((t) => <Badge key={t} variant="brand">{t}</Badge>)}
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}>
            {resolvedTheme === "dark" ? <Sun /> : <Moon />} {resolvedTheme === "dark" ? "Light mode" : "Dark mode"}
          </Button>
          {!user.plan.is_pro && <Button asChild variant="raynuc"><Link href="/billing?upgrade=pro">Go Pro, Rs 399/mo</Link></Button>}
        </div>
      </Card>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map((s) => (
          <Card key={s.l} className="p-5">
            <p className="text-[0.8125rem] font-semibold text-muted">{s.l}</p>
            {s.v === undefined ? <Skeleton className="mt-2 h-8 w-16" /> : <p className="display mt-1 flex items-center gap-1.5 text-[1.875rem] font-bold tabular-nums">{s.l === "Day streak" && <Flame className="size-6 text-pl-orange" />}{s.v}</p>}
          </Card>
        ))}
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {LINKS.map((l) => (
          <Link key={l.href} href={l.href} className="group flex items-center gap-4 rounded-[20px] bg-surface p-5 ring-1 ring-line transition hover:-translate-y-0.5 hover:shadow-soft">
            <span className={cn("grid size-12 shrink-0 place-items-center rounded-2xl", l.tone)}><l.icon className="size-6" /></span>
            <span className="min-w-0 flex-1">
              <span className="block font-bold">{l.label}</span>
              <span className="block text-[0.8125rem] text-muted">{l.desc}</span>
            </span>
            <ChevronRight className="size-5 text-subtle transition group-hover:translate-x-0.5" />
          </Link>
        ))}
      </div>
    </div>
  );
}
