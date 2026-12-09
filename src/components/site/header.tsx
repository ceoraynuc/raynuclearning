"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { BarChart3, Bookmark, CreditCard, LogOut, Menu, User as UserIcon, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { Logo } from "./logo";
import { ThemeToggle } from "./theme-toggle";
import { mainNav } from "./nav";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dropdown, DropdownContent, DropdownItem, DropdownLabel, DropdownSeparator, DropdownTrigger } from "@/components/ui/dropdown";
import { useAuth } from "@/lib/auth";
import { cn, initials } from "@/lib/utils";

export function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, status, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setOpen(false);
  }

  // The exam runner is full-screen and distraction-free.
  if (pathname.startsWith("/exam/")) return null;

  const isActive = (href: string) => pathname === href || pathname.startsWith(href + "/");

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-bg/80 backdrop-blur-xl">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:rounded-md focus:bg-ink focus:px-3 focus:py-2 focus:text-ink-fg">
        Skip to content
      </a>
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Logo />
        <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
          {mainNav.map((i) => (
            <Link
              key={i.href}
              href={i.href}
              className={cn(
                "rounded-full px-3 py-1.5 text-sm text-muted transition hover:text-fg",
                isActive(i.href) && "bg-surface-2 text-fg",
              )}
            >
              {i.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-1.5">
          <ThemeToggle />
          {status === "authenticated" && user ? (
            <>
              <Button asChild variant="secondary" size="sm" className="hidden sm:inline-flex">
                <Link href="/dashboard">Dashboard</Link>
              </Button>
              <Dropdown>
                <DropdownTrigger asChild>
                  <button className="grid size-9 place-items-center rounded-full bg-ink text-xs font-semibold text-ink-fg" aria-label="Account menu">
                    {initials(user.name)}
                  </button>
                </DropdownTrigger>
                <DropdownContent>
                  <DropdownLabel>
                    <span className="block truncate text-sm font-medium text-fg">{user.name}</span>
                    <span className="mt-1 flex items-center gap-1.5">
                      {user.email} <Badge variant={user.plan.is_pro ? "ink" : "default"}>{user.plan.name}</Badge>
                    </span>
                  </DropdownLabel>
                  <DropdownSeparator />
                  <DropdownItem onSelect={() => router.push("/dashboard")}><BarChart3 /> Dashboard</DropdownItem>
                  <DropdownItem onSelect={() => router.push("/bookmarks")}><Bookmark /> Bookmarks</DropdownItem>
                  <DropdownItem onSelect={() => router.push("/profile")}><UserIcon /> Profile</DropdownItem>
                  <DropdownItem onSelect={() => router.push("/billing")}><CreditCard /> Billing</DropdownItem>
                  <DropdownSeparator />
                  <DropdownItem
                    onSelect={async () => {
                      await logout();
                      router.push("/");
                    }}
                  >
                    <LogOut /> Log out
                  </DropdownItem>
                </DropdownContent>
              </Dropdown>
            </>
          ) : status === "guest" ? (
            <>
              <Button asChild variant="ghost" size="sm" className="hidden sm:inline-flex">
                <Link href="/login">Log in</Link>
              </Button>
              <Button asChild size="sm">
                <Link href="/signup">Start free</Link>
              </Button>
            </>
          ) : (
            <div className="h-8 w-24" aria-hidden />
          )}
          <Button variant="ghost" size="icon" className="lg:hidden" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} onClick={() => setOpen((o) => !o)}>
            {open ? <X /> : <Menu />}
          </Button>
        </div>
      </div>
      <AnimatePresence>
        {open && (
          <motion.nav
            aria-label="Mobile"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden border-t border-line bg-bg lg:hidden"
          >
            <div className="mx-auto grid max-w-6xl gap-1 px-4 py-3 sm:px-6">
              {[...mainNav, { label: "Aggregate calculator", href: "/aggregate-calculator" }].map((i) => (
                <Link key={i.href} href={i.href} className={cn("rounded-xl px-3 py-2.5 text-[15px]", isActive(i.href) ? "bg-surface-2 font-medium" : "text-muted")}>
                  {i.label}
                </Link>
              ))}
              {status === "guest" && (
                <Link href="/login" className="rounded-xl px-3 py-2.5 text-[15px] text-muted">Log in</Link>
              )}
              {status === "authenticated" && (
                <Link href="/dashboard" className="rounded-xl px-3 py-2.5 text-[15px] text-muted">Dashboard</Link>
              )}
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
