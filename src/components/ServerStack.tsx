"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { RGBELoader } from "three/examples/jsm/loaders/RGBELoader.js";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { ShaderPass } from "three/examples/jsm/postprocessing/ShaderPass.js";
import { GammaCorrectionShader } from "three/examples/jsm/shaders/GammaCorrectionShader.js";

/**
 * ServerStack: four photorealistic PBR rack-style infrastructure layers
 * mounted on four corner pillars. Tapered data pulses climb the pillars
 * and flash each layer with a secondary horizontal sweep.
 *
 * Uses Three.js 0.143.0 API with CC0 Poly Haven PBR textures & HDRI
 * (with automatic procedural fallbacks if assets fail to load).
 */

const CONFIG = {
  bgColor: "#0e0a07",
  accent: "#ff6400",
  accentSoft: "#ffc288",
  plateWidth: 3.1,
  plateDepth: 2.35,
  plateHeight: 0.24,
  layerGap: 0.72,
  pillarRadius: 0.055,
  envMapIntensity: 0.55,
  edgeOpacity: 0.32,
  pulseSpeed: 0.42,
  trailSegments: 6,
  bloomStrength: 0.5,
  bloomRadius: 0.38,
  bloomThreshold: 0.28,
} as const;

const LAYER_LABELS = [
  "24/7 Cloud & Support",
  "Data & Analytics",
  "Dedicated Teams & MVPs",
  "Web & Mobile Apps",
] as const;

const STOPS_X = [
  { p: 0, v: 0 },
  { p: 0.32, v: -2.2 },
  { p: 0.64, v: 2.2 },
  { p: 1, v: 0 },
];
const STOPS_Y = [
  { p: 0, v: -0.65 },
  { p: 0.32, v: 0.15 },
  { p: 0.64, v: -0.1 },
  { p: 1, v: 0.1 },
];
const STOPS_S = [
  { p: 0, v: 1.0 },
  { p: 0.32, v: 0.74 },
  { p: 0.64, v: 0.72 },
  { p: 1, v: 0.8 },
];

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

function createProceduralPlateTexture(): THREE.CanvasTexture {
  const size = 256;
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const ctx = c.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#1c1714";
    ctx.fillRect(0, 0, size, size);
    // Subtle brushed horizontal lines
    for (let y = 0; y < size; y += 2) {
      const shade = 24 + Math.floor(Math.random() * 14);
      ctx.fillStyle = `rgb(${shade}, ${shade - 3}, ${shade - 6})`;
      ctx.fillRect(0, y, size, 1);
    }
    ctx.strokeStyle = "rgba(255, 160, 100, 0.08)";
    ctx.lineWidth = 2;
    ctx.strokeRect(8, 8, size - 16, size - 16);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function createLedEmissiveTexture(): THREE.CanvasTexture {
  const w = 512;
  const h = 64;
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#000000";
    ctx.fillRect(0, 0, w, h);
    const cols = 32;
    const rows = 2;
    for (let r = 0; r < rows; r++) {
      for (let i = 0; i < cols; i++) {
        const rand = Math.random();
        if (rand < 0.25) continue; // unlit
        const x = 12 + i * ((w - 24) / cols);
        const y = 18 + r * 22;
        const bright = rand > 0.85 ? 1.0 : rand > 0.55 ? 0.55 : 0.22;
        const g = Math.floor(90 + bright * 110);
        const b = Math.floor(bright * 60);
        ctx.fillStyle = `rgba(255, ${g}, ${b}, ${bright * 0.9})`;
        ctx.fillRect(x, y, 7, 5);
      }
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const ctx = c.getContext("2d");
  if (ctx) {
    const grad = ctx.createRadialGradient(size / 2, size / 2, size * 0.08, size / 2, size / 2, size * 0.48);
    grad.addColorStop(0, "rgba(0, 0, 0, 0.72)");
    grad.addColorStop(0.55, "rgba(0, 0, 0, 0.35)");
    grad.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  return new THREE.CanvasTexture(c);
}

export function ServerStack() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const labelsRef = useRef<HTMLDivElement>(null);
  const [webglOk, setWebglOk] = useState(true);

  useEffect(() => {
    if (!isWebGLAvailable()) {
      console.warn("[ServerStack] WebGL is unavailable; skipping 3D hero background.");
      setWebglOk(false);
      return;
    }

    const canvas = canvasRef.current;
    const labelRoot = labelsRef.current;
    if (!canvas || !labelRoot) return;

    let rafId = 0;
    let disposed = false;
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let width = window.innerWidth;
    let height = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
    renderer.setPixelRatio(dpr);
    renderer.setSize(width, height);
    renderer.setClearColor(new THREE.Color(CONFIG.bgColor), 1);
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(CONFIG.bgColor, 0.045);

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 80);
    camera.position.set(0, 2.1, 7.6);
    camera.lookAt(0, -0.1, 0);

    // Post-processing with controlled bloom so labels & text are never washed out
    const composer = new EffectComposer(renderer);
    const renderPass = new RenderPass(scene, camera);
    const bloomPass = new UnrealBloomPass(
      new THREE.Vector2(width, height),
      CONFIG.bloomStrength,
      CONFIG.bloomRadius,
      CONFIG.bloomThreshold
    );
    const gammaPass = new ShaderPass(GammaCorrectionShader);
    composer.addPass(renderPass);
    composer.addPass(bloomPass);
    composer.addPass(gammaPass);

    // Lighting
    const ambient = new THREE.AmbientLight(0xffe4cc, 0.35);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xffd2a6, 2.1);
    keyLight.position.set(5, 8, 6);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xff6400, 1.4);
    rimLight.position.set(-6, 3, -5);
    scene.add(rimLight);

    const fillLight = new THREE.PointLight(0xff8c42, 0.9, 14);
    fillLight.position.set(0, -2.5, 4);
    scene.add(fillLight);

    // Track disposable resources
    const texturesToDispose: THREE.Texture[] = [];
    const geometriesToDispose: THREE.BufferGeometry[] = [];
    const materialsToDispose: THREE.Material[] = [];

    // Procedural fallback texture (used immediately until PBR maps load)
    const fallbackTex = createProceduralPlateTexture();
    texturesToDispose.push(fallbackTex);

    const ledEmissiveTex = createLedEmissiveTexture();
    texturesToDispose.push(ledEmissiveTex);

    const shadowTex = createContactShadowTexture();
    texturesToDispose.push(shadowTex);

    // Root group for scroll-driven transform
    const stackGroup = new THREE.Group();
    scene.add(stackGroup);

    // Soft contact shadow plane underneath the stack
    const totalHeight = (LAYER_LABELS.length - 1) * CONFIG.layerGap;
    const baseY = -totalHeight / 2;

    const shadowGeo = new THREE.PlaneGeometry(CONFIG.plateWidth * 1.9, CONFIG.plateDepth * 2.0);
    const shadowMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.75,
    });
    const shadowMesh = new THREE.Mesh(shadowGeo, shadowMat);
    shadowMesh.rotation.x = -Math.PI / 2;
    shadowMesh.position.y = baseY - 0.55;
    stackGroup.add(shadowMesh);
    geometriesToDispose.push(shadowGeo);
    materialsToDispose.push(shadowMat);

    // Shared plate material (PBR anodized dark metal)
    const plateMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#2b241f"),
      map: fallbackTex,
      roughness: 0.42,
      metalness: 0.85,
      envMapIntensity: CONFIG.envMapIntensity,
    });
    materialsToDispose.push(plateMat);

    // Shared LED strip material (front/back edge emissive accent)
    const ledBaseMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#140f0c"),
      emissive: new THREE.Color(CONFIG.accent),
      emissiveMap: ledEmissiveTex,
      emissiveIntensity: 1.05,
      roughness: 0.3,
      metalness: 0.5,
    });
    materialsToDispose.push(ledBaseMat);

    // Individual layer sweep & flash materials
    const layerSweepMats: THREE.MeshBasicMaterial[] = [];
    const layerEdgeMats: THREE.LineBasicMaterial[] = [];

    const plateGeo = new THREE.BoxGeometry(CONFIG.plateWidth, CONFIG.plateHeight, CONFIG.plateDepth);
    const edgeGeo = new THREE.EdgesGeometry(plateGeo);
    const ledStripGeo = new THREE.PlaneGeometry(CONFIG.plateWidth * 0.88, CONFIG.plateHeight * 0.58);
    const sweepGeo = new THREE.PlaneGeometry(0.45, CONFIG.plateDepth * 0.96);
    geometriesToDispose.push(plateGeo, edgeGeo, ledStripGeo, sweepGeo);

    const layerFlash = LAYER_LABELS.map(() => 0);
    const layerSweepX = LAYER_LABELS.map(() => -99);
    const layerGroups: THREE.Group[] = [];

    LAYER_LABELS.forEach((_, i) => {
      const y = baseY + i * CONFIG.layerGap;
      const g = new THREE.Group();
      g.position.y = y;

      const plate = new THREE.Mesh(plateGeo, plateMat);
      g.add(plate);

      // Subtle glowing bevel edge lines
      const edgeMat = new THREE.LineBasicMaterial({
        color: new THREE.Color(CONFIG.accentSoft),
        transparent: true,
        opacity: CONFIG.edgeOpacity,
      });
      const edges = new THREE.LineSegments(edgeGeo, edgeMat);
      g.add(edges);
      layerEdgeMats.push(edgeMat);
      materialsToDispose.push(edgeMat);

      // Front and back LED strips
      const ledFront = new THREE.Mesh(ledStripGeo, ledBaseMat);
      ledFront.position.set(0, 0, CONFIG.plateDepth / 2 + 0.004);
      g.add(ledFront);

      const ledBack = new THREE.Mesh(ledStripGeo, ledBaseMat);
      ledBack.position.set(0, 0, -CONFIG.plateDepth / 2 - 0.004);
      ledBack.rotation.y = Math.PI;
      g.add(ledBack);

      // Faint secondary horizontal pulse sweep plane on top surface
      const sweepMat = new THREE.MeshBasicMaterial({
        color: new THREE.Color(CONFIG.accentSoft),
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const sweep = new THREE.Mesh(sweepGeo, sweepMat);
      sweep.rotation.x = -Math.PI / 2;
      sweep.position.set(0, CONFIG.plateHeight / 2 + 0.008, 0);
      g.add(sweep);
      layerSweepMats.push(sweepMat);
      materialsToDispose.push(sweepMat);

      stackGroup.add(g);
      layerGroups.push(g);
    });

    // Four corner pillars
    const pillarHeight = totalHeight + 0.72;
    const pillarGeo = new THREE.CylinderGeometry(CONFIG.pillarRadius, CONFIG.pillarRadius, pillarHeight, 12);
    const pillarMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#2a221d"),
      roughness: 0.35,
      metalness: 0.9,
      envMapIntensity: CONFIG.envMapIntensity,
    });
    geometriesToDispose.push(pillarGeo);
    materialsToDispose.push(pillarMat);

    const px = CONFIG.plateWidth / 2 - 0.16;
    const pz = CONFIG.plateDepth / 2 - 0.16;
    const pillarCorners: [number, number][] = [
      [-px, -pz],
      [px, -pz],
      [-px, pz],
      [px, pz],
    ];

    pillarCorners.forEach(([x, z]) => {
      const p = new THREE.Mesh(pillarGeo, pillarMat);
      p.position.set(x, 0, z);
      stackGroup.add(p);
    });

    // Tapered light pulse trails climbing each pillar
    const pulseDotGeo = new THREE.SphereGeometry(0.052, 8, 8);
    geometriesToDispose.push(pulseDotGeo);

    type PillarPulse = {
      pillarIdx: number;
      progress: number;
      speed: number;
      lastLayer: number;
      meshes: THREE.Mesh[];
      mats: THREE.MeshBasicMaterial[];
    };

    const pulses: PillarPulse[] = pillarCorners.map((_, pillarIdx) => {
      const meshes: THREE.Mesh[] = [];
      const mats: THREE.MeshBasicMaterial[] = [];
      for (let s = 0; s < CONFIG.trailSegments; s++) {
        const t = s / (CONFIG.trailSegments - 1);
        const mat = new THREE.MeshBasicMaterial({
          color: new THREE.Color(s === 0 ? CONFIG.accentSoft : CONFIG.accent),
          transparent: true,
          opacity: lerp(0.95, 0.08, t),
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        });
        const m = new THREE.Mesh(pulseDotGeo, mat);
        const scale = lerp(1.1, 0.35, t);
        m.scale.setScalar(scale);
        stackGroup.add(m);
        meshes.push(m);
        mats.push(mat);
        materialsToDispose.push(mat);
      }
      return {
        pillarIdx,
        progress: (pillarIdx * 0.27) % 1,
        speed: CONFIG.pulseSpeed + (pillarIdx % 2) * 0.09,
        lastLayer: -1,
        meshes,
        mats,
      };
    });

    // Subtle ambient floating dust stars
    const starCount = 320;
    const starPos = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      starPos[i * 3] = (Math.random() - 0.5) * 28;
      starPos[i * 3 + 1] = (Math.random() - 0.5) * 16;
      starPos[i * 3 + 2] = -4 - Math.random() * 14;
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute("position", new THREE.BufferAttribute(starPos, 3));
    const starMat = new THREE.PointsMaterial({
      color: 0xffc288,
      size: 0.045,
      transparent: true,
      opacity: 0.35,
      depthWrite: false,
    });
    const stars = new THREE.Points(starGeo, starMat);
    scene.add(stars);
    geometriesToDispose.push(starGeo);
    materialsToDispose.push(starMat);

    // Load CC0 PBR textures from /textures/ with graceful fallback
    const texLoader = new THREE.TextureLoader();
    const applyLoadedTex = (tex: THREE.Texture, isColor = false) => {
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(1.5, 1.1);
      if (isColor) tex.encoding = THREE.sRGBEncoding;
      texturesToDispose.push(tex);
      return tex;
    };

    texLoader.load(
      "/textures/metal_plate_diff_1k.jpg",
      (tex) => {
        if (disposed) return;
        plateMat.map = applyLoadedTex(tex, true);
        plateMat.color.set("#6b5c52");
        plateMat.needsUpdate = true;
      },
      undefined,
      () => console.warn("[ServerStack] Failed to load diffuse texture; using procedural fallback.")
    );
    texLoader.load(
      "/textures/metal_plate_rough_1k.jpg",
      (tex) => {
        if (disposed) return;
        plateMat.roughnessMap = applyLoadedTex(tex);
        plateMat.roughness = 0.72;
        plateMat.needsUpdate = true;
      },
      undefined,
      () => console.warn("[ServerStack] Failed to load roughness texture; using procedural fallback.")
    );
    texLoader.load(
      "/textures/metal_plate_nor_gl_1k.jpg",
      (tex) => {
        if (disposed) return;
        plateMat.normalMap = applyLoadedTex(tex);
        plateMat.normalScale.set(0.45, 0.45);
        plateMat.needsUpdate = true;
      },
      undefined,
      () => console.warn("[ServerStack] Failed to load normal texture; using procedural fallback.")
    );

    // Load CC0 HDRI from /hdri/ with graceful fallback
    const pmrem = new THREE.PMREMGenerator(renderer);
    pmrem.compileEquirectangularShader();
    let envRT: THREE.WebGLRenderTarget | null = null;

    const rgbeLoader = new RGBELoader();
    rgbeLoader.load(
      "/hdri/studio_small_09_1k.hdr",
      (hdr) => {
        if (disposed) {
          hdr.dispose();
          return;
        }
        envRT = pmrem.fromEquirectangular(hdr);
        scene.environment = envRT.texture;
        hdr.dispose();
      },
      undefined,
      () => console.warn("[ServerStack] Failed to load HDRI environment; using direct lighting fallback.")
    );

    // Build HTML overlay labels (sentence case, dark backing, >= 4.5:1 contrast, no uppercase/tracking)
    const labelEls = LAYER_LABELS.map((text) => {
      const el = document.createElement("div");
      el.textContent = text;
      el.className =
        "pointer-events-none absolute -translate-y-1/2 rounded-md border border-[#ff8c42]/30 bg-[#0e0a07]/85 px-2.5 py-1 text-[12px] font-medium leading-tight text-[#f7ede4] shadow-md backdrop-blur-sm transition-opacity duration-150 whitespace-nowrap";
      el.style.letterSpacing = "0";
      el.style.textTransform = "none";
      labelRoot.appendChild(el);
      return el;
    });

    const onResize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
      composer.setSize(width, height);
      bloomPass.setSize(width, height);
    };
    window.addEventListener("resize", onResize);

    const tmpVec = new THREE.Vector3();
    let lastTime = performance.now();
    let blinkTimer = 0;

    const animate = (now: number) => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const scrollP = clamp(window.scrollY / maxScroll, 0, 1);

      // Mobile / narrow viewport framing
      const isNarrow = width < 768;
      const targetX = isNarrow ? 0 : sample(STOPS_X, scrollP);
      const targetY = isNarrow ? -0.95 : sample(STOPS_Y, scrollP);
      const targetS = (isNarrow ? 0.62 : 1.0) * sample(STOPS_S, scrollP);

      stackGroup.position.x = lerp(stackGroup.position.x, targetX, 0.08);
      stackGroup.position.y = lerp(stackGroup.position.y, targetY, 0.08);
      stackGroup.scale.setScalar(lerp(stackGroup.scale.x, targetS, 0.08));

      if (!prefersReduced) {
        stackGroup.rotation.y += dt * 0.14;
      } else {
        stackGroup.rotation.y = 0.58;
      }

      // Subtle LED intensity flicker
      blinkTimer += dt;
      if (!prefersReduced && blinkTimer > 0.28) {
        blinkTimer = 0;
        ledBaseMat.emissiveIntensity = 0.92 + Math.random() * 0.24;
      }

      // Update tapered pillar pulses
      const yBottom = baseY - 0.3;
      const yTop = baseY + totalHeight + 0.3;

      pulses.forEach((p) => {
        if (!prefersReduced) {
          p.progress = (p.progress + dt * p.speed) % 1;
        }
        const [cx, cz] = pillarCorners[p.pillarIdx];
        const headY = lerp(yBottom, yTop, p.progress);

        // Trigger layer flash & sweep on arrival
        const layerIdx = Math.round((headY - baseY) / CONFIG.layerGap);
        if (!prefersReduced && layerIdx >= 0 && layerIdx < LAYER_LABELS.length && layerIdx !== p.lastLayer) {
          const dist = Math.abs(headY - (baseY + layerIdx * CONFIG.layerGap));
          if (dist < 0.09) {
            p.lastLayer = layerIdx;
            layerFlash[layerIdx] = 1.0;
            layerSweepX[layerIdx] = -CONFIG.plateWidth / 2;
          }
        }

        for (let s = 0; s < CONFIG.trailSegments; s++) {
          const segP = clamp(p.progress - s * 0.022, 0, 1);
          p.meshes[s].position.set(cx, lerp(yBottom, yTop, segP), cz);
        }
      });

      // Decay layer flashes & horizontal sweeps
      for (let i = 0; i < LAYER_LABELS.length; i++) {
        layerFlash[i] = Math.max(0, layerFlash[i] - dt * 1.9);
        layerEdgeMats[i].opacity = CONFIG.edgeOpacity + layerFlash[i] * 0.45;

        if (layerSweepX[i] < CONFIG.plateWidth / 2 + 0.3) {
          layerSweepX[i] += dt * 3.8;
          layerSweepMats[i].opacity = 0.22 * (1 - Math.abs(layerSweepX[i]) / (CONFIG.plateWidth / 2 + 0.35));
          const sweepMesh = layerGroups[i].children[4];
          if (sweepMesh) sweepMesh.position.x = layerSweepX[i];
        } else {
          layerSweepMats[i].opacity = 0;
        }
      }

      composer.render();

      // Update HTML label positions (anchored to outer right/left side, avoiding hero buttons)
      const labelPad = isNarrow ? 10 : 18;
      labelEls.forEach((el, i) => {
        const yLocal = baseY + i * CONFIG.layerGap;
        const side = i % 2 === 0 ? 1 : -1;
        tmpVec.set(side * (CONFIG.plateWidth / 2 + 0.22), yLocal, 0);
        tmpVec.applyMatrix4(stackGroup.matrixWorld);

        const isBack = tmpVec.z < stackGroup.position.z - 0.15;
        tmpVec.project(camera);

        if (tmpVec.z > 1) {
          el.style.opacity = "0";
          return;
        }

        const sx = (tmpVec.x * 0.5 + 0.5) * width;
        const sy = (-tmpVec.y * 0.5 + 0.5) * height;

        // Clamp into safe viewport area
        const elW = el.offsetWidth || 150;
        const clampedX = clamp(sx, labelPad, width - elW - labelPad);
        const clampedY = clamp(sy, 72, height - 48);

        el.style.left = `${clampedX}px`;
        el.style.top = `${clampedY}px`;
        // Back-side labels dim but stay legible (>= 0.45)
        el.style.opacity = isBack ? "0.52" : "0.96";
      });
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", onResize);
      labelEls.forEach((el) => el.remove());

      geometriesToDispose.forEach((g) => g.dispose());
      materialsToDispose.forEach((m) => m.dispose());
      texturesToDispose.forEach((t) => t.dispose());
      if (envRT) envRT.dispose();
      pmrem.dispose();
      composer.renderTarget1.dispose();
      composer.renderTarget2.dispose();
      renderer.dispose();
    };
  }, []);

  if (!webglOk) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
      <canvas ref={canvasRef} className="block h-full w-full" />
      <div ref={labelsRef} className="absolute inset-0 overflow-hidden" />
    </div>
  );
}
