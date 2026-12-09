import type { Metadata } from "next";
import { Suspense } from "react";
import { RequireAuth } from "@/components/site/require-auth";
import { Billing } from "@/components/billing/billing";

export const metadata: Metadata = { title: "Billing", robots: { index: false } };

export default function Page() {
  return (
    <RequireAuth>
      <Suspense>
        <Billing />
      </Suspense>
    </RequireAuth>
  );
}
