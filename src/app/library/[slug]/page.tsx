import type { Metadata } from "next";
import { Container } from "@/components/ui/section";
import { LibraryItemView } from "@/components/library/library-item";
import { serverGet } from "@/lib/api/server";
import type { LibraryItem } from "@/lib/api/types";

export async function generateMetadata(props: PageProps<"/library/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  const { data } = await serverGet<LibraryItem>(`/library/${slug}`, 300);
  if (!data) return { title: "Library" };
  return { title: data.title, description: `${data.subject?.name ?? "Entry test"} ${data.type.replace("_", " ")} on Raynuc Learning.` };
}

export default async function LibraryItemPage(props: PageProps<"/library/[slug]">) {
  const { slug } = await props.params;
  return (
    <Container className="max-w-3xl">
      <LibraryItemView slug={slug} />
    </Container>
  );
}
