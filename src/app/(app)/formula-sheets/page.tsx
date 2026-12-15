import type { Metadata } from "next";
import { AppPage, AppTitle } from "@/components/app/app-shell";
import { FormulaSheets } from "@/components/formula-sheets/formula-sheets";

export const metadata: Metadata = {
  alternates: { canonical: "/formula-sheets" },
  title: "Formula sheets",
  description: "Chapter-wise formula sheets for entry-test Maths, Physics and Chemistry, with every formula rendered properly.",
};

export default function FormulaSheetsPage() {
  return (
    <AppPage>
      <AppTitle title="Formula sheets" description="Every formula for a chapter on one page, ready for the night before the test." />
      <FormulaSheets />
    </AppPage>
  );
}
