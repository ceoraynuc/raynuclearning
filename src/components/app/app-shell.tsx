"use client";

import { useQuery } from "@tanstack/react-query";
import { CreditCard, LogIn, LogOut, Moon, PanelLeftClose, PanelLeftOpen, Sun, User as UserIcon } from "lucide-react";
import { useTheme } from "next-themes";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { api } from "@/lib/api/client";
import { useAuth } from "@/lib/auth";
import { cn, initials } from "@/lib/utils";
import { Logo, RaynucMark } from "@/components/site/logo";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dropdown, DropdownContent, DropdownItem, DropdownLabel, DropdownSeparator, DropdownTrigger } from "@/components/ui/dropdown";
import { Tooltip } from "@/components/ui/tooltip";
import { isActive, primaryNav, sectionFor, type NavItem } from "./nav";
import { PlannerReminders } from "@/components/planner/reminders";
import { Meter, MobileTabBar, MobileTopBar } from "./mobile-chrome";

const COLLAPSE_KEY = "raynuc.sidebar.collapsed";

function NavLink({ item, pathname, collapsed, onNavigate }: { item: NavItem; pathname: string; collapsed: boolean; onNavigate?: () => void }) {
  const active = isActive(pathname, item);
  const link = (
    <Link
      href={item.href}
      onClick={onNavigate}
      aria-current={active ? "page" : undefined}
      className={cn(
        "group flex h-11 items-center gap-3 rounded-2xl px-3 text-[0.9375rem] font-bold transition-colors",
        active ? "bg-brand-soft text-brand" : "text-muted hover:bg-surface-2 hover:text-fg",
        collapsed && "justify-center px-0",
      )}
    >
      <item.icon className={cn("size-5 shrink-0", active ? (item.href === "/raynuc" ? "text-ai" : "text-brand") : "")} strokeWidth={active ? 2.4 : 2} />
      {!collapsed && <span className="truncate">{item.label}</span>}
    </Link>
  );
  return collapsed ? <Tooltip content={item.label} side="right">{link}</Tooltip> : link;
}

function SidebarBody({ collapsed, onNavigate }: { collapsed: boolean; onNavigate?: () => void }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, status, logout } = useAuth();
  const { resolvedTheme, setTheme } = useTheme();
  const overview = useQuery({ queryKey: ["analytics", "overview"], queryFn: api.overview, enabled: status === "authenticated", staleTime: 30_000 });
  const limits = overview.data?.limits;

  return (
    <div className="flex h-full flex-col">
      <nav aria-label="App" className="flex-1 space-y-6 overflow-y-auto px-3 pb-4">
        <div className="space-y-1">
          {primaryNav.map((i) => {
            const open = !collapsed && i.sub.length > 0 && isActive(pathname, i);
            return (
              <div key={i.href}>
                <NavLink item={i} pathname={pathname} collapsed={collapsed} onNavigate={onNavigate} />
                {open && (
                  <div className="mb-2 ml-[21px] mt-1 space-y-0.5 border-l-2 border-line pl-3">
                    {i.sub.map((s) => {
                      const on = isActive(pathname, s);
                      return (
                        <Link
                          key={s.href}
                          href={s.href}
                          onClick={onNavigate}
                          aria-current={on ? "page" : undefined}
                          className={cn("block rounded-lg px-2.5 py-1.5 text-[0.8438rem] font-semibold transition", on ? "bg-brand-soft text-brand" : "text-muted hover:bg-surface-2 hover:text-fg")}
                        >
                          {s.label}
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </nav>

      {!collapsed && status === "authenticated" && user && !user.plan.is_pro && (
        <Link href="/billing?upgrade=pro" onClick={onNavigate} className="mx-3 mb-3 flex items-center justify-between rounded-2xl bg-reward-soft px-4 py-3 text-[0.875rem] font-extrabold text-fg ring-1 ring-reward/40 transition hover:brightness-95">
          Go Pro <span className="text-[0.8125rem] font-semibold text-muted">Rs 399 / month</span>
        </Link>
      )}

      <div className="border-t border-line p-3">
        {status === "authenticated" && user ? (
          <Dropdown>
            <DropdownTrigger asChild>
              <button className={cn("flex w-full items-center gap-2.5 rounded-xl p-1.5 text-left transition hover:bg-surface-2", collapsed && "justify-center")} aria-label="Account menu">
                <span className="grid size-8 shrink-0 place-items-center rounded-full bg-brand text-[0.75rem] font-bold text-brand-fg">{initials(user.name)}</span>
                {!collapsed && (
                  <span className="min-w-0 flex-1 leading-tight">
                    <span className="block truncate text-[0.8125rem] font-semibold">{user.name}</span>
                    <span className="block text-[0.75rem] text-muted">{user.plan.name} plan</span>
                  </span>
                )}
              </button>
            </DropdownTrigger>
            <DropdownContent side="top" align="start" className="w-72">
              <DropdownLabel>
                <span className="block truncate text-sm font-medium text-fg">{user.email}</span>
                <Badge variant={user.plan.is_pro ? "pro" : "default"} className="mt-1">{user.plan.name}</Badge>
              </DropdownLabel>
              {limits && (
                <div className="mx-2 my-1.5 space-y-2.5 rounded-xl bg-surface-2 p-3">
                  <p className="text-[0.75rem] font-bold">Today&apos;s usage <span className="font-normal text-subtle">(resets at midnight)</span></p>
                  <Meter label="Practice questions" u={limits.daily_practice_questions} />
                  <Meter label="Adaptive tests" u={limits.daily_adaptive_tests} />
                  <Meter label="Raynuc questions" u={limits.daily_ai_requests} />
                </div>
              )}
              <DropdownSeparator />
              <DropdownItem onSelect={() => router.push("/profile")}><UserIcon /> Profile</DropdownItem>
              <DropdownItem onSelect={() => router.push("/billing")}><CreditCard /> Billing</DropdownItem>
              <DropdownItem onSelect={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}>
                {resolvedTheme === "dark" ? <Sun /> : <Moon />} {resolvedTheme === "dark" ? "Light appearance" : "Dark appearance"}
              </DropdownItem>
              <DropdownSeparator />
              <DropdownItem onSelect={async () => { await logout(); router.push("/"); }}><LogOut /> Log out</DropdownItem>
            </DropdownContent>
          </Dropdown>
        ) : status === "guest" ? (
          collapsed ? (
            <Tooltip content="Log in" side="right">
              <Button asChild variant="ghost" size="icon" className="w-full"><Link href={`/login?next=${encodeURIComponent(pathname)}`} aria-label="Log in"><LogIn /></Link></Button>
            </Tooltip>
          ) : (
            <div className="grid gap-2">
              <Button asChild><Link href="/signup" onClick={onNavigate}>Start free</Link></Button>
              <Button asChild variant="ghost"><Link href={`/login?next=${encodeURIComponent(pathname)}`} onClick={onNavigate}>Log in</Link></Button>
            </div>
          )
        ) : (
          <div className="h-11" aria-hidden />
        )}
      </div>
    </div>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    try {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setCollapsed(localStorage.getItem(COLLAPSE_KEY) === "1");
    } catch {
      /* storage unavailable */
    }
  }, []);
  const toggle = () => {
    setCollapsed((c) => {
      try {
        localStorage.setItem(COLLAPSE_KEY, c ? "0" : "1");
      } catch {
        /* ignore */
      }
      return !c;
    });
  };

  return (
    <div className="min-h-[calc(100dvh-var(--demo-h))] lg:flex" style={{ ["--sidebar-w" as string]: collapsed ? "68px" : "252px" }}>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-3 focus:z-[90] focus:rounded-lg focus:bg-brand focus:px-3 focus:py-2 focus:text-brand-fg">Skip to content</a>

      {/* Desktop sidebar */}
      <aside
        className={cn(
          "sticky top-0 hidden h-[calc(100dvh-var(--demo-h))] shrink-0 flex-col border-r border-line bg-sidebar transition-[width] duration-200 lg:flex",
          collapsed ? "w-[68px]" : "w-[252px]",
        )}
      >
        <div className={cn("flex h-16 items-center gap-2 px-4", collapsed && "justify-center px-0")}>
          {collapsed ? <Link href="/dashboard" aria-label="Raynuc home"><RaynucMark /></Link> : <Logo href="/dashboard" short className="flex-1" />}
          {!collapsed && (
            <Button variant="ghost" size="icon-sm" onClick={toggle} aria-label="Collapse sidebar" className="text-muted"><PanelLeftClose /></Button>
          )}
        </div>
        {collapsed && (
          <div className="flex justify-center pb-3">
            <Button variant="ghost" size="icon-sm" onClick={toggle} aria-label="Expand sidebar" className="text-muted"><PanelLeftOpen /></Button>
          </div>
        )}
        <SidebarBody collapsed={collapsed} />
      </aside>

      <MobileTopBar />

      <main id="main" className="min-w-0 flex-1 pb-[var(--tabbar-h)] lg:pb-0">
        <SectionTabs pathname={pathname} />
        {children}
      </main>
      <AuthedExtras />

      <MobileTabBar />
    </div>
  );
}

/** Sibling pages of the current section, shown on section landing pages (not inside sessions). */
function SectionTabs({ pathname }: { pathname: string }) {
  const section = sectionFor(pathname);
  if (!section || section.sub.length === 0 || section.href === "/plan" || !section.sub.some((s) => s.href === pathname)) return null;
  return (
    <nav aria-label={`${section.label} pages`} className="sticky top-[var(--app-header-h)] z-30 -mb-2 bg-bg/95 backdrop-blur-xl lg:hidden">
      <div className="no-scrollbar mx-auto flex w-full max-w-[1120px] gap-2 overflow-x-auto px-4 py-2.5 sm:px-8">
        {section.sub.map((s) => {
          const on = isActive(pathname, s);
          return (
            <Link
              key={s.href}
              href={s.href}
              aria-current={on ? "page" : undefined}
              className={cn("press shrink-0 rounded-full px-4 py-2 text-[0.875rem] font-bold transition", on ? "bg-fg text-bg" : "bg-surface text-muted ring-1 ring-line hover:text-fg")}
            >
              {s.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

function AuthedExtras() {
  const { status } = useAuth();
  return status === "authenticated" ? <PlannerReminders /> : null;
}

/** Standard page wrapper inside the app shell. */
export function AppPage({ className, children }: { className?: string; children: React.ReactNode }) {
  return <div className={cn("mx-auto w-full max-w-[1120px] px-4 pb-10 pt-4 sm:px-8 sm:pb-16 sm:pt-10", className)}>{children}</div>;
}

/** Title row for app pages. */
export function AppTitle({ title, description, actions, className }: { title: React.ReactNode; description?: React.ReactNode; actions?: React.ReactNode; className?: string }) {
  return (
    <div className={cn("mb-6 flex flex-col gap-4 sm:mb-8 sm:flex-row sm:items-end sm:justify-between", className)}>
      <div className="max-w-2xl">
        <h1 className="display text-[1.875rem] font-bold sm:text-[2.375rem]">{title}</h1>
        {description && <p className="mt-1.5 text-[0.9062rem] leading-relaxed text-muted text-pretty sm:mt-2 sm:text-[0.9375rem]">{description}</p>}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap gap-2">{actions}</div>}
    </div>
  );
}
