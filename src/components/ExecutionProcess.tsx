"use client";

import { motion, useReducedMotion } from "motion/react";

const EXECUTION_CARDS = [
  {
    number: "01",
    title: "Discovery and Audit",
    description:
      "We map your business goals, technical requirements, and architecture roadmap.",
  },
  {
    number: "02",
    title: "Solution Design",
    description:
      "Custom system blueprints, UI/UX prototypes, and sprint plans tailored to your product.",
  },
  {
    number: "03",
    title: "Build and Test",
    description:
      "Agile development from Chicago and Kochi, with continuous QA and transparent demos.",
  },
  {
    number: "04",
    title: "Deploy and Support",
    description:
      "Zero-downtime launch backed by 24/7 monitoring, scaling, and ongoing maintenance.",
  },
] as const;

function ProcessDiagram({ index }: { index: number }) {
  if (index === 0) {
    return (
      <div
        aria-hidden="true"
        className="flex h-36 w-full flex-col items-center justify-center rounded-sm border border-white/10 bg-[#0b0908] px-3"
      >
        <svg viewBox="0 0 260 56" className="h-14 w-full max-w-[260px]">
          <line x1="44" y1="28" x2="130" y2="28" stroke="rgba(255,255,255,0.22)" strokeWidth="1.5" />
          <line x1="130" y1="28" x2="216" y2="28" stroke="#ff6400" strokeWidth="1.5" />
          <circle cx="44" cy="28" r="10" fill="#171412" stroke="rgba(255,255,255,0.35)" strokeWidth="1.5" />
          <circle cx="130" cy="28" r="10" fill="#171412" stroke="rgba(255,255,255,0.35)" strokeWidth="1.5" />
          <circle cx="216" cy="28" r="10" fill="#171412" stroke="#ff6400" strokeWidth="2" />
          <circle cx="216" cy="28" r="4" fill="#ff6400" />
        </svg>
        <div className="mt-1 grid w-full max-w-[260px] grid-cols-3 text-center font-mono text-[12px]">
          <span className="text-[#a89d94]">Goals</span>
          <span className="text-[#a89d94]">Requirements</span>
          <span className="text-[#f7ede4]">Architecture</span>
        </div>
      </div>
    );
  }

  if (index === 1) {
    return (
      <div
        aria-hidden="true"
        className="flex h-36 w-full items-center justify-center rounded-sm border border-white/10 bg-[#0b0908] px-4"
      >
        <svg viewBox="0 0 240 100" className="h-full w-full max-w-[240px]">
          {/* Web wireframe */}
          <rect x="18" y="16" width="136" height="70" rx="4" fill="#14110f" stroke="rgba(255,255,255,0.22)" strokeWidth="1.5" />
          <line x1="18" y1="30" x2="154" y2="30" stroke="rgba(255,255,255,0.16)" strokeWidth="1" />
          <circle cx="27" cy="23" r="2" fill="rgba(255,255,255,0.3)" />
          <circle cx="35" cy="23" r="2" fill="rgba(255,255,255,0.3)" />
          <rect x="28" y="38" width="52" height="10" rx="2" fill="rgba(255,255,255,0.12)" />
          <rect x="28" y="54" width="38" height="22" rx="2" fill="rgba(255,255,255,0.07)" />
          <rect x="72" y="54" width="72" height="22" rx="2" fill="rgba(255,255,255,0.07)" />
          {/* Phone wireframe */}
          <rect x="172" y="12" width="46" height="76" rx="6" fill="#14110f" stroke="#ff6400" strokeWidth="1.5" />
          <rect x="187" y="17" width="16" height="2" rx="1" fill="rgba(255,255,255,0.25)" />
          <rect x="179" y="25" width="32" height="16" rx="2" fill="rgba(255,100,0,0.2)" stroke="#ff6400" strokeWidth="1" />
          <rect x="179" y="47" width="32" height="12" rx="2" fill="rgba(255,255,255,0.08)" />
          <rect x="179" y="63" width="32" height="12" rx="2" fill="rgba(255,255,255,0.08)" />
        </svg>
      </div>
    );
  }

  if (index === 2) {
    return (
      <div
        aria-hidden="true"
        className="flex h-36 w-full items-center justify-center rounded-sm border border-white/10 bg-[#0b0908] px-4"
      >
        <div className="flex w-full max-w-[220px] items-center justify-between gap-2">
          {[0, 1, 2, 3].map((step) => {
            const isActive = step < 3;
            return (
              <div
                key={step}
                className={`flex h-12 flex-1 items-center justify-center rounded-sm border ${
                  isActive
                    ? "border-[#ff6400] bg-[#ff6400]/15 text-[#ff6400]"
                    : "border-white/15 bg-white/[0.03] text-white/35"
                }`}
              >
                <svg viewBox="0 0 16 16" className="h-4 w-4" fill="none">
                  <path
                    d="M3.5 8.5L6.5 11.5L12.5 5"
                    stroke="currentColor"
                    strokeWidth="1.75"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      className="flex h-36 w-full items-center justify-center rounded-sm border border-white/10 bg-[#0b0908] px-4"
    >
      <svg viewBox="0 0 240 96" className="h-full w-full max-w-[240px]">
        <line x1="20" y1="76" x2="220" y2="76" stroke="rgba(255,255,255,0.14)" strokeWidth="1" />
        <line x1="20" y1="50" x2="220" y2="50" stroke="rgba(255,255,255,0.08)" strokeWidth="1" strokeDasharray="3 3" />
        <line x1="20" y1="24" x2="220" y2="24" stroke="rgba(255,255,255,0.08)" strokeWidth="1" strokeDasharray="3 3" />
        <polyline
          fill="none"
          stroke="#ff6400"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          points="24,72 72,62 118,52 166,34 214,20"
        />
        <circle cx="214" cy="20" r="5" fill="#ff6400" />
        <circle cx="214" cy="20" r="9" fill="rgba(255,100,0,0.22)" />
      </svg>
    </div>
  );
}

export function ExecutionProcess() {
  const shouldReduceMotion = useReducedMotion();

  return (
    <div className="relative mt-14">
      {/* Thin orange connector line across cards on desktop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-[28px] right-8 left-8 hidden h-[1px] bg-[#ff6400]/70 lg:block"
      />

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
        {EXECUTION_CARDS.map((card, idx) => (
          <motion.article
            key={card.number}
            initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
            whileInView={shouldReduceMotion ? undefined : { opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={
              shouldReduceMotion
                ? { duration: 0 }
                : {
                    duration: 0.6,
                    delay: idx * 0.1,
                    ease: [0.22, 1, 0.36, 1],
                  }
            }
            className="relative z-10 flex h-full flex-col justify-between border border-white/12 bg-[#12100e] p-6"
          >
            <div>
              <h3 className="flex flex-col gap-3">
                <span className="inline-flex w-fit items-center bg-[#12100e] pr-3 font-mono text-[14px] font-bold tracking-[0.08em] text-[#ff6400]">
                  {card.number}
                </span>
                <span className="text-[20px] font-black uppercase leading-[1.2] tracking-[-0.01em] text-[#f7ede4]">
                  {card.title}
                </span>
              </h3>

              <p className="mt-3 text-[16px] leading-[1.6] text-[#d6cac0]">
                {card.description}
              </p>
            </div>

            <div className="mt-6">
              <ProcessDiagram index={idx} />
            </div>
          </motion.article>
        ))}
      </div>
    </div>
  );
}
