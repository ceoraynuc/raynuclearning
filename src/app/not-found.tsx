import Link from "next/link";
import { Container } from "@/components/ui/section";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <Container className="flex min-h-[60vh] flex-col items-start justify-center py-20">
      <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-subtle">404</p>
      <h1 className="mt-3 text-4xl font-semibold tracking-tight sm:text-5xl">
        This page <span className="font-display font-normal italic">isn&apos;t on the syllabus.</span>
      </h1>
      <p className="mt-4 max-w-md text-muted">The link may be old, or the page was moved. Try one of these instead.</p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Button asChild><Link href="/">Home</Link></Button>
        <Button asChild variant="secondary"><Link href="/tests">Entry tests</Link></Button>
        <Button asChild variant="ghost"><Link href="/practice">Practice</Link></Button>
      </div>
    </Container>
  );
}
