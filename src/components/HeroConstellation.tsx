"use client";

import { useEffect, useRef, useState } from "react";

interface NodePt {
  x: number;
  y: number;
  vx: number;
  vy: number;
}

type Pt = [number, number];

function sampleRectOutline(x: number, y: number, w: number, h: number, count: number): Pt[] {
  const pts: Pt[] = [];
  const perim = 2 * (w + h);
  for (let i = 0; i < count; i++) {
    let d = (i / count) * perim;
    if (d < w) {
      pts.push([x + d, y]);
    } else if (d < w + h) {
      pts.push([x + w, y + (d - w)]);
    } else if (d < 2 * w + h) {
      pts.push([x + w - (d - w - h), y + h]);
    } else {
      pts.push([x, y + h - (d - 2 * w - h)]);
    }
  }
  return pts;
}

function buildPhoneTargets(cx: number, cy: number, viewH: number, total: number): Pt[] {
  const h = Math.max(150, viewH * 0.24);
  const w = h * 0.54;
  const x = cx - w / 2;
  const y = cy - h / 2;

  const outlineCount = Math.round(total * 0.52);
  const cardEach = Math.max(4, Math.floor((total - outlineCount) / 3));

  const pts: Pt[] = [
    ...sampleRectOutline(x, y, w, h, outlineCount),
    ...sampleRectOutline(x + w * 0.14, y + h * 0.16, w * 0.72, h * 0.18, cardEach),
    ...sampleRectOutline(x + w * 0.14, y + h * 0.40, w * 0.72, h * 0.18, cardEach),
    ...sampleRectOutline(x + w * 0.14, y + h * 0.64, w * 0.72, h * 0.18, total - outlineCount - cardEach * 2),
  ];
  return pts.slice(0, total);
}

function buildBrowserTargets(cx: number, cy: number, viewH: number, total: number): Pt[] {
  const h = Math.max(150, viewH * 0.22);
  const w = h * 1.45;
  const x = cx - w / 2;
  const y = cy - h / 2;

  const outlineCount = Math.round(total * 0.44);
  const barCount = Math.round(total * 0.14);
  const headerCount = Math.round(total * 0.14);
  const blockCount = Math.max(4, Math.floor((total - outlineCount - barCount - headerCount - 3) / 2));

  const pts: Pt[] = [
    ...sampleRectOutline(x, y, w, h, outlineCount),
    // Top bar line
    ...Array.from({ length: barCount }, (_, i): Pt => [x + (w * (i + 0.5)) / barCount, y + h * 0.18]),
    // Three window dots
    [x + w * 0.08, y + h * 0.09],
    [x + w * 0.14, y + h * 0.09],
    [x + w * 0.20, y + h * 0.09],
    // Page header bar
    ...sampleRectOutline(x + w * 0.1, y + h * 0.28, w * 0.8, h * 0.16, headerCount),
    // Two content blocks
    ...sampleRectOutline(x + w * 0.1, y + h * 0.52, w * 0.36, h * 0.34, blockCount),
    ...sampleRectOutline(
      x + w * 0.54,
      y + h * 0.52,
      w * 0.36,
      h * 0.34,
      Math.max(4, total - outlineCount - barCount - 3 - headerCount - blockCount)
    ),
  ];
  return pts.slice(0, total);
}

export function HeroConstellation() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [activeShape, setActiveShape] = useState<"random" | "phone" | "browser">("random");
  const shapeRef = useRef<"random" | "phone" | "browser">("random");

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const hero = canvas.closest("header");
    if (!hero) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isTouch = window.matchMedia("(hover: none)").matches;

    let width = hero.clientWidth || window.innerWidth;
    let height = hero.clientHeight || window.innerHeight;
    let isMobile = width < 768;
    let nodeCount = isMobile ? 40 : 70;
    let dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.75 : 1.5);

    const nodes: NodePt[] = [];
    let phoneTargets: Pt[] = [];
    let browserTargets: Pt[] = [];

    const randVel = () => (Math.random() - 0.5) * 0.3;

    const seed = () => {
      width = hero.clientWidth || window.innerWidth;
      height = hero.clientHeight || window.innerHeight;
      isMobile = width < 768;
      nodeCount = isMobile ? 40 : 70;
      dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.75 : 1.5);

      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      nodes.length = 0;
      for (let i = 0; i < nodeCount; i++) {
        nodes.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: randVel(),
          vy: randVel(),
        });
      }

      const cx = isMobile ? width * 0.5 : width * 0.74;
      const cy = isMobile ? height * 0.52 : height * 0.44;
      phoneTargets = buildPhoneTargets(cx, cy, height, nodeCount);
      browserTargets = buildBrowserTargets(cx, cy, height, nodeCount);
    };

    seed();

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      const mode = shapeRef.current;

      // Draw links first
      const maxDist = 140;
      ctx.lineWidth = 1;
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const d = Math.hypot(dx, dy);
          if (d < maxDist) {
            const leftFade =
              mode === "random" && (a.x < width * 0.48 || b.x < width * 0.48) ? 0.45 : 1;
            const alpha = (0.22 + 0.55 * (1 - d / maxDist)) * leftFade;
            ctx.strokeStyle = `rgba(255, 100, 0, ${alpha.toFixed(3)})`;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }

      // Draw nodes on top
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        const leftFade = mode === "random" && n.x < width * 0.48 ? 0.45 : 0.92;
        ctx.fillStyle = `rgba(247, 237, 228, ${leftFade.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(n.x, n.y, mode === "random" ? 2.1 : 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const snapToShape = (mode: "random" | "phone" | "browser") => {
      if (mode === "random") {
        seed();
      } else {
        const targets = mode === "phone" ? phoneTargets : browserTargets;
        for (let i = 0; i < nodes.length; i++) {
          nodes[i].x = targets[i][0];
          nodes[i].y = targets[i][1];
        }
      }
      draw();
    };

    let hoverSwitchTimer = 0;
    const setMode = (mode: "random" | "phone" | "browser") => {
      shapeRef.current = mode;
      setActiveShape(mode);
      if (prefersReduced) {
        snapToShape(mode);
      }
    };

    const onPointerEnter = () => {
      if (isTouch) return;
      setMode("phone");
      window.clearInterval(hoverSwitchTimer);
      hoverSwitchTimer = window.setInterval(() => {
        setMode(shapeRef.current === "phone" ? "browser" : "phone");
      }, 3500);
    };

    const onPointerLeave = () => {
      if (isTouch) return;
      window.clearInterval(hoverSwitchTimer);
      for (let i = 0; i < nodes.length; i++) {
        nodes[i].vx = randVel();
        nodes[i].vy = randVel();
      }
      setMode("random");
    };

    const onTouchTap = () => {
      if (!isTouch) return;
      if (shapeRef.current === "random") {
        setMode("phone");
      } else {
        for (let i = 0; i < nodes.length; i++) {
          nodes[i].vx = randVel();
          nodes[i].vy = randVel();
        }
        setMode("random");
      }
    };

    hero.addEventListener("pointerenter", onPointerEnter);
    hero.addEventListener("pointerleave", onPointerLeave);
    hero.addEventListener("click", onTouchTap);

    if (prefersReduced) {
      draw();
      const roReduced = new ResizeObserver(() => {
        seed();
        if (shapeRef.current !== "random") snapToShape(shapeRef.current);
        else draw();
      });
      roReduced.observe(hero);
      return () => {
        roReduced.disconnect();
        window.clearInterval(hoverSwitchTimer);
        hero.removeEventListener("pointerenter", onPointerEnter);
        hero.removeEventListener("pointerleave", onPointerLeave);
        hero.removeEventListener("click", onTouchTap);
      };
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

    const tick = () => {
      rafId = requestAnimationFrame(tick);
      if (!inView || !tabVisible) return;

      const mode = shapeRef.current;
      if (mode === "random") {
        for (let i = 0; i < nodes.length; i++) {
          const n = nodes[i];
          n.x += n.vx;
          n.y += n.vy;
          if (n.x <= 0 || n.x >= width) {
            n.vx *= -1;
            n.x = Math.max(0, Math.min(width, n.x));
          }
          if (n.y <= 0 || n.y >= height) {
            n.vy *= -1;
            n.y = Math.max(0, Math.min(height, n.y));
          }
        }
      } else {
        const targets = mode === "phone" ? phoneTargets : browserTargets;
        for (let i = 0; i < nodes.length; i++) {
          const n = nodes[i];
          n.x += (targets[i][0] - n.x) * 0.06;
          n.y += (targets[i][1] - n.y) * 0.06;
        }
      }

      draw();
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.clearInterval(hoverSwitchTimer);
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisChange);
      hero.removeEventListener("pointerenter", onPointerEnter);
      hero.removeEventListener("pointerleave", onPointerLeave);
      hero.removeEventListener("click", onTouchTap);
    };
  }, []);

  return (
    <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
      <canvas ref={canvasRef} aria-hidden="true" className="block h-full w-full" />

      {activeShape !== "random" && (
        <div
          aria-live="polite"
          className="pointer-events-none absolute bottom-44 left-1/2 -translate-x-1/2 font-mono text-[12px] uppercase tracking-[0.12em] text-[#f7ede4] md:bottom-48 md:left-[74%]"
        >
          {activeShape === "phone" ? "Mobile apps" : "Web apps"}
        </div>
      )}
    </div>
  );
}
