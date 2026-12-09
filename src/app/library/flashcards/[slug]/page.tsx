import type { Metadata } from "next";
import { Container } from "@/components/ui/section";
import { FlashcardStudy } from "@/components/library/flashcard-study";

export const metadata: Metadata = {
  title: "Flashcards",
  description: "Study a Raynuc Learning flashcard deck: flip, mark what you know and shuffle.",
};

export default async function FlashcardsPage(props: PageProps<"/library/flashcards/[slug]">) {
  const { slug } = await props.params;
  return (
    <Container className="max-w-3xl">
      <FlashcardStudy slug={slug} />
    </Container>
  );
}
