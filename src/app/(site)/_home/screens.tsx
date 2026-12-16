import Image from "next/image";
import { CalendarDays, Sparkles, Target } from "lucide-react";

const SHOTS = [
  {
    src: "/screens/today.webp",
    phone: "/screens/today-phone.webp",
    title: "Today: one clear next step",
    text: "Open the app and the big button already knows what to do: your next study block, your weakest topic, or the paper you left half-done.",
    icon: Target,
    tone: "bg-pl-blue-soft text-pl-blue-ink",
  },
  {
    src: "/screens/plan.webp",
    phone: "/screens/plan-phone.webp",
    title: "Plan your day by the hour",
    text: "Time blocks for study, practice, breaks, classes and prayer. Repeat them on weekdays, tick them off, and start practice from a block in one tap.",
    icon: CalendarDays,
    tone: "bg-pl-green-soft text-pl-green-ink",
  },
  {
    src: "/screens/exercise.webp",
    phone: "/screens/exercise-phone.webp",
    title: "One question at a time",
    text: "Pick an answer, press Check, and see right away why it's right or wrong. Stuck? Ask Raynuc for a hint that doesn't give the answer away.",
    icon: Sparkles,
    tone: "bg-pl-purple-soft text-pl-purple-ink",
  },
];

/** Real screens from the demo account in the Sage design (desktop and phone; full set in media/ in the repo). */
export function Screens() {
  return (
    <div className="space-y-14 sm:space-y-24">
      {SHOTS.map((s, i) => (
        <div key={s.src} className="grid items-center gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-14">
          <div className={i % 2 === 1 ? "lg:order-2" : ""}>
            <span className={`grid size-12 place-items-center rounded-2xl ${s.tone}`}><s.icon className="size-6" /></span>
            <h3 className="display mt-4 text-[1.625rem] font-bold sm:mt-5 sm:text-[2.125rem]">{s.title}</h3>
            <p className="mt-3 max-w-md text-[1rem] leading-relaxed text-muted">{s.text}</p>
          </div>
          {/* Phones see the phone screen in a phone frame; larger screens see the desktop app. */}
          <div className="mx-auto w-[min(76vw,300px)] overflow-hidden rounded-[40px] bg-surface p-2 shadow-lift ring-1 ring-line sm:hidden">
            <Image src={s.phone} alt={`Screenshot on a phone: ${s.title}`} width={780} height={1688} className="h-auto w-full rounded-[32px]" sizes="300px" />
          </div>
          <div className="hidden overflow-hidden rounded-[24px] bg-surface shadow-lift ring-1 ring-line sm:block">
            <Image src={s.src} alt={`Screenshot: ${s.title}`} width={1440} height={900} className="h-auto w-full" sizes="(min-width: 1024px) 640px, 100vw" />
          </div>
        </div>
      ))}
      <p className="text-center text-[0.8125rem] text-subtle">Screens from the demo account, which runs on the real question bank.</p>
    </div>
  );
}
