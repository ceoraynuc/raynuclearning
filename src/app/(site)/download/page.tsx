import type { Metadata } from "next";
import { Container, PageHeader } from "@/components/ui/section";
import { InstallOptions } from "@/components/site/install-options";

export const metadata: Metadata = {
  alternates: { canonical: "/download" },
  title: "Get the app",
  description: "Install Raynuc Learning on your Android phone, iPhone, iPad or Windows computer.",
};

export default function DownloadPage() {
  return (
    <Container>
      <PageHeader
        eyebrow="Get the app"
        title="Raynuc on your phone and computer"
        description="The apps open on the live Raynuc logo and keep your progress in sync with the website, so you can practise wherever you are."
      />
      <InstallOptions />
    </Container>
  );
}
