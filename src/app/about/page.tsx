export default function AboutPage() {
  return (
    <main className="mx-auto w-full max-w-5xl px-3 pb-6 pt-4 sm:px-6 sm:pb-8 sm:pt-6 lg:px-8 lg:pb-12 lg:pt-8">
      <section className="rounded-lg border border-black/10 bg-white p-3 sm:rounded-xl sm:p-4 md:rounded-2xl md:p-6 lg:p-8">
        <p className="text-xs font-bold uppercase tracking-[0.25em] text-black/60">About us</p>
        <h1 className="mt-2 text-lg font-black tracking-tight sm:mt-3 sm:text-xl md:text-2xl lg:text-3xl">A real student's journey turned into guidance.</h1>

        <div className="mt-3 space-y-2 text-xs leading-5 text-black/70 sm:mt-4 sm:space-y-3 sm:text-sm sm:leading-6 md:text-base md:leading-7 lg:text-lg">
          <p>
            Raynuc Learning was built from a simple truth: many students prepare with old methods and false confidence. They only realize the problem after a disappointing result.
          </p>
          <p>
            I went through that same phase. I saw the gap between what colleges teach and what top universities actually expect. That changed my preparation strategy, and my result.
          </p>
          <p>
            This academy is about honest guidance, smart study systems, and mentorship that understands the real pressure of IBA, FAST, and NUST entry tests.
          </p>
        </div>
      </section>

      <section className="mt-4 sm:mt-6 md:mt-8">
        <div className="text-center mb-3 sm:mb-4 md:mb-6">
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-black/60">My Preparation</p>
          <h2 className="mt-1.5 text-lg font-black sm:mt-2 sm:text-xl md:text-2xl">The Journey</h2>
        </div>
        <div className="grid gap-3 sm:gap-4 md:gap-6 md:grid-cols-3">
          <div className="rounded-lg border border-black/10 bg-gradient-to-br from-black/5 to-black/[0.02] p-3 sm:rounded-xl sm:p-4 md:rounded-2xl md:p-6">
            <h3 className="text-sm font-black text-black sm:text-base md:text-lg">NET-2 Struggle</h3>
            <p className="mt-2 text-xs leading-5 text-black/70 sm:mt-2.5 sm:text-sm sm:leading-6 md:text-base">The first reality check that changed my approach.</p>
          </div>
          <div className="rounded-lg border border-black/10 bg-gradient-to-br from-black/5 to-black/[0.02] p-3 sm:rounded-xl sm:p-4 md:rounded-2xl md:p-6">
            <h3 className="text-sm font-black text-black sm:text-base md:text-lg">IBA Recovery</h3>
            <p className="mt-2 text-xs leading-5 text-black/70 sm:mt-2.5 sm:text-sm sm:leading-6 md:text-base">New strategies brought significantly better performance.</p>
          </div>
          <div className="rounded-lg border border-black/10 bg-gradient-to-br from-black/5 to-black/[0.02] p-3 sm:rounded-xl sm:p-4 md:rounded-2xl md:p-6">
            <h3 className="text-sm font-black text-black sm:text-base md:text-lg">FAST + NUST Growth</h3>
            <p className="mt-2 text-xs leading-5 text-black/70 sm:mt-2.5 sm:text-sm sm:leading-6 md:text-base">Mastery led to success and confirmed the strategy works.</p>
          </div>
        </div>
      </section>

      <section className="mt-4 rounded-lg border border-black/10 bg-black p-3 text-white sm:mt-6 sm:rounded-xl sm:p-4 md:mt-8 md:rounded-2xl md:p-6 lg:p-8">
        <p className="text-xs font-bold uppercase tracking-[0.25em] text-white/70">What We Offer</p>
        <h2 className="mt-2 text-lg font-black sm:mt-3 sm:text-xl md:text-2xl">Complete Learning Ecosystem</h2>
        <p className="mt-2 text-xs text-white/80 sm:mt-3 sm:text-sm md:text-base">Everything you need for successful entry test preparation:</p>
        
        <div className="mt-3 grid gap-2 sm:gap-3 md:grid-cols-2 md:mt-4">
          <div className="rounded-lg bg-white/10 p-2.5 backdrop-blur-sm sm:p-3 md:p-4">
            <p className="font-bold text-white text-xs sm:text-sm md:text-base mb-1">Online Notes</p>
            <p className="text-xs text-white/80 sm:text-sm">Organized notes covering all topics with practical examples.</p>
          </div>
          <div className="rounded-lg bg-white/10 p-2.5 backdrop-blur-sm sm:p-3 md:p-4">
            <p className="font-bold text-white text-xs sm:text-sm md:text-base mb-1">E-Books & Resources</p>
            <p className="text-xs text-white/80 sm:text-sm">Digital materials designed for entry test preparation.</p>
          </div>
          <div className="rounded-lg bg-white/10 p-2.5 backdrop-blur-sm sm:p-3 md:p-4">
            <p className="font-bold text-white text-xs sm:text-sm md:text-base mb-1">Live Lectures</p>
            <p className="text-xs text-white/80 sm:text-sm">Interactive sessions with real-time Q&A and doubt clearing.</p>
          </div>
          <div className="rounded-lg bg-white/10 p-2.5 backdrop-blur-sm sm:p-3 md:p-4">
            <p className="font-bold text-white text-xs sm:text-sm md:text-base mb-1">Recorded Lectures</p>
            <p className="text-xs text-white/80 sm:text-sm">Access anytime. Learn at your own pace.</p>
          </div>
          <div className="rounded-lg bg-white/10 p-2.5 backdrop-blur-sm sm:p-3 md:p-4">
            <p className="font-bold text-white text-xs sm:text-sm md:text-base mb-1">Physical Books</p>
            <p className="text-xs text-white/80 sm:text-sm">Printed materials for students who prefer offline learning.</p>
          </div>
          <div className="rounded-lg bg-white/10 p-2.5 backdrop-blur-sm sm:p-3 md:p-4">
            <p className="font-bold text-white text-xs sm:text-sm md:text-base mb-1">1-on-1 Counselling</p>
            <p className="text-xs text-white/80 sm:text-sm">Personalized guidance to discuss strategies and track progress.</p>
          </div>
        </div>
      </section>

      <section className="mt-4 rounded-lg border border-black/10 bg-gradient-to-br from-black/5 to-black/[0.02] p-3 text-center sm:mt-6 sm:rounded-xl sm:p-4 md:mt-8 md:rounded-2xl md:p-6 lg:p-8">
        <h2 className="text-lg font-black sm:text-xl md:text-2xl">Ready to Start?</h2>
        <p className="mt-2 text-xs text-black/70 sm:mt-3 sm:text-sm md:text-base">Get personalized guidance for your exam target.</p>
        <div className="mt-3 flex flex-col gap-2 sm:mt-4 sm:flex-row sm:justify-center sm:gap-3 md:gap-4 md:mt-5">
          <a href="mailto:devrayyan1@gmail.com" className="inline-flex items-center justify-center rounded-full bg-black px-4 py-2 text-xs font-bold text-white transition hover:bg-black/90 sm:px-5 sm:py-2.5 sm:text-sm md:px-6 md:py-3">
            Email Now
          </a>
          <a href="tel:+923182764132" className="inline-flex items-center justify-center rounded-full border border-black bg-white px-4 py-2 text-xs font-bold text-black transition hover:bg-black/5 sm:px-5 sm:py-2.5 sm:text-sm md:px-6 md:py-3">
            Call Now
          </a>
        </div>
      </section>
    </main>
  );
}
