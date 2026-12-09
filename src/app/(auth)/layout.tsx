import { BrainCircuit, LineChart, Target } from "lucide-react";
import { Logo } from "@/components/site/logo";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto grid w-full max-w-6xl gap-10 px-4 py-10 sm:px-6 sm:py-16 lg:grid-cols-[1fr_1.05fr] lg:gap-16 lg:px-8">
      <aside className="relative hidden overflow-hidden rounded-3xl border border-line bg-surface p-10 lg:flex lg:flex-col lg:justify-between">
        <div className="bg-grid pointer-events-none absolute inset-0 opacity-60" aria-hidden />
        <div className="relative">
          <Logo />
          <h2 className="mt-10 font-display text-4xl leading-tight tracking-tight">
            Prepare with focus.
            <br />
            <span className="italic text-muted">Study what you miss.</span>
          </h2>
        </div>
        <ul className="relative mt-10 space-y-5 text-sm text-muted">
          <li className="flex gap-3"><Target className="mt-0.5 size-4 shrink-0 text-fg" /> Adaptive tests weighted toward your weakest topics.</li>
          <li className="flex gap-3"><LineChart className="mt-0.5 size-4 shrink-0 text-fg" /> Score history, streaks and a clear &ldquo;Study next&rdquo; list.</li>
          <li className="flex gap-3"><BrainCircuit className="mt-0.5 size-4 shrink-0 text-fg" /> Raynuc explains any question step by step.</li>
        </ul>
      </aside>
      <div className="flex items-start justify-center lg:items-center">
        <div className="w-full max-w-md">{children}</div>
      </div>
    </div>
  );
}
