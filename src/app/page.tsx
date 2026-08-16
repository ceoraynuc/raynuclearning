import Link from "next/link";
import { ArrowRight, BadgeCheck, BookOpen, BrainCircuit, Check, GraduationCap, Sparkles, Target, Mail, BookMarked, Video, Headphones, Users } from "lucide-react";

const features = [
  {
    icon: BookMarked,
    title: "Online Notes",
    text: "Comprehensive, organized notes covering all topics with practical examples and quick revision guides.",
  },
  {
    icon: BookOpen,
    title: "E-Books & Resources",
    text: "Digital books, study materials, and curated resources designed specifically for entry test preparation.",
  },
  {
    icon: Users,
    title: "Live Lectures",
    text: "Interactive live sessions with real-time Q&A, doubt clearing, and concept explanation.",
  },
  {
    icon: Video,
    title: "Recorded Lectures",
    text: "Access to recorded sessions anytime. Learn at your own pace with flexible timing.",
  },
  {
    icon: Sparkles,
    title: "Physical Books",
    text: "Printed study materials and books for students who prefer offline learning and note-taking.",
  },
  {
    icon: Headphones,
    title: "1-on-1 Counselling",
    text: "Personalized guidance sessions to discuss strategies, clear doubts, and track your progress.",
  },
];

const programs = [
  "IBA Preparation",
  "FAST-NUCES Strategy",
  "NUST NET Mentorship",
  "Weekly Quizzes",
  "Bi-Monthly Tests",
  "Career Counseling",
];

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-6xl px-3 pb-6 pt-4 sm:px-6 sm:pb-8 sm:pt-6 lg:px-8 lg:pb-12 lg:pt-8">
      <style>{`
        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        @keyframes pulse3d {
          0%, 100% {
            transform: perspective(1000px) rotateX(0deg) rotateY(0deg) scale(1);
          }
          50% {
            transform: perspective(1000px) rotateX(2deg) rotateY(2deg) scale(1.02);
          }
        }
        @keyframes float3d {
          0%, 100% {
            transform: translateY(0px) rotateZ(-1deg);
          }
          50% {
            transform: translateY(-15px) rotateZ(1deg);
          }
        }
        .fade-in-up {
          animation: fadeInUp 0.8s ease-out forwards;
        }
        .card-3d {
          perspective: 1000px;
          transform-style: preserve-3d;
          transition: transform 0.6s cubic-bezier(0.23, 1, 0.320, 1);
        }
        .card-3d:hover {
          transform: perspective(1000px) rotateY(5deg) rotateX(-5deg);
        }
        .float-3d {
          animation: float3d 4s ease-in-out infinite;
        }
        .pulse-3d {
          animation: pulse3d 3s ease-in-out infinite;
        }
      `}</style>

      {/* Hero Section */}
      <section className="border-t border-b border-black/10 py-4 sm:py-6 md:py-8 lg:py-12">
        <div className="grid items-center gap-4 sm:gap-6">
          <div className="fade-in-up">
            <p className="text-xs font-bold uppercase tracking-[0.28em] text-black/60">
              Assalam o Alaikum juniors!
            </p>
            <h1 className="mt-2 text-xl font-black leading-tight tracking-[-0.04em] sm:mt-3 sm:text-2xl md:mt-4 md:text-4xl lg:text-6xl">
              Get the roadmap
              <span className="mt-1 block sm:mt-2">that actually works.</span>
            </h1>
            <p className="mt-3 max-w-xl text-xs leading-5 text-black/70 sm:mt-4 sm:text-sm sm:leading-6 md:text-base md:leading-7 lg:text-lg">
              Prepare for IBA, FAST, and NUST with a realistic strategy — built from real experience, not empty hype.
            </p>
            <div className="mt-4 flex flex-col gap-2 sm:mt-5 sm:flex-row sm:gap-3 md:gap-4">
              <Link href="/contact" className="inline-flex items-center justify-center rounded-full bg-black px-4 py-2 text-xs font-bold text-white transition hover:shadow-lg hover:shadow-black/20 sm:px-5 sm:py-2.5 sm:text-sm md:px-6 md:py-3">
                Talk to Sir Rayyan
              </Link>
              <Link href="/programs" className="inline-flex items-center justify-center rounded-full border border-black px-4 py-2 text-xs font-bold text-black transition hover:bg-black/5 sm:px-5 sm:py-2.5 sm:text-sm md:px-6 md:py-3">
                Explore Programs
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features with 3D cards */}
      <section className="mt-4 grid gap-3 sm:mt-6 sm:gap-4 md:mt-8 lg:grid-cols-2">
        <div className="col-span-full">
          <div className="text-center mb-4 sm:mb-6">
            <p className="text-xs font-bold uppercase tracking-[0.25em] text-black/60">What You Get</p>
            <h2 className="mt-1 text-lg font-black sm:mt-2 sm:text-xl md:text-2xl lg:text-3xl">Complete Learning Ecosystem</h2>
            <p className="mt-2 max-w-3xl mx-auto text-xs leading-5 text-black/70 sm:mt-3 sm:text-sm sm:leading-6 md:text-base md:leading-7">
              Everything you need for successful entry test preparation.
            </p>
          </div>
        </div>
        
        {features.map((feature, index) => {
          const Icon = feature.icon;

          return (
            <article
              key={feature.title}
              className="card-3d rounded-lg border border-black/10 bg-white p-3 shadow-sm transition hover:shadow-md sm:rounded-xl sm:p-4 md:rounded-2xl md:p-5 lg:p-6"
            >
              <div className="mb-2 inline-flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-black/10 to-black/5 text-lg font-bold sm:mb-3 sm:h-10 sm:w-10 md:h-12 md:w-12">
                <Icon className="h-5 w-5 sm:h-5 sm:w-5 md:h-6 md:w-6 text-black" />
              </div>
              <h2 className="mb-1 text-sm font-bold sm:mb-2 sm:text-base md:text-lg">{feature.title}</h2>
              <p className="text-xs leading-5 text-black/70 sm:text-sm sm:leading-6 md:text-base md:leading-6">{feature.text}</p>
            </article>
          );
        })}
      </section>

      {/* Programs section */}
      <section className="mt-4 rounded-lg border border-black/10 bg-white p-3 sm:mt-6 sm:rounded-xl sm:p-4 md:mt-8 md:rounded-2xl md:p-6 lg:p-8">
        <div className="mb-3 text-center sm:mb-5">
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-black/60">Programs</p>
          <h2 className="mt-1 text-lg font-black sm:mt-2 sm:text-xl md:text-2xl lg:text-3xl">What we cover</h2>
        </div>

        <div className="grid gap-2 sm:gap-3 md:grid-cols-2 lg:grid-cols-3">
          {programs.map((program, idx) => (
            <div
              key={program}
              className="card-3d rounded-lg border border-black/10 bg-black/[0.02] p-2.5 shadow-sm transition hover:bg-black/5 hover:shadow-md sm:rounded-xl sm:p-3.5 md:rounded-2xl md:p-4"
              style={{ animationDelay: `${idx * 0.1}s` }}
            >
              <div className="mb-2 inline-flex h-8 w-8 items-center justify-center rounded-full border border-black/10 text-xs font-bold sm:mb-3 sm:h-9 sm:w-9 md:h-10 md:w-10">
                <BadgeCheck className="h-3.5 w-3.5 sm:h-4 sm:w-4 md:h-5 md:w-5" />
              </div>
              <h3 className="text-xs font-bold sm:text-sm md:text-base">{program}</h3>
            </div>
          ))}
        </div>
      </section>

      {/* Why Students Join Section */}
      <section className="mt-4 fade-in-up pulse-3d rounded-lg border border-black/10 bg-black p-3 text-white sm:mt-6 sm:rounded-xl sm:p-4 md:mt-8 md:rounded-2xl md:p-6 lg:p-8">
        <p className="text-xs font-bold uppercase tracking-[0.24em] text-white/70">Why students join</p>
        <ul className="mt-3 space-y-2 sm:mt-4 sm:space-y-3 md:space-y-4">
          {[
            "Proven strategy from a student who cracked the system.",
            "Support for FAST negative-marking pressure and smart solving.",
            "Notes, resources, weekly tests, and accountability.",
            "Honest guidance without fluff or fake promises.",
          ].map((reason, i) => (
            <li key={i} className="flex items-start gap-2 sm:gap-3">
              <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-white sm:mt-0.5 sm:h-4 sm:w-4 md:h-5 md:w-5" />
              <span className="text-xs leading-5 text-white/85 sm:text-sm sm:leading-6 md:text-base md:leading-7">{reason}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* Journey Section */}
      <section className="mt-4 grid gap-3 sm:mt-6 sm:gap-4 md:mt-8 lg:grid-cols-2">
        <div className="card-3d rounded-lg border border-black/10 bg-white p-3 shadow-sm transition hover:shadow-md sm:rounded-xl sm:p-4 md:rounded-2xl md:p-6 lg:p-8">
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-black/60">My journey</p>
          <h2 className="mt-1.5 text-base font-black sm:mt-2 sm:text-lg md:text-xl lg:text-2xl">From NET-2 struggle to FAST + NUST success</h2>
          <p className="mt-2.5 text-xs leading-5 text-black/70 sm:mt-3 sm:text-sm sm:leading-6 md:text-base md:leading-7">
            I began with college notes, faced the reality that competitive exams require different thinking, speed, and strategy. That experience changed my approach.
          </p>
        </div>

        <div className="card-3d rounded-lg border border-black/10 bg-black p-3 text-white shadow-sm transition hover:shadow-md sm:rounded-xl sm:p-4 md:rounded-2xl md:p-6 lg:p-8">
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-white/60">What makes us different</p>
          <ul className="mt-2 space-y-1.5 sm:mt-3 sm:space-y-2 md:space-y-3">
            <li className="flex items-start gap-2 sm:gap-3"><Target className="mt-0.5 h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4 md:h-5 md:w-5" /> <span className="text-xs leading-5 text-white/80 sm:text-sm sm:leading-6 md:text-base">Think under pressure, not just memorize.</span></li>
            <li className="flex items-start gap-2 sm:gap-3"><GraduationCap className="mt-0.5 h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4 md:h-5 md:w-5" /> <span className="text-xs leading-5 text-white/80 sm:text-sm sm:leading-6 md:text-base">Master negative marking and exam design.</span></li>
            <li className="flex items-start gap-2 sm:gap-3"><BookOpen className="mt-0.5 h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4 md:h-5 md:w-5" /> <span className="text-xs leading-5 text-white/80 sm:text-sm sm:leading-6 md:text-base">Personalized path based on level and target.</span></li>
            <li className="flex items-start gap-2 sm:gap-3"><ArrowRight className="mt-0.5 h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4 md:h-5 md:w-5" /> <span className="text-xs leading-5 text-white/80 sm:text-sm sm:leading-6 md:text-base">Practical and honest guidance.</span></li>
          </ul>
        </div>
      </section>

      {/* Contact CTA */}
      <section className="mt-4 rounded-lg border border-black/10 bg-gradient-to-br from-black/5 to-black/[0.02] p-3 sm:mt-6 sm:rounded-xl sm:p-4 md:mt-8 md:rounded-2xl md:p-6 lg:p-8">
        <div className="text-center">
          <p className="text-xs font-black uppercase tracking-[0.2em] text-black/60">Get in touch</p>
          <h2 className="mt-1.5 text-base font-black sm:mt-2 sm:text-lg md:text-xl lg:text-2xl">Ready to start?</h2>
          <p className="mt-2 max-w-2xl text-xs leading-5 text-black/70 sm:mt-3 sm:mx-auto sm:text-sm sm:leading-6 md:text-base md:leading-7">
            Reach out to discuss your exam target, current level, and create a personalized plan.
          </p>
          <div className="mt-3 flex flex-col gap-2 sm:mt-4 sm:flex-row sm:justify-center sm:gap-3 md:gap-4 md:mt-6">
            <a
              href="mailto:devrayyan1@gmail.com"
              className="inline-flex items-center justify-center gap-2 rounded-full border border-black/20 bg-white px-4 py-2 text-xs font-bold text-black transition hover:bg-black/5 sm:px-5 sm:py-2.5 sm:text-sm md:px-6 md:py-3"
            >
              <Mail className="h-4 w-4 sm:h-4 sm:w-4 md:h-5 md:w-5" />
              Email
            </a>
            <Link href="/contact" className="inline-flex items-center justify-center rounded-full bg-black px-4 py-2 text-xs font-bold text-white transition hover:bg-black/90 sm:px-5 sm:py-2.5 sm:text-sm md:px-6 md:py-3">
              Schedule Call
            </Link>
            <Link href="/pricing" className="inline-flex items-center justify-center rounded-full border border-black bg-white px-4 py-2 text-xs font-bold text-black transition hover:bg-black/5 sm:px-5 sm:py-2.5 sm:text-sm md:px-6 md:py-3">
              View Plans
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
