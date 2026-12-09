import type { Metadata } from "next";
import { Container } from "@/components/ui/section";
import { MockDetailView } from "@/components/mocks/mock-detail";
import { serverGet } from "@/lib/api/server";
import type { MockDetail } from "@/lib/api/types";

export async function generateMetadata(props: PageProps<"/mocks/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  const { data } = await serverGet<MockDetail>(`/mocks/${slug}`, 300);
  if (!data) return { title: "Mock" };
  return { title: data.title, description: data.description ?? `${data.questions_count}-question timed mock.` };
}

export default async function MockPage(props: PageProps<"/mocks/[slug]">) {
  const { slug } = await props.params;
  return (
    <Container>
      <MockDetailView slug={slug} />
    </Container>
  );
}
