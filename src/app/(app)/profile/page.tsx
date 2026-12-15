import type { Metadata } from "next";
import { RequireAuth } from "@/components/site/require-auth";
import { Profile } from "@/components/profile/profile";

export const metadata: Metadata = { title: "Profile", robots: { index: false } };

export default function Page() {
  return (
    <RequireAuth>
      <Profile />
    </RequireAuth>
  );
}
