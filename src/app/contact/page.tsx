import Link from "next/link";
import { Mail, Phone, MapPin } from "lucide-react";

export default function ContactPage() {
  return (
    <main className="mx-auto w-full max-w-5xl px-3 pb-6 pt-4 sm:px-6 sm:pb-8 sm:pt-6 lg:px-8 lg:pb-12 lg:pt-8">
      <section className="rounded-lg border border-black/10 bg-white p-3 sm:rounded-xl sm:p-4 md:rounded-2xl md:p-6 lg:p-8">
        <p className="text-xs font-bold uppercase tracking-[0.25em] text-black/60">Contact</p>
        <h1 className="mt-2 text-lg font-black tracking-tight sm:mt-3 sm:text-xl md:text-2xl lg:text-3xl">Get in touch with Sir Rayyan.</h1>

        <div className="mt-4 grid gap-2.5 sm:mt-5 sm:gap-3 md:mt-6 md:gap-4 md:grid-cols-3">
          <div className="rounded-lg border border-black/10 bg-gradient-to-br from-black/5 to-black/[0.02] p-3 sm:rounded-xl sm:p-4 md:rounded-2xl md:p-5">
            <div className="flex items-start gap-2 sm:gap-3">
              <div className="rounded-full bg-black/10 p-2 sm:p-2.5 md:p-3">
                <Mail className="h-4 w-4 sm:h-5 sm:w-5 text-black" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs uppercase tracking-[0.15em] text-black/60 sm:text-xs font-semibold">Email</p>
                <a href="mailto:devrayyan1@gmail.com" className="mt-0.5 block text-xs sm:text-sm md:text-base font-bold text-black hover:text-black/80 transition truncate">
                  devrayyan1@gmail.com
                </a>
              </div>
            </div>
          </div>

          <div className="rounded-lg border border-black/10 bg-gradient-to-br from-black/5 to-black/[0.02] p-3 sm:rounded-xl sm:p-4 md:rounded-2xl md:p-5">
            <div className="flex items-start gap-2 sm:gap-3">
              <div className="rounded-full bg-black/10 p-2 sm:p-2.5 md:p-3">
                <Phone className="h-4 w-4 sm:h-5 sm:w-5 text-black" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs uppercase tracking-[0.15em] text-black/60 sm:text-xs font-semibold">Phone</p>
                <a href="tel:+923182764132" className="mt-0.5 block text-xs sm:text-sm md:text-base font-bold text-black hover:text-black/80 transition truncate">
                  +92 318 2764132
                </a>
              </div>
            </div>
          </div>

          <div className="rounded-lg border border-black/10 bg-gradient-to-br from-black/5 to-black/[0.02] p-3 sm:rounded-xl sm:p-4 md:rounded-2xl md:p-5">
            <div className="flex items-start gap-2 sm:gap-3">
              <div className="rounded-full bg-black/10 p-2 sm:p-2.5 md:p-3">
                <MapPin className="h-4 w-4 sm:h-5 sm:w-5 text-black" />
              </div>
              <div>
                <p className="text-xs uppercase tracking-[0.15em] text-black/60 sm:text-xs font-semibold">Location</p>
                <p className="mt-0.5 text-xs sm:text-sm md:text-base font-bold text-black">Karachi, Pakistan</p>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-4 rounded-lg border border-black/10 bg-gradient-to-r from-black/5 to-black/[0.02] p-3 sm:mt-5 sm:rounded-xl sm:p-4 md:mt-6 md:rounded-2xl md:p-5">
          <h2 className="text-sm font-black sm:text-base md:text-lg">Message Sir Rayyan</h2>
          <p className="mt-2 text-xs leading-5 text-black/80 sm:mt-3 sm:text-sm sm:leading-6 md:text-base">
            Discuss your exam target, current level, timeline, and budget. No pressure.
          </p>

          <div className="mt-3 flex flex-col gap-2 sm:mt-4 sm:flex-row sm:gap-3 md:gap-4 md:mt-5">
            <a
              href="mailto:devrayyan1@gmail.com"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-black px-3 py-2 text-xs font-bold text-white transition hover:bg-black/90 sm:px-4 sm:py-2.5 sm:text-sm md:px-6 md:py-3"
            >
              <Mail className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              Email
            </a>
            <a
              href="https://wa.me/923182764132"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-full border border-black bg-white px-3 py-2 text-xs font-bold text-black transition hover:bg-black/5 sm:px-4 sm:py-2.5 sm:text-sm md:px-6 md:py-3"
            >
              <Phone className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              WhatsApp
            </a>
            <a
              href="tel:+923182764132"
              className="inline-flex items-center justify-center gap-2 rounded-full border border-black/20 bg-black/5 px-3 py-2 text-xs font-bold text-black transition hover:bg-black/10 sm:px-4 sm:py-2.5 sm:text-sm md:px-6 md:py-3"
            >
              <Phone className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              Call
            </a>
          </div>
        </div>
      </section>

      <section className="mt-4 grid gap-3 sm:mt-6 sm:gap-4 md:mt-8 md:gap-6 md:grid-cols-2">
        <div className="rounded-lg border border-black/10 bg-white p-3 sm:rounded-xl sm:p-4 md:rounded-2xl md:p-6 lg:p-8">
          <h3 className="text-sm font-black sm:text-base md:text-lg">Frequently Asked</h3>
          <div className="mt-3 space-y-2.5 sm:mt-4 sm:space-y-3 md:space-y-4">
            <div>
              <p className="text-xs font-bold text-black sm:text-sm md:text-base">What is your background?</p>
              <p className="mt-1 text-xs text-black/70 sm:text-sm md:text-base">FAST-NUCES student who cracked IBA, FAST, and NUST.</p>
            </div>
            <div>
              <p className="text-xs font-bold text-black sm:text-sm md:text-base">Response time?</p>
              <p className="mt-1 text-xs text-black/70 sm:text-sm md:text-base">Usually 24 hours. Email for detailed responses.</p>
            </div>
            <div>
              <p className="text-xs font-bold text-black sm:text-sm md:text-base">Portal system?</p>
              <p className="mt-1 text-xs text-black/70 sm:text-sm md:text-base">Coming soon for student progress tracking.</p>
            </div>
          </div>
        </div>

        <div className="rounded-lg border border-black/10 bg-black p-3 text-white sm:rounded-xl sm:p-4 md:rounded-2xl md:p-6 lg:p-8">
          <h3 className="text-sm font-black sm:text-base md:text-lg">Next Steps</h3>
          <ol className="mt-3 space-y-2 sm:mt-4 sm:space-y-3 md:space-y-4">
            <li className="flex gap-2 sm:gap-3">
              <div className="flex h-6 w-6 sm:h-7 sm:w-7 md:h-8 md:w-8 items-center justify-center rounded-full bg-white/20 font-bold text-white shrink-0 text-xs sm:text-sm">1</div>
              <div className="text-xs leading-5 sm:text-sm sm:leading-6">
                <p className="font-semibold">Reach out</p>
                <p className="text-white/80">Email or call with your exam target.</p>
              </div>
            </li>
            <li className="flex gap-2 sm:gap-3">
              <div className="flex h-6 w-6 sm:h-7 sm:w-7 md:h-8 md:w-8 items-center justify-center rounded-full bg-white/20 font-bold text-white shrink-0 text-xs sm:text-sm">2</div>
              <div className="text-xs leading-5 sm:text-sm sm:leading-6">
                <p className="font-semibold">Chat</p>
                <p className="text-white/80">Discuss level, timeline, and approach.</p>
              </div>
            </li>
            <li className="flex gap-2 sm:gap-3">
              <div className="flex h-6 w-6 sm:h-7 sm:w-7 md:h-8 md:w-8 items-center justify-center rounded-full bg-white/20 font-bold text-white shrink-0 text-xs sm:text-sm">3</div>
              <div className="text-xs leading-5 sm:text-sm sm:leading-6">
                <p className="font-semibold">Get plan</p>
                <p className="text-white/80">Receive personalized roadmap.</p>
              </div>
            </li>
            <li className="flex gap-2 sm:gap-3">
              <div className="flex h-6 w-6 sm:h-7 sm:w-7 md:h-8 md:w-8 items-center justify-center rounded-full bg-white/20 font-bold text-white shrink-0 text-xs sm:text-sm">4</div>
              <div className="text-xs leading-5 sm:text-sm sm:leading-6">
                <p className="font-semibold">Start</p>
                <p className="text-white/80">Follow strategy with ongoing support.</p>
              </div>
            </li>
          </ol>
        </div>
      </section>

      <section className="mt-4 rounded-lg border border-black/10 bg-gradient-to-br from-black/5 to-black/[0.02] p-3 text-center sm:mt-6 sm:rounded-xl sm:p-4 md:mt-8 md:rounded-2xl md:p-6 lg:p-8">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-black/60">Ready?</p>
        <h2 className="mt-1.5 text-base font-black sm:mt-2 sm:text-lg md:text-xl lg:text-2xl">Start your preparation today.</h2>
        <p className="mt-2 mx-auto max-w-2xl text-xs leading-5 text-black/70 sm:mt-3 sm:text-sm sm:leading-6 md:text-base md:leading-7">
          Every day counts in exam preparation.
        </p>
        <div className="mt-3 flex flex-col gap-2 sm:mt-4 sm:flex-row sm:justify-center sm:gap-3 md:gap-4 md:mt-5">
          <a
            href="mailto:devrayyan1@gmail.com?subject=I want to prepare for entry tests"
            className="inline-flex items-center justify-center rounded-full bg-black px-4 py-2 text-xs font-bold text-white transition hover:bg-black/90 sm:px-5 sm:py-2.5 sm:text-sm md:px-6 md:py-3 md:text-base"
          >
            Email Now
          </a>
          <Link href="/pricing" className="inline-flex items-center justify-center rounded-full border border-black bg-white px-4 py-2 text-xs font-bold text-black transition hover:bg-black/5 sm:px-5 sm:py-2.5 sm:text-sm md:px-6 md:py-3 md:text-base">
            See Pricing
          </Link>
        </div>
      </section>
    </main>
  );
}
