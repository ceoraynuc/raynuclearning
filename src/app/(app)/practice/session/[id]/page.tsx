import type { Metadata } from "next";
import { RequireAuth } from "@/components/site/require-auth";
import { PracticeSession } from "@/components/practice/practice-session";

export const metadata: Metadata = { title: "Practice session", robots: { index: false } };

export default async function Page(props: PageProps<"/practice/session/[id]">) {
  const { id } = await props.params;
  return (
    <RequireAuth>
      <PracticeSession id={Number(id)} />
    </RequireAuth>
  );
}
