'use client';

import React, { useRef, useState } from 'react';
import * as THREE from 'three';
import { Html } from '@react-three/drei';
import { ThreeEvent, useFrame } from '@react-three/fiber';
import { FEATURES } from '@/config/features';

export interface PenTarget {
  x: number;
  y: number;
  z: number;
  pressing: boolean;
}

interface DeskPropsProps {
  writingMode?: boolean;
  isBookOpen?: boolean;
  reducedMotion?: boolean;
  penTargetRef?: React.MutableRefObject<PenTarget | null>;
  onOpenBook?: () => void;
  onPickUpPen?: () => void;
}

const REST_POS = { x: 3.92, y: -0.175, z: 0.6 };
const REST_ROT = { x: 0, y: -0.34, z: 0 };

// Stable module-level tuples so React re-renders never reset imperative useFrame transforms
const INITIAL_POS: [number, number, number] = [REST_POS.x, REST_POS.y, REST_POS.z];
const INITIAL_ROT: [number, number, number] = [REST_ROT.x, REST_ROT.y, REST_ROT.z];

// Writing pose angles (nib tilted down ~39deg toward the paper, angled naturally)
const WRITE_ROT = { x: -0.68, y: 0.42, z: 0.12 };
const NIB_OFFSET = { x: -0.45, y: 0.96, z: -0.98 };
const NOOP_RAYCAST = () => null;

export const DeskProps: React.FC<DeskPropsProps> = ({
  writingMode = false,
  isBookOpen = false,
  reducedMotion = false,
  penTargetRef,
  onOpenBook,
  onPickUpPen,
}) => {
  const penGroupRef = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);

  const penEnabled = FEATURES.interactivePen;

  useFrame((_, delta) => {
    if (!penEnabled || !penGroupRef.current) return;
    const dt = Math.min(delta, 0.05);

    let targetX = REST_POS.x;
    let targetY = hovered && !writingMode ? REST_POS.y + 0.04 : REST_POS.y;
    let targetZ = REST_POS.z;

    let targetRx = REST_ROT.x;
    let targetRy = REST_ROT.y;
    let targetRz = REST_ROT.z;

    if (writingMode) {
      const pt = penTargetRef?.current;
      if (pt) {
        targetX = pt.x + NIB_OFFSET.x;
        targetY = pt.y + NIB_OFFSET.y - (pt.pressing ? 0.045 : 0);
        targetZ = pt.z + NIB_OFFSET.z;
      } else {
        targetX = 1.45 + NIB_OFFSET.x;
        targetY = 0.35 + NIB_OFFSET.y;
        targetZ = 0.25 + NIB_OFFSET.z;
      }
      targetRx = WRITE_ROT.x;
      targetRy = WRITE_ROT.y;
      targetRz = WRITE_ROT.z;
    }

    const g = penGroupRef.current;
    if (reducedMotion) {
      g.position.set(targetX, targetY, targetZ);
      g.rotation.set(targetRx, targetRy, targetRz);
      return;
    }

    const speed = writingMode ? 12 : 7;
    if (
      Math.abs(g.position.x - targetX) > 0.0005 ||
      Math.abs(g.position.y - targetY) > 0.0005 ||
      Math.abs(g.position.z - targetZ) > 0.0005 ||
      Math.abs(g.rotation.x - targetRx) > 0.0005 ||
      Math.abs(g.rotation.y - targetRy) > 0.0005 ||
      Math.abs(g.rotation.z - targetRz) > 0.0005
    ) {
      g.position.x = THREE.MathUtils.damp(g.position.x, targetX, speed, dt);
      g.position.y = THREE.MathUtils.damp(g.position.y, targetY, speed, dt);
      g.position.z = THREE.MathUtils.damp(g.position.z, targetZ, speed, dt);
      g.rotation.x = THREE.MathUtils.damp(g.rotation.x, targetRx, speed, dt);
      g.rotation.y = THREE.MathUtils.damp(g.rotation.y, targetRy, speed, dt);
      g.rotation.z = THREE.MathUtils.damp(g.rotation.z, targetRz, speed, dt);
    }
  });

  const handlePointerOver = penEnabled
    ? (e: ThreeEvent<PointerEvent>) => {
        if (writingMode) return;
        e.stopPropagation();
        setHovered(true);
        document.body.style.cursor = 'pointer';
      }
    : undefined;

  const handlePointerOut = penEnabled
    ? () => {
        if (writingMode) return;
        setHovered(false);
        document.body.style.cursor = 'auto';
      }
    : undefined;

  const handleClick = penEnabled
    ? (e: ThreeEvent<MouseEvent>) => {
        if (writingMode) return;
        e.stopPropagation();
        setHovered(false);
        if (!isBookOpen) {
          onOpenBook?.();
        }
        onPickUpPen?.();
      }
    : undefined;

  const brassEmissive = penEnabled && hovered && !writingMode ? '#5C4314' : '#000000';
  const brassEmissiveIntensity = penEnabled && hovered && !writingMode ? 0.65 : 0;
  const subMeshRaycast = penEnabled ? NOOP_RAYCAST : undefined;

  return (
    <group
      ref={penGroupRef}
      position={INITIAL_POS}
      rotation={INITIAL_ROT}
    >
      {/* Unified invisible hit-collider around the pen so hovering/clicking never flickers between sub-meshes */}
      {penEnabled && !writingMode && (
        <mesh
          position={[0, 0.02, 0.22]}
          rotation={[Math.PI / 2, 0, 0]}
          onPointerOver={handlePointerOver}
          onPointerOut={handlePointerOut}
          onClick={handleClick}
        >
          <cylinderGeometry args={[0.2, 0.2, 2.55, 12]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>
      )}

      {/* Contextual hover label when pen is idle */}
      {penEnabled && hovered && !writingMode && (
        <Html position={[0, 0.34, 0.15]} center zIndexRange={[30, 0]}>
          <div className="pointer-events-none whitespace-nowrap px-2.5 py-1 bg-[#1E1C1A] text-[#FAF7F0] font-mono text-[9.5px] tracking-[0.2em] uppercase shadow-md border border-[#C5A059]/50">
            PICK UP PEN
          </div>
        </Html>
      )}

      {/* Main dark espresso-black barrel */}
      <mesh rotation={[Math.PI / 2, 0, 0]} castShadow receiveShadow raycast={subMeshRaycast}>
        <cylinderGeometry args={[0.052, 0.044, 1.95, 24]} />
        <meshStandardMaterial
          color="#161616"
          roughness={0.34}
          metalness={0.22}
          emissive={brassEmissive}
          emissiveIntensity={brassEmissiveIntensity * 0.35}
        />
      </mesh>

      {/* Brushed brass cap band */}
      <mesh position={[0, 0, -0.18]} rotation={[Math.PI / 2, 0, 0]} castShadow raycast={subMeshRaycast}>
        <cylinderGeometry args={[0.055, 0.055, 0.07, 24]} />
        <meshStandardMaterial
          color="#C5A059"
          roughness={0.28}
          metalness={0.86}
          emissive={brassEmissive}
          emissiveIntensity={brassEmissiveIntensity}
        />
      </mesh>

      {/* Brushed brass finial ring */}
      <mesh position={[0, 0, -0.96]} rotation={[Math.PI / 2, 0, 0]} castShadow raycast={subMeshRaycast}>
        <cylinderGeometry args={[0.046, 0.036, 0.09, 24]} />
        <meshStandardMaterial
          color="#C5A059"
          roughness={0.28}
          metalness={0.86}
          emissive={brassEmissive}
          emissiveIntensity={brassEmissiveIntensity}
        />
      </mesh>

      {/* Brass pocket clip */}
      <mesh position={[0.055, 0.012, -0.52]} castShadow raycast={subMeshRaycast}>
        <boxGeometry args={[0.014, 0.024, 0.68]} />
        <meshStandardMaterial
          color="#C5A059"
          roughness={0.26}
          metalness={0.88}
          emissive={brassEmissive}
          emissiveIntensity={brassEmissiveIntensity}
        />
      </mesh>

      {/* Tapered grip & fine gold nib */}
      <mesh position={[0, 0, 1.12]} rotation={[Math.PI / 2, 0, 0]} castShadow raycast={subMeshRaycast}>
        <cylinderGeometry args={[0.044, 0.018, 0.3, 20]} />
        <meshStandardMaterial
          color="#1A1A1A"
          roughness={0.4}
          metalness={0.25}
        />
      </mesh>
      <mesh position={[0, 0, 1.35]} rotation={[Math.PI / 2, 0, 0]} castShadow raycast={subMeshRaycast}>
        <coneGeometry args={[0.018, 0.18, 16]} />
        <meshStandardMaterial
          color="#D1AE6A"
          roughness={0.22}
          metalness={0.92}
          emissive={brassEmissive}
          emissiveIntensity={brassEmissiveIntensity}
        />
      </mesh>
    </group>
  );
};
