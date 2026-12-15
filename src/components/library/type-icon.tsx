import { BookOpenText, FileText, Presentation, ScrollText, Sigma, Video, Layers } from "lucide-react";

export const libraryTypeIcon: Record<string, React.ElementType> = {
  note: BookOpenText,
  slide: Presentation,
  lecture: Video,
  formula_sheet: Sigma,
  past_paper: ScrollText,
  flashcards: Layers,
};

export function TypeIcon({ type, className }: { type: string; className?: string }) {
  const Icon = libraryTypeIcon[type] ?? FileText;
  return <Icon className={className} aria-hidden />;
}
