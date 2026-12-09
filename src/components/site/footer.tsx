"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "./logo";
import { footerNav } from "./nav";

export function Footer() {
  const pathname = usePathname();
  if (pathname.startsWith("/exam/")) return null;
  return (
    <footer className="mt-24 border-t border-line">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:px-6 lg:grid-cols-[1.4fr_repeat(4,1fr)] lg:px-8">
        <div>
          <Logo />
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted">
            AI-assisted preparation for Pakistani university entry tests — practice, adaptive tests, university-pattern mocks and Raynuc, your study partner.
          </p>
          <a href="mailto:devrayyan1@gmail.com" className="mt-4 inline-block text-sm underline-offset-4 hover:underline">devrayyan1@gmail.com</a>
        </div>
        {footerNav.map((g) => (
          <div key={g.title}>
            <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-subtle">{g.title}</p>
            <ul className="mt-4 space-y-2.5">
              {g.links.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="text-sm text-muted transition hover:text-fg">{l.label}</Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-line">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-6 text-xs text-subtle sm:flex-row sm:justify-between sm:px-6 lg:px-8">
          <p>© {new Date().getFullYear()} Raynuc Learning. Built in Pakistan.</p>
          <p>Test patterns are compiled from public sources — always confirm with the university&apos;s official notice.</p>
        </div>
      </div>
    </footer>
  );
}
