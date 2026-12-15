import type { Metadata } from "next";
import { RequireAuth } from "@/components/site/require-auth";
import { Results } from "@/components/exam/results";

export const metadata: Metadata = { title: "Results", robots: { index: false } };

export default async function Page(props: PageProps<"/results/[id]">) {
  const { id } = await props.params;
  return (
    <RequireAuth>
      <Results id={Number(id)} />
    </RequireAuth>
  );
}
