const items = [
  {
    title: "IBA Preparation",
    text: "Focused strategy for conceptual clarity, test temperament, and high scoring performance with all learning materials.",
  },
  {
    title: "FAST-NUCES Mentorship",
    text: "Special attention to negative marking, speed, accuracy, and subject-level precision under pressure.",
  },
  {
    title: "NUST NET Guidance",
    text: "A tougher exam pattern demands stronger planning, smarter resources, and a more disciplined approach.",
  },
  {
    title: "Weekly Quizzes",
    text: "Short assessments to keep momentum high and catch weak areas before they become a bigger problem.",
  },
  {
    title: "Bi-monthly Mock Tests",
    text: "Simulation-based practice to build confidence, stamina, and realistic performance under pressure.",
  },
  {
    title: "Live Sessions",
    text: "Interactive live lectures where you can ask questions, get doubts cleared, and learn in real-time.",
  },
  {
    title: "Recorded Videos",
    text: "Access to recorded lectures anytime. Rewatch difficult concepts and learn at your own pace.",
  },
  {
    title: "Study Materials",
    text: "Online notes, e-books, and physical books available to suit different learning preferences.",
  },
  {
    title: "1-on-1 Counselling",
    text: "Personalized guidance sessions to discuss strategies, track progress, and address individual challenges.",
  },
];

export default function ProgramsPage() {
  return (
    <main className="mx-auto w-full max-w-6xl px-3 pb-6 pt-4 sm:px-6 sm:pb-8 sm:pt-6 lg:px-8 lg:pb-12 lg:pt-8">
      <section className="rounded-lg border border-black/10 bg-white p-3 sm:rounded-xl sm:p-4 md:rounded-2xl md:p-6 lg:p-8">
        <p className="text-xs font-bold uppercase tracking-[0.25em] text-black/60">Programs</p>
        <h1 className="mt-2 text-lg font-black tracking-tight sm:mt-3 sm:text-xl md:text-2xl lg:text-3xl">Structured learning for entry-test students.</h1>
        <p className="mt-3 max-w-3xl text-xs leading-5 text-black/70 sm:mt-4 sm:text-sm sm:leading-6 md:text-base md:leading-7 lg:text-lg">
          Build accuracy, reduce panic, and create a repeatable system for IBA, FAST, and NUST.
        </p>
      </section>

      <section className="mt-4 grid gap-2.5 sm:mt-6 sm:gap-3 md:mt-8 md:gap-4 md:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => (
          <article key={item.title} className="rounded-lg border border-black/10 bg-[#f5f5f5] p-3 sm:rounded-xl sm:p-4 md:rounded-2xl md:p-5">
            <div className="mb-2 inline-flex h-8 w-8 items-center justify-center rounded-full border border-black/10 bg-white text-xs font-bold text-black sm:mb-3 sm:h-9 sm:w-9 md:h-10 md:w-10 md:text-sm">✓</div>
            <h2 className="text-sm font-bold text-black sm:text-base md:text-lg">{item.title}</h2>
            <p className="mt-1.5 text-xs leading-5 text-black/70 sm:mt-2 sm:text-sm sm:leading-6 md:text-base md:leading-6">{item.text}</p>
          </article>
        ))}
      </section>
    </main>
  );
}
