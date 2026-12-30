"use client";

import { useEffect, useRef } from "react";

/**
 * HeroPulseGrid: lightweight Canvas 2D animated grid inspired by the
 * Pulse Analytics hero, adapted to Armia Systems' warm #0e0a07 / #ff6400 palette.
 * Grid lines (40px spacing) drift smoothly upward at ~0.3px/frame with
 * subtle warm #ff6400 intersection pulses and a radial fade-out scrim.
 */

export function HeroPulseGrid() {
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
    const spacing = 40;
    let offsetY = 0;

    const resize = () => {
      width = hero.clientWidth || window.innerWidth;
      height = hero.clientHeight || window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const draw = (timeSec: number) => {
      ctx.clearRect(0, 0, width, height);

      // Vertical & upward-drifting horizontal 1px grid lines
      ctx.lineWidth = 1;
      for (let x = 0; x <= width; x += spacing) {
        const edgeFade = 1 - Math.abs((x / width) * 2 - 1) * 0.35;
        ctx.strokeStyle = `rgba(255, 194, 136, ${(0.16 * edgeFade).toFixed(3)})`;
        ctx.beginPath();
        ctx.moveTo(x + 0.5, 0);
        ctx.lineTo(x + 0.5, height);
        ctx.stroke();
      }

      for (let y = -offsetY; y <= height; y += spacing) {
        if (y < 0) continue;
        const vFade = 1 - (y / height) * 0.7;
        ctx.strokeStyle = `rgba(255, 194, 136, ${(0.18 * vFade).toFixed(3)})`;
        ctx.beginPath();
        ctx.moveTo(0, y + 0.5);
        ctx.lineTo(width, y + 0.5);
        ctx.stroke();
      }

      // Warm #ff6400 intersection pulses
      if (!prefersReduced) {
        for (let x = spacing * 2; x < width; x += spacing * 2) {
          for (let y = -offsetY + spacing * 2; y < height * 0.88; y += spacing * 2) {
            if (y < 0) continue;
            const wave = Math.sin(timeSec * 1.6 + x * 0.014 + y * 0.014);
            if (wave > 0.5) {
              const a = ((wave - 0.5) / 0.5) * 0.7 * (1 - y / height);
              ctx.fillStyle = `rgba(255, 100, 0, ${a.toFixed(3)})`;
              ctx.beginPath();
              ctx.arc(x + 0.5, y + 0.5, 2.4, 0, Math.PI * 2);
              ctx.fill();
            }
          }
        }
      }
    };

    if (prefersReduced) {
      draw(0);
      const roReduced = new ResizeObserver(() => {
        resize();
        draw(0);
      });
      roReduced.observe(hero);
      return () => roReduced.disconnect();
    }

    let inView = true;
    let tabVisible = document.visibilityState === "visible";
    let rafId = 0;

    const ro = new ResizeObserver(() => resize());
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
      offsetY = (offsetY + 0.3) % spacing;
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
            "radial-gradient(circle at 24% 48%, rgba(14,10,7,0.72) 0%, rgba(14,10,7,0.35) 52%, rgba(14,10,7,0.12) 100%)",
        }}
      />
    </div>
  );
}
