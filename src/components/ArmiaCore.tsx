"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { ShaderPass } from "three/examples/jsm/postprocessing/ShaderPass.js";
import { GammaCorrectionShader } from "three/examples/jsm/shaders/GammaCorrectionShader.js";

/**
 * Armia Core: a glowing geodesic core that stands for the engineering platform.
 * Data packets travel its edges, and six orbiting nodes stand for the six services.
 * Scrolling moves the core across the page (same choreography as the old globe)
 * and opens the orbits outward. Everything is generated in code: no external assets.
 */

const CONFIG = {
  bgColor: "#0e0a07",
  accent: "#ff6400",
  accentSoft: "#ffc288",
  glowColor: "#ff6400",
  coreRadius: 1,
  edgeOpacity: 0.3,
  packetCount: 44,
  packetSpeedMin: 0.3,
  packetSpeedMax: 0.8,
  orbitBase: 2.2,
  orbitOpen: 0.7,
  orbitSpin: 0.07,
  spin: 0.12,
  starCount: 1200,
  starSize: 1.6,
  bloomStrength: 0.4,
  bloomRadius: 0.35,
  bloomThreshold: 0.2,
  entryDuration: 1.6,
} as const;

// Short labels for the six services shown in site-data.ts (SERVICES order).
const NODE_LABELS = ["Web & Apps", "Mobile", "Dedicated Teams", "MVPs", "Cloud Ops", "Commerce"] as const;

const STOPS_X = [
  { p: 0, v: 0 },
  { p: 0.32, v: -2.6 },
  { p: 0.64, v: 2.6 },
  { p: 1, v: 0 },
];
const STOPS_Y = [
  { p: 0, v: -1.5 },
  { p: 0.32, v: 0.1 },
  { p: 0.64, v: -0.2 },
  { p: 1, v: 0.1 },
];
const STOPS_S = [
  { p: 0, v: 0.85 },
  { p: 0.32, v: 0.66 },
  { p: 0.64, v: 0.62 },
  { p: 1, v: 0.72 },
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

/**
 * Procedural textures, generated on the client so no external assets are needed.
 * - surface: warm dark material with soft banding and grain (color + bump)
 * - circuits: grid and traces that glow through the emissive channel
 * - clouds: soft blobs used as an alpha map for a drifting haze layer
 */
function createTextures() {
  const W = 1024;
  const H = 512;
  const makeCanvas = () => {
    const c = document.createElement("canvas");
    c.width = W;
    c.height = H;
    return c;
  };
  const toTexture = (c: HTMLCanvasElement) => {
    const t = new THREE.CanvasTexture(c);
    t.wrapS = THREE.RepeatWrapping;
    t.anisotropy = 4;
    return t;
  };

  const surfaceCanvas = makeCanvas();
  const sctx = surfaceCanvas.getContext("2d");
  if (sctx) {
    const img = sctx.createImageData(W, H);
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        const band = 0.5 + 0.18 * Math.sin(x * 0.011 + Math.sin(y * 0.02) * 2.1) * Math.cos(y * 0.013);
        const g = clamp(band + (Math.random() - 0.5) * 0.12, 0, 1);
        const i = (y * W + x) * 4;
        img.data[i] = 28 + g * 40;
        img.data[i + 1] = 18 + g * 22;
        img.data[i + 2] = 12 + g * 12;
        img.data[i + 3] = 255;
      }
    }
    sctx.putImageData(img, 0, 0);
  }

  const circuitCanvas = makeCanvas();
  const cctx = circuitCanvas.getContext("2d");
  if (cctx) {
    cctx.fillStyle = "#000";
    cctx.fillRect(0, 0, W, H);
    cctx.strokeStyle = "rgba(255,100,0,0.12)";
    cctx.lineWidth = 1;
    for (let x = 0; x < W; x += 64) {
      cctx.beginPath();
      cctx.moveTo(x, 0);
      cctx.lineTo(x, H);
      cctx.stroke();
    }
    for (let y = 0; y < H; y += 64) {
      cctx.beginPath();
      cctx.moveTo(0, y);
      cctx.lineTo(W, y);
      cctx.stroke();
    }
    for (let n = 0; n < 140; n++) {
      let x = Math.random() * W;
      let y = Math.random() * H;
      cctx.strokeStyle = "rgba(255,150,70,0.75)";
      cctx.lineWidth = 1.5;
      cctx.beginPath();
      cctx.moveTo(x, y);
      const steps = 3 + Math.floor(Math.random() * 4);
      for (let s = 0; s < steps; s++) {
        // Alternate horizontal and vertical moves so traces stay orthogonal
        if (s % 2 === 0) x += (Math.random() - 0.5) * 160;
        else y += (Math.random() - 0.5) * 120;
        cctx.lineTo(x, y);
      }
      cctx.stroke();
      cctx.fillStyle = "rgba(255,230,190,0.95)";
      cctx.beginPath();
      cctx.arc(x, y, 2.5, 0, Math.PI * 2);
      cctx.fill();
    }
  }

  const cloudCanvas = makeCanvas();
  const kctx = cloudCanvas.getContext("2d");
  if (kctx) {
    kctx.fillStyle = "#000";
    kctx.fillRect(0, 0, W, H);
    for (let n = 0; n < 60; n++) {
      const x = Math.random() * W;
      const y = Math.random() * H;
      const r = 40 + Math.random() * 100;
      const grad = kctx.createRadialGradient(x, y, 0, x, y, r);
      grad.addColorStop(0, "rgba(255,255,255,0.9)");
      grad.addColorStop(1, "rgba(255,255,255,0)");
      kctx.fillStyle = grad;
      kctx.fillRect(x - r, y - r, r * 2, r * 2);
    }
  }

  return {
    surface: toTexture(surfaceCanvas),
    circuits: toTexture(circuitCanvas),
    clouds: toTexture(cloudCanvas),
  };
}

export function ArmiaCore() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const labelsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const labelRoot = labelsRef.current;
    if (!canvas || !labelRoot) return;

    let rafId = 0;
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
    renderer.setPixelRatio(dpr);
    renderer.setSize(width, height);
    renderer.setClearColor(new THREE.Color(CONFIG.bgColor), 1);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 200);
    camera.position.set(0, 0, 8);

    // Lighting: warm key light from upper left, cool-orange rim from behind
    scene.add(new THREE.AmbientLight(0x3a2416, 1.2));
    const keyLight = new THREE.DirectionalLight(0xffd2a0, 2.4);
    keyLight.position.set(-4, 3, 6);
    scene.add(keyLight);
    const rimLight = new THREE.DirectionalLight(0xff6400, 1.2);
    rimLight.position.set(4, -2, -3);
    scene.add(rimLight);

    const composer = new EffectComposer(renderer);
    composer.setPixelRatio(dpr);
    composer.setSize(width, height);
    composer.addPass(new RenderPass(scene, camera));
    composer.addPass(
      new UnrealBloomPass(
        new THREE.Vector2(width, height),
        CONFIG.bloomStrength,
        CONFIG.bloomRadius,
        CONFIG.bloomThreshold
      )
    );
    composer.addPass(new ShaderPass(GammaCorrectionShader));

    // Shared pixel scale so point sizes stay consistent across screen sizes.
    const pxScale = { value: (height * dpr) / 900 };

    const accent = new THREE.Color(CONFIG.accent);
    const accentSoft = new THREE.Color(CONFIG.accentSoft);
    const R = CONFIG.coreRadius;

    const makeGlowPointMat = (color: THREE.Color, size: number, opacity: number) =>
      new THREE.ShaderMaterial({
        uniforms: {
          uColor: { value: color },
          uSize: { value: size },
          uOpacity: { value: opacity },
          uScale: pxScale,
        },
        vertexShader: `
          uniform float uSize; uniform float uScale;
          void main(){
            vec4 mv = modelViewMatrix * vec4(position, 1.0);
            gl_PointSize = max(uSize * uScale * (8.0 / max(-mv.z, 0.1)), 1.0);
            gl_Position = projectionMatrix * mv;
          }`,
        fragmentShader: `
          uniform vec3 uColor; uniform float uOpacity;
          void main(){
            vec2 p = gl_PointCoord - 0.5; float l = length(p);
            if (l > 0.5) discard;
            float c = smoothstep(0.5, 0.0, l);
            gl_FragColor = vec4(uColor * c, c * uOpacity);
          }`,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });

    const worldGroup = new THREE.Group();
    worldGroup.position.set(STOPS_X[0].v, STOPS_Y[0].v, 0);
    worldGroup.scale.setScalar(0.001);
    scene.add(worldGroup);

    // Soft glow behind the whole structure
    const glowMat = new THREE.ShaderMaterial({
      uniforms: { uGlow: { value: accent }, uIntensity: { value: 0.5 } },
      vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
      fragmentShader: `
        uniform vec3 uGlow; uniform float uIntensity; varying vec2 vUv;
        void main(){
          float d = length(vUv - 0.5) * 2.0;
          float a = pow(clamp(1.0 - d, 0.0, 1.0), 2.4);
          gl_FragColor = vec4(uGlow * a * uIntensity, a * 0.6);
        }`,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const glowMesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), glowMat);
    glowMesh.scale.setScalar(R * 4.2);
    glowMesh.position.z = -0.6;
    worldGroup.add(glowMesh);

    // ---- Core ---------------------------------------------------------
    const coreGroup = new THREE.Group();
    worldGroup.add(coreGroup);

    // Lit, textured body. It sits just inside the edges, so the back edges
    // are hidden and only the front reads as a wireframe.
    const textures = createTextures();
    coreGroup.add(
      new THREE.Mesh(
        new THREE.SphereGeometry(R * 0.97, 96, 96),
        new THREE.MeshStandardMaterial({
          map: textures.surface,
          bumpMap: textures.surface,
          bumpScale: 0.6,
          emissiveMap: textures.circuits,
          emissive: accent,
          emissiveIntensity: 1.1,
          roughness: 0.42,
          metalness: 0.55,
        })
      )
    );

    // Drifting haze layer, like the cloud shell on the old planet
    const cloudMesh = new THREE.Mesh(
      new THREE.SphereGeometry(R * 1.03, 64, 64),
      new THREE.MeshBasicMaterial({
        color: accentSoft,
        alphaMap: textures.clouds,
        transparent: true,
        opacity: 0.2,
        depthWrite: false,
      })
    );
    coreGroup.add(cloudMesh);

    // Fresnel rim shell
    coreGroup.add(
      new THREE.Mesh(
        new THREE.SphereGeometry(R * 1.02, 48, 48),
        new THREE.ShaderMaterial({
          uniforms: { uColor: { value: accent }, uPower: { value: 3.0 } },
          vertexShader: `
            varying vec3 vN; varying vec3 vV;
            void main(){
              vec4 mv = modelViewMatrix * vec4(position, 1.0);
              vN = normalize(normalMatrix * normal);
              vV = normalize(-mv.xyz);
              gl_Position = projectionMatrix * mv;
            }`,
          fragmentShader: `
            uniform vec3 uColor; uniform float uPower; varying vec3 vN; varying vec3 vV;
            void main(){
              float f = pow(1.0 - abs(dot(normalize(vN), normalize(vV))), uPower);
              gl_FragColor = vec4(uColor * f * 0.6, f);
            }`,
          transparent: true,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        })
      )
    );

    // Geodesic edges + vertices
    const icoGeo = new THREE.IcosahedronGeometry(R, 1);
    const edgeGeo = new THREE.EdgesGeometry(icoGeo);
    const segPos = edgeGeo.attributes.position.array as Float32Array; // 6 floats per segment
    const segCount = segPos.length / 6;

    coreGroup.add(
      new THREE.LineSegments(
        edgeGeo,
        new THREE.LineBasicMaterial({
          color: accent,
          transparent: true,
          opacity: CONFIG.edgeOpacity,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      )
    );

    const uniqueVerts = new Map<string, number[]>();
    for (let i = 0; i < segPos.length; i += 3) {
      const v = [segPos[i], segPos[i + 1], segPos[i + 2]];
      uniqueVerts.set(v.map((n) => n.toFixed(3)).join(","), v);
    }
    const vertArr = new Float32Array([...uniqueVerts.values()].flat());
    const vertGeo = new THREE.BufferGeometry();
    vertGeo.setAttribute("position", new THREE.BufferAttribute(vertArr, 3));
    coreGroup.add(new THREE.Points(vertGeo, makeGlowPointMat(accentSoft, 9, 0.9)));

    // Data packets traveling along random edges
    const packetPos = new Float32Array(CONFIG.packetCount * 3);
    const packetGeo = new THREE.BufferGeometry();
    packetGeo.setAttribute("position", new THREE.BufferAttribute(packetPos, 3));
    coreGroup.add(new THREE.Points(packetGeo, makeGlowPointMat(accentSoft, 16, 1)));

    const packets = Array.from({ length: CONFIG.packetCount }, () => ({
      seg: Math.floor(Math.random() * segCount),
      t: Math.random(),
      speed: lerp(CONFIG.packetSpeedMin, CONFIG.packetSpeedMax, Math.random()),
    }));

    // ---- Orbit: six service nodes on a tilted ring ---------------------
    const orbitGroup = new THREE.Group();
    orbitGroup.rotation.set(1.1, 0, 0.25);
    worldGroup.add(orbitGroup);

    const ringMat = new THREE.MeshBasicMaterial({
      color: accent,
      transparent: true,
      opacity: 0.2,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1, 0.0045, 6, 256), ringMat);
    orbitGroup.add(ring);

    const outerRingMat = ringMat.clone();
    outerRingMat.opacity = 0.08;
    const outerRing = new THREE.Mesh(new THREE.TorusGeometry(1, 0.0035, 6, 256), outerRingMat);
    outerRing.rotation.y = 1.0;
    orbitGroup.add(outerRing);

    const nodeCount = NODE_LABELS.length;
    const nodes: THREE.Object3D[] = [];
    for (let i = 0; i < nodeCount; i++) {
      const node = new THREE.Group();
      node.add(new THREE.Points(
        new THREE.BufferGeometry().setAttribute(
          "position",
          new THREE.BufferAttribute(new Float32Array([0, 0, 0]), 3)
        ),
        makeGlowPointMat(accent, 26, 1)
      ));
      orbitGroup.add(node);
      nodes.push(node);
    }

    const linkPos = new Float32Array(nodeCount * 6);
    const linkGeo = new THREE.BufferGeometry();
    linkGeo.setAttribute("position", new THREE.BufferAttribute(linkPos, 3));
    orbitGroup.add(
      new THREE.LineSegments(
        linkGeo,
        new THREE.LineBasicMaterial({
          color: accent,
          transparent: true,
          opacity: 0.22,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      )
    );

    // HTML labels, projected to the node positions each frame
    const labelEls = NODE_LABELS.map((text) => {
      const el = document.createElement("div");
      el.textContent = text;
      el.style.cssText =
        "position:absolute;left:0;top:0;white-space:nowrap;" +
        "font:600 11px/1 var(--font-inter),system-ui,sans-serif;letter-spacing:0.14em;" +
        "text-transform:uppercase;color:rgba(255,226,200,0.8);" +
        "text-shadow:0 0 12px rgba(255,100,0,0.6);will-change:transform,opacity;";
      labelRoot.appendChild(el);
      return el;
    });

    // ---- Starfield -----------------------------------------------------
    const starTime = { value: 0 };
    {
      const positions = new Float32Array(CONFIG.starCount * 3);
      const seeds = new Float32Array(CONFIG.starCount);
      const brights = new Float32Array(CONFIG.starCount);
      for (let i = 0; i < CONFIG.starCount; i++) {
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);
        const r = 90;
        positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
        positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
        positions[i * 3 + 2] = r * Math.cos(phi);
        seeds[i] = Math.random() * Math.PI * 2;
        brights[i] = 0.35 + Math.random() * 0.65;
      }
      const starGeo = new THREE.BufferGeometry();
      starGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
      starGeo.setAttribute("seed", new THREE.BufferAttribute(seeds, 1));
      starGeo.setAttribute("bright", new THREE.BufferAttribute(brights, 1));
      const starMat = new THREE.ShaderMaterial({
        uniforms: {
          uTime: starTime,
          uSize: { value: CONFIG.starSize },
          uColor: { value: new THREE.Color("#fff0e0") },
          uScale: pxScale,
        },
        vertexShader: `
          attribute float seed; attribute float bright;
          uniform float uTime; uniform float uSize; uniform float uScale;
          varying float vTw;
          void main(){
            vec4 mv = modelViewMatrix * vec4(position, 1.0);
            float tw = 0.6 + 0.4 * sin(uTime + seed);
            vTw = bright * tw;
            gl_PointSize = max(uSize * uScale * (90.0 / max(-mv.z, 1.0)), 1.0);
            gl_Position = projectionMatrix * mv;
          }`,
        fragmentShader: `
          uniform vec3 uColor; varying float vTw;
          void main(){
            vec2 p = gl_PointCoord - 0.5; float l = length(p);
            if (l > 0.5) discard;
            gl_FragColor = vec4(uColor, smoothstep(0.5, 0.0, l) * vTw);
          }`,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
      scene.add(new THREE.Points(starGeo, starMat));
    }

    // ---- Interaction state & loop --------------------------------------
    const onResize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(dpr);
      renderer.setSize(width, height);
      composer.setPixelRatio(dpr);
      composer.setSize(width, height);
      pxScale.value = (height * dpr) / 900;
    };
    window.addEventListener("resize", onResize);

    let curP = 0;
    let curX = STOPS_X[0].v;
    let curY = STOPS_Y[0].v;
    let curS = STOPS_S[0].v;
    let spin = 0;
    let orbitPhase = 0;
    let lastTime = performance.now() * 0.001;
    const entryStart = lastTime - (prefersReduced ? CONFIG.entryDuration : 0);

    const worldPos = new THREE.Vector3();
    const screenPos = new THREE.Vector3();

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const now = performance.now() * 0.001;
      const dt = prefersReduced ? 0 : Math.min(now - lastTime, 0.05);
      lastTime = now;
      starTime.value += dt;

      // Scroll-driven position and scale, same easing as the old globe
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const pTarget = clamp(window.scrollY / maxScroll, 0, 1);
      curP += (pTarget - curP) * Math.min(1, dt * 4.5 + (prefersReduced ? 1 : 0));

      const sideScale = clamp(window.innerWidth / 1200, 0.5, 1);
      const k = Math.min(1, dt * 3.2 + (prefersReduced ? 1 : 0));
      curX += (sample(STOPS_X, curP) * sideScale - curX) * k;
      curY += (sample(STOPS_Y, curP) - curY) * k;
      curS += (sample(STOPS_S, curP) - curS) * k;

      const entryT = clamp((now - entryStart) / CONFIG.entryDuration, 0, 1);
      const entry = 1 - Math.pow(1 - entryT, 3);
      worldGroup.position.set(curX, curY, 0);
      worldGroup.scale.setScalar(Math.max(curS * entry, 0.001));

      // Core rotation: idle spin plus scroll
      spin += dt * CONFIG.spin;
      coreGroup.rotation.y = spin + curP * Math.PI * 0.8;
      coreGroup.rotation.x = Math.sin(now * 0.2) * 0.12 + curP * 0.4;
      cloudMesh.rotation.y += dt * 0.05; // haze drifts slightly faster than the body

      // Orbit opens outward as you scroll
      orbitPhase += dt * CONFIG.orbitSpin;
      const orbitR = CONFIG.orbitBase + CONFIG.orbitOpen * curP;
      ring.scale.setScalar(orbitR);
      outerRing.scale.setScalar(orbitR * 1.22);

      const linkArr = linkGeo.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < nodeCount; i++) {
        const a = orbitPhase + (i / nodeCount) * Math.PI * 2;
        const x = Math.cos(a) * orbitR;
        const y = Math.sin(a) * orbitR;
        nodes[i].position.set(x, y, 0);
        linkArr.setXYZ(i * 2, 0, 0, 0);
        linkArr.setXYZ(i * 2 + 1, x, y, 0);
      }
      linkArr.needsUpdate = true;

      // Packets travel edges; when one arrives it jumps to a random edge
      const pktArr = packetGeo.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < packets.length; i++) {
        const pk = packets[i];
        pk.t += dt * pk.speed;
        if (pk.t >= 1) {
          pk.t -= 1;
          pk.seg = Math.floor(Math.random() * segCount);
        }
        const o = pk.seg * 6;
        const x = lerp(segPos[o], segPos[o + 3], pk.t);
        const y = lerp(segPos[o + 1], segPos[o + 4], pk.t);
        const z = lerp(segPos[o + 2], segPos[o + 5], pk.t);
        pktArr.setXYZ(i, x, y, z);
      }
      pktArr.needsUpdate = true;

      // Labels follow the nodes on screen; back-of-orbit labels are dimmed
      for (let i = 0; i < nodeCount; i++) {
        nodes[i].getWorldPosition(worldPos);
        screenPos.copy(worldPos).project(camera);
        const sx = (screenPos.x * 0.5 + 0.5) * width + 14;
        const sy = (-screenPos.y * 0.5 + 0.5) * height - 6;
        labelEls[i].style.transform = `translate(${sx.toFixed(1)}px, ${sy.toFixed(1)}px)`;
        labelEls[i].style.opacity = worldPos.z > -0.2 ? "1" : "0.3";
      }

      composer.render();
    };
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", onResize);
      labelEls.forEach((el) => el.remove());
      renderer.dispose();
      scene.traverse((obj) => {
        const mesh = obj as THREE.Mesh;
        mesh.geometry?.dispose();
        const mat = mesh.material as THREE.Material | THREE.Material[] | undefined;
        if (Array.isArray(mat)) mat.forEach((m) => m.dispose());
        else mat?.dispose();
      });
    };
  }, []);

  return (
    <>
      <canvas
        ref={canvasRef}
        className="fixed inset-0 z-0 block h-screen w-screen pointer-events-none"
        aria-hidden="true"
      />
      <div
        ref={labelsRef}
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
        aria-hidden="true"
      />
    </>
  );
}
