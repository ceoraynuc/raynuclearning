import type { Metadata } from "next";
import { RequireAuth } from "@/components/site/require-auth";
import { Onboarding } from "@/components/onboarding/onboarding";

export const metadata: Metadata = { title: "Welcome", robots: { index: false } };

export default function WelcomePage() {
  return (
    <RequireAuth>
      <Onboarding />
    </RequireAuth>
  );
}
