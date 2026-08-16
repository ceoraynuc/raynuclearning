import Link from "next/link";

const pricingCards = [
  {
    title: "Mentorship Call",
    text: "A direct discussion with Sir Rayyan to understand your target, current level, and realistic path forward.",
    badge: "Starting point",
  },
  {
    title: "Personalized Program",
    text: "A structured plan based on your exam target, timetable, resource needs, and weak areas.",
    badge: "Most popular",
  },
  {
    title: "Full Guidance Support",
    text: "Extended support covering strategy, tests, monitoring, and accountability for a serious student.",
    badge: "Flexible",
  },
];

export default function PricingPage() {
  return (
    <main className="mx-auto w-full max-w-6xl px-3 pb-6 pt-4 sm:px-6 sm:pb-8 sm:pt-6 lg:px-8 lg:pb-12 lg:pt-8">
      <section className="rounded-lg border border-black/10 bg-white p-3 sm:rounded-xl sm:p-4 md:rounded-2xl md:p-6 lg:p-8">
        <p className="text-xs font-bold uppercase tracking-[0.25em] text-black/60">Pricing</p>
        <h1 className="mt-2 text-lg font-black tracking-tight sm:mt-3 sm:text-xl md:text-2xl lg:text-3xl">Talk to Sir Rayyan first — then decide.</h1>
        <p className="mt-3 max-w-3xl text-xs leading-5 text-black/70 sm:mt-4 sm:text-sm sm:leading-6 md:text-base md:leading-7 lg:text-lg">
          Fees are not a barrier. We discuss your goals, current stage, and budget. Focus on progress, not pressure.
        </p>
      </section>

      <section className="mt-4 grid gap-2.5 sm:mt-6 sm:gap-3 md:mt-8 md:gap-4 md:grid-cols-3">
        {pricingCards.map((card) => (
          <div key={card.title} className="rounded-lg border border-black/10 bg-[#f5f5f5] p-3 sm:rounded-xl sm:p-4 md:rounded-2xl md:p-5">
            <p className="inline-flex rounded-full border border-black/10 bg-white px-2.5 py-1 text-xs font-bold uppercase tracking-[0.15em] text-black/70 sm:px-3">
              {card.badge}
            </p>
            <h2 className="mt-2 text-sm font-bold text-black sm:mt-3 sm:text-base md:text-lg">{card.title}</h2>
            <p className="mt-1.5 text-xs leading-5 text-black/70 sm:mt-2 sm:text-sm sm:leading-6 md:text-base md:leading-6">{card.text}</p>
          </div>
        ))}
      </section>

      <section className="mt-4 rounded-lg border border-black/10 bg-[#f5f5f5] p-3 text-center text-black sm:mt-6 sm:rounded-xl sm:p-4 md:mt-8 md:rounded-2xl md:p-6 lg:p-8">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-black/60">No fee stress</p>
        <h2 className="mt-1.5 text-base font-black sm:mt-2 sm:text-lg md:text-xl lg:text-2xl">We will find a realistic option for you.</h2>
        <p className="mt-2 mx-auto max-w-2xl text-xs leading-5 text-black/70 sm:mt-3 sm:text-sm sm:leading-6 md:text-base md:leading-7">
          If you are ready to work, we are ready to discuss a flexible setup.
        </p>
        <Link href="/contact" className="mt-3 inline-flex items-center justify-center rounded-full bg-black px-4 py-2 text-xs font-bold text-white sm:mt-4 sm:px-5 sm:py-2.5 sm:text-sm md:px-6 md:py-3 md:text-base">
          Book Discussion
        </Link>
      </section>
    </main>
  );
}
