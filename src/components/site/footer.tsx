import Link from "next/link";
import { Logo } from "./logo";
import { footerNav } from "./nav";

export function Footer() {
  return (
    <footer className="mt-16 border-t border-line bg-surface lg:mt-24">
      <div className="mx-auto grid max-w-6xl grid-cols-2 gap-x-6 gap-y-9 px-4 py-10 sm:px-6 lg:grid-cols-[1.5fr_repeat(4,1fr)] lg:gap-10 lg:py-14 lg:px-8">
        <div className="col-span-2 lg:col-span-1">
          <Logo />
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted">
            Practice, adaptive tests and university-pattern papers for Pakistani entry tests, with Raynuc to explain every mistake.
          </p>
          <a href="mailto:devrayyan1@gmail.com" className="mt-4 inline-block text-sm font-medium text-brand hover:underline">devrayyan1@gmail.com</a>
        </div>
        {footerNav.map((g) => (
          <div key={g.title}>
            <p className="text-[0.8125rem] font-semibold">{g.title}</p>
            <ul className="mt-3 space-y-2">
              {g.links.map((l) => (
                <li key={l.href}><Link href={l.href} className="text-sm text-muted transition hover:text-fg">{l.label}</Link></li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-line">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-6 text-xs text-subtle sm:flex-row sm:justify-between sm:px-6 lg:px-8">
          <p>© {new Date().getFullYear()} Raynuc Learning. Made in Pakistan.</p>
          <p>Test patterns come from public sources. Confirm dates and rules on each university&apos;s official notice.</p>
        </div>
      </div>
    </footer>
  );
}
