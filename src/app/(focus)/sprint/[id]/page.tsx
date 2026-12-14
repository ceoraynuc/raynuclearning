import type { Metadata } from "next";
import { RequireAuth } from "@/components/site/require-auth";
import { SprintRunner } from "@/components/sprint/sprint-runner";

export const metadata: Metadata = { title: "Timed sprint", robots: { index: false } };

export default async function Page(props: PageProps<"/sprint/[id]">) {
  const { id } = await props.params;
  return (
    <RequireAuth>
      <SprintRunner id={Number(id)} />
    </RequireAuth>
  );
}
