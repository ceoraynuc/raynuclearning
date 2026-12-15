"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { Logo } from "./logo";
import { ThemeToggle } from "./theme-toggle";
import { mainNav } from "./nav";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/auth";
import { cn } from "@/lib/utils";

export function Header() {
  const pathname = usePathname();
  const { status } = useAuth();
  const [open, setOpen] = useState(false);
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setOpen(false);
  }
  const isActive = (href: string) => pathname === href || pathname.startsWith(href + "/");

  return (
    <header className="sticky top-0 z-50 border-b border-line/70 bg-bg/75 backdrop-blur-2xl backdrop-saturate-150">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:rounded-lg focus:bg-brand focus:px-3 focus:py-2 focus:text-brand-fg">
        Skip to content
      </a>
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Logo />
        <nav aria-label="Main" className="hidden items-center gap-0.5 lg:flex">
          {mainNav.map((i) => (
            <Link
              key={i.href}
              href={i.href}
              className={cn("rounded-lg px-3 py-1.5 text-[14px] font-medium text-muted transition hover:text-fg", isActive(i.href) && "text-fg")}
            >
              {i.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-1.5">
          <ThemeToggle />
          {status === "authenticated" ? (
            <Button asChild size="sm"><Link href="/dashboard">Open Raynuc</Link></Button>
          ) : status === "guest" ? (
            <>
              <Button asChild variant="ghost" size="sm" className="hidden sm:inline-flex"><Link href="/login">Log in</Link></Button>
              <Button asChild size="sm"><Link href="/signup">Start free</Link></Button>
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
            className="overflow-hidden border-t border-line lg:hidden"
          >
            <div className="mx-auto grid max-w-6xl gap-0.5 px-4 py-3 sm:px-6">
              {[...mainNav, { label: "Aggregate calculator", href: "/aggregate-calculator" }, { label: "Get the app", href: "/download" }].map((i) => (
                <Link key={i.href} href={i.href} className={cn("rounded-xl px-3 py-3 text-[17px] font-semibold tracking-[-0.01em]", isActive(i.href) ? "text-fg" : "text-muted")}>
                  {i.label}
                </Link>
              ))}
              {status === "guest" && <Link href="/login" className="rounded-xl px-3 py-3 text-[17px] font-semibold text-muted">Log in</Link>}
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
