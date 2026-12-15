import type { Metadata } from "next";
import { Suspense } from "react";
import { AppPage, AppTitle } from "@/components/app/app-shell";
import { Skeleton } from "@/components/ui/skeleton";
import { MocksList } from "@/components/mocks/mocks-list";

export const metadata: Metadata = {
  alternates: { canonical: "/mocks" },
  title: "Grand tests",
  description: "Full-length timed papers that follow each entry test's pattern: NUST NET, FAST, NED, GIKI, ECAT, IBA, LUMS and more, with percentile results.",
};

export default function MocksPage() {
  return (
    <AppPage>
      <AppTitle
        title="Grand tests"
        description="Full papers on each university's pattern, timed like the real day. Submit to see your score, section breakdown and where you stand."
      />
      <Suspense fallback={<Skeleton className="h-96 rounded-[20px]" />}>
        <MocksList />
      </Suspense>
    </AppPage>
  );
}
