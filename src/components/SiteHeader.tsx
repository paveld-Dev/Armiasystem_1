"use client";

import { useEffect, useState } from "react";
import { NAV_LINKS } from "@/lib/site-data";

export function SiteHeader() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 40);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div
      className={`fixed top-0 right-0 left-0 z-40 w-full transition-all duration-300 motion-reduce:transition-none ${
        scrolled
          ? "border-b border-[#0e0a07]/10 bg-[#faf8f5]/95 shadow-sm backdrop-blur-md"
          : "bg-gradient-to-b from-white/90 to-white/0"
      }`}
    >
      <nav
        aria-label="Primary"
        className={`flex w-full items-center justify-between gap-5 px-6 transition-all duration-300 motion-reduce:transition-none md:px-12 ${
          scrolled ? "py-2.5" : "py-6"
        }`}
      >
        <a
          href="#top"
          aria-label="Armia Systems home"
          className="inline-flex shrink-0 items-center"
        >
          <img
            src="/logo.svg"
            alt="Armia Systems"
            className={`w-auto transition-all duration-300 motion-reduce:transition-none ${
              scrolled ? "h-9 md:h-10" : "h-14 md:h-16"
            }`}
          />
        </a>

        <div className="hidden items-center gap-8 text-[13px] font-semibold uppercase tracking-[0.06em] text-[#1a1614] md:flex">
          {NAV_LINKS.map((link) => (
            <a
              key={link.label}
              href={link.href}
              className="whitespace-nowrap transition-colors hover:text-[#ff6400]"
            >
              {link.label}
            </a>
          ))}
        </div>

        <a
          href="#footer"
          className={`inline-flex shrink-0 items-center gap-2 rounded-lg border border-[#ff6400] bg-[#ff6400] font-bold uppercase tracking-[0.06em] text-[#0a0a0a] transition-all duration-300 motion-reduce:transition-none hover:bg-[#ff7f2a] ${
            scrolled ? "px-3.5 py-1.5 text-[12px]" : "px-4 py-2 text-[13px]"
          }`}
        >
          Start a Project
        </a>
      </nav>
    </div>
  );
}
