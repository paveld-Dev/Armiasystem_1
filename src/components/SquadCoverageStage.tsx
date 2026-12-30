'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

type SquadGridProps = {
  cols?: number;
  rows?: number;
  prefersReduced?: boolean;
};

const ORANGE_INDICES = new Set([1, 2, 4, 6, 8, 9, 11, 14, 15, 17, 19, 21, 22, 23]);

function SquadInstancedGrid({ cols = 12, rows = 4, prefersReduced = false }: SquadGridProps) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const count = cols * rows;
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const color = useMemo(() => new THREE.Color(), []);

  const baseColors = useMemo(() => {
    return Array.from({ length: count }, (_, i) =>
      ORANGE_INDICES.has(i % 24) ? '#ff6b00' : '#2a221d'
    );
  }, [count]);

  useEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;

    baseColors.forEach((hex, i) => {
      color.set(hex);
      mesh.setColorAt(i, color);
    });
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [baseColors, color]);

  useFrame((state) => {
    const mesh = meshRef.current;
    if (!mesh) return;

    const t = prefersReduced ? 0 : state.clock.elapsedTime;
    const spacingX = 0.34;
    const spacingY = 0.34;
    const offsetX = ((cols - 1) * spacingX) / 2;
    const offsetY = ((rows - 1) * spacingY) / 2;

    for (let i = 0; i < count; i++) {
      const col = i % cols;
      const row = Math.floor(i / cols);

      const isAccent = ORANGE_INDICES.has(i % 24);
      const isHovered = !prefersReduced && hoveredIndex === i;

      const wave = prefersReduced ? 0 : Math.sin(t * 1.8 + col * 0.45 - row * 0.35) * 0.06;
      const targetZ = (isAccent ? 0.16 : 0.04) + wave + (isHovered ? 0.28 : 0);
      const targetScaleZ = (isAccent ? 1.8 : 1.0) + (isHovered ? 1.4 : 0);

      dummy.position.set(col * spacingX - offsetX, offsetY - row * spacingY, targetZ);
      dummy.rotation.set(isHovered ? -0.18 : 0, isHovered ? 0.18 : 0, 0);
      dummy.scale.set(0.84, 0.84, targetScaleZ);
      dummy.updateMatrix();

      mesh.setMatrixAt(i, dummy.matrix);
    }

    mesh.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh
      ref={meshRef}
      args={[undefined, undefined, count]}
      onPointerMove={(e) => {
        e.stopPropagation();
        if (typeof e.instanceId === 'number') setHoveredIndex(e.instanceId);
      }}
      onPointerOut={() => setHoveredIndex(null)}
    >
      <boxGeometry args={[0.28, 0.28, 0.18]} />
      <meshStandardMaterial
        roughness={0.35}
        metalness={0.65}
        emissive="#ff6b00"
        emissiveIntensity={0.22}
      />
    </instancedMesh>
  );
}

export function SquadCoverageStage({ className = '' }: { className?: string }) {
  const [prefersReduced, setPrefersReduced] = useState(false);

  useEffect(() => {
    setPrefersReduced(window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }, []);

  return (
    <div className={`relative h-[108px] w-full ${className}`}>
      <Canvas
        dpr={[1, 1.5]}
        frameloop={prefersReduced ? 'demand' : 'always'}
        camera={{ position: [0, -0.35, 3.3], fov: 42 }}
        gl={{ antialias: true, alpha: true }}
      >
        <ambientLight intensity={0.55} />
        <directionalLight position={[2, 3, 4]} intensity={1.8} color="#fff2e6" />
        <pointLight position={[-2, -1, 2.5]} intensity={3.2} color="#ff6b00" />
        <SquadInstancedGrid cols={12} rows={4} prefersReduced={prefersReduced} />
      </Canvas>
    </div>
  );
}
