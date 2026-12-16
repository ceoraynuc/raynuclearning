import Link from "next/link";
import { BookOpenCheck, ListChecks, Sparkles } from "lucide-react";
import { Logo, RaynucMark } from "@/components/site/logo";

const POINTS = [
  { icon: ListChecks, title: "Practice by topic", body: "Past-paper style MCQs for your test and subjects." },
  { icon: BookOpenCheck, title: "Grand tests", body: "Timed papers in the real format, marked the same way." },
  { icon: Sparkles, title: "Raynuc explains", body: "Step-by-step help on every question you miss." },
];

/**
 * Login and signup fit one screen: on a laptop the page never scrolls, the left panel is a flat
 * sage fill (no gradient), and the form column centres itself in whatever height is left.
 */
export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-[calc(100dvh-var(--demo-h))] lg:h-[calc(100dvh-var(--demo-h))] lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:overflow-hidden">
      <aside className="hidden bg-[#2d6b5b] text-white lg:flex lg:flex-col lg:justify-between lg:p-10 xl:p-12">
        <Link href="/" className="flex items-center gap-2.5 text-[1.1875rem] font-bold" aria-label="Raynuc Learning home">
          <RaynucMark />
          <span className="display">Raynuc Learning</span>
        </Link>
        <div>
          <h2 className="display max-w-md text-[clamp(2rem,4.2vh,2.75rem)] font-bold leading-[1.08] text-balance">Study the topics you keep missing.</h2>
          <ul className="mt-8 space-y-5">
            {POINTS.map(({ icon: Icon, title, body }) => (
              <li key={title} className="flex gap-3.5">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-white/12">
                  <Icon className="size-[1.15rem]" aria-hidden />
                </span>
                <span>
                  <span className="block text-[0.9375rem] font-semibold">{title}</span>
                  <span className="block text-[0.875rem] text-white/70">{body}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
        <p className="text-[0.8125rem] text-white/55">Made in Pakistan for entry-test students.</p>
      </aside>
      <div className="flex min-h-0 flex-col px-5 py-6 sm:px-8 lg:overflow-y-auto lg:px-16">
        <div className="lg:hidden"><Logo /></div>
        <div className="flex flex-1 items-center justify-center py-6">
          <div className="w-full max-w-[400px]">{children}</div>
        </div>
      </div>
    </div>
  );
}
