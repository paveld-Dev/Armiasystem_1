"use client";

import { useEffect, useRef } from "react";

interface Dot {
  x: number;
  y: number;
  phase: number;
  speed: number;
  isAccent: boolean;
}

/**
 * DottedGlowBackground: zero-dependency Canvas 2D dotted grid with
 * soft shimmering #ff6400 / #ffc288 glow dots behind the hero.
 */
export function DottedGlowBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const hero = canvas.closest("header");
    if (!hero) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let width = hero.clientWidth || window.innerWidth;
    let height = hero.clientHeight || window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const gap = 22;
    const dots: Dot[] = [];

    const seed = () => {
      width = hero.clientWidth || window.innerWidth;
      height = hero.clientHeight || window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      dots.length = 0;
      for (let x = gap * 0.5; x < width; x += gap) {
        for (let y = gap * 0.5; y < height; y += gap) {
          dots.push({
            x,
            y,
            phase: Math.random() * Math.PI * 2,
            speed: 0.6 + Math.random() * 1.1,
            isAccent: Math.random() < 0.22,
          });
        }
      }
    };
    seed();

    const draw = (t: number) => {
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < dots.length; i++) {
        const d = dots[i];
        const pulse = prefersReduced ? 0.5 : 0.5 + 0.5 * Math.sin(t * d.speed + d.phase);

        // Subtle left-side dim so hero copy stays crisp
        const leftDim = d.x < width * 0.45 ? 0.55 : 1;

        if (d.isAccent && pulse > 0.72) {
          const glowAlpha = ((pulse - 0.72) / 0.28) * 0.65 * leftDim;
          ctx.fillStyle = `rgba(255, 100, 0, ${glowAlpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(d.x, d.y, 2.2, 0, Math.PI * 2);
          ctx.fill();
        } else {
          const baseAlpha = (0.1 + pulse * 0.14) * leftDim;
          ctx.fillStyle = d.isAccent
            ? `rgba(255, 194, 136, ${(baseAlpha * 1.25).toFixed(3)})`
            : `rgba(242, 244, 251, ${baseAlpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(d.x, d.y, 1.1, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    };

    if (prefersReduced) {
      draw(0);
      const roReduced = new ResizeObserver(() => {
        seed();
        draw(0);
      });
      roReduced.observe(hero);
      return () => roReduced.disconnect();
    }

    let inView = true;
    let tabVisible = document.visibilityState === "visible";
    let rafId = 0;

    const ro = new ResizeObserver(() => seed());
    ro.observe(hero);

    const io = new IntersectionObserver(
      (entries) => {
        inView = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 }
    );
    io.observe(hero);

    const onVisChange = () => {
      tabVisible = document.visibilityState === "visible";
    };
    document.addEventListener("visibilitychange", onVisChange);

    const start = performance.now();
    const tick = (now: number) => {
      rafId = requestAnimationFrame(tick);
      if (!inView || !tabVisible) return;
      draw((now - start) * 0.001);
    };
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisChange);
    };
  }, []);

  return (
    <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
      <canvas ref={canvasRef} aria-hidden="true" className="block h-full w-full" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at 65% 45%, rgba(14,10,7,0.1) 0%, rgba(14,10,7,0.72) 78%)",
        }}
      />
    </div>
  );
}
