"use client";

import { useEffect, useRef, type RefObject } from "react";

type HeroPulseGridProps = {
  targetRef?: RefObject<HTMLElement | null>;
  scrimPosition?: string;
};

export function HeroPulseGrid({
  targetRef,
  scrimPosition = "50% 48%",
}: HeroPulseGridProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const host =
      targetRef?.current ??
      canvas.closest("header, section") ??
      canvas.parentElement;
    if (!host) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let prefersReduced = mediaQuery.matches;

    const spacing = 40;
    let width = Math.max(host.clientWidth || window.innerWidth, 1);
    let height = Math.max(host.clientHeight || window.innerHeight, 1);
    let dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    let offsetY = 0;

    const resize = () => {
      width = Math.max(host.clientWidth || window.innerWidth, 1);
      height = Math.max(host.clientHeight || window.innerHeight, 1);
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const draw = (timeSec: number) => {
      ctx.clearRect(0, 0, width, height);
      ctx.lineWidth = 1;

      for (let x = 0; x <= width; x += spacing) {
        const edgeFade = 1 - Math.abs((x / width) * 2 - 1) * 0.35;
        ctx.strokeStyle = `rgba(255, 194, 136, ${(0.14 * edgeFade).toFixed(3)})`;
        ctx.beginPath();
        ctx.moveTo(x + 0.5, 0);
        ctx.lineTo(x + 0.5, height);
        ctx.stroke();
      }

      for (let y = -offsetY; y <= height; y += spacing) {
        if (y < 0) continue;
        const vFade = 1 - (y / height) * 0.72;
        ctx.strokeStyle = `rgba(255, 194, 136, ${(0.16 * vFade).toFixed(3)})`;
        ctx.beginPath();
        ctx.moveTo(0, y + 0.5);
        ctx.lineTo(width, y + 0.5);
        ctx.stroke();
      }

      if (prefersReduced) return;

      const step = spacing * 2;
      for (let x = step; x < width; x += step) {
        for (let y = -offsetY + step; y < height * 0.88; y += step) {
          if (y < 0) continue;
          const worldY = y + offsetY;
          const wave = Math.sin(timeSec * 1.5 + x * 0.014 + worldY * 0.014);
          if (wave > 0.55) {
            const alpha = ((wave - 0.55) / 0.45) * 0.65 * (1 - y / height);
            ctx.fillStyle = `rgba(255, 100, 0, ${alpha.toFixed(3)})`;
            ctx.beginPath();
            ctx.arc(x + 0.5, y + 0.5, 2.2, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }
    };

    resize();
    draw(0);

    let inView = true;
    let tabVisible = document.visibilityState === "visible";
    let rafId = 0;

    const ro = new ResizeObserver(() => {
      resize();
      if (prefersReduced) draw(0);
    });
    ro.observe(host);

    const io = new IntersectionObserver(
      (entries) => {
        inView = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 }
    );
    io.observe(host);

    const onVisChange = () => {
      tabVisible = document.visibilityState === "visible";
    };
    document.addEventListener("visibilitychange", onVisChange);

    const onMotionChange = () => {
      prefersReduced = mediaQuery.matches;
      if (prefersReduced) draw(0);
    };
    mediaQuery.addEventListener("change", onMotionChange);

    const start = performance.now();
    const tick = (now: number) => {
      rafId = requestAnimationFrame(tick);
      if (prefersReduced || !inView || !tabVisible) return;
      offsetY = (offsetY + 0.3) % spacing;
      draw((now - start) * 0.001);
    };
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisChange);
      mediaQuery.removeEventListener("change", onMotionChange);
    };
  }, [targetRef]);

  return (
    <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
      <canvas ref={canvasRef} aria-hidden="true" className="block h-full w-full" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background: `radial-gradient(circle at ${scrimPosition}, rgba(14,10,7,0.84) 0%, rgba(14,10,7,0.44) 56%, rgba(14,10,7,0.16) 100%)`,
        }}
      />
    </div>
  );
}