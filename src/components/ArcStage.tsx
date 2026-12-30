"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";

/**
 * ArcStage (React Three Fiber + Three.js):
 * Light-based Chicago (left) <-> Kochi (right) arc scene:
 *  - Tapered glowing arc (additive #ffc288 core + wider #ff6400 25% halo)
 *  - 6 shader-driven light pulses with 0.25-arc fading tails peaking at mid-arc
 *  - Warm center spheres + radial-gradient glow sprites for both office nodes
 *  - 40 soft round team dots with random size variation
 *  - Radial-fading ground grid + faint warm atmospheric haze sprite
 */

const PULSE_COUNT = 6;
const TAIL_SEGMENTS = 14;
const TEAM_COUNT = 40;

function isWebGLAvailable(): boolean {
  try {
    const c = document.createElement("canvas");
    return !!(window.WebGLRenderingContext && (c.getContext("webgl") || c.getContext("experimental-webgl")));
  } catch {
    return false;
  }
}

function createRadialGlowTexture(innerHex: string, midHex: string): THREE.CanvasTexture {
  const size = 256;
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const ctx = c.getContext("2d");
  if (ctx) {
    const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    g.addColorStop(0, innerHex);
    g.addColorStop(0.28, midHex);
    g.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Build a tapered TubeGeometry (thinner at nodes, thicker at mid-arc)
function buildTaperedTube(
  curve: THREE.Curve<THREE.Vector3>,
  tubularSegments: number,
  minRadius: number,
  maxRadius: number,
  radialSegments: number
): THREE.BufferGeometry {
  const frames = curve.computeFrenetFrames(tubularSegments, false);
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  const P = new THREE.Vector3();
  const N = new THREE.Vector3();
  const B = new THREE.Vector3();
  const vertex = new THREE.Vector3();

  for (let i = 0; i <= tubularSegments; i++) {
    const u = i / tubularSegments;
    curve.getPointAt(u, P);
    N.copy(frames.normals[i]);
    B.copy(frames.binormals[i]);

    const r = minRadius + (maxRadius - minRadius) * Math.sin(u * Math.PI);
    for (let j = 0; j <= radialSegments; j++) {
      const v = (j / radialSegments) * Math.PI * 2;
      const sin = Math.sin(v);
      const cos = -Math.cos(v);
      vertex.x = P.x + r * (cos * N.x + sin * B.x);
      vertex.y = P.y + r * (cos * N.y + sin * B.y);
      vertex.z = P.z + r * (cos * N.z + sin * B.z);
      positions.push(vertex.x, vertex.y, vertex.z);
      uvs.push(u, j / radialSegments);
    }
  }

  for (let i = 0; i < tubularSegments; i++) {
    for (let j = 0; j < radialSegments; j++) {
      const a = i * (radialSegments + 1) + j;
      const b = (i + 1) * (radialSegments + 1) + j;
      const c = (i + 1) * (radialSegments + 1) + (j + 1);
      const d = i * (radialSegments + 1) + (j + 1);
      indices.push(a, b, d, b, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

function buildFadingGridGeometry(size: number, divisions: number): THREE.BufferGeometry {
  const half = size / 2;
  const step = size / divisions;
  const verts: number[] = [];
  for (let i = 0; i <= divisions; i++) {
    const p = -half + i * step;
    verts.push(-half, 0, p, half, 0, p);
    verts.push(p, 0, -half, p, 0, half);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(verts, 3));
  return geo;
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
    const curve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(-1.5, 0, 0),
      new THREE.Vector3(0, 1.2, 0),
      new THREE.Vector3(1.5, 0, 0)
    );

    // Fix 1: Tapered glowing arc core (#ffc288) + wider halo (#ff6400 at 25%)
    const coreTubeGeo = buildTaperedTube(curve, 72, 0.006, 0.02, 8);
    const haloTubeGeo = buildTaperedTube(curve, 72, 0.018, 0.058, 10);

    const coreTubeMat = new THREE.ShaderMaterial({
      uniforms: {
        uMidColor: { value: new THREE.Color("#ffc288") },
        uEndColor: { value: new THREE.Color("#ff8a3d") },
      },
      vertexShader: `
        varying float vU;
        void main() {
          vU = uv.x;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform vec3 uMidColor;
        uniform vec3 uEndColor;
        varying float vU;
        void main() {
          float mid = sin(vU * 3.14159265);
          vec3 col = mix(uEndColor, uMidColor, mid);
          gl_FragColor = vec4(col, 0.95);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    const haloTubeMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color("#ff6400"),
      transparent: true,
      opacity: 0.25,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    // Fix 3: Warm center spheres + radial-gradient glow sprites
    const nodeGeo = new THREE.SphereGeometry(0.065, 18, 14);
    const nodeMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#ffc288"),
      emissive: new THREE.Color("#ff8a3d"),
      emissiveIntensity: 0.95,
      roughness: 0.25,
      metalness: 0.2,
    });

    const nodeGlowTex = createRadialGlowTexture("rgba(255, 194, 136, 0.95)", "rgba(255, 100, 0, 0.35)");
    const nodeSpriteMat = new THREE.SpriteMaterial({
      map: nodeGlowTex,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    // Fix 5: Faint warm haze sprite behind the arc
    const hazeTex = createRadialGlowTexture("rgba(255, 130, 50, 0.16)", "rgba(255, 100, 0, 0.05)");
    const hazeMat = new THREE.SpriteMaterial({
      map: hazeTex,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    // Fix 2: 6 shader-driven light pulses with 0.25-arc fading tails peaking at mid-arc
    const totalPulsePts = PULSE_COUNT * TAIL_SEGMENTS;
    const pulsePos = new Float32Array(totalPulsePts * 3);
    const pulseAlpha = new Float32Array(totalPulsePts);
    const pulseSize = new Float32Array(totalPulsePts);

    const tmpPt = new THREE.Vector3();
    for (let p = 0; p < PULSE_COUNT; p++) {
      const baseT = p / PULSE_COUNT;
      for (let s = 0; s < TAIL_SEGMENTS; s++) {
        const idx = p * TAIL_SEGMENTS + s;
        const frac = s / (TAIL_SEGMENTS - 1);
        const t = (baseT - frac * 0.25 + 1) % 1;
        curve.getPoint(t, tmpPt);
        pulsePos[idx * 3] = tmpPt.x;
        pulsePos[idx * 3 + 1] = tmpPt.y;
        pulsePos[idx * 3 + 2] = tmpPt.z;
        const tailFade = Math.pow(1 - frac, 1.8);
        const midBoost = 0.45 + 0.55 * Math.sin(t * Math.PI);
        pulseAlpha[idx] = tailFade * midBoost;
        pulseSize[idx] = 6.0 + tailFade * 14.0;
      }
    }

    const pulseGeo = new THREE.BufferGeometry();
    pulseGeo.setAttribute("position", new THREE.BufferAttribute(pulsePos, 3));
    pulseGeo.setAttribute("aAlpha", new THREE.BufferAttribute(pulseAlpha, 1));
    pulseGeo.setAttribute("aSize", new THREE.BufferAttribute(pulseSize, 1));

    const pulseMat = new THREE.ShaderMaterial({
      uniforms: {
        uHeadColor: { value: new THREE.Color("#fff3e2") },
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
          gl_FragColor = vec4(col, soft * vAlpha);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    // Fix 4: 40 soft round team dots with random size variation and 0.5 opacity
    const teamBase = new Float32Array(TEAM_COUNT * 3);
    const teamPos = new Float32Array(TEAM_COUNT * 3);
    const teamSize = new Float32Array(TEAM_COUNT);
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
      teamSize[i] = 6.0 + ((i * 7) % 6) * 1.4;
      teamSeed[i] = i * 0.65;
    }
    const teamGeo = new THREE.BufferGeometry();
    teamGeo.setAttribute("position", new THREE.BufferAttribute(teamPos, 3));
    teamGeo.setAttribute("aSize", new THREE.BufferAttribute(teamSize, 1));
    const teamMat = new THREE.ShaderMaterial({
      uniforms: {
        uColor: { value: new THREE.Color("#ffc288") },
        uPixelRatio: { value: dpr },
      },
      vertexShader: `
        attribute float aSize;
        uniform float uPixelRatio;
        void main() {
          vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
          gl_PointSize = aSize * uPixelRatio * (1.0 / -mvPos.z);
          gl_Position = projectionMatrix * mvPos;
        }
      `,
      fragmentShader: `
        uniform vec3 uColor;
        void main() {
          float d = length(gl_PointCoord - vec2(0.5));
          if (d > 0.5) discard;
          float alpha = smoothstep(0.5, 0.12, d) * 0.5;
          gl_FragColor = vec4(uColor, alpha);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    // Fix 5: Radial-fading ground grid (no hard outer edge)
    const gridGeo = buildFadingGridGeometry(6.8, 18);
    const gridMat = new THREE.ShaderMaterial({
      uniforms: {
        uColor: { value: new THREE.Color("#4a3629") },
      },
      vertexShader: `
        varying vec2 vXZ;
        void main() {
          vXZ = position.xz;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform vec3 uColor;
        varying vec2 vXZ;
        void main() {
          float r = length(vXZ);
          float fade = 1.0 - smoothstep(1.1, 3.2, r);
          gl_FragColor = vec4(uColor, fade * 0.36);
        }
      `,
      transparent: true,
      depthWrite: false,
    });

    return {
      curve,
      coreTubeGeo,
      haloTubeGeo,
      coreTubeMat,
      haloTubeMat,
      nodeGeo,
      nodeMat,
      nodeGlowTex,
      nodeSpriteMat,
      hazeTex,
      hazeMat,
      pulseGeo,
      pulseMat,
      teamGeo,
      teamMat,
      teamBase,
      teamSeed,
      gridGeo,
      gridMat,
    };
  }, [dpr]);

  useEffect(() => {
    return () => {
      assets.coreTubeGeo.dispose();
      assets.haloTubeGeo.dispose();
      assets.coreTubeMat.dispose();
      assets.haloTubeMat.dispose();
      assets.nodeGeo.dispose();
      assets.nodeMat.dispose();
      assets.nodeGlowTex.dispose();
      assets.nodeSpriteMat.dispose();
      assets.hazeTex.dispose();
      assets.hazeMat.dispose();
      assets.pulseGeo.dispose();
      assets.pulseMat.dispose();
      assets.teamGeo.dispose();
      assets.teamMat.dispose();
      assets.gridGeo.dispose();
      assets.gridMat.dispose();
    };
  }, [assets]);

  const tmpPt = useMemo(() => new THREE.Vector3(), []);

  useFrame((state, delta) => {
    if (prefersReduced) return;

    const dt = Math.min(delta, 0.05);
    const elapsed = state.clock.elapsedTime;

    const container = containerRef.current;
    const heroEl = container?.closest("header");
    const heroH = heroEl ? Math.max(1, heroEl.clientHeight * 0.85) : window.innerHeight;
    const pTarget = THREE.MathUtils.clamp(window.scrollY / heroH, 0, 1);
    curPRef.current += (pTarget - curPRef.current) * Math.min(1, dt * 4.5);

    // Move 6 pulses continuously with 0.25-arc fading tails & mid-arc brightness peak
    const posAttr = assets.pulseGeo.getAttribute("position") as THREE.BufferAttribute;
    const alphaAttr = assets.pulseGeo.getAttribute("aAlpha") as THREE.BufferAttribute;
    for (let p = 0; p < PULSE_COUNT; p++) {
      const headT = (p / PULSE_COUNT + elapsed * 0.25) % 1;
      for (let s = 0; s < TAIL_SEGMENTS; s++) {
        const idx = p * TAIL_SEGMENTS + s;
        const frac = s / (TAIL_SEGMENTS - 1);
        const t = (headT - frac * 0.25 + 1) % 1;
        assets.curve.getPoint(t, tmpPt);
        posAttr.setXYZ(idx, tmpPt.x, tmpPt.y, tmpPt.z);
        const tailFade = Math.pow(1 - frac, 1.8);
        const midBoost = 0.45 + 0.55 * Math.sin(t * Math.PI);
        alphaAttr.setX(idx, tailFade * midBoost);
      }
    }
    posAttr.needsUpdate = true;
    alphaAttr.needsUpdate = true;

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

    rotYRef.current += dt * 0.05;
    if (rootRef.current) {
      const scrollRot = curPRef.current * 0.45;
      rootRef.current.rotation.y += (rotYRef.current + scrollRot + tiltRef.current.y - rootRef.current.rotation.y) * Math.min(1, dt * 4);
      rootRef.current.rotation.x += (0.22 + tiltRef.current.x - rootRef.current.rotation.x) * Math.min(1, dt * 4);
    }
  });

  return (
    <>
      <ambientLight color="#2c2018" intensity={0.55} />
      <directionalLight color="#ffe2c2" intensity={1.4} position={[2, 4, 3]} />
      <directionalLight color="#ff6400" intensity={1.0} position={[-4, 1, -2]} />
      {/* Fix 7: Soft warm point light near the middle of the arc */}
      <pointLight color="#ffc288" intensity={0.85} distance={4.5} position={[0, 1.0, 0.4]} />

      <group ref={rootRef} rotation={[0.22, 0.15, 0]}>
        {/* Radial-fading ground grid */}
        <lineSegments geometry={assets.gridGeo} material={assets.gridMat} position={[0, -0.45, 0]} />

        {/* Faint warm haze behind the arc */}
        <sprite material={assets.hazeMat} position={[0, 0.5, -0.8]} scale={[5.6, 3.6, 1]} />

        {/* Chicago node (left) */}
        <group position={[-1.5, 0, 0]}>
          <mesh geometry={assets.nodeGeo} material={assets.nodeMat} />
          <sprite material={assets.nodeSpriteMat} scale={[0.72, 0.72, 1]} />
        </group>

        {/* Kochi node (right) */}
        <group position={[1.5, 0, 0]}>
          <mesh geometry={assets.nodeGeo} material={assets.nodeMat} />
          <sprite material={assets.nodeSpriteMat} scale={[0.72, 0.72, 1]} />
        </group>

        {/* Tapered glowing arc (core + halo) */}
        <mesh geometry={assets.coreTubeGeo} material={assets.coreTubeMat} />
        <mesh geometry={assets.haloTubeGeo} material={assets.haloTubeMat} />

        {/* 6 looping light pulses with shader fade-out tails */}
        <points geometry={assets.pulseGeo} material={assets.pulseMat} />

        {/* 40 soft round amber team dots */}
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
              camera={{ position: [0, 0.85, 5.4], fov: 40 }}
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
