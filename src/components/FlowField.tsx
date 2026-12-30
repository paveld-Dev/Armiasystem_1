"use client";

import { useEffect, useRef, useState } from "react";

export interface FlowFieldProps {
  particleCount?: number;
  noiseScale?: number;
  mouseRadius?: number;
  mouseForce?: number;
}

type ScalePreset = { label: string; value: number };

const SCALE_PRESETS: ScalePreset[] = [
  { label: "Fine", value: 0.0045 },
  { label: "Classic", value: 0.0025 },
  { label: "Broad", value: 0.0014 },
];

// 7-stop warm amber-coral-gold palette
const PALETTE = [
  "#ff6400",
  "#e07850",
  "#c8956c",
  "#ff8a3d",
  "#ffc288",
  "#d99b66",
  "#f3e9df",
] as const;

// Compact 3D Simplex Noise (self-contained, zero dependencies)
const F3 = 1 / 3;
const G3 = 1 / 6;
const GRAD3: [number, number, number][] = [
  [1, 1, 0], [-1, 1, 0], [1, -1, 0], [-1, -1, 0],
  [1, 0, 1], [-1, 0, 1], [1, 0, -1], [-1, 0, -1],
  [0, 1, 1], [0, -1, 1], [0, 1, -1], [0, -1, -1],
];

function createPerm(seed = 1337): Uint8Array {
  const p = new Uint8Array(512);
  const src = new Uint8Array(256);
  for (let i = 0; i < 256; i++) src[i] = i;
  let s = seed;
  for (let i = 255; i > 0; i--) {
    s = (s * 16807) % 2147483647;
    const j = s % (i + 1);
    const tmp = src[i];
    src[i] = src[j];
    src[j] = tmp;
  }
  for (let i = 0; i < 512; i++) p[i] = src[i & 255];
  return p;
}

const PERM = createPerm();

function simplex3D(xin: number, yin: number, zin: number): number {
  let n0 = 0, n1 = 0, n2 = 0, n3 = 0;
  const s = (xin + yin + zin) * F3;
  const i = Math.floor(xin + s);
  const j = Math.floor(yin + s);
  const k = Math.floor(zin + s);
  const t = (i + j + k) * G3;
  const x0 = xin - (i - t);
  const y0 = yin - (j - t);
  const z0 = zin - (k - t);

  let i1 = 0, j1 = 0, k1 = 0;
  let i2 = 0, j2 = 0, k2 = 0;

  if (x0 >= y0) {
    if (y0 >= z0) { i1 = 1; j1 = 0; k1 = 0; i2 = 1; j2 = 1; k2 = 0; }
    else if (x0 >= z0) { i1 = 1; j1 = 0; k1 = 0; i2 = 1; j2 = 0; k2 = 1; }
    else { i1 = 0; j1 = 0; k1 = 1; i2 = 1; j2 = 0; k2 = 1; }
  } else {
    if (y0 < z0) { i1 = 0; j1 = 0; k1 = 1; i2 = 0; j2 = 1; k2 = 1; }
    else if (x0 < z0) { i1 = 0; j1 = 1; k1 = 0; i2 = 0; j2 = 1; k2 = 1; }
    else { i1 = 0; j1 = 1; k1 = 0; i2 = 1; j2 = 1; k2 = 0; }
  }

  const x1 = x0 - i1 + G3, y1 = y0 - j1 + G3, z1 = z0 - k1 + G3;
  const x2 = x0 - i2 + 2 * G3, y2 = y0 - j2 + 2 * G3, z2 = z0 - k2 + 2 * G3;
  const x3 = x0 - 1 + 3 * G3, y3 = y0 - 1 + 3 * G3, z3 = z0 - 1 + 3 * G3;

  const ii = i & 255, jj = j & 255, kk = k & 255;

  const contrib = (x: number, y: number, z: number, gi: number) => {
    let tt = 0.6 - x * x - y * y - z * z;
    if (tt < 0) return 0;
    tt *= tt;
    const g = GRAD3[gi % 12];
    return tt * tt * (g[0] * x + g[1] * y + g[2] * z);
  };

  n0 = contrib(x0, y0, z0, PERM[ii + PERM[jj + PERM[kk]]]);
  n1 = contrib(x1, y1, z1, PERM[ii + i1 + PERM[jj + j1 + PERM[kk + k1]]]);
  n2 = contrib(x2, y2, z2, PERM[ii + i2 + PERM[jj + j2 + PERM[kk + k2]]]);
  n3 = contrib(x3, y3, z3, PERM[ii + 1 + PERM[jj + 1 + PERM[kk + 1]]]);

  return 32 * (n0 + n1 + n2 + n3);
}

interface Particle {
  x: number;
  y: number;
  speed: number;
  scaleFactor: number;
}

export function FlowField({
  particleCount = 2500,
  noiseScale = 0.0025,
  mouseRadius = 150,
  mouseForce = 2.5,
}: FlowFieldProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [activeScale, setActiveScale] = useState(noiseScale);
  const scaleRef = useRef(noiseScale);
  const [canvasOk, setCanvasOk] = useState(true);

  useEffect(() => {
    scaleRef.current = activeScale;
  }, [activeScale]);

  useEffect(() => {
    const host = hostRef.current;
    const canvas = canvasRef.current;
    if (!host || !canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) {
      setCanvasOk(false);
      return;
    }

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let width = host.clientWidth || window.innerWidth;
    let height = host.clientHeight || window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 1.5);

    const particles: Particle[] = [];
    const seedParticles = () => {
      particles.length = 0;
      for (let i = 0; i < particleCount; i++) {
        particles.push({
          x: Math.random() * width,
          y: Math.random() * height,
          speed: 0.4 + Math.random() * 1.0,
          scaleFactor: 0.4 + Math.random() * 0.6,
        });
      }
    };

    const resize = () => {
      width = host.clientWidth || window.innerWidth;
      height = host.clientHeight || window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = "#0a0a0a";
      ctx.fillRect(0, 0, width, height);
      seedParticles();
    };
    resize();

    const pointer = { x: -9999, y: -9999, active: false };
    const onPointerMove = (e: PointerEvent) => {
      const rect = host.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
      pointer.active = true;
    };
    const onPointerLeave = () => {
      pointer.active = false;
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    host.addEventListener("pointerleave", onPointerLeave);

    let time = 0;
    const step = () => {
      // Veil instead of full clear to produce long warm trails
      ctx.fillStyle = "rgba(10, 10, 10, 0.03)";
      ctx.fillRect(0, 0, width, height);

      const s = scaleRef.current;
      time += 0.0008;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        const n1 = simplex3D(p.x * s, p.y * s, time);
        const angle = n1 * Math.PI * 2;
        const stepLen = p.speed * p.scaleFactor;

        let vx = Math.cos(angle) * stepLen;
        let vy = Math.sin(angle) * stepLen;

        if (pointer.active) {
          const dx = p.x - pointer.x;
          const dy = p.y - pointer.y;
          const dist = Math.hypot(dx, dy);
          if (dist > 0.001 && dist < mouseRadius) {
            const push = mouseForce * (1 - dist / mouseRadius);
            vx += (dx / dist) * push;
            vy += (dy / dist) * push;
          }
        }

        const nx = p.x + vx;
        const ny = p.y + vy;

        const cNoise = simplex3D(p.x * s * 0.7 + 17.3, p.y * s * 0.7 + 31.1, time * 0.5);
        const colorIdx = Math.min(
          PALETTE.length - 1,
          Math.max(0, Math.floor(((cNoise + 1) * 0.5) * PALETTE.length))
        );

        ctx.strokeStyle = PALETTE[colorIdx];
        ctx.globalAlpha = 0.55;
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(nx, ny);
        ctx.stroke();

        if (nx < 0 || nx > width || ny < 0 || ny > height) {
          p.x = Math.random() * width;
          p.y = Math.random() * height;
        } else {
          p.x = nx;
          p.y = ny;
        }
      }
      ctx.globalAlpha = 1;
    };

    if (prefersReduced) {
      for (let k = 0; k < 140; k++) step();
      return () => {
        window.removeEventListener("pointermove", onPointerMove);
        host.removeEventListener("pointerleave", onPointerLeave);
      };
    }

    let inView = true;
    let tabVisible = document.visibilityState === "visible";
    let rafId = 0;

    const ro = new ResizeObserver(() => resize());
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

    const loop = () => {
      rafId = requestAnimationFrame(loop);
      if (!inView || !tabVisible) return;
      step();
    };
    rafId = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisChange);
      window.removeEventListener("pointermove", onPointerMove);
      host.removeEventListener("pointerleave", onPointerLeave);
    };
  }, [particleCount, mouseRadius, mouseForce]);

  return (
    <div ref={hostRef} className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
      {canvasOk ? (
        <canvas ref={canvasRef} aria-hidden="true" className="block h-full w-full" />
      ) : (
        <div
          aria-hidden="true"
          className="h-full w-full"
          style={{
            background:
              "radial-gradient(circle at 70% 40%, rgba(224,120,80,0.22), rgba(200,149,108,0.1) 42%, #0a0a0a 75%)",
          }}
        />
      )}

      {/* Radial veil darkening lower-left corner for clean headline legibility */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at 22% 58%, rgba(10,10,10,0.78) 0%, rgba(10,10,10,0.42) 48%, rgba(10,10,10,0.18) 100%)",
        }}
      />

      {/* Three-way Noise Scale Control */}
      <div
        role="group"
        aria-label="Flow field noise scale"
        className="pointer-events-auto absolute bottom-24 left-6 z-20 inline-flex items-center gap-1 rounded border border-white/15 bg-[#0a0a0a]/85 p-1 backdrop-blur-sm md:bottom-28 md:left-auto md:right-12"
      >
        {SCALE_PRESETS.map((preset) => {
          const isSelected = activeScale === preset.value;
          return (
            <button
              key={preset.label}
              type="button"
              aria-pressed={isSelected}
              onClick={() => setActiveScale(preset.value)}
              className={`min-h-[44px] px-3 py-2 text-[12px] font-medium transition-colors md:min-h-[32px] md:py-1 ${
                isSelected
                  ? "bg-[#ff6400] text-[#0a0a0a]"
                  : "text-[#f3e9df]/80 hover:text-[#f3e9df]"
              }`}
            >
              {preset.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
