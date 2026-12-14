import Link from "next/link";
import { Logo, RaynucMark } from "@/components/site/logo";
import { OrbitArt } from "@/components/auth/orbit-art";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      <aside className="relative hidden overflow-hidden bg-[#0b0e14] text-white lg:flex lg:flex-col lg:justify-between lg:p-12">
        <div className="pointer-events-none absolute -right-40 top-1/4 size-[560px] rounded-full bg-[radial-gradient(circle,rgb(34_81_255/0.35),transparent_65%)]" aria-hidden />
        <Link href="/" className="relative flex items-center gap-2.5 text-[19px] font-bold" aria-label="Raynuc Learning home">
          <RaynucMark />
          <span className="display">Raynuc</span>
        </Link>
        <div className="relative">
          <OrbitArt className="mb-12 size-[260px]" />
          <h2 className="display max-w-md text-[44px] font-bold text-balance">Study the topics you keep missing.</h2>
          <p className="mt-4 max-w-sm text-[16px] leading-relaxed text-white/65">
            Practice, grand tests and Raynuc&apos;s step-by-step explanations, all in one account.
          </p>
        </div>
        <p className="relative text-[13px] text-white/40">Made in Pakistan for entry-test students.</p>
      </aside>
      <div className="flex flex-col px-4 py-8 sm:px-8 lg:px-16">
        <div className="lg:hidden"><Logo /></div>
        <div className="flex flex-1 items-center justify-center py-10">
          <div className="w-full max-w-[420px]">{children}</div>
        </div>
      </div>
    </div>
  );
}
