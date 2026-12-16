"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { motion } from "motion/react";
import {
  BookOpen, Calculator, CalendarClock, ChevronRight, CircleHelp, Download, House, Info, Layers, LogIn, Mail, Moon, MoreHorizontal, Sparkles, Sun, Tag, Target, Users,
  type LucideIcon,
} from "lucide-react";
import { useTheme } from "next-themes";
import { Logo } from "./logo";
import { ThemeToggle } from "./theme-toggle";
import { mainNav } from "./nav";
import { Button } from "@/components/ui/button";
import { BottomSheetContent, Dialog } from "@/components/ui/dialog";
import { useAuth } from "@/lib/auth";
import { cn } from "@/lib/utils";

export function Header() {
  const pathname = usePathname();
  const { status } = useAuth();
  const isActive = (href: string) => pathname === href || pathname.startsWith(href + "/");

  return (
    <header className="sticky top-0 z-50 border-b border-line/70 bg-bg/90 pt-[env(safe-area-inset-top)] backdrop-blur-2xl backdrop-saturate-150">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:rounded-lg focus:bg-brand focus:px-3 focus:py-2 focus:text-brand-fg">
        Skip to content
      </a>
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:h-16 lg:px-8">
        <Logo className="lg:hidden" short />
        <Logo className="hidden lg:flex" />
        <nav aria-label="Main" className="hidden items-center gap-0.5 lg:flex">
          {mainNav.map((i) => (
            <Link
              key={i.href}
              href={i.href}
              className={cn("rounded-lg px-3 py-1.5 text-[0.875rem] font-medium text-muted transition hover:text-fg", isActive(i.href) && "text-fg")}
            >
              {i.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-1.5">
          <span className="hidden lg:inline-flex"><ThemeToggle /></span>
          {status === "authenticated" ? (
            <Button asChild size="sm" className="press"><Link href="/dashboard">Open Raynuc</Link></Button>
          ) : status === "guest" ? (
            <>
              <Button asChild variant="ghost" size="sm"><Link href="/login">Log in</Link></Button>
              <Button asChild size="sm" className="press"><Link href="/signup">Start free</Link></Button>
            </>
          ) : (
            <div className="h-8 w-24" aria-hidden />
          )}
        </div>
      </div>
    </header>
  );
}

const siteTabs: { label: string; href: string; icon: LucideIcon; match?: string[] }[] = [
  { label: "Home", href: "/", icon: House },
  { label: "Tests", href: "/tests", icon: Layers, match: ["/tests", "/mocks", "/events"] },
  { label: "Practice", href: "/practice", icon: Target, match: ["/practice", "/sprint", "/adaptive", "/formula-sheets", "/library"] },
  { label: "Raynuc AI", href: "/raynuc-ai", icon: Sparkles },
];

const moreLinks: { label: string; href: string; icon: LucideIcon }[] = [
  { label: "Grand tests", href: "/mocks", icon: Layers },
  { label: "Prepathon & Mockathon", href: "/events", icon: CalendarClock },
  { label: "Formula sheets", href: "/formula-sheets", icon: BookOpen },
  { label: "Aggregate calculator", href: "/aggregate-calculator", icon: Calculator },
  { label: "Pricing", href: "/pricing", icon: Tag },
  { label: "Get the app", href: "/download", icon: Download },
  { label: "About", href: "/about", icon: Info },
  { label: "Team", href: "/team", icon: Users },
  { label: "FAQs", href: "/faqs", icon: CircleHelp },
  { label: "Contact", href: "/contact", icon: Mail },
];

/** Phone tab bar for the public pages, so the site moves like an app, not a squeezed web page. */
export function SiteTabBar() {
  const pathname = usePathname();
  const { status } = useAuth();
  const { resolvedTheme, setTheme } = useTheme();
  const [more, setMore] = useState(false);
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setMore(false);
  }
  const on = (t: { href: string; match?: string[] }) =>
    t.href === "/" ? pathname === "/" : (t.match ?? [t.href]).some((k) => pathname === k || pathname.startsWith(k + "/"));
  const anyTab = siteTabs.some(on);
  const dark = resolvedTheme === "dark";

  return (
    <>
      <nav aria-label="Tabs" className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-surface/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl backdrop-saturate-150 lg:hidden">
        <div className="mx-auto grid h-16 max-w-xl grid-cols-5 px-1">
          {siteTabs.map((t) => {
            const active = on(t);
            return (
              <Link key={t.href} href={t.href} aria-current={active ? "page" : undefined} className={cn("press flex flex-col items-center justify-center gap-1 text-[0.6875rem] font-bold", active ? "text-brand" : "text-subtle")}>
                <TabIcon icon={t.icon} active={active} />
                {t.label}
              </Link>
            );
          })}
          <button type="button" onClick={() => setMore(true)} aria-haspopup="dialog" className={cn("press flex flex-col items-center justify-center gap-1 text-[0.6875rem] font-bold", !anyTab ? "text-brand" : "text-subtle")}>
            <TabIcon icon={MoreHorizontal} active={!anyTab} />
            More
          </button>
        </div>
      </nav>

      <Dialog open={more} onOpenChange={setMore}>
        <BottomSheetContent title="More">
          <div className="overflow-y-auto">
            <div className="grid grid-cols-2 gap-2 px-4 pb-3 pt-1">
              {status === "authenticated" ? (
                <Button asChild size="lg" className="col-span-2"><Link href="/dashboard">Open Raynuc</Link></Button>
              ) : (
                <>
                  <Button asChild size="lg"><Link href="/signup">Start free</Link></Button>
                  <Button asChild size="lg" variant="secondary"><Link href="/login"><LogIn /> Log in</Link></Button>
                </>
              )}
            </div>
            <div className="divide-y divide-line border-t border-line">
              {moreLinks.map((l) => (
                <Link key={l.href} href={l.href} className="press-soft flex min-h-[52px] items-center gap-3.5 px-5 text-[1rem] font-semibold active:bg-surface-2">
                  <l.icon className="size-5 shrink-0 opacity-80" />
                  <span className="flex-1">{l.label}</span>
                  <ChevronRight className="size-4 text-subtle" />
                </Link>
              ))}
              <button type="button" onClick={() => setTheme(dark ? "light" : "dark")} className="press-soft flex min-h-[52px] w-full items-center gap-3.5 px-5 text-left text-[1rem] font-semibold active:bg-surface-2">
                {dark ? <Sun className="size-5 opacity-80" /> : <Moon className="size-5 opacity-80" />}
                <span className="flex-1">{dark ? "Light appearance" : "Dark appearance"}</span>
              </button>
            </div>
          </div>
        </BottomSheetContent>
      </Dialog>
    </>
  );
}

function TabIcon({ icon: Icon, active }: { icon: LucideIcon; active: boolean }) {
  return (
    <span className="relative grid h-8 w-12 place-items-center">
      {active && <motion.span layoutId="site-tab-pill" className="absolute inset-0 rounded-full bg-brand-soft" transition={{ type: "spring", stiffness: 500, damping: 38 }} />}
      <Icon className="relative size-[22px]" strokeWidth={active ? 2.4 : 1.9} />
    </span>
  );
}
