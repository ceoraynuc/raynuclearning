import type { Metadata } from "next";
import { SheetDownload } from "@/components/formula-sheets/sheet-download";

export const metadata: Metadata = { title: "Download formula sheet", robots: { index: false } };

export default async function FormulaSheetDownloadPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <SheetDownload slug={slug} />;
}
