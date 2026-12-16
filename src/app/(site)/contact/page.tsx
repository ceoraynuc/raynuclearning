import type { Metadata } from "next";
import { Suspense } from "react";
import { Mail, Phone } from "lucide-react";
import { Container, PageHeader } from "@/components/ui/section";
import { ContactForm } from "./contact-form";

export const metadata: Metadata = {
  alternates: { canonical: "/contact" },
  title: "Contact",
  description: "Questions about preparation, payments or your account? Send us a message.",
};

export default function ContactPage() {
  return (
    <Container>
      <PageHeader eyebrow="Contact" title="Talk to us" description="Questions about preparation, a payment, your account or a mistake in a question. We read every message." />
      <div className="grid gap-8 pb-12 lg:grid-cols-[1fr_1.5fr]">
        <aside className="space-y-3">
          {[
            { icon: Mail, label: "Email", value: "devrayyan1@gmail.com", href: "mailto:devrayyan1@gmail.com" },
            { icon: Phone, label: "Phone", value: "+92 318 2764132", href: "tel:+923182764132" },
          ].map((c) => (
            <a key={c.label} href={c.href} className="flex items-center gap-4 rounded-[20px] bg-surface p-5 shadow-sm ring-1 ring-line transition hover:ring-line-strong">
              <span className="grid size-11 place-items-center rounded-2xl bg-brand-soft text-brand"><c.icon className="size-5" /></span>
              <span>
                <span className="block text-[0.8125rem] text-muted">{c.label}</span>
                <span className="text-[1rem] font-semibold">{c.value}</span>
              </span>
            </a>
          ))}
          <p className="px-1 pt-2 text-xs text-subtle">Found a wrong answer in a question? Use the flag button on the question. It goes straight to our review queue.</p>
        </aside>
        <Suspense>
          <ContactForm />
        </Suspense>
      </div>
    </Container>
  );
}
