import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Logo, RaynucMark } from "@/components/site/logo";

export default function NotFound() {
  return (
    <div className="flex min-h-dvh flex-col px-4 py-6 sm:px-8">
      <Logo />
      <main id="main" className="mx-auto flex w-full max-w-xl flex-1 flex-col items-center justify-center py-20 text-center">
        <RaynucMark className="size-16 opacity-90" />
        <p className="display mt-8 text-[4.5rem] font-extrabold leading-none text-subtle tabular-nums">404</p>
        <h1 className="display mt-4 text-[2rem] font-bold sm:text-[2.5rem]">This page isn&apos;t on the syllabus</h1>
        <p className="mt-3 max-w-md text-[1rem] text-muted">The link may be old, or the page has moved. Try one of these instead.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Button asChild size="lg"><Link href="/">Go home</Link></Button>
          <Button asChild size="lg" variant="secondary"><Link href="/practice">Practise</Link></Button>
          <Button asChild size="lg" variant="ghost"><Link href="/tests">Entry tests</Link></Button>
        </div>
      </main>
    </div>
  );
}
