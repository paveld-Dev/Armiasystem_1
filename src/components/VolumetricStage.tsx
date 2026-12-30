"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";

/**
 * VolumetricStage (React Three Fiber + Three.js 0.188):
 * Declarative R3F hero scene with a diagonal volumetric light beam (#fff1e0 -> #ff9a42),
 * orange rim light (#ff6400), 300 shaft-reactive dust particles, and interactive OrbitControls,
 * smoothly transitioning across three hero scroll stages:
 *   1. Mobile apps (procedural smartphone)
 *   2. Armia landing page (screen cross-fades to CanvasTexture mockup)
 *   3. Cloud & servers (procedural two-server stack under three-sphere cloud)
 */

const STAGE_LABELS = ["Mobile apps", "Armia landing page", "Cloud & servers"] as const;

function isWebGLAvailable(): boolean {
  try {
    const c = document.createElement("canvas");
    return !!(window.WebGLRenderingContext && (c.getContext("webgl") || c.getContext("experimental-webgl")));
  } catch {
    return false;
  }
}

function createLandingMockupTexture(): THREE.CanvasTexture {
  const w = 512;
  const h = 896;
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#0e0a07";
    ctx.fillRect(0, 0, w, h);

    const g = ctx.createRadialGradient(w * 0.75, h * 0.25, 20, w * 0.75, h * 0.25, 260);
    g.addColorStop(0, "rgba(255, 100, 0, 0.22)");
    g.addColorStop(1, "rgba(14, 10, 7, 0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = "#ff6400";
    ctx.fillRect(36, 48, 16, 16);
    ctx.fillStyle = "#f7ede4";
    ctx.font = "bold 20px sans-serif";
    ctx.fillText("ARMIA", 64, 63);

    ctx.fillStyle = "#ff6400";
    ctx.font = "bold 14px monospace";
    ctx.fillText("[01] ARMIA SYSTEMS_", 36, 160);

    ctx.fillStyle = "#f7ede4";
    ctx.font = "900 44px sans-serif";
    ctx.fillText("ENGINEERING", 36, 224);
    ctx.fillText("GROWTH, NOT", 36, 276);
    ctx.fillText("COMPLEXITY.", 36, 328);

    ctx.fillStyle = "#d6cac0";
    ctx.font = "18px sans-serif";
    ctx.fillText("Full-cycle web & mobile software,", 36, 392);
    ctx.fillText("dedicated teams, and 24/7 cloud", 36, 420);
    ctx.fillText("infrastructure support.", 36, 448);

    ctx.fillStyle = "#ff6400";
    ctx.fillRect(36, 504, 210, 52);
    ctx.fillStyle = "#0a0a0a";
    ctx.font = "bold 15px sans-serif";
    ctx.fillText("START YOUR PROJECT", 56, 536);

    ctx.strokeStyle = "rgba(255, 255, 255, 0.35)";
    ctx.lineWidth = 2;
    ctx.strokeRect(262, 504, 214, 52);
    ctx.fillStyle = "#f7ede4";
    ctx.fillText("BOOK CONSULTATION", 282, 536);

    ctx.fillStyle = "rgba(255, 100, 0, 0.16)";
    ctx.fillRect(36, 760, w - 72, 2);
    ctx.fillStyle = "#9e9289";
    ctx.font = "13px monospace";
    ctx.fillText("CHICAGO  ·  KOCHI  ·  SINCE 2004", 36, 800);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createPhoneGeometry(): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  const w = 0.68;
  const h = 1.24;
  const r = 0.14;
  shape.moveTo(-w + r, -h);
  shape.lineTo(w - r, -h);
  shape.quadraticCurveTo(w, -h, w, -h + r);
  shape.lineTo(w, h - r);
  shape.quadraticCurveTo(w, h, w - r, h);
  shape.lineTo(-w + r, h);
  shape.quadraticCurveTo(-w, h, -w, h - r);
  shape.lineTo(-w, -h + r);
  shape.quadraticCurveTo(-w, -h, -w + r, -h);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.08,
    bevelEnabled: true,
    bevelThickness: 0.02,
    bevelSize: 0.02,
    bevelSegments: 2,
  });
  geo.center();
  return geo;
}

function OrbitRig({ enabled }: { enabled: boolean }) {
  const { camera, gl } = useThree();
  const controlsRef = useRef<OrbitControls | null>(null);

  useEffect(() => {
    if (!enabled) return;
    const controls = new OrbitControls(camera, gl.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.enableZoom = false;
    controls.enablePan = false;
    controls.minPolarAngle = Math.PI * 0.32;
    controls.maxPolarAngle = Math.PI * 0.68;
    controlsRef.current = controls;
    return () => {
      controls.dispose();
      controlsRef.current = null;
    };
  }, [camera, gl, enabled]);

  useFrame(() => {
    controlsRef.current?.update();
  });

  return null;
}

interface SceneProps {
  containerRef: React.RefObject<HTMLDivElement | null>;
  prefersReduced: boolean;
  onStageChange: (label: string) => void;
}

function VolumetricScene({ containerRef, prefersReduced, onStageChange }: SceneProps) {
  const { gl } = useThree();
  const dpr = gl.getPixelRatio();

  const phoneGroupRef = useRef<THREE.Group>(null);
  const serviceGroupRef = useRef<THREE.Group>(null);
  const shaftMeshRef = useRef<THREE.Mesh>(null);

  const curPRef = useRef(0);
  const rotYRef = useRef(0);
  const stageIdxRef = useRef(0);
  const tiltRef = useRef({ x: 0, y: 0 });

  // Pointer tilt on desktop (up to 6 degrees)
  useEffect(() => {
    if (prefersReduced || window.innerWidth < 768) return;
    const onPointerMove = (e: PointerEvent) => {
      const container = containerRef.current;
      if (!container) return;
      const rect = container.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
      const maxRad = (6 * Math.PI) / 180;
      tiltRef.current.y = THREE.MathUtils.clamp(nx, -1, 1) * maxRad;
      tiltRef.current.x = THREE.MathUtils.clamp(ny, -1, 1) * maxRad;
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    return () => window.removeEventListener("pointermove", onPointerMove);
  }, [containerRef, prefersReduced]);

  const assets = useMemo(() => {
    const shaftGeo = new THREE.ConeGeometry(2.6, 8.8, 48, 1, true);
    shaftGeo.translate(0, -4.4, 0);

    const shaftMat = new THREE.ShaderMaterial({
      uniforms: {
        uCoreColor: { value: new THREE.Color("#fff1e0") },
        uMidColor: { value: new THREE.Color("#ff9a42") },
        uEdgeColor: { value: new THREE.Color("#1f3b4d") },
        uIntensity: { value: 0.48 },
        uTime: { value: 0 },
      },
      vertexShader: `
        varying vec3 vNormalView;
        varying vec3 vViewPos;
        varying vec2 vUv;
        void main() {
          vUv = uv;
          vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
          vViewPos = -mvPos.xyz;
          vNormalView = normalize(normalMatrix * normal);
          gl_Position = projectionMatrix * mvPos;
        }
      `,
      fragmentShader: `
        uniform vec3 uCoreColor;
        uniform vec3 uMidColor;
        uniform vec3 uEdgeColor;
        uniform float uIntensity;
        uniform float uTime;
        varying vec3 vNormalView;
        varying vec3 vViewPos;
        varying vec2 vUv;
        void main() {
          vec3 viewDir = normalize(vViewPos);
          float fresnel = pow(abs(dot(normalize(vNormalView), viewDir)), 2.1);
          float originBoost = pow(smoothstep(0.12, 0.96, vUv.y), 1.45);
          float tipSoft = smoothstep(1.0, 0.88, vUv.y);
          float streak = 0.88 + 0.12 * sin(vUv.x * 24.0 + uTime * 0.6) * cos(vUv.y * 10.0 - uTime * 0.4);
          // Per-pixel dither to eliminate 8-bit gradient banding
          float dither = (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) * (1.5 / 255.0);
          vec3 col = mix(uEdgeColor, uMidColor, smoothstep(0.15, 0.65, fresnel));
          col = mix(col, uCoreColor, smoothstep(0.55, 0.98, fresnel * originBoost));
          float alpha = max(0.0, fresnel * originBoost * tipSoft * streak * uIntensity + dither);
          gl_FragColor = vec4(col, alpha);
        }
      `,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
    });

    const DUST_COUNT = 300;
    const dustPos = new Float32Array(DUST_COUNT * 3);
    const dustSeed = new Float32Array(DUST_COUNT);
    for (let i = 0; i < DUST_COUNT; i++) {
      dustPos[i * 3] = (Math.random() - 0.5) * 5.2;
      dustPos[i * 3 + 1] = (Math.random() - 0.5) * 4.2;
      dustPos[i * 3 + 2] = (Math.random() - 0.5) * 2.6 - 0.3;
      dustSeed[i] = Math.random() * Math.PI * 2;
    }
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute("position", new THREE.BufferAttribute(dustPos, 3));
    dustGeo.setAttribute("aSeed", new THREE.BufferAttribute(dustSeed, 1));

    const dustMat = new THREE.ShaderMaterial({
      uniforms: {
        uColor: { value: new THREE.Color("#ffe4c4") },
        uShaftPos: { value: new THREE.Vector3(-3.3, -2.1, -0.8) },
        uIntensity: { value: 1.0 },
        uPixelRatio: { value: dpr },
      },
      vertexShader: `
        attribute float aSeed;
        uniform vec3 uShaftPos;
        uniform float uPixelRatio;
        varying float vInShaft;
        void main() {
          vec3 toPt = normalize(position - uShaftPos);
          vec3 shaftDir = normalize(vec3(0.84, 0.53, 0.14));
          float align = max(0.0, dot(toPt, shaftDir));
          vInShaft = smoothstep(0.76, 0.97, align);
          vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
          gl_PointSize = (5.0 + vInShaft * 7.0) * uPixelRatio * (1.0 / -mvPos.z);
          gl_Position = projectionMatrix * mvPos;
        }
      `,
      fragmentShader: `
        uniform vec3 uColor;
        uniform float uIntensity;
        varying float vInShaft;
        void main() {
          float d = length(gl_PointCoord - vec2(0.5));
          if (d > 0.5) discard;
          float alpha = smoothstep(0.5, 0.1, d) * (0.12 + 0.55 * vInShaft) * uIntensity;
          gl_FragColor = vec4(uColor, alpha);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    const phoneGeo = createPhoneGeometry();
    const phoneEdgeGeo = new THREE.EdgesGeometry(phoneGeo, 22);
    const screenGeo = new THREE.PlaneGeometry(1.18, 2.18);
    const landingTex = createLandingMockupTexture();

    const phoneBodyMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color("#1a120c"),
      metalness: 0.2,
      roughness: 0.35,
      clearcoat: 0.6,
      clearcoatRoughness: 0.2,
      transparent: true,
      opacity: 1,
    });
    const phoneEdgeMat = new THREE.LineBasicMaterial({
      color: new THREE.Color("#ff6400"),
      transparent: true,
      opacity: 0.7,
    });
    const screenBlankMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color("#0b0806"),
      transparent: true,
      opacity: prefersReduced ? 0 : 1,
    });
    const screenMockupMat = new THREE.MeshBasicMaterial({
      map: landingTex,
      transparent: true,
      opacity: prefersReduced ? 1 : 0,
    });

    const serviceBodyMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color("#1a120c"),
      metalness: 0.2,
      roughness: 0.35,
      clearcoat: 0.6,
      clearcoatRoughness: 0.2,
      transparent: true,
      opacity: 0,
    });
    const serviceEdgeMat = new THREE.LineBasicMaterial({
      color: new THREE.Color("#ff6400"),
      transparent: true,
      opacity: 0,
    });

    const serviceGeos: { geo: THREE.BufferGeometry; edgeGeo: THREE.EdgesGeometry; pos: [number, number, number] }[] = [
      { geo: new THREE.SphereGeometry(0.42, 18, 14), edgeGeo: new THREE.EdgesGeometry(new THREE.SphereGeometry(0.42, 18, 14), 22), pos: [-0.46, 0.56, 0] },
      { geo: new THREE.SphereGeometry(0.54, 18, 14), edgeGeo: new THREE.EdgesGeometry(new THREE.SphereGeometry(0.54, 18, 14), 22), pos: [0, 0.74, 0] },
      { geo: new THREE.SphereGeometry(0.42, 18, 14), edgeGeo: new THREE.EdgesGeometry(new THREE.SphereGeometry(0.42, 18, 14), 22), pos: [0.46, 0.56, 0] },
      { geo: new THREE.BoxGeometry(2.05, 0.36, 1.0), edgeGeo: new THREE.EdgesGeometry(new THREE.BoxGeometry(2.05, 0.36, 1.0), 22), pos: [0, -0.25, 0] },
      { geo: new THREE.BoxGeometry(2.05, 0.36, 1.0), edgeGeo: new THREE.EdgesGeometry(new THREE.BoxGeometry(2.05, 0.36, 1.0), 22), pos: [0, -0.78, 0] },
    ];

    return {
      DUST_COUNT,
      dustSeed,
      shaftGeo,
      shaftMat,
      dustGeo,
      dustMat,
      phoneGeo,
      phoneEdgeGeo,
      screenGeo,
      landingTex,
      phoneBodyMat,
      phoneEdgeMat,
      screenBlankMat,
      screenMockupMat,
      serviceBodyMat,
      serviceEdgeMat,
      serviceGeos,
    };
  }, [dpr, prefersReduced]);

  // Dispose all geometries, materials, and textures on unmount
  useEffect(() => {
    return () => {
      assets.shaftGeo.dispose();
      assets.shaftMat.dispose();
      assets.dustGeo.dispose();
      assets.dustMat.dispose();
      assets.phoneGeo.dispose();
      assets.phoneEdgeGeo.dispose();
      assets.screenGeo.dispose();
      assets.landingTex.dispose();
      assets.phoneBodyMat.dispose();
      assets.phoneEdgeMat.dispose();
      assets.screenBlankMat.dispose();
      assets.screenMockupMat.dispose();
      assets.serviceBodyMat.dispose();
      assets.serviceEdgeMat.dispose();
      assets.serviceGeos.forEach((s) => {
        s.geo.dispose();
        s.edgeGeo.dispose();
      });
    };
  }, [assets]);

  useFrame((state, delta) => {
    if (prefersReduced) return;

    const dt = Math.min(delta, 0.05);
    const now = state.clock.elapsedTime;

    const container = containerRef.current;
    const heroEl = container?.closest("header");
    const heroH = heroEl ? Math.max(1, heroEl.clientHeight * 0.85) : window.innerHeight;
    const pTarget = THREE.MathUtils.clamp(window.scrollY / heroH, 0, 1);
    curPRef.current += (pTarget - curPRef.current) * Math.min(1, dt * 4.5);
    const curP = curPRef.current;

    const nextIdx = curP < 0.33 ? 0 : curP < 0.68 ? 1 : 2;
    if (nextIdx !== stageIdxRef.current) {
      stageIdxRef.current = nextIdx;
      onStageChange(STAGE_LABELS[nextIdx]);
    }

    const mockupWeight = THREE.MathUtils.smoothstep(curP, 0.24, 0.42);
    const serviceWeight = THREE.MathUtils.smoothstep(curP, 0.6, 0.76);
    const phoneWeight = 1 - serviceWeight;

    assets.phoneBodyMat.opacity = phoneWeight;
    assets.phoneEdgeMat.opacity = phoneWeight * 0.7;
    assets.screenBlankMat.opacity = phoneWeight * (1 - mockupWeight);
    assets.screenMockupMat.opacity = phoneWeight * mockupWeight;

    assets.serviceBodyMat.opacity = serviceWeight;
    assets.serviceEdgeMat.opacity = serviceWeight * 0.7;

    rotYRef.current += dt * 0.1;
    const stage2Tilt = Math.sin(THREE.MathUtils.clamp((curP - 0.2) / 0.5, 0, 1) * Math.PI) * -0.18;

    if (phoneGroupRef.current) {
      phoneGroupRef.current.visible = phoneWeight > 0.01;
      phoneGroupRef.current.rotation.y += (rotYRef.current + tiltRef.current.y - phoneGroupRef.current.rotation.y) * Math.min(1, dt * 4);
      phoneGroupRef.current.rotation.x += (stage2Tilt + tiltRef.current.x - phoneGroupRef.current.rotation.x) * Math.min(1, dt * 4);
    }

    if (serviceGroupRef.current) {
      serviceGroupRef.current.visible = serviceWeight > 0.01;
      serviceGroupRef.current.rotation.y += (rotYRef.current + tiltRef.current.y - serviceGroupRef.current.rotation.y) * Math.min(1, dt * 4);
      serviceGroupRef.current.rotation.x += (tiltRef.current.x - serviceGroupRef.current.rotation.x) * Math.min(1, dt * 4);
    }

    const dip1 = Math.exp(-Math.pow((curP - 0.33) / 0.07, 2));
    const dip2 = Math.exp(-Math.pow((curP - 0.68) / 0.07, 2));
    const transitionDip = Math.max(dip1, dip2);

    assets.shaftMat.uniforms.uTime.value = now;
    assets.shaftMat.uniforms.uIntensity.value = 0.48 * (1 - 0.45 * transitionDip);

    if (shaftMeshRef.current) {
      const s = 1 + transitionDip * 0.22;
      shaftMeshRef.current.scale.set(s, 1, s);
      shaftMeshRef.current.position.y = THREE.MathUtils.lerp(-2.1, -1.85, serviceWeight);
      assets.dustMat.uniforms.uShaftPos.value.copy(shaftMeshRef.current.position);
    }
    assets.dustMat.uniforms.uIntensity.value = 1 - 0.35 * transitionDip;

    const attr = assets.dustGeo.getAttribute("position") as THREE.BufferAttribute;
    for (let i = 0; i < assets.DUST_COUNT; i++) {
      let y = attr.getY(i) + dt * 0.14;
      if (y > 2.1) y = -2.1;
      const x = attr.getX(i) + Math.sin(now * 0.8 + assets.dustSeed[i]) * dt * 0.06;
      attr.setXY(i, x, y);
    }
    attr.needsUpdate = true;
  });

  return (
    <>
      <OrbitRig enabled={!prefersReduced} />

      <ambientLight color="#2a1f18" intensity={0.45} />
      <spotLight color="#ffe6cc" intensity={3.2} distance={20} angle={Math.PI / 4} penumbra={0.7} decay={1.1} position={[-3.4, -2.2, 1.4]} />
      <directionalLight color="#ff6400" intensity={1.6} position={[-3.0, -1.5, -1.5]} />
      <directionalLight color="#ffc288" intensity={0.8} position={[2.5, 4.0, 2.5]} />

      <mesh
        ref={shaftMeshRef}
        geometry={assets.shaftGeo}
        material={assets.shaftMat}
        position={[-3.3, -2.1, -0.8]}
        rotation={[0.14, 0, 2.15]}
      />

      <points geometry={assets.dustGeo} material={assets.dustMat} />

      {/* Stage 1 & 2: Smartphone */}
      <group
        ref={phoneGroupRef}
        rotation={prefersReduced ? [-0.08, 0.18, 0] : [0, 0, 0]}
      >
        <mesh geometry={assets.phoneGeo} material={assets.phoneBodyMat} />
        <lineSegments geometry={assets.phoneEdgeGeo} material={assets.phoneEdgeMat} />
        <mesh geometry={assets.screenGeo} material={assets.screenBlankMat} position={[0, 0, 0.062]} />
        <mesh geometry={assets.screenGeo} material={assets.screenMockupMat} position={[0, 0, 0.064]} />
      </group>

      {/* Stage 3: Service object (two server boxes under a three-sphere cloud) */}
      <group ref={serviceGroupRef} visible={false}>
        {assets.serviceGeos.map((item, idx) => (
          <group key={idx} position={item.pos}>
            <mesh geometry={item.geo} material={assets.serviceBodyMat} />
            <lineSegments geometry={item.edgeGeo} material={assets.serviceEdgeMat} />
          </group>
        ))}
      </group>
    </>
  );
}

export function VolumetricStage() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [webglOk, setWebglOk] = useState(true);
  const [prefersReduced, setPrefersReduced] = useState(false);
  const [active, setActive] = useState(true);
  const [liveStage, setLiveStage] = useState<string>(STAGE_LABELS[0]);

  useEffect(() => {
    if (!isWebGLAvailable()) {
      setWebglOk(false);
      return;
    }
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setPrefersReduced(reduced);
    if (reduced) setLiveStage(STAGE_LABELS[1]);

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
            background: "radial-gradient(circle, rgba(255,194,136,0.14) 0%, rgba(255,100,0,0.05) 45%, rgba(14,10,7,0) 72%)",
          }}
        />
        {webglOk && (
          <div className="pointer-events-auto absolute -inset-[22%] h-[144%] w-[144%] cursor-grab active:cursor-grabbing">
            <Canvas
              dpr={[1, 1.5]}
              frameloop={active ? "always" : "demand"}
              camera={{ position: [0, 0.25, 5.4], fov: 40 }}
              gl={{ alpha: true, antialias: true, powerPreference: "high-performance" }}
              onCreated={({ gl }) => {
                gl.setClearColor(0x000000, 0);
                gl.outputColorSpace = THREE.SRGBColorSpace;
              }}
            >
              <VolumetricScene
                containerRef={containerRef}
                prefersReduced={prefersReduced}
                onStageChange={setLiveStage}
              />
            </Canvas>
          </div>
        )}
      </div>

      <span className="sr-only" aria-live="polite">
        {liveStage}
      </span>
    </div>
  );
}
