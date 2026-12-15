import type { Metadata } from "next";
import { AppPage } from "@/components/app/app-shell";
import { MockDetailView } from "@/components/mocks/mock-detail";
import { serverGet } from "@/lib/api/server";
import type { MockDetail } from "@/lib/api/types";

export async function generateMetadata(props: PageProps<"/mocks/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  const { data } = await serverGet<MockDetail>(`/mocks/${slug}`, 300);
  if (!data) return { title: "Grand test" };
  return { title: data.title, alternates: { canonical: `/mocks/${slug}` }, description: data.description ?? `${data.questions_count}-question timed paper.` };
}

export default async function MockPage(props: PageProps<"/mocks/[slug]">) {
  const { slug } = await props.params;
  return (
    <AppPage>
      <MockDetailView slug={slug} />
    </AppPage>
  );
}
