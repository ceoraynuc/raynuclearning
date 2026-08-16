import Link from "next/link";
import { Mail, Phone, MapPin, ArrowRight } from "lucide-react";

const footerLinks = [
  {
    title: "Navigation",
    links: [
      { label: "Home", href: "/" },
      { label: "About", href: "/about" },
      { label: "Programs", href: "/programs" },
      { label: "Pricing", href: "/pricing" },
    ],
  },
  {
    title: "Resources",
    links: [
      { label: "Entry Test Prep", href: "/programs" },
      { label: "Mentorship", href: "/about" },
      { label: "Contact Us", href: "/contact" },
      { label: "Portal (Coming Soon)", href: "#" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="border-t border-black/10 bg-black text-white">
      {/* CTA Section */}
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <div className="rounded-3xl bg-gradient-to-r from-black/40 to-black/20 p-6 sm:p-8 backdrop-blur-sm">
          <div className="grid gap-6 md:grid-cols-2">
            <div>
              <h3 className="text-2xl font-black sm:text-3xl">Ready to crack your entry test?</h3>
              <p className="mt-3 text-base text-white/80">Start your preparation journey with proven strategies and mentorship today.</p>
            </div>
            <div className="flex items-center justify-end">
              <Link
                href="/contact"
                className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-base font-bold text-black transition hover:bg-white/90"
              >
                Get Started
                <ArrowRight className="h-5 w-5" />
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Main Footer */}
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <div className="grid gap-8 md:grid-cols-4">
          {/* Brand */}
          <div>
            <h2 className="text-xl font-black">RAYNUC</h2>
            <p className="mt-2 text-sm text-white/70">Learning</p>
            <p className="mt-4 text-sm text-white/70">
              Expert mentorship for IBA, FAST-NUCES, and NUST entry preparation. Built by a FAST-NUCES student passionate about helping others succeed.
            </p>
            <p className="mt-4 text-xs font-semibold uppercase tracking-[0.2em] text-white/60">Currently Building Portal System</p>
          </div>

          {/* Links */}
          {footerLinks.map((column) => (
            <div key={column.title}>
              <h3 className="text-sm font-bold uppercase tracking-[0.15em] text-white/70">{column.title}</h3>
              <ul className="mt-4 space-y-3">
                {column.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-sm text-white/70 transition hover:text-white"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          {/* Contact */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-[0.15em] text-white/70">Get in Touch</h3>
            <ul className="mt-4 space-y-4">
              <li>
                <a
                  href="mailto:devrayyan1@gmail.com"
                  className="flex items-center gap-3 text-sm text-white/70 transition hover:text-white"
                >
                  <Mail className="h-4 w-4" />
                  devrayyan1@gmail.com
                </a>
              </li>
              <li>
                <a
                  href="tel:+923182764132"
                  className="flex items-center gap-3 text-sm text-white/70 transition hover:text-white"
                >
                  <Phone className="h-4 w-4" />
                  +92 318 2764132
                </a>
              </li>
              <li className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-white/70" />
                <span className="text-sm text-white/70">Karachi, Pakistan</span>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-white/10">
        <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
          <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
            <p className="text-sm text-white/70">
              © {new Date().getFullYear()} Raynuc Learning. All rights reserved.
            </p>
            <div className="flex gap-6">
              <a href="mailto:devrayyan1@gmail.com" className="text-sm text-white/70 transition hover:text-white">
                Email
              </a>
              <a href="tel:+923182764132" className="text-sm text-white/70 transition hover:text-white">
                Phone
              </a>
              <Link href="/contact" className="text-sm text-white/70 transition hover:text-white">
                Contact
              </Link>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-10px); }
        }
        footer {
          animation: float 6s ease-in-out infinite;
        }
      `}</style>
    </footer>
  );
}
