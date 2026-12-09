import type { Metadata } from "next";
import { RequireAuth } from "@/components/site/require-auth";
import { ExamRunner } from "@/components/exam/exam-runner";

export const metadata: Metadata = { title: "Exam in progress", robots: { index: false } };

export default async function Page(props: PageProps<"/exam/[id]">) {
  const { id } = await props.params;
  return (
    <RequireAuth>
      <ExamRunner id={Number(id)} />
    </RequireAuth>
  );
}
