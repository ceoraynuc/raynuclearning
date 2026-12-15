import Image from "next/image";
import { CalendarDays, Sparkles, Target } from "lucide-react";

const SHOTS = [
  {
    src: "/screens/today.webp",
    title: "Today: one clear next step",
    text: "Open the app and the big button already knows what to do: your next study block, your weakest topic, or the paper you left half-done.",
    icon: Target,
    tone: "bg-pl-blue-soft text-pl-blue-ink",
  },
  {
    src: "/screens/plan.webp",
    title: "Plan your day by the hour",
    text: "Time blocks for study, practice, breaks, classes and prayer. Repeat them on weekdays, tick them off, and start practice from a block in one tap.",
    icon: CalendarDays,
    tone: "bg-pl-green-soft text-pl-green-ink",
  },
  {
    src: "/screens/exercise.webp",
    title: "One question at a time",
    text: "Pick an answer, press Check, and see right away why it's right or wrong. Stuck? Ask Raynuc for a hint that doesn't give the answer away.",
    icon: Sparkles,
    tone: "bg-pl-purple-soft text-pl-purple-ink",
  },
];

/** Real screens from the demo account (captured with Playwright, see media/ in the repo). */
export function Screens() {
  return (
    <div className="space-y-16 sm:space-y-24">
      {SHOTS.map((s, i) => (
        <div key={s.src} className="grid items-center gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-14">
          <div className={i % 2 === 1 ? "lg:order-2" : ""}>
            <span className={`grid size-12 place-items-center rounded-2xl ${s.tone}`}><s.icon className="size-6" /></span>
            <h3 className="display mt-5 text-[28px] font-bold sm:text-[34px]">{s.title}</h3>
            <p className="mt-3 max-w-md text-[16px] leading-relaxed text-muted">{s.text}</p>
          </div>
          <div className="overflow-hidden rounded-[24px] bg-surface shadow-lift ring-1 ring-line">
            <Image src={s.src} alt={`Screenshot: ${s.title}`} width={1440} height={900} className="h-auto w-full" sizes="(min-width: 1024px) 640px, 100vw" />
          </div>
        </div>
      ))}
      <p className="text-center text-[13px] text-subtle">Screens from the demo account, which runs on the real question bank.</p>
    </div>
  );
}
