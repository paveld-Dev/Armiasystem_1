"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

/**
 * TrustField: a warm, procedural Three.js hero background representing
 * Armia Systems' experience and team size:
 *  - 100+ employees (100 glowing instanced units in a loose organic cluster)
 *  - 12+ years of experience (thin glowing timeline with ticks 0 to 12+)
 *
 * No external assets. Three.js 0.143.0 API.
 */

const STOPS_X = [
  { p: 0, v: 0 },
  { p: 0.5, v: -1.6 },
  { p: 1, v: 0 },
];
const STOPS_Y = [
  { p: 0, v: 0 },
  { p: 0.5, v: 0.2 },
  { p: 1, v: 0 },
];
const STOPS_S = [
  { p: 0, v: 1 },
  { p: 0.5, v: 0.85 },
  { p: 1, v: 0.9 },
];

const ACCENT = "#ff6400";
const ACCENT_SOFT = "#ffc288";
const BG_COLOR = "#0e0a07";

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
const sample = (stops: { p: number; v: number }[], p: number) => {
  if (p <= stops[0].p) return stops[0].v;
  if (p >= stops[stops.length - 1].p) return stops[stops.length - 1].v;
  for (let i = 0; i < stops.length - 1; i++) {
    const a = stops[i];
    const b = stops[i + 1];
    if (p >= a.p && p <= b.p) {
      let t = (p - a.p) / (b.p - a.p);
      t = t * t * (3 - 2 * t);
      return lerp(a.v, b.v, t);
    }
  }
  return stops[stops.length - 1].v;
};

function isWebGLAvailable(): boolean {
  try {
    const c = document.createElement("canvas");
    return !!(window.WebGLRenderingContext && (c.getContext("webgl") || c.getContext("experimental-webgl")));
  } catch {
    return false;
  }
}

export function TrustField() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const timelineGrowRef = useRef(0);
  const [webglOk, setWebglOk] = useState(true);
  const [revealed, setRevealed] = useState<[boolean, boolean, boolean]>([false, false, false]);
  const [counts, setCounts] = useState({ years: 0, employees: 0 });

  // Staggered reveal (0ms, 80ms, 160ms) & count-up animation (12, 100)
  useEffect(() => {
    const isReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (isReduced) {
      setRevealed([true, true, true]);
      setCounts({ years: 12, employees: 100 });
      timelineGrowRef.current = 1;
      return;
    }

    const root = rootRef.current;
    if (!root) return;

    const timeouts: number[] = [];
    let counted = false;

    const startCounts = () => {
      if (counted) return;
      counted = true;
      const start = performance.now();
      const duration = 1100;
      const tick = (now: number) => {
        const t = clamp((now - start) / duration, 0, 1);
        const eased = 1 - Math.pow(1 - t, 3);
        timelineGrowRef.current = eased;
        setCounts({
          years: Math.round(eased * 12),
          employees: Math.round(eased * 100),
        });
        if (t < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    };

    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          obs.unobserve(entry.target);
          [0, 80, 160].forEach((delay, idx) => {
            const id = window.setTimeout(() => {
              setRevealed((prev) => {
                const next: [boolean, boolean, boolean] = [...prev];
                next[idx] = true;
                return next;
              });
            }, delay);
            timeouts.push(id);
          });
          startCounts();
        });
      },
      { threshold: 0.18, rootMargin: "0px 0px -8% 0px" }
    );

    obs.observe(root);

    return () => {
      obs.disconnect();
      timeouts.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  // Three.js scene
  useEffect(() => {
    if (!isWebGLAvailable()) {
      console.warn("[TrustField] WebGL is unavailable; rendering HTML overlays only.");
      setWebglOk(false);
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let width = window.innerWidth;
    let height = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
    renderer.setPixelRatio(dpr);
    renderer.setSize(width, height);
    renderer.setClearColor(new THREE.Color(BG_COLOR), 1);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 60);
    camera.position.set(0, 0, 8.2);

    const geometries: THREE.BufferGeometry[] = [];
    const materials: THREE.Material[] = [];

    const world = new THREE.Group();
    scene.add(world);

    // 1. Team field: 100 small glowing instanced units (one per employee)
    const UNIT_COUNT = 100;
    const unitGeo = new THREE.SphereGeometry(0.06, 10, 10);
    const unitMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color("#ffffff"),
      transparent: true,
      opacity: 0.92,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const teamMesh = new THREE.InstancedMesh(unitGeo, unitMat, UNIT_COUNT);
    geometries.push(unitGeo);
    materials.push(unitMat);

    const cols = 10;
    const rows = 10;
    const basePositions: THREE.Vector3[] = [];
    const phases: number[] = [];
    const dummy = new THREE.Object3D();
    const accentColor = new THREE.Color(ACCENT);
    const dimWarm = new THREE.Color("#5c4b40");
    const tmpColor = new THREE.Color();

    for (let i = 0; i < UNIT_COUNT; i++) {
      const col = i % cols;
      const row = Math.floor(i / cols);
      const jitterX = Math.sin(i * 12.9898) * 0.14;
      const jitterY = Math.cos(i * 78.233) * 0.14;
      const x = (col - (cols - 1) / 2) * 0.56 + jitterX;
      const y = (row - (rows - 1) / 2) * 0.36 + jitterY - 0.15;
      const z = Math.sin(i * 0.65) * 0.32;
      basePositions.push(new THREE.Vector3(x, y, z));
      phases.push(i * 0.22 + col * 0.3);

      dummy.position.set(x, y, z);
      dummy.scale.setScalar(1);
      dummy.updateMatrix();
      teamMesh.setMatrixAt(i, dummy.matrix);
      teamMesh.setColorAt(i, accentColor);
    }
    teamMesh.instanceMatrix.needsUpdate = true;
    if (teamMesh.instanceColor) teamMesh.instanceColor.needsUpdate = true;
    world.add(teamMesh);

    // 2. Experience timeline: thin glowing line + ticks from 0 to 12+ years
    const timelineWidth = 5.4;
    const timelineY = 2.05;
    const timelineGroup = new THREE.Group();
    timelineGroup.position.set(-timelineWidth / 2, timelineY, 0.15);

    const barGeo = new THREE.PlaneGeometry(timelineWidth, 0.025);
    barGeo.translate(timelineWidth / 2, 0, 0);
    const barMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(ACCENT),
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
    });
    const barMesh = new THREE.Mesh(barGeo, barMat);
    barMesh.scale.x = prefersReduced ? 1 : 0.01;
    timelineGroup.add(barMesh);

    const tickGeo = new THREE.PlaneGeometry(0.03, 0.16);
    const tickMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(ACCENT_SOFT),
      transparent: true,
      opacity: 0.78,
      depthWrite: false,
    });
    for (let t = 0; t <= 12; t++) {
      const m = new THREE.Mesh(tickGeo, tickMat);
      m.position.set((t / 12) * timelineWidth, 0, 0);
      m.scale.y = t % 4 === 0 ? 1.1 : 0.6;
      timelineGroup.add(m);
    }
    geometries.push(barGeo, tickGeo);
    materials.push(barMat, tickMat);
    world.add(timelineGroup);

    const onResize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    };
    window.addEventListener("resize", onResize);

    let rafId = 0;
    let lastTime = performance.now();
    let curP = 0;
    let elapsed = 0;

    const animate = (now: number) => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      if (!prefersReduced) {
        elapsed += dt;
        const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
        const pTarget = clamp(window.scrollY / maxScroll, 0, 1);
        curP += (pTarget - curP) * Math.min(1, dt * 4.5);

        const k = Math.min(1, dt * 3.2);
        const isNarrow = width < 768;
        const tx = isNarrow ? 0 : sample(STOPS_X, curP);
        const ty = isNarrow ? -0.35 : sample(STOPS_Y, curP);
        const ts = (isNarrow ? 0.6 : 1.0) * sample(STOPS_S, curP);

        world.position.x = lerp(world.position.x, tx, k);
        world.position.y = lerp(world.position.y, ty, k);
        world.scale.setScalar(lerp(world.scale.x, ts, k));

        // Grow timeline bar from 0 to final length on reveal
        barMesh.scale.x = lerp(barMesh.scale.x, Math.max(0.01, timelineGrowRef.current), Math.min(1, dt * 5));

        // Gentle breathing ripple across the 100 employee units
        for (let i = 0; i < UNIT_COUNT; i++) {
          const p = basePositions[i];
          const wave = 0.5 + 0.5 * Math.sin(elapsed * 1.35 - phases[i]);
          const brightness = 0.32 + 0.68 * wave;
          tmpColor.copy(dimWarm).lerp(accentColor, brightness);
          teamMesh.setColorAt(i, tmpColor);

          dummy.position.set(p.x, p.y + Math.sin(elapsed * 0.85 + phases[i]) * 0.035, p.z);
          dummy.scale.setScalar(0.84 + wave * 0.34);
          dummy.updateMatrix();
          teamMesh.setMatrixAt(i, dummy.matrix);
        }
        teamMesh.instanceMatrix.needsUpdate = true;
        if (teamMesh.instanceColor) teamMesh.instanceColor.needsUpdate = true;
      } else {
        const isNarrow = width < 768;
        world.scale.setScalar(isNarrow ? 0.6 : 1.0);
        barMesh.scale.x = 1;
      }

      renderer.render(scene, camera);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", onResize);
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      renderer.dispose();
    };
  }, []);

  const cardClass = (idx: number) =>
    `pointer-events-none rounded-md border border-[#ff8c42]/25 bg-[#0e0a07]/85 px-3 py-1.5 text-[#f7ede4] shadow-md backdrop-blur-sm transition-all duration-500 ${
      revealed[idx] ? "translate-y-0 opacity-95" : "translate-y-3 opacity-0"
    }`;

  return (
    <div ref={rootRef} className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
      {webglOk && <canvas ref={canvasRef} className="block h-full w-full" />}

      {/* HTML overlay labels (sentence case, no uppercase/letter-spacing, dark backing, >= 4.5:1 contrast) */}
      <div className="absolute inset-x-0 bottom-5 mx-auto flex max-w-[1180px] flex-wrap items-center justify-center gap-3 px-4 sm:bottom-6 sm:justify-between sm:px-6">
        <div className={cardClass(0)} style={{ letterSpacing: "0", textTransform: "none" }}>
          <span className="font-semibold text-[#ffc288]">{counts.employees}+</span>{" "}
          <span className="text-[12px]">employees</span>
        </div>
        <div className={cardClass(1)} style={{ letterSpacing: "0", textTransform: "none" }}>
          <span className="font-semibold text-[#ffc288]">{counts.years}+</span>{" "}
          <span className="text-[12px]">years of experience</span>
        </div>
        <div
          className={`${cardClass(2)} text-[12px] text-[#f7ede4]`}
          style={{ letterSpacing: "0", textTransform: "none" }}
        >
          Timeline: 0 → 12+ years
        </div>
      </div>
    </div>
  );
}
