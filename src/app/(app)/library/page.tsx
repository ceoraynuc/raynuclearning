import type { Metadata } from "next";
import { Suspense } from "react";
import { Container, PageHeader } from "@/components/ui/section";
import { CardGridSkeleton } from "@/components/ui/skeleton";
import { LibraryBrowser } from "@/components/library/library-browser";

export const metadata: Metadata = {
  title: "Library — notes, formula sheets, lectures & flashcards",
  description: "Entry-test notes, formula sheets, slides, lectures, past papers and vocabulary flashcards. Some free, everything with Pro.",
};

export default function LibraryPage() {
  return (
    <Container>
      <PageHeader
        eyebrow="Library"
        title="Everything you need to revise"
        description="Notes, formula sheets, slides, lectures, past papers and flashcards — organised by subject and topic. Free items are open to everyone; Pro unlocks the full library."
      />
      <Suspense fallback={<CardGridSkeleton className="mt-8" />}>
        <LibraryBrowser />
      </Suspense>
    </Container>
  );
}
