"use client";

import Image from "next/image";
import Link from "next/link";
import { Menu, X, Mail, Phone } from "lucide-react";
import { useState } from "react";

const navItems = [
  { label: "Home", href: "/" },
  { label: "About", href: "/about" },
  { label: "Programs", href: "/programs" },
  { label: "Pricing", href: "/pricing" },
  { label: "Contact", href: "/contact" },
];

export function Navbar() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-black/10 bg-white/95 backdrop-blur-sm">
        <div className="mx-auto w-full px-4 py-3 sm:px-6 lg:px-8">
          {/* Top bar - Contact info for desktop */}
          <div className="mb-3 hidden items-center justify-between border-b border-black/5 pb-2 md:flex">
            <div className="flex items-center gap-6 text-xs font-medium text-black/70 sm:text-sm">
              <a href="mailto:devrayyan1@gmail.com" className="flex items-center gap-2 transition hover:text-black">
                <Mail className="h-4 w-4" />
                devrayyan1@gmail.com
              </a>
              <a href="tel:+923182764132" className="flex items-center gap-2 transition hover:text-black">
                <Phone className="h-4 w-4" />
                +92 318 2764132
              </a>
            </div>
            <div className="text-xs font-bold tracking-[0.1em] text-black/50 uppercase">FAST-NUCES Student</div>
          </div>

          {/* Main navbar */}
          <div className="flex items-center justify-between">
            <Link href="/" className="flex items-center gap-2 transition hover:opacity-80" onClick={() => setIsOpen(false)}>
              <div className="relative h-10 w-10 overflow-hidden rounded-full border-2 border-black bg-white p-1 shadow-sm sm:h-12 sm:w-12">
                <Image src="/logo.png" alt="Raynuc Learning logo" fill className="object-contain" />
              </div>
              <div className="hidden sm:block">
                <p className="text-xs font-black tracking-[0.2em] text-black sm:text-sm">RAYNUC</p>
                <p className="text-xs font-medium text-black/60">LEARNING</p>
              </div>
            </Link>

            {/* Desktop Navigation */}
            <nav className="hidden items-center gap-6 md:flex lg:gap-8">
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="text-xs font-semibold text-black/80 transition hover:text-black sm:text-sm"
                >
                  {item.label}
                </Link>
              ))}
            </nav>

            {/* Desktop CTA */}
            <div className="hidden items-center gap-2 md:flex lg:gap-3">
              <a
                href="mailto:devrayyan1@gmail.com"
                className="inline-flex items-center justify-center rounded-full border border-black/20 bg-black/5 px-3 py-1.5 text-xs font-semibold text-black transition hover:bg-black/10 sm:px-4 sm:py-2 sm:text-sm"
              >
                Email
              </a>
              <Link
                href="/contact"
                className="inline-flex items-center justify-center rounded-full bg-black px-3 py-1.5 text-xs font-bold text-white transition hover:bg-black/90 sm:px-5 sm:py-2 sm:text-sm"
              >
                Talk to Sir Rayyan
              </Link>
            </div>

            {/* Mobile menu button */}
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="inline-flex items-center justify-center md:hidden"
              aria-label="Toggle menu"
            >
              {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>

        <style>{`
          @keyframes slideDown {
            from {
              opacity: 0;
              transform: translateY(-10px);
            }
            to {
              opacity: 1;
              transform: translateY(0);
            }
          }
          header {
            animation: slideDown 0.3s ease-out;
          }
        `}</style>
      </header>

      {/* Mobile Sidebar - Slides from left */}
      {isOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/20"
          onClick={() => setIsOpen(false)}
        />
      )}
      <aside
        className={`fixed left-0 top-0 z-30 h-screen w-64 bg-white shadow-lg transition-transform duration-300 ease-out md:hidden ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex flex-col h-full">
          {/* Sidebar Header */}
          <div className="border-b border-black/10 p-4 flex items-center justify-between">
            <div className="text-sm font-black tracking-[0.2em]">MENU</div>
            <button
              onClick={() => setIsOpen(false)}
              className="inline-flex items-center justify-center"
              aria-label="Close menu"
            >
              <X className="h-6 w-6" />
            </button>
          </div>

          {/* Sidebar Navigation */}
          <nav className="flex-1 overflow-y-auto px-4 py-3">
            <div className="flex flex-col gap-2">
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="rounded-lg px-4 py-2.5 text-sm font-semibold text-black/80 transition hover:bg-black/5 hover:text-black"
                  onClick={() => setIsOpen(false)}
                >
                  {item.label}
                </Link>
              ))}
            </div>

            <div className="my-3 border-t border-black/10" />

            {/* Contact Info in Sidebar */}
            <div className="space-y-2">
              <a
                href="mailto:devrayyan1@gmail.com"
                className="flex items-center gap-3 rounded-lg px-4 py-2.5 text-xs font-semibold text-black/70 transition hover:bg-black/5"
              >
                <Mail className="h-4 w-4" />
                devrayyan1@gmail.com
              </a>
              <a
                href="tel:+923182764132"
                className="flex items-center gap-3 rounded-lg px-4 py-2.5 text-xs font-semibold text-black/70 transition hover:bg-black/5"
              >
                <Phone className="h-4 w-4" />
                +92 318 2764132
              </a>
            </div>
          </nav>

          {/* Sidebar Footer */}
          <div className="border-t border-black/10 p-4 space-y-2">
            <Link
              href="/contact"
              className="flex items-center justify-center rounded-full bg-black px-4 py-2 text-xs font-bold text-white transition hover:bg-black/90 w-full"
              onClick={() => setIsOpen(false)}
            >
              Talk to Sir Rayyan
            </Link>
            <div className="rounded-lg bg-black/5 px-3 py-2 text-center text-xs font-semibold text-black/70">
              FAST-NUCES<br />Student
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
