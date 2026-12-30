"use client";

import { useEffect, useRef, useState } from "react";

interface BarItem {
  id: number;
  widthPct: number;
  progress: number; // 0..1 across stripe
  speed: number;    // fraction of stripe per second
  opacity: number;
}

const STRIPE_LABELS = [
  "Web & mobile apps",
  "Dedicated teams",
  "Cloud & servers",
  "24/7 support",
] as const;

export function HeroStrip() {
  const hostRef = useRef<HTMLDivElement>(null);
  const [reduced, setReduced] = useState(false);
  const [restartedIdx, setRestartedIdx] = useState<number | null>(null);
  const [barsByStripe, setBarsByStripe] = useState<BarItem[][]>(() =>
    STRIPE_LABELS.map((_, s) => [
      { id: s * 100 + 1, widthPct: 36 + s * 6, progress: 0.15 + s * 0.12, speed: 0.45, opacity: 0.85 },
      { id: s * 100 + 2, widthPct: 28 + s * 4, progress: 0.58, speed: 0.42, opacity: 0.7 },
    ])
  );

  useEffect(() => {
    const isReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setReduced(isReduced);
    if (isReduced) return;

    const host = hostRef.current;
    if (!host) return;

    let inView = true;
    let tabVisible = document.visibilityState === "visible";

    const io = new IntersectionObserver(
      (entries) => {
        inView = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 }
    );
    io.observe(host);

    const onVisChange = () => {
      tabVisible = document.visibilityState === "visible";
      lastTime = performance.now();
    };
    document.addEventListener("visibilitychange", onVisChange);

    let nextId = 1000;
    const nextSpawnAt = STRIPE_LABELS.map((_, i) => performance.now() + 200 + i * 160);
    let lastRestartAt = performance.now();
    let restartClearTimer = 0;
    let restartTarget = 0;
    let lastTime = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      rafId = requestAnimationFrame(tick);
      if (!inView || !tabVisible) {
        lastTime = now;
        return;
      }

      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      // Every 6s, turn one stripe #1f6f5c for 1s with label "restarted"
      if (now - lastRestartAt >= 6000) {
        lastRestartAt = now;
        const idx = restartTarget;
        restartTarget = (restartTarget + 1) % STRIPE_LABELS.length;
        setRestartedIdx(idx);
        window.clearTimeout(restartClearTimer);
        restartClearTimer = window.setTimeout(() => setRestartedIdx(null), 1000);
      }

      setBarsByStripe((prev) =>
        prev.map((stripeBars, sIdx) => {
          const updated: BarItem[] = [];
          for (const b of stripeBars) {
            const np = b.progress + dt * b.speed;
            if (np < 1.15) {
              // Fade tail over ~600ms near the end of travel
              const tailOpacity = np > 0.7 ? Math.max(0, 1 - (np - 0.7) / 0.45) : 0.9;
              updated.push({ ...b, progress: np, opacity: tailOpacity });
            }
          }
          if (now >= nextSpawnAt[sIdx]) {
            nextSpawnAt[sIdx] = now + 400 + Math.random() * 400;
            updated.push({
              id: nextId++,
              widthPct: 20 + Math.random() * 50, // 20%..70%
              progress: -0.2,
              speed: 0.42 + Math.random() * 0.2,
              opacity: 0.9,
            });
          }
          return updated;
        })
      );
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.clearTimeout(restartClearTimer);
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisChange);
    };
  }, []);

  return (
    <div ref={hostRef} className="mx-auto w-full max-w-[1440px] px-6 pb-5 md:px-12">
      <div className="mb-2 flex items-center justify-between">
        <span className="font-mono text-[12px] uppercase tracking-[0.08em] text-[#d6cac0]">
          Illustrative activity
        </span>
      </div>

      <div className="flex flex-col gap-[6px]">
        {STRIPE_LABELS.map((label, idx) => {
          const isRestarted = !reduced && restartedIdx === idx;
          // On mobile show 2 stripes at 18px each; on desktop show all 4 at 22px each
          const visibilityClass = idx >= 2 ? "hidden md:flex" : "flex";
          return (
            <div
              key={label}
              className={`${visibilityClass} h-[18px] items-center gap-3 md:h-[22px]`}
            >
              <div className="w-[155px] shrink-0 truncate font-mono text-[12px] text-[#f3e9df] md:w-[180px]">
                {label}
              </div>

              <div
                aria-hidden="true"
                className="relative h-full flex-1 overflow-hidden border border-white/10 bg-[#120d0a]"
              >
                {isRestarted ? (
                  <div className="flex h-full w-full items-center bg-[#1f6f5c] px-2 font-mono text-[12px] text-[#f3e9df]">
                    restarted
                  </div>
                ) : (
                  barsByStripe[idx].map((bar) => (
                    <div
                      key={bar.id}
                      className="absolute inset-y-[3px] bg-[#ff6400]"
                      style={{
                        width: `${bar.widthPct}%`,
                        left: `${bar.progress * 100}%`,
                        opacity: bar.opacity,
                        transition: reduced ? "none" : "opacity 150ms linear",
                      }}
                    />
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
