"use client";

import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, Download, Lock, Printer } from "lucide-react";
import Link from "next/link";
import { api } from "@/lib/api/client";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ErrorState } from "@/components/ui/states";
import { SheetLayout } from "./sheet-layout";

/** Download page: the designed PDF if one was uploaded, otherwise the Raynuc layout ready to save as PDF. */
export function SheetDownload({ slug }: { slug: string }) {
  const { status } = useAuth();
  const q = useQuery({ queryKey: ["library-item", slug], queryFn: () => api.libraryItem(slug) });

  return (
    <div className="min-h-dvh bg-surface-2 print:bg-white">
      <div className="sticky top-0 z-10 border-b border-line bg-bg/95 backdrop-blur-xl print:hidden">
        <div className="mx-auto flex h-14 max-w-4xl items-center gap-3 px-4">
          <Button asChild variant="ghost" size="sm"><Link href="/formula-sheets"><ArrowLeft /> Formula sheets</Link></Button>
          <p className="min-w-0 flex-1 truncate text-[0.875rem] font-semibold">{q.data?.title ?? ""}</p>
          {q.data && !q.data.locked && (
            q.data.file_url ? (
              <Button asChild size="sm"><a href={q.data.file_url} download><Download /> Download PDF</a></Button>
            ) : (
              <Button size="sm" onClick={() => window.print()}><Printer /> Save as PDF</Button>
            )
          )}
        </div>
      </div>
      <div className="mx-auto max-w-4xl px-4 py-6 print:p-0">
        {q.isLoading ? (
          <Skeleton className="mx-auto h-[70vh] max-w-[210mm] rounded-xl" />
        ) : q.isError ? (
          <ErrorState error={q.error} onRetry={() => q.refetch()} />
        ) : q.data?.locked ? (
          <div className="mx-auto max-w-md rounded-2xl border border-line bg-surface p-6 text-center">
            <Lock className="mx-auto size-5 text-muted" />
            <p className="mt-3 font-semibold">This sheet is part of Pro</p>
            <p className="mt-1 text-[0.875rem] text-muted">{status === "authenticated" ? "Upgrade to download every formula sheet." : "Log in to download formula sheets."}</p>
            <Button asChild className="mt-4"><Link href={status === "authenticated" ? "/billing?upgrade=pro" : `/login?next=/formula-sheets/${slug}/download`}>{status === "authenticated" ? "See Pro" : "Log in"}</Link></Button>
          </div>
        ) : q.data ? (
          <div className="rounded-xl bg-white p-[12mm] shadow-soft print:rounded-none print:p-0 print:shadow-none">
            <SheetLayout item={q.data} />
          </div>
        ) : null}
      </div>
      <style>{`@media print { @page { size: A4; margin: 14mm; } #demo-bar { display: none !important; } }`}</style>
    </div>
  );
}
