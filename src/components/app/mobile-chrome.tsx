"use client";

import { useQuery } from "@tanstack/react-query";
import { motion } from "motion/react";
import { Bookmark, ChevronRight, CreditCard, Download, LogIn, LogOut, Moon, Sun, User as UserIcon, type LucideIcon } from "lucide-react";
import { useTheme } from "next-themes";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { api } from "@/lib/api/client";
import type { LimitUsage } from "@/lib/api/types";
import { useAuth } from "@/lib/auth";
import { cn, initials } from "@/lib/utils";
import { RaynucMark } from "@/components/site/logo";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { BottomSheetContent, Dialog } from "@/components/ui/dialog";
import { isActive, primaryNav, sectionFor } from "./nav";

/** One usage bar (practice questions, adaptive tests, Raynuc questions). */
export function Meter({ label, u }: { label: string; u: LimitUsage }) {
  const unlimited = u.limit === null;
  const pct = unlimited ? 0 : Math.min(100, (u.used / Math.max(1, u.limit ?? 1)) * 100);
  return (
    <div>
      <div className="flex items-center justify-between text-[0.75rem]">
        <span className="text-muted">{label}</span>
        <span className="font-medium tabular-nums">{unlimited ? "Unlimited" : `${u.used} / ${u.limit}`}</span>
      </div>
      {!unlimited && (
        <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-surface-3">
          <div className={cn("h-full rounded-full", pct >= 100 ? "bg-danger" : "bg-brand")} style={{ width: `${pct}%` }} />
        </div>
      )}
    </div>
  );
}

/** True once the page has scrolled past the large page title. */
function useScrolled(threshold = 44) {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > threshold);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, [threshold]);
  return scrolled;
}

/**
 * Phone top bar, like a native app's navigation bar: the mark on the left, the
 * screen's name in the middle once the big page title scrolls away, and your
 * avatar on the right, which opens the account sheet.
 */
export function MobileTopBar() {
  const pathname = usePathname();
  const scrolled = useScrolled();
  const section = sectionFor(pathname);
  const sub = section?.sub.find((s) => isActive(pathname, s) && s.href !== section.href);
  const title = sub?.label ?? section?.label ?? "Raynuc";
  const [open, setOpen] = useState(false);
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setOpen(false);
  }

  return (
    <header
      className={cn(
        "sticky top-0 z-40 border-b bg-bg/95 pt-[env(safe-area-inset-top)] backdrop-blur-xl backdrop-saturate-150 transition-colors lg:hidden",
        scrolled ? "border-line" : "border-transparent",
      )}
    >
      <div className="relative flex h-14 items-center justify-between px-4">
        <Link href="/dashboard" aria-label="Raynuc home" className="press">
          <RaynucMark className="size-8" />
        </Link>
        <p
          aria-hidden={!scrolled}
          className={cn(
            "pointer-events-none absolute inset-x-16 truncate text-center text-[1rem] font-extrabold tracking-[-0.01em] transition-all duration-200",
            scrolled ? "translate-y-0 opacity-100" : "translate-y-1 opacity-0",
          )}
        >
          {title}
        </p>
        <AccountButton onOpen={() => setOpen(true)} />
      </div>
      <AccountSheet open={open} onOpenChange={setOpen} />
    </header>
  );
}

function AccountButton({ onOpen }: { onOpen: () => void }) {
  const { user, status } = useAuth();
  if (status === "authenticated" && user) {
    return (
      <button onClick={onOpen} aria-label="Account" className="press grid size-9 place-items-center rounded-full bg-brand text-[0.7812rem] font-bold text-brand-fg ring-2 ring-bg">
        {initials(user.name)}
      </button>
    );
  }
  if (status === "guest") {
    return (
      <button onClick={onOpen} aria-label="Account" className="press grid size-9 place-items-center rounded-full bg-surface text-muted ring-1 ring-line">
        <UserIcon className="size-[18px]" />
      </button>
    );
  }
  return <span className="size-9" aria-hidden />;
}

function SheetRow({ icon: Icon, label, onClick, href, tone }: { icon: LucideIcon; label: string; onClick?: () => void; href?: string; tone?: "danger" }) {
  const cls = cn("press-soft flex min-h-[52px] w-full items-center gap-3.5 px-5 text-left text-[1rem] font-semibold active:bg-surface-2", tone === "danger" && "text-danger");
  const inner = (
    <>
      <Icon className="size-5 shrink-0 opacity-80" />
      <span className="flex-1">{label}</span>
      {href && <ChevronRight className="size-4 text-subtle" />}
    </>
  );
  return href ? <Link href={href} className={cls}>{inner}</Link> : <button type="button" onClick={onClick} className={cls}>{inner}</button>;
}

/** Account sheet: who you are, today's usage, profile, billing, appearance, log out. */
function AccountSheet({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, status, logout } = useAuth();
  const { resolvedTheme, setTheme } = useTheme();
  const overview = useQuery({ queryKey: ["analytics", "overview"], queryFn: api.overview, enabled: open && status === "authenticated", staleTime: 30_000 });
  const limits = overview.data?.limits;
  const dark = resolvedTheme === "dark";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <BottomSheetContent title="Account">
        <div className="overflow-y-auto">
          {status === "authenticated" && user ? (
            <>
              <div className="flex items-center gap-3.5 px-5 pb-4 pt-2">
                <span className="grid size-12 shrink-0 place-items-center rounded-full bg-brand text-[0.9375rem] font-bold text-brand-fg">{initials(user.name)}</span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[1.0625rem] font-extrabold">{user.name}</p>
                  <p className="truncate text-[0.8125rem] text-muted">{user.email}</p>
                </div>
                <Badge variant={user.plan.is_pro ? "pro" : "default"}>{user.plan.name}</Badge>
              </div>
              {limits && (
                <div className="mx-5 mb-3 space-y-2.5 rounded-2xl bg-surface-2 p-4">
                  <p className="text-[0.7812rem] font-bold">Today&apos;s usage <span className="font-normal text-subtle">(resets at midnight)</span></p>
                  <Meter label="Practice questions" u={limits.daily_practice_questions} />
                  <Meter label="Adaptive tests" u={limits.daily_adaptive_tests} />
                  <Meter label="Raynuc questions" u={limits.daily_ai_requests} />
                </div>
              )}
              {!user.plan.is_pro && (
                <Link href="/billing?upgrade=pro" className="press-soft mx-5 mb-2 flex items-center justify-between rounded-2xl bg-reward-soft px-4 py-3.5 text-[0.9375rem] font-extrabold ring-1 ring-reward/40">
                  Go Pro <span className="text-[0.8125rem] font-semibold text-muted">Rs 399 / month</span>
                </Link>
              )}
              <div className="divide-y divide-line border-y border-line">
                <SheetRow icon={UserIcon} label="Profile" href="/profile" />
                <SheetRow icon={CreditCard} label="Billing" href="/billing" />
                <SheetRow icon={Bookmark} label="Bookmarks" href="/bookmarks" />
                <SheetRow icon={Download} label="Get the app" href="/download" />
                <SheetRow icon={dark ? Sun : Moon} label={dark ? "Light appearance" : "Dark appearance"} onClick={() => setTheme(dark ? "light" : "dark")} />
              </div>
              <SheetRow
                icon={LogOut}
                label="Log out"
                tone="danger"
                onClick={async () => {
                  onOpenChange(false);
                  await logout();
                  router.push("/");
                }}
              />
            </>
          ) : (
            <div className="px-5 pb-2 pt-2">
              <p className="display text-[1.5rem] font-bold">Study with Raynuc</p>
              <p className="mt-1 text-[0.875rem] text-muted">A free account keeps your practice, plan and streak.</p>
              <div className="mt-5 grid gap-2">
                <Button asChild size="lg"><Link href="/signup">Start free</Link></Button>
                <Button asChild size="lg" variant="secondary"><Link href={`/login?next=${encodeURIComponent(pathname)}`}><LogIn /> Log in</Link></Button>
              </div>
              <div className="-mx-5 mt-4 border-t border-line">
                <SheetRow icon={dark ? Sun : Moon} label={dark ? "Light appearance" : "Dark appearance"} onClick={() => setTheme(dark ? "light" : "dark")} />
              </div>
            </div>
          )}
        </div>
      </BottomSheetContent>
    </Dialog>
  );
}

/** Phone tab bar: the six places, with a sliding pill under the active one. */
export function MobileTabBar() {
  const pathname = usePathname();
  return (
    <nav aria-label="Tabs" className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-surface/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl backdrop-saturate-150 lg:hidden">
      <div className="mx-auto grid h-16 max-w-xl grid-cols-6 px-1">
        {primaryNav.map((t) => {
          const active = isActive(pathname, t);
          const ai = t.href === "/raynuc";
          return (
            <Link
              key={t.href}
              href={t.href}
              aria-current={active ? "page" : undefined}
              className={cn("press flex flex-col items-center justify-center gap-1 text-[0.6875rem] font-bold tracking-[-0.01em]", active ? (ai ? "text-ai" : "text-brand") : "text-subtle")}
            >
              <span className="relative grid h-8 w-12 place-items-center">
                {active && (
                  <motion.span
                    layoutId="tab-pill"
                    className={cn("absolute inset-0 rounded-full", ai ? "bg-ai/15" : "bg-brand-soft")}
                    transition={{ type: "spring", stiffness: 500, damping: 38 }}
                  />
                )}
                <t.icon className="relative size-[22px]" strokeWidth={active ? 2.4 : 1.9} />
              </span>
              {t.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
