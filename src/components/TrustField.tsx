"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

/**
 * TrustField: a warm, procedural Three.js background representing Armia Systems'
 * experience and reliability strictly using the STATS values:
 *  - 180+ engineers & certified specialists (180 glowing instanced units)
 *  - 90% client return & retention rate (separate 90%-filled ring)
 *  - 15+ years of engineering experience (thin glowing bar timeline, 0 to 15+)
 *  - 24/7 global support & delivery (continuous heartbeat line, Chicago ↔ Kochi)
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
  const [webglOk, setWebglOk] = useState(true);
  const [revealed, setRevealed] = useState<[boolean, boolean, boolean, boolean]>([false, false, false, false]);
  const [counts, setCounts] = useState({ years: 0, retention: 0, engineers: 0 });
  const [reducedMotion, setReducedMotion] = useState(false);

  // Staggered reveal & count-up animation
  useEffect(() => {
    const isReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setReducedMotion(isReduced);

    if (isReduced) {
      setRevealed([true, true, true, true]);
      setCounts({ years: 15, retention: 90, engineers: 180 });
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
      const duration = 1200;
      const tick = (now: number) => {
        const t = clamp((now - start) / duration, 0, 1);
        const eased = 1 - Math.pow(1 - t, 3);
        setCounts({
          years: Math.round(eased * 15),
          retention: Math.round(eased * 90),
          engineers: Math.round(eased * 180),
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
          [0, 80, 160, 240].forEach((delay, idx) => {
            const id = window.setTimeout(() => {
              setRevealed((prev) => {
                const next: [boolean, boolean, boolean, boolean] = [...prev];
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
    camera.position.set(0, 0, 8.6);

    const geometries: THREE.BufferGeometry[] = [];
    const materials: THREE.Material[] = [];

    const world = new THREE.Group();
    scene.add(world);

    // 1. Team field: 180 small glowing instanced units (one per engineer)
    const UNIT_COUNT = 180;
    const unitGeo = new THREE.SphereGeometry(0.052, 8, 8);
    const unitMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color("#ffffff"),
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const teamMesh = new THREE.InstancedMesh(unitGeo, unitMat, UNIT_COUNT);
    geometries.push(unitGeo);
    materials.push(unitMat);

    const cols = 18;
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
      const jitterX = (Math.sin(i * 12.9898) * 0.5) * 0.16;
      const jitterY = (Math.cos(i * 78.233) * 0.5) * 0.16;
      const x = (col - (cols - 1) / 2) * 0.36 + jitterX - 0.85;
      const y = (row - (rows - 1) / 2) * 0.31 + jitterY + 0.15;
      const z = Math.sin(i * 0.7) * 0.35;
      basePositions.push(new THREE.Vector3(x, y, z));
      phases.push(i * 0.18 + col * 0.25);

      dummy.position.set(x, y, z);
      dummy.scale.setScalar(1);
      dummy.updateMatrix();
      teamMesh.setMatrixAt(i, dummy.matrix);
      teamMesh.setColorAt(i, accentColor);
    }
    teamMesh.instanceMatrix.needsUpdate = true;
    if (teamMesh.instanceColor) teamMesh.instanceColor.needsUpdate = true;
    world.add(teamMesh);

    // 2. Client retention ring (separate from the 180-unit field), 90% filled
    const ringRadius = 1.05;
    const ringTrackGeo = new THREE.RingGeometry(ringRadius - 0.06, ringRadius + 0.06, 64, 1, 0, Math.PI * 2);
    const ringTrackMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color("#3a2f27"),
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
    });
    const ringTrack = new THREE.Mesh(ringTrackGeo, ringTrackMat);
    ringTrack.position.set(3.25, 0.35, 0.1);
    world.add(ringTrack);

    const ringFillGeo = new THREE.RingGeometry(
      ringRadius - 0.06,
      ringRadius + 0.06,
      64,
      1,
      Math.PI / 2,
      Math.PI * 2 * 0.9
    );
    const ringFillMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(ACCENT),
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.92,
      depthWrite: false,
    });
    const ringFill = new THREE.Mesh(ringFillGeo, ringFillMat);
    ringFill.position.copy(ringTrack.position);
    world.add(ringFill);
    geometries.push(ringTrackGeo, ringFillGeo);
    materials.push(ringTrackMat, ringFillMat);

    // 3. 15+ years bar timeline along the top/left edge
    const timelineGroup = new THREE.Group();
    timelineGroup.position.set(-3.9, 2.15, 0.1);
    const tickGeo = new THREE.PlaneGeometry(0.18, 0.045);
    const tickMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(ACCENT_SOFT),
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
    });
    const tickMeshes: THREE.Mesh[] = [];
    for (let t = 0; t <= 15; t++) {
      const m = new THREE.Mesh(tickGeo, tickMat);
      m.position.set(t * 0.24, 0, 0);
      m.scale.x = t % 5 === 0 ? 1.0 : 0.65;
      timelineGroup.add(m);
      tickMeshes.push(m);
    }
    geometries.push(tickGeo);
    materials.push(tickMat);
    world.add(timelineGroup);

    // 4. 24/7 continuous heartbeat line with handoff pulse (Chicago ↔ Kochi)
    const hbPointsCount = 80;
    const hbPositions = new Float32Array(hbPointsCount * 3);
    for (let i = 0; i < hbPointsCount; i++) {
      const u = i / (hbPointsCount - 1);
      hbPositions[i * 3] = lerp(-4.4, 4.4, u);
      hbPositions[i * 3 + 1] = -2.15;
      hbPositions[i * 3 + 2] = 0.2;
    }
    const hbGeo = new THREE.BufferGeometry();
    hbGeo.setAttribute("position", new THREE.BufferAttribute(hbPositions, 3));
    const hbMat = new THREE.LineBasicMaterial({
      color: new THREE.Color(ACCENT),
      transparent: true,
      opacity: 0.65,
    });
    const hbLine = new THREE.Line(hbGeo, hbMat);
    world.add(hbLine);

    const pulseGeo = new THREE.SphereGeometry(0.085, 10, 10);
    const pulseMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(ACCENT_SOFT),
      transparent: true,
      opacity: 0.95,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const handoffPulse = new THREE.Mesh(pulseGeo, pulseMat);
    handoffPulse.position.set(-4.4, -2.15, 0.22);
    world.add(handoffPulse);
    geometries.push(hbGeo, pulseGeo);
    materials.push(hbMat, pulseMat);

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
        const ty = isNarrow ? -0.4 : sample(STOPS_Y, curP);
        const ts = (isNarrow ? 0.62 : 1.0) * sample(STOPS_S, curP);

        world.position.x = lerp(world.position.x, tx, k);
        world.position.y = lerp(world.position.y, ty, k);
        world.scale.setScalar(lerp(world.scale.x, ts, k));

        // Gentle ripple across the 180 engineer units
        for (let i = 0; i < UNIT_COUNT; i++) {
          const p = basePositions[i];
          const wave = 0.5 + 0.5 * Math.sin(elapsed * 1.4 - phases[i]);
          const brightness = 0.35 + 0.65 * wave;
          tmpColor.copy(dimWarm).lerp(accentColor, brightness);
          teamMesh.setColorAt(i, tmpColor);

          dummy.position.set(p.x, p.y + Math.sin(elapsed * 0.9 + phases[i]) * 0.03, p.z);
          dummy.scale.setScalar(0.82 + wave * 0.36);
          dummy.updateMatrix();
          teamMesh.setMatrixAt(i, dummy.matrix);
        }
        teamMesh.instanceMatrix.needsUpdate = true;
        if (teamMesh.instanceColor) teamMesh.instanceColor.needsUpdate = true;

        // Subtle heartbeat wave & Chicago <-> Kochi handoff pulse
        const posAttr = hbGeo.getAttribute("position") as THREE.BufferAttribute;
        const pulseU = (elapsed * 0.22) % 1;
        for (let i = 0; i < hbPointsCount; i++) {
          const u = i / (hbPointsCount - 1);
          const dist = Math.abs(u - pulseU);
          const spike = dist < 0.06 ? Math.sin(((0.06 - dist) / 0.06) * Math.PI) * 0.26 : 0;
          const baseWave = Math.sin(u * 12 + elapsed * 1.6) * 0.025;
          posAttr.setY(i, -2.15 + baseWave + spike);
        }
        posAttr.needsUpdate = true;
        handoffPulse.position.x = lerp(-4.4, 4.4, pulseU);
      } else {
        const isNarrow = width < 768;
        world.scale.setScalar(isNarrow ? 0.62 : 1.0);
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
      <div className="absolute inset-x-0 bottom-5 mx-auto flex max-w-[1180px] flex-wrap items-center justify-between gap-2 px-4 sm:bottom-6 sm:px-6">
        <div className={cardClass(0)} style={{ letterSpacing: "0", textTransform: "none" }}>
          <span className="font-semibold text-[#ffc288]">{counts.years}+</span>{" "}
          <span className="text-[12px]">years of engineering experience</span>
        </div>
        <div className={cardClass(1)} style={{ letterSpacing: "0", textTransform: "none" }}>
          <span className="font-semibold text-[#ffc288]">{counts.retention}%</span>{" "}
          <span className="text-[12px]">client return &amp; retention rate</span>
        </div>
        <div className={cardClass(2)} style={{ letterSpacing: "0", textTransform: "none" }}>
          <span className="font-semibold text-[#ffc288]">{counts.engineers}+</span>{" "}
          <span className="text-[12px]">engineers &amp; certified specialists</span>
        </div>
        <div
          className={`${cardClass(3)} ${reducedMotion ? "opacity-95" : ""}`}
          style={{ letterSpacing: "0", textTransform: "none" }}
        >
          <span className="font-semibold text-[#ffc288]">24/7</span>{" "}
          <span className="text-[12px]">global support &amp; delivery · Chicago &amp; Kochi</span>
        </div>
      </div>
    </div>
  );
}
