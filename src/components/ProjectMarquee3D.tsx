"use client";

import { useEffect, useRef, useState } from "react";

interface PlaceholderProject {
  id: number;
  name: string;
  client: string;
  category: string;
  result: string;
}

const PROJECTS: PlaceholderProject[] = [
  { id: 1, name: "Project name", client: "Client", category: "Category", result: "Result summary pending confirmation." },
  { id: 2, name: "Project name", client: "Client", category: "Category", result: "Result summary pending confirmation." },
  { id: 3, name: "Project name", client: "Client", category: "Category", result: "Result summary pending confirmation." },
  { id: 4, name: "Project name", client: "Client", category: "Category", result: "Result summary pending confirmation." },
  { id: 5, name: "Project name", client: "Client", category: "Category", result: "Result summary pending confirmation." },
];

export function ProjectMarquee3D() {
  const hostRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLUListElement>(null);
  const [paused, setPaused] = useState(false);
  const pausedRef = useRef(false);

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  useEffect(() => {
    const host = hostRef.current;
    const track = trackRef.current;
    if (!host || !track) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced || window.innerWidth < 768) return;

    let inView = true;
    let tabVisible = document.visibilityState === "visible";
    let offset = 0;
    let lastTime = performance.now();
    let rafId = 0;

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

    const tick = (now: number) => {
      rafId = requestAnimationFrame(tick);
      if (!inView || !tabVisible || pausedRef.current || window.innerWidth < 768) {
        lastTime = now;
        return;
      }
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      const halfWidth = track.scrollWidth / 2;
      if (halfWidth > 0) {
        offset = (offset + 25 * dt) % halfWidth; // ~25px/sec
        track.style.transform = `translate3d(-${offset.toFixed(2)}px, 0, 0)`;
      }
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisChange);
    };
  }, []);

  const renderCard = (proj: PlaceholderProject, duplicate: boolean) => (
    <li
      key={duplicate ? `dup-${proj.id}` : `orig-${proj.id}`}
      aria-hidden={duplicate ? "true" : undefined}
      tabIndex={duplicate ? -1 : 0}
      className="w-[290px] shrink-0 rounded-xl border border-white/15 bg-[#16110d] p-4 transition-colors hover:border-[#ff6400]/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ff6400] sm:w-[340px]"
    >
      {/* Neutral 16:10 placeholder image area */}
      <div className="flex aspect-[16/10] w-full items-center justify-center rounded-lg border border-dashed border-white/15 bg-[#0e0a07] font-mono text-[12px] text-[#d6cac0]/80">
        Screenshot placeholder
      </div>

      <div className="mt-4">
        <div className="text-[16px] font-bold text-[#f7ede4]">{proj.name}</div>
        <div className="mt-1 font-mono text-[12px] text-[#ff8a3d]">
          {proj.client} · {proj.category}
        </div>
        <p className="mt-2 text-[13.5px] leading-[1.5] text-[#d6cac0]">{proj.result}</p>
      </div>
    </li>
  );

  return (
    <div
      ref={hostRef}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
      className="w-full overflow-x-auto md:overflow-hidden"
    >
      <ul ref={trackRef} className="flex w-max gap-6 py-1">
        {PROJECTS.map((p) => renderCard(p, false))}
        {PROJECTS.map((p) => renderCard(p, true))}
      </ul>
    </div>
  );
}
