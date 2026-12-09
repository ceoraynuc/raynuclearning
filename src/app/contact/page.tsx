import type { Metadata } from "next";
import { Suspense } from "react";
import { Mail, MessageCircle, Phone } from "lucide-react";
import { Container, PageHeader } from "@/components/ui/section";
import { ContactForm } from "./contact-form";

export const metadata: Metadata = {
  title: "Contact",
  description: "Questions about preparation, payments or your account? Send us a message.",
};

export default function ContactPage() {
  return (
    <Container>
      <PageHeader eyebrow="Contact" title="Talk to us" description="Questions about preparation, a payment, your account or a mistake in a question — we read every message." />
      <div className="grid gap-8 py-12 lg:grid-cols-[1fr_1.5fr]">
        <aside className="space-y-3">
          {[
            { icon: Mail, label: "Email", value: "devrayyan1@gmail.com", href: "mailto:devrayyan1@gmail.com" },
            { icon: Phone, label: "Phone", value: "+92 318 2764132", href: "tel:+923182764132" },
            { icon: MessageCircle, label: "WhatsApp", value: "+92 318 2764132", href: "https://wa.me/923182764132" },
          ].map((c) => (
            <a key={c.label} href={c.href} className="flex items-center gap-4 rounded-2xl border border-line bg-surface p-4 transition hover:border-line-strong">
              <span className="grid size-10 place-items-center rounded-full bg-surface-2"><c.icon className="size-4" /></span>
              <span>
                <span className="block text-xs text-muted">{c.label}</span>
                <span className="font-medium">{c.value}</span>
              </span>
            </a>
          ))}
          <p className="px-1 pt-2 text-xs text-subtle">Found a wrong answer in a question? Use “Report error” under the question — it goes straight to our review queue.</p>
        </aside>
        <Suspense>
          <ContactForm />
        </Suspense>
      </div>
    </Container>
  );
}
