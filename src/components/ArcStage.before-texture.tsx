"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";

/**
 * ArcStage (React Three Fiber + Three.js):
 * Chicago (left) <-> Kochi (right) office nodes joined by a curved #ff6400
 * TubeGeometry arc, 6 looping light pulses with fade-out tails, 40 drifting
 * amber team dots, and a faint ground grid.
 */

const PULSE_COUNT = 6;
const TAIL_SEGMENTS = 7;
const TEAM_COUNT = 40;

function isWebGLAvailable(): boolean {
  try {
    const c = document.createElement("canvas");
    return !!(window.WebGLRenderingContext && (c.getContext("webgl") || c.getContext("experimental-webgl")));
  } catch {
    return false;
  }
}

interface SceneProps {
  containerRef: React.RefObject<HTMLDivElement | null>;
  prefersReduced: boolean;
}

function ArcScene({ containerRef, prefersReduced }: SceneProps) {
  const { gl } = useThree();
  const dpr = gl.getPixelRatio();

  const rootRef = useRef<THREE.Group>(null);
  const tiltRef = useRef({ x: 0, y: 0 });
  const curPRef = useRef(0);
  const rotYRef = useRef(0);

  // Desktop pointer tilt up to 5 degrees, eased
  useEffect(() => {
    if (prefersReduced || window.innerWidth < 768) return;
    const onPointerMove = (e: PointerEvent) => {
      const container = containerRef.current;
      if (!container) return;
      const rect = container.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
      const maxRad = (5 * Math.PI) / 180;
      tiltRef.current.y = THREE.MathUtils.clamp(nx, -1, 1) * maxRad;
      tiltRef.current.x = THREE.MathUtils.clamp(ny, -1, 1) * maxRad;
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    return () => window.removeEventListener("pointermove", onPointerMove);
  }, [containerRef, prefersReduced]);

  const assets = useMemo(() => {
    // Curve from Chicago (-1.5, 0, 0) to Kochi (1.5, 0, 0), apex at (0, 1.2, 0)
    const curve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(-1.5, 0, 0),
      new THREE.Vector3(0, 1.2, 0),
      new THREE.Vector3(1.5, 0, 0)
    );

    const tubeGeo = new THREE.TubeGeometry(curve, 64, 0.022, 10, false);
    const tubeMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#ff6400"),
      emissive: new THREE.Color("#ff6400"),
      emissiveIntensity: 0.45,
      roughness: 0.35,
      metalness: 0.2,
      transparent: true,
      opacity: 0.7,
    });

    // Two office nodes + soft glow halos
    const nodeGeo = new THREE.SphereGeometry(0.11, 20, 16);
    const nodeMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#ffc288"),
      emissive: new THREE.Color("#ff8a3d"),
      emissiveIntensity: 1.1,
      roughness: 0.25,
      metalness: 0.2,
    });

    const haloGeo = new THREE.SphereGeometry(0.24, 16, 12);
    const haloMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color("#ffc288"),
      transparent: true,
      opacity: 0.18,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    // 6 light pulses with fade-out tails (custom shader)
    const totalPulsePts = PULSE_COUNT * TAIL_SEGMENTS;
    const pulsePos = new Float32Array(totalPulsePts * 3);
    const pulseAlpha = new Float32Array(totalPulsePts);
    const pulseSize = new Float32Array(totalPulsePts);

    const tmpPt = new THREE.Vector3();
    for (let p = 0; p < PULSE_COUNT; p++) {
      const baseT = p / PULSE_COUNT;
      for (let s = 0; s < TAIL_SEGMENTS; s++) {
        const idx = p * TAIL_SEGMENTS + s;
        const t = (baseT - s * 0.014 + 1) % 1;
        curve.getPoint(t, tmpPt);
        pulsePos[idx * 3] = tmpPt.x;
        pulsePos[idx * 3 + 1] = tmpPt.y;
        pulsePos[idx * 3 + 2] = tmpPt.z;
        const falloff = 1 - s / TAIL_SEGMENTS;
        pulseAlpha[idx] = falloff * falloff;
        pulseSize[idx] = 8.0 + falloff * 14.0;
      }
    }

    const pulseGeo = new THREE.BufferGeometry();
    pulseGeo.setAttribute("position", new THREE.BufferAttribute(pulsePos, 3));
    pulseGeo.setAttribute("aAlpha", new THREE.BufferAttribute(pulseAlpha, 1));
    pulseGeo.setAttribute("aSize", new THREE.BufferAttribute(pulseSize, 1));

    const pulseMat = new THREE.ShaderMaterial({
      uniforms: {
        uHeadColor: { value: new THREE.Color("#fff0dc") },
        uTailColor: { value: new THREE.Color("#ff6400") },
        uPixelRatio: { value: dpr },
      },
      vertexShader: `
        attribute float aAlpha;
        attribute float aSize;
        uniform float uPixelRatio;
        varying float vAlpha;
        void main() {
          vAlpha = aAlpha;
          vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
          gl_PointSize = aSize * uPixelRatio * (1.0 / -mvPos.z);
          gl_Position = projectionMatrix * mvPos;
        }
      `,
      fragmentShader: `
        uniform vec3 uHeadColor;
        uniform vec3 uTailColor;
        varying float vAlpha;
        void main() {
          float d = length(gl_PointCoord - vec2(0.5));
          if (d > 0.5) discard;
          float soft = smoothstep(0.5, 0.05, d);
          vec3 col = mix(uTailColor, uHeadColor, vAlpha);
          gl_FragColor = vec4(col, soft * vAlpha * 0.95);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    // 40 faint amber team dots along the arc and near both office nodes
    const teamBase = new Float32Array(TEAM_COUNT * 3);
    const teamPos = new Float32Array(TEAM_COUNT * 3);
    const teamSeed = new Float32Array(TEAM_COUNT);
    for (let i = 0; i < TEAM_COUNT; i++) {
      const u = i / TEAM_COUNT;
      curve.getPoint(u, tmpPt);
      const spread = i % 3 === 0 ? 0.36 : 0.22;
      const bx = tmpPt.x + Math.sin(i * 19.3) * spread;
      const by = tmpPt.y + Math.cos(i * 31.7) * spread * 0.65;
      const bz = Math.sin(i * 47.1) * spread;
      teamBase[i * 3] = bx;
      teamBase[i * 3 + 1] = by;
      teamBase[i * 3 + 2] = bz;
      teamPos[i * 3] = bx;
      teamPos[i * 3 + 1] = by;
      teamPos[i * 3 + 2] = bz;
      teamSeed[i] = i * 0.65;
    }
    const teamGeo = new THREE.BufferGeometry();
    teamGeo.setAttribute("position", new THREE.BufferAttribute(teamPos, 3));
    const teamMat = new THREE.PointsMaterial({
      color: new THREE.Color("#ffc288"),
      size: 0.045,
      transparent: true,
      opacity: 0.38,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    // Faint low-contrast ground grid
    const grid = new THREE.GridHelper(6.5, 16, 0x3b2c22, 0x211812);
    grid.position.y = -0.45;
    const gridMats = Array.isArray(grid.material) ? grid.material : [grid.material];
    gridMats.forEach((m) => {
      m.transparent = true;
      m.opacity = 0.28;
    });

    return {
      curve,
      tubeGeo,
      tubeMat,
      nodeGeo,
      nodeMat,
      haloGeo,
      haloMat,
      pulseGeo,
      pulseMat,
      teamGeo,
      teamMat,
      teamBase,
      teamSeed,
      grid,
    };
  }, [dpr]);

  useEffect(() => {
    return () => {
      assets.tubeGeo.dispose();
      assets.tubeMat.dispose();
      assets.nodeGeo.dispose();
      assets.nodeMat.dispose();
      assets.haloGeo.dispose();
      assets.haloMat.dispose();
      assets.pulseGeo.dispose();
      assets.pulseMat.dispose();
      assets.teamGeo.dispose();
      assets.teamMat.dispose();
      assets.grid.geometry.dispose();
      const gm = assets.grid.material;
      if (Array.isArray(gm)) gm.forEach((m) => m.dispose());
      else gm.dispose();
    };
  }, [assets]);

  const tmpPt = useMemo(() => new THREE.Vector3(), []);

  useFrame((state, delta) => {
    if (prefersReduced) return;

    const dt = Math.min(delta, 0.05);
    const elapsed = state.clock.elapsedTime;

    // Hero scroll progress 0..1
    const container = containerRef.current;
    const heroEl = container?.closest("header");
    const heroH = heroEl ? Math.max(1, heroEl.clientHeight * 0.85) : window.innerHeight;
    const pTarget = THREE.MathUtils.clamp(window.scrollY / heroH, 0, 1);
    curPRef.current += (pTarget - curPRef.current) * Math.min(1, dt * 4.5);

    // Move 6 pulses continuously from Chicago to Kochi (~0.25 of arc per second)
    const posAttr = assets.pulseGeo.getAttribute("position") as THREE.BufferAttribute;
    for (let p = 0; p < PULSE_COUNT; p++) {
      const headT = (p / PULSE_COUNT + elapsed * 0.25) % 1;
      for (let s = 0; s < TAIL_SEGMENTS; s++) {
        const idx = p * TAIL_SEGMENTS + s;
        const t = (headT - s * 0.014 + 1) % 1;
        assets.curve.getPoint(t, tmpPt);
        posAttr.setXYZ(idx, tmpPt.x, tmpPt.y, tmpPt.z);
      }
    }
    posAttr.needsUpdate = true;

    // Gently drift the 40 amber team dots
    const teamAttr = assets.teamGeo.getAttribute("position") as THREE.BufferAttribute;
    for (let i = 0; i < TEAM_COUNT; i++) {
      const seed = assets.teamSeed[i];
      teamAttr.setXYZ(
        i,
        assets.teamBase[i * 3] + Math.sin(elapsed * 0.45 + seed) * 0.035,
        assets.teamBase[i * 3 + 1] + Math.cos(elapsed * 0.55 + seed) * 0.035,
        assets.teamBase[i * 3 + 2] + Math.sin(elapsed * 0.35 + seed) * 0.025
      );
    }
    teamAttr.needsUpdate = true;

    // Slow rotation (0.05 rad/s) + scroll drift + eased desktop pointer tilt
    rotYRef.current += dt * 0.05;
    if (rootRef.current) {
      const scrollRot = curPRef.current * 0.45;
      rootRef.current.rotation.y += (rotYRef.current + scrollRot + tiltRef.current.y - rootRef.current.rotation.y) * Math.min(1, dt * 4);
      rootRef.current.rotation.x += (0.22 + tiltRef.current.x - rootRef.current.rotation.x) * Math.min(1, dt * 4);
    }
  });

  return (
    <>
      <ambientLight color="#2c2018" intensity={0.6} />
      <directionalLight color="#ffe2c2" intensity={1.6} position={[2, 4, 3]} />
      <directionalLight color="#ff6400" intensity={1.1} position={[-4, 1, -2]} />

      <group ref={rootRef} rotation={[0.22, 0.15, 0]}>
        <primitive object={assets.grid} />

        {/* Chicago node (left) */}
        <group position={[-1.5, 0, 0]}>
          <mesh geometry={assets.nodeGeo} material={assets.nodeMat} />
          <mesh geometry={assets.haloGeo} material={assets.haloMat} />
        </group>

        {/* Kochi node (right) */}
        <group position={[1.5, 0, 0]}>
          <mesh geometry={assets.nodeGeo} material={assets.nodeMat} />
          <mesh geometry={assets.haloGeo} material={assets.haloMat} />
        </group>

        {/* Curved arc */}
        <mesh geometry={assets.tubeGeo} material={assets.tubeMat} />

        {/* 6 looping light pulses */}
        <points geometry={assets.pulseGeo} material={assets.pulseMat} />

        {/* 40 drifting amber team dots */}
        <points geometry={assets.teamGeo} material={assets.teamMat} />
      </group>
    </>
  );
}

export function ArcStage() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [webglOk, setWebglOk] = useState(true);
  const [prefersReduced, setPrefersReduced] = useState(false);
  const [active, setActive] = useState(true);

  useEffect(() => {
    if (!isWebGLAvailable()) {
      setWebglOk(false);
      return;
    }
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setPrefersReduced(reduced);

    const container = containerRef.current;
    if (!container) return;

    let inView = true;
    let tabVisible = document.visibilityState === "visible";
    const syncActive = () => setActive(inView && tabVisible && !reduced);

    const obs = new IntersectionObserver(
      (entries) => {
        inView = entries[0]?.isIntersecting ?? true;
        syncActive();
      },
      { threshold: 0.05 }
    );
    obs.observe(container);

    const onVisChange = () => {
      tabVisible = document.visibilityState === "visible";
      syncActive();
    };
    document.addEventListener("visibilitychange", onVisChange);

    return () => {
      obs.disconnect();
      document.removeEventListener("visibilitychange", onVisChange);
    };
  }, []);

  return (
    <div className="flex flex-col items-center justify-center">
      <div
        ref={containerRef}
        className="relative h-[300px] w-[300px] lg:h-[480px] lg:w-[480px]"
        aria-hidden="true"
      >
        <div
          className="pointer-events-none absolute inset-0 rounded-full"
          style={{
            background: "radial-gradient(circle, rgba(255,194,136,0.12) 0%, rgba(255,100,0,0.04) 48%, rgba(14,10,7,0) 72%)",
          }}
        />
        {webglOk && (
          <div className="pointer-events-none absolute -inset-[15%] h-[130%] w-[130%]">
            <Canvas
              dpr={[1, 1.5]}
              frameloop={active ? "always" : "demand"}
              camera={{ position: [0, 0.7, 4.4], fov: 40 }}
              gl={{ alpha: true, antialias: true, powerPreference: "high-performance" }}
              onCreated={({ gl }) => {
                gl.setClearColor(0x000000, 0);
                gl.outputColorSpace = THREE.SRGBColorSpace;
              }}
            >
              <ArcScene containerRef={containerRef} prefersReduced={prefersReduced} />
            </Canvas>
          </div>
        )}
      </div>

      <span className="sr-only">Armia teams work across Chicago and Kochi.</span>
    </div>
  );
}
