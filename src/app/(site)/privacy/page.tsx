import type { Metadata } from "next";
import { Container, PageHeader } from "@/components/ui/section";

export const metadata: Metadata = {
  alternates: { canonical: "/privacy" },
  title: "Privacy policy",
  description: "What Raynuc Learning collects, why, and how you stay in control of your data.",
};

const sections: { h: string; body: React.ReactNode }[] = [
  {
    h: "What we collect",
    body: (
      <ul>
        <li><strong>Account details</strong> — your name, email, password (stored only as a secure hash), and optionally phone, city, class and target universities.</li>
        <li><strong>Practice data</strong> — the questions you attempt, your answers, time spent, bookmarks, error reports, mock and event results, and your streak.</li>
        <li><strong>Payment records</strong> — for manual payments: the plan, amount, method, transaction ID and the receipt image or PDF you upload. We never see or store your card, wallet PIN or bank login.</li>
        <li><strong>Raynuc AI usage</strong> — the messages you send to Raynuc, the question they relate to, and a count of requests per day so plan limits can be applied.</li>
        <li><strong>Technical data</strong> — basic logs (IP address, browser, timestamps) used for security and rate limiting.</li>
      </ul>
    ),
  },
  {
    h: "How we use it",
    body: (
      <ul>
        <li>To run your account and show your progress, analytics and “Study next” recommendations.</li>
        <li>To pick adaptive-test questions weighted toward your weak topics.</li>
        <li>To verify payments and activate or renew your plan.</li>
        <li>To answer your Raynuc AI questions and enforce daily limits.</li>
        <li>To fix mistakes in questions you report and improve the question bank.</li>
      </ul>
    ),
  },
  {
    h: "Leaderboards",
    body: <p>Public event leaderboards show only your <strong>first name and city</strong> next to your rank and score. Your email, full name and other details are never shown publicly.</p>,
  },
  {
    h: "AI providers",
    body: (
      <p>
        Raynuc runs on open-weight language models, either self-hosted or through a hosted provider. When you ask Raynuc something, the
        question text, options and your message are sent to that model to generate a reply. We don&apos;t send your name or email with it.
      </p>
    ),
  },
  {
    h: "Sharing",
    body: <p>We don&apos;t sell your data. We share it only with service providers needed to run Raynuc (hosting, email delivery, AI inference, payment gateways if you choose to use one), or when required by Pakistani law.</p>,
  },
  {
    h: "Storage and retention",
    body: <p>Receipts are stored privately and are visible only to you and our payment reviewers. We keep account and practice data while your account is active. You can ask us to delete your account and its data at any time; payment records may be kept longer where accounting rules require it.</p>,
  },
  {
    h: "Your choices",
    body: <p>You can view and edit your profile at any time, and email <a href="mailto:devrayyan1@gmail.com">devrayyan1@gmail.com</a> to request a copy or deletion of your data.</p>,
  },
  {
    h: "Children",
    body: <p>Raynuc is designed for students preparing for university admission, usually 16 and older. If you are under 16, please use Raynuc with a parent or guardian&apos;s permission.</p>,
  },
  {
    h: "Changes",
    body: <p>If we change this policy in a meaningful way, we&apos;ll update the date below and let signed-in users know.</p>,
  },
];

export default function PrivacyPage() {
  return (
    <Container>
      <PageHeader eyebrow="Legal" title="Privacy policy" description="Last updated 9 December 2026." />
      <article className="prose-raynuc max-w-3xl rounded-[28px] bg-surface p-7 pb-10 text-[0.9688rem] text-muted shadow-sm ring-1 ring-line sm:p-12 [&_h2]:text-fg [&_strong]:text-fg">
        {sections.map((s) => (
          <section key={s.h}>
            <h2>{s.h}</h2>
            {s.body}
          </section>
        ))}
      </article>
    </Container>
  );
}
