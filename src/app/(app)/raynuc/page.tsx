import type { Metadata } from "next";
import { RaynucChatPage } from "@/components/raynuc/chat-page";

export const metadata: Metadata = {
  alternates: { canonical: "/raynuc" },
  title: "Raynuc",
  description: "Chat with Raynuc, your AI study partner, about any entry-test topic, formula or MCQ.",
  robots: { index: false },
};

export default function Page() {
  return <RaynucChatPage />;
}
