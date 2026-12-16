import { RaynucMark } from "@/components/site/logo";
import { Markdown } from "@/components/ui/markdown";
import type { LibraryItem } from "@/lib/api/types";

/**
 * The Raynuc formula sheet layout used for downloads (A4, prints to PDF).
 * This is the one place to restyle the sheet: header band, body columns and footer.
 * When an admin uploads a designed PDF for a sheet, that file is downloaded instead.
 */
export function SheetLayout({ item }: { item: LibraryItem }) {
  const meta = [item.subject?.name, item.topic?.name, item.entry_test?.short_name].filter(Boolean).join(" · ");
  return (
    <article className="sheet mx-auto w-full max-w-[210mm] bg-white text-[#14201c]">
      <header className="flex items-center justify-between gap-6 border-b-2 border-[#2d6b5b] pb-4">
        <div className="flex items-center gap-3">
          <RaynucMark still className="size-10" />
          <div>
            <p className="text-[0.6875rem] font-semibold uppercase tracking-[0.12em] text-[#2d6b5b]">Raynuc Learning · Formula sheet</p>
            <h1 className="display text-[1.625rem] font-bold leading-tight">{item.title}</h1>
          </div>
        </div>
        {meta && <p className="text-right text-[0.75rem] text-[#4b5a55]">{meta}</p>}
      </header>
      <div className="sheet-body mt-5 text-[0.8125rem] leading-relaxed">
        <Markdown>{item.body ?? item.description ?? ""}</Markdown>
      </div>
      <footer className="mt-8 flex items-center justify-between border-t border-[#d9e2de] pt-3 text-[0.6875rem] text-[#6b7a75]">
        <span>raynuclearning.vercel.app</span>
        <span>Practise these on Raynuc: topic MCQs with step-by-step explanations</span>
      </footer>
    </article>
  );
}
