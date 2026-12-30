"use client";

import { useEffect, useState } from "react";

interface ServiceStage {
  id: string;
  tag: string;
  title: string;
  subtitle: string;
}

const STAGES: ServiceStage[] = [
  {
    id: "web",
    tag: "01 / WEB PLATFORMS",
    title: "Custom Software & Web Apps",
    subtitle: "Enterprise platforms, SaaS architectures & APIs",
  },
  {
    id: "mobile",
    tag: "02 / MOBILE APPS",
    title: "iOS, Android & React Native",
    subtitle: "High-retention native & cross-platform experiences",
  },
  {
    id: "teams",
    tag: "03 / DEDICATED TEAMS",
    title: "Offshore Engineering Squads",
    subtitle: "Vetted developers, QA & UI/UX aligned to your roadmap",
  },
  {
    id: "support",
    tag: "04 / 24/7 CLOUD OPS",
    title: "Cloud & Server Support",
    subtitle: "Always-on AWS, Azure & SupportPRO infrastructure",
  },
  {
    id: "commerce",
    tag: "05 / MARKETPLACES",
    title: "E-Commerce & SaaS Products",
    subtitle: "Multi-vendor platforms powered by iScripts & Eatyn",
  },
];

function StageVisual({ id }: { id: string }) {
  switch (id) {
    case "web":
      return (
        <svg viewBox="0 0 160 120" className="h-32 w-44 text-[#ff6400]" fill="none" aria-hidden="true">
          <rect x="14" y="16" width="132" height="88" rx="6" stroke="currentColor" strokeWidth="2.5" />
          <line x1="14" y1="36" x2="146" y2="36" stroke="currentColor" strokeWidth="2" strokeOpacity="0.55" />
          <circle cx="26" cy="26" r="2.5" fill="#ffc288" />
          <circle cx="35" cy="26" r="2.5" fill="#ffc288" fillOpacity="0.6" />
          <circle cx="44" cy="26" r="2.5" fill="#ffc288" fillOpacity="0.35" />
          <rect x="28" y="48" width="46" height="42" rx="3" stroke="#ffc288" strokeWidth="2" strokeOpacity="0.8" />
          <line x1="86" y1="52" x2="132" y2="52" stroke="#f7ede4" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="86" y1="64" x2="122" y2="64" stroke="#f7ede4" strokeWidth="2" strokeOpacity="0.55" strokeLinecap="round" />
          <line x1="86" y1="76" x2="128" y2="76" stroke="#f7ede4" strokeWidth="2" strokeOpacity="0.35" strokeLinecap="round" />
          <rect x="86" y="84" width="28" height="7" rx="2" fill="currentColor" />
        </svg>
      );
    case "mobile":
      return (
        <svg viewBox="0 0 160 120" className="h-32 w-44 text-[#ff6400]" fill="none" aria-hidden="true">
          <rect x="52" y="10" width="56" height="100" rx="10" stroke="currentColor" strokeWidth="2.5" />
          <line x1="72" y1="19" x2="88" y2="19" stroke="#ffc288" strokeWidth="2" strokeLinecap="round" />
          <rect x="61" y="30" width="38" height="24" rx="4" stroke="#ffc288" strokeWidth="1.8" fill="currentColor" fillOpacity="0.16" />
          <line x1="62" y1="64" x2="96" y2="64" stroke="#f7ede4" strokeWidth="2.2" strokeLinecap="round" />
          <line x1="62" y1="74" x2="88" y2="74" stroke="#f7ede4" strokeWidth="2" strokeOpacity="0.5" strokeLinecap="round" />
          <rect x="62" y="84" width="36" height="10" rx="3" fill="currentColor" />
          <circle cx="80" cy="102" r="2.2" fill="#ffc288" />
        </svg>
      );
    case "teams":
      return (
        <svg viewBox="0 0 160 120" className="h-32 w-44 text-[#ff6400]" fill="none" aria-hidden="true">
          <line x1="42" y1="42" x2="80" y2="26" stroke="#ffc288" strokeWidth="1.8" strokeOpacity="0.55" />
          <line x1="118" y1="42" x2="80" y2="26" stroke="#ffc288" strokeWidth="1.8" strokeOpacity="0.55" />
          <line x1="42" y1="42" x2="118" y2="42" stroke="#ffc288" strokeWidth="1.8" strokeOpacity="0.35" />
          <line x1="42" y1="42" x2="56" y2="86" stroke="#ffc288" strokeWidth="1.8" strokeOpacity="0.55" />
          <line x1="118" y1="42" x2="104" y2="86" stroke="#ffc288" strokeWidth="1.8" strokeOpacity="0.55" />
          <line x1="56" y1="86" x2="104" y2="86" stroke="#ffc288" strokeWidth="1.8" strokeOpacity="0.55" />
          <circle cx="80" cy="26" r="9" fill="#0e0a07" stroke="currentColor" strokeWidth="2.5" />
          <circle cx="42" cy="42" r="8" fill="#0e0a07" stroke="#ffc288" strokeWidth="2.2" />
          <circle cx="118" cy="42" r="8" fill="#0e0a07" stroke="#ffc288" strokeWidth="2.2" />
          <circle cx="56" cy="86" r="8" fill="#0e0a07" stroke="currentColor" strokeWidth="2.2" />
          <circle cx="104" cy="86" r="8" fill="#0e0a07" stroke="currentColor" strokeWidth="2.2" />
          <circle cx="80" cy="58" r="5" fill="currentColor" />
        </svg>
      );
    case "support":
      return (
        <svg viewBox="0 0 160 120" className="h-32 w-44 text-[#ff6400]" fill="none" aria-hidden="true">
          <rect x="26" y="18" width="108" height="24" rx="4" stroke="currentColor" strokeWidth="2.2" />
          <rect x="26" y="48" width="108" height="24" rx="4" stroke="#ffc288" strokeWidth="2" strokeOpacity="0.8" />
          <rect x="26" y="78" width="108" height="24" rx="4" stroke="currentColor" strokeWidth="2.2" />
          <circle cx="40" cy="30" r="3" fill="currentColor" />
          <circle cx="40" cy="60" r="3" fill="#ffc288" />
          <circle cx="40" cy="90" r="3" fill="currentColor" />
          <line x1="94" y1="30" x2="120" y2="30" stroke="#f7ede4" strokeWidth="2" strokeOpacity="0.6" strokeLinecap="round" />
          <line x1="94" y1="60" x2="120" y2="60" stroke="#f7ede4" strokeWidth="2" strokeOpacity="0.6" strokeLinecap="round" />
          <line x1="94" y1="90" x2="120" y2="90" stroke="#f7ede4" strokeWidth="2" strokeOpacity="0.6" strokeLinecap="round" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 160 120" className="h-32 w-44 text-[#ff6400]" fill="none" aria-hidden="true">
          <circle cx="80" cy="60" r="40" stroke="currentColor" strokeWidth="2.5" />
          <ellipse cx="80" cy="60" rx="20" ry="40" stroke="#ffc288" strokeWidth="1.8" strokeOpacity="0.75" />
          <line x1="40" y1="60" x2="120" y2="60" stroke="#ffc288" strokeWidth="1.8" strokeOpacity="0.75" />
          <line x1="46" y1="40" x2="114" y2="40" stroke="#f7ede4" strokeWidth="1.5" strokeOpacity="0.4" />
          <line x1="46" y1="80" x2="114" y2="80" stroke="#f7ede4" strokeWidth="1.5" strokeOpacity="0.4" />
          <circle cx="106" cy="36" r="4" fill="currentColor" />
        </svg>
      );
  }
}

export function HeroTransfigure() {
  const [active, setActive] = useState(0);
  const [morphing, setMorphing] = useState(false);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const isReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setReduced(isReduced);
    if (isReduced) return;

    let timeoutId = 0;
    const interval = window.setInterval(() => {
      setMorphing(true);
      timeoutId = window.setTimeout(() => {
        setActive((prev) => (prev + 1) % STAGES.length);
        setMorphing(false);
      }, 240);
    }, 2800);

    return () => {
      window.clearInterval(interval);
      window.clearTimeout(timeoutId);
    };
  }, []);

  const current = STAGES[active];

  return (
    <div className="relative w-full border border-white/15 bg-[#120d0a]/90 p-6 backdrop-blur-md md:p-8">
      {/* Subtle corner accent */}
      <div className="absolute left-0 top-0 h-3 w-3 border-l-2 border-t-2 border-[#ff6400]" aria-hidden="true" />
      <div className="absolute bottom-0 right-0 h-3 w-3 border-b-2 border-r-2 border-[#ff6400]" aria-hidden="true" />

      <div className="flex items-center justify-between gap-4 border-b border-white/10 pb-4">
        <span className="mono-tag text-[#ff6400]">{current.tag}</span>
        <span className="mono-tag text-[#9e9289]">
          {String(active + 1).padStart(2, "0")} / {String(STAGES.length).padStart(2, "0")}
        </span>
      </div>

      {/* Transfiguring icon stage */}
      <div className="flex min-h-[190px] items-center justify-center py-6">
        <div
          className={`transition-all duration-300 ease-out ${
            !reduced && morphing
              ? "scale-90 opacity-0 blur-[6px]"
              : "scale-100 opacity-100 blur-0"
          }`}
        >
          <StageVisual id={current.id} />
        </div>
      </div>

      {/* Title & subtitle */}
      <div
        className={`border-t border-white/10 pt-4 transition-all duration-300 ${
          !reduced && morphing ? "translate-y-1 opacity-0" : "translate-y-0 opacity-100"
        }`}
      >
        <div className="text-[18px] font-black uppercase tracking-[-0.01em] text-[#f7ede4]">
          {current.title}
        </div>
        <p className="mt-1 text-[13.5px] leading-[1.45] text-[#b8aca3]">{current.subtitle}</p>
      </div>

      {/* Stage selector dots */}
      <div className="mt-5 flex items-center gap-2" role="tablist" aria-label="Armia capabilities">
        {STAGES.map((stage, idx) => (
          <button
            key={stage.id}
            type="button"
            role="tab"
            aria-selected={idx === active}
            aria-label={stage.title}
            onClick={() => {
              setMorphing(false);
              setActive(idx);
            }}
            className={`h-1.5 transition-all duration-300 ${
              idx === active ? "w-8 bg-[#ff6400]" : "w-3 bg-white/20 hover:bg-white/40"
            }`}
          />
        ))}
      </div>
    </div>
  );
}
