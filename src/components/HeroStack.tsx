"use client";

import { useState } from "react";

interface StackLayer {
  id: string;
  title: string;
  subtext: string;
  side: "left" | "right";
  sizePx: number;
  isMain?: boolean;
  isTop?: boolean;
}

const LAYERS: StackLayer[] = [
  {
    id: "01",
    title: "Connected Sources",
    subtext: "Apps · Documents · Business data",
    side: "right",
    sizePx: 232,
  },
  {
    id: "02",
    title: "Engineering Team",
    subtext: "Design · Build · Test",
    side: "left",
    sizePx: 216,
  },
  {
    id: "03",
    title: "Delivery Platform",
    subtext: "Web · Mobile · Cloud",
    side: "right",
    sizePx: 200,
    isMain: true,
  },
  {
    id: "04",
    title: "Cloud and Infrastructure",
    subtext: "Hosting · Monitoring · Security",
    side: "left",
    sizePx: 184,
  },
  {
    id: "05",
    title: "Support and Outcomes",
    subtext: "24/7 support · Reports · Releases",
    side: "right",
    sizePx: 168,
    isTop: true,
  },
];

export function HeroStack() {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  return (
    <div className="relative flex w-full items-center justify-center lg:h-[65vh] lg:min-h-[460px] lg:w-[50vw] lg:max-w-[720px]">
      <ul className="sr-only">
        {LAYERS.map((layer) => (
          <li key={layer.id}>
            {layer.id} {layer.title}: {layer.subtext}
            {layer.isMain ? " (Main layer)" : ""}
          </li>
        ))}
      </ul>

      <div
        aria-hidden="true"
        className="relative flex h-full w-full items-center justify-center"
      >
        {/* Faint grid behind the stack */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage:
              "linear-gradient(to right, rgba(242,244,251,0.04) 1px, transparent 1px), linear-gradient(to bottom, rgba(242,244,251,0.04) 1px, transparent 1px)",
            backgroundSize: "32px 32px",
            maskImage: "radial-gradient(circle, black 35%, transparent 75%)",
            WebkitMaskImage: "radial-gradient(circle, black 35%, transparent 75%)",
          }}
        />

        {/* Left callouts (04, 02) — desktop only */}
        <div className="relative z-20 mr-2 hidden flex-col-reverse gap-16 md:flex">
          {LAYERS.filter((l) => l.side === "left").map((layer) => {
            const idx = LAYERS.findIndex((x) => x.id === layer.id);
            const isHovered = hoveredIdx === idx;
            return (
              <div
                key={layer.id}
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
                className="flex cursor-pointer items-center gap-2"
              >
                <div
                  className={`w-[192px] rounded-lg border px-3 py-2 transition-colors ${
                    isHovered
                      ? "border-[#f2f4fb]/45 bg-[#1b1511]"
                      : "border-[#f2f4fb]/15 bg-[#0e0a07]/95"
                  }`}
                >
                  <div className="flex items-baseline gap-1.5">
                    <span className="font-mono text-[12px] text-[#f2f4fb]/75">{layer.id}</span>
                    <span className="text-[13px] font-semibold text-[#f2f4fb]">{layer.title}</span>
                  </div>
                  <div className="mt-0.5 font-mono text-[12px] text-[#f2f4fb]/65">
                    {layer.subtext}
                  </div>
                </div>
                <span className="h-px w-5 bg-[#f2f4fb]/35" />
                <span className="h-1.5 w-1.5 rounded-full bg-[#ff6400]" />
              </div>
            );
          })}
        </div>

        {/* Center Isometric 3D Stepped Stack */}
        <div className="hero-stack-float relative z-10 flex h-[280px] w-[220px] shrink-0 items-center justify-center scale-[0.76] md:h-[430px] md:w-[270px] md:scale-100">
          <div
            className="relative h-[232px] w-[232px]"
            style={{
              transformStyle: "preserve-3d",
              transform: "rotateX(60deg) rotateZ(-45deg)",
            }}
          >
            {LAYERS.map((layer, idx) => {
              const isHovered = hoveredIdx === idx;
              const spacing = 48;
              const baseZ = (idx - 2) * spacing;
              const zOffset = baseZ + (isHovered ? 12 : 0);

              return (
                <div
                  key={layer.id}
                  onMouseEnter={() => setHoveredIdx(idx)}
                  onMouseLeave={() => setHoveredIdx(null)}
                  className={`absolute inset-0 m-auto cursor-pointer rounded-[24px] border border-b-[7px] border-r-[7px] transition-all duration-300 ease-out motion-reduce:transition-none ${
                    layer.isMain
                      ? "border-[#ff6400] border-b-[#9e3800] border-r-[#b84300] bg-gradient-to-br from-[#2e1b10] via-[#1f140d] to-[#120c08] shadow-[0_18px_42px_rgba(255,100,0,0.52),inset_0_1px_1px_rgba(255,194,136,0.38)]"
                      : isHovered
                        ? "border-[#f2f4fb]/45 border-b-[#3a3029] border-r-[#463a31] bg-gradient-to-br from-[#2a231e] to-[#18130f] shadow-[0_16px_26px_rgba(0,0,0,0.65),inset_0_1px_1px_rgba(255,255,255,0.25)]"
                        : "border-[#f2f4fb]/20 border-b-[#1a1512] border-r-[#241d18] bg-gradient-to-br from-[#231d19] via-[#1a1512] to-[#120e0b] shadow-[0_14px_24px_rgba(0,0,0,0.55),inset_0_1px_1px_rgba(255,255,255,0.16)]"
                  }`}
                  style={{
                    width: `${layer.sizePx}px`,
                    height: `${layer.sizePx}px`,
                    transform: `translateZ(${zOffset}px)`,
                  }}
                >
                  {layer.isTop ? (
                    <div className="relative flex h-full w-full items-center justify-center p-3.5">
                      <div className="flex h-full w-full items-center justify-center rounded-2xl border border-[#f2f4fb]/15 border-b-[4px] border-r-[4px] border-b-[#14100d] border-r-[#1c1713] bg-gradient-to-br from-[#29221d] to-[#191411] p-3 shadow-[inset_0_1px_1px_rgba(255,255,255,0.18)]">
                        <img
                          src="/armia-mark.png"
                          alt=""
                          className="h-16 w-16 object-contain drop-shadow-[0_4px_10px_rgba(255,100,0,0.35)] md:h-20 md:w-20"
                        />
                      </div>
                      <span className="absolute left-2.5 top-2.5 h-1.5 w-1.5 rounded-full bg-[#f2f4fb]/25" />
                      <span className="absolute right-2.5 top-2.5 h-1.5 w-1.5 rounded-full bg-[#f2f4fb]/25" />
                      <span className="absolute bottom-2.5 left-2.5 h-1.5 w-1.5 rounded-full bg-[#f2f4fb]/25" />
                      <span className="absolute bottom-2.5 right-2.5 h-1.5 w-1.5 rounded-full bg-[#f2f4fb]/25" />
                    </div>
                  ) : (
                    <div className="flex h-full w-full flex-col justify-between p-4">
                      <div className="flex items-center justify-between">
                        <span
                          className={`font-mono text-[12px] font-semibold ${
                            layer.isMain ? "text-[#ff6400]" : "text-[#f2f4fb]/60"
                          }`}
                        >
                          {layer.id}
                        </span>
                        <div className="flex items-center gap-1">
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${
                              layer.isMain ? "bg-[#ff6400] shadow-[0_0_8px_#ff6400]" : "bg-[#f2f4fb]/30"
                            }`}
                          />
                          <span className="h-1 w-1 rounded-full bg-[#f2f4fb]/25" />
                          <span className="h-1 w-3 rounded-full border border-[#f2f4fb]/15 bg-[#0a0a0a]/80" />
                        </div>
                      </div>

                      <div className="flex items-center justify-between">
                        <span className="h-1 w-10 rounded-full bg-[#f2f4fb]/20" />
                        <div className="flex items-center gap-1">
                          <span className="h-1 w-1 rounded-full bg-[#f2f4fb]/30" />
                          <span className="h-1 w-1 rounded-full bg-[#f2f4fb]/30" />
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Right callouts (05, 03, 01) — desktop only */}
        <div className="relative z-20 ml-2 hidden flex-col-reverse gap-8 md:flex">
          {LAYERS.filter((l) => l.side === "right").map((layer) => {
            const idx = LAYERS.findIndex((x) => x.id === layer.id);
            const isHovered = hoveredIdx === idx;
            return (
              <div
                key={layer.id}
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
                className="flex cursor-pointer items-center gap-2"
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    layer.isMain ? "bg-[#ff6400]" : "bg-[#f2f4fb]/65"
                  }`}
                />
                <span
                  className={`h-px w-5 ${
                    layer.isMain ? "bg-[#ff6400]/75" : "bg-[#f2f4fb]/35"
                  }`}
                />
                <div
                  className={`w-[205px] rounded-lg border px-3 py-2 transition-colors ${
                    isHovered
                      ? "border-[#f2f4fb]/45 bg-[#1b1511]"
                      : layer.isMain
                        ? "border-[#ff6400]/70 bg-[#18100b]"
                        : "border-[#f2f4fb]/15 bg-[#0e0a07]/95"
                  }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <div className="flex items-baseline gap-1.5">
                      <span className="font-mono text-[12px] text-[#f2f4fb]/75">{layer.id}</span>
                      <span className="text-[13px] font-semibold text-[#f2f4fb]">{layer.title}</span>
                    </div>
                    {layer.isMain && (
                      <span className="font-mono text-[12px] font-semibold uppercase tracking-[0.04em] text-[#ff6400]">
                        MAIN LAYER
                      </span>
                    )}
                  </div>
                  <div className="mt-0.5 font-mono text-[12px] text-[#f2f4fb]/65">
                    {layer.subtext}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
