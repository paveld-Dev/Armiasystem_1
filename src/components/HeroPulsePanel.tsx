"use client";

import { useEffect, useRef } from "react";
import { SquadCoverageStage } from "@/components/SquadCoverageStage";

/**
 * HeroPulsePanel: Pulse-style live Canvas 2D micro-visualization bento
 * in Armia's warm #0e0a07 / #ff6400 / #ffc288 palette.
 */
export function HeroPulsePanel() {
  const sparkRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const spark = sparkRef.current;
    if (!spark) return;

    const sCtx = spark.getContext("2d");
    if (!sCtx) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);

    const sw = 380;
    const sh = 120;
    spark.width = sw * dpr;
    spark.height = sh * dpr;
    sCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const pts = Array.from({ length: 48 }, (_, i) =>
      0.45 + 0.28 * Math.sin(i * 0.28) + 0.14 * Math.cos(i * 0.65)
    );

    const drawFrame = (t: number) => {
      sCtx.clearRect(0, 0, sw, sh);
      sCtx.lineWidth = 2;
      sCtx.strokeStyle = "#ff6400";
      sCtx.shadowColor = "rgba(255, 100, 0, 0.55)";
      sCtx.shadowBlur = 10;
      sCtx.beginPath();
      for (let i = 0; i < pts.length; i++) {
        const x = (i / (pts.length - 1)) * (sw - 12) + 6;
        const v = pts[i] + (prefersReduced ? 0 : Math.sin(t * 2.1 + i * 0.35) * 0.08);
        const y = sh - 12 - Math.max(0.08, Math.min(0.95, v)) * (sh - 24);
        if (i === 0) sCtx.moveTo(x, y);
        else sCtx.lineTo(x, y);
      }
      sCtx.stroke();
      sCtx.shadowBlur = 0;

      sCtx.lineTo(sw - 6, sh - 8);
      sCtx.lineTo(6, sh - 8);
      sCtx.closePath();
      const grad = sCtx.createLinearGradient(0, 0, 0, sh);
      grad.addColorStop(0, "rgba(255, 100, 0, 0.28)");
      grad.addColorStop(1, "rgba(255, 100, 0, 0)");
      sCtx.fillStyle = grad;
      sCtx.fill();
    };

    if (prefersReduced) {
      drawFrame(0);
      return;
    }

    let rafId = 0;
    const start = performance.now();
    const loop = (now: number) => {
      rafId = requestAnimationFrame(loop);
      drawFrame((now - start) * 0.001);
    };
    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, []);

  return (
    <div
      aria-hidden="true"
      className="flex h-full w-full flex-col justify-between bg-[#0e0a07] p-2.5 md:p-3"
    >
      <div className="flex items-center justify-between border-b border-white/10 pb-1">
        <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-[#ff6400] md:text-[11px]">
          Delivery telemetry
        </span>
        <span className="inline-flex items-center gap-1.5 font-mono text-[10px] text-[#ffc288] md:text-[11px]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#ff6400]" />
          Chicago · Kochi
        </span>
      </div>

      {/* Sparkline card */}
      <div className="mt-1.5 border border-white/10 bg-[#0a0a0a]/80 p-2">
        <div className="mb-0.5 flex items-center justify-between font-mono text-[10px] text-[#d6cac0]">
          <span>Platform velocity</span>
          <span className="text-[#ffc288]">Active</span>
        </div>
        <canvas ref={sparkRef} className="h-[42px] w-full md:h-[58px]" />
      </div>

      {/* Bottom 2-col micro bento */}
      <div className="mt-1.5 grid flex-1 grid-cols-2 gap-2">
        <div className="flex flex-col justify-between border border-white/10 bg-[#0a0a0a]/80 p-2">
          <div className="font-mono text-[10px] text-[#d6cac0]">Squad coverage</div>
          <SquadCoverageStage className="h-[44px] md:h-[62px]" />
        </div>

        <div className="flex flex-col justify-between border border-white/10 bg-[#0a0a0a]/80 p-2">
          <div className="font-mono text-[10px] text-[#d6cac0]">Core stacks</div>
          <div className="space-y-1">
            {[
              { label: "Web & SaaS", w: "88%" },
              { label: "Mobile Apps", w: "76%" },
              { label: "Cloud Ops", w: "94%" },
            ].map((row) => (
              <div key={row.label}>
                <div className="mb-0.5 flex justify-between font-mono text-[9px] text-[#f7ede4]/85 md:text-[10px]">
                  <span>{row.label}</span>
                </div>
                <div className="h-1 w-full bg-white/10">
                  <div className="h-full bg-[#ff6400]" style={{ width: row.w }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
