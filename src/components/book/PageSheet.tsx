'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { ThreeEvent, useFrame } from '@react-three/fiber';
import { FEATURES } from '@/config/features';
import { inkStore } from '@/lib/inkStore';
import {
  getLeftStackZ,
  getRightStackZ,
  PAGE_HEIGHT,
  PAGE_WIDTH,
} from './BookConstants';
import type { PenTarget } from './DeskProps';

// Pre-allocated scratch vector to avoid allocations during pointer events
const _scratchLocalPoint = new THREE.Vector3();

interface PageSheetProps {
  sheetIndex: number; // 0..6
  isFlipped: boolean;
  isOpen: boolean;
  isTopRight: boolean;
  isTopLeft: boolean;
  reducedMotion?: boolean;
  writingMode?: boolean;
  penTargetRef?: React.MutableRefObject<PenTarget | null>;
  onStrokeDrawStart?: (pageKey: string) => void;
  onStrokeDrawEnd?: () => void;
  frontTexture: THREE.Texture;
  backTexture: THREE.Texture;
  onFlipForward: () => void;
  onFlipBackward: () => void;
  onFlipSettlingChange?: (sheetIndex: number, isSettling: boolean) => void;
}

export const PageSheet: React.FC<PageSheetProps> = ({
  sheetIndex,
  isFlipped,
  isOpen,
  isTopRight,
  isTopLeft,
  reducedMotion = false,
  writingMode = false,
  penTargetRef,
  onStrokeDrawStart,
  onStrokeDrawEnd,
  frontTexture,
  backTexture,
  onFlipForward,
  onFlipBackward,
  onFlipSettlingChange,
}) => {
  const groupRef = useRef<THREE.Group>(null);
  const progressRef = useRef(isFlipped ? 1 : 0);
  const hoverCurlRef = useRef(0);
  const lastDeformedProgressRef = useRef(-1);
  const lastDeformedCurlRef = useRef(-1);
  const isSettlingRef = useRef(false);
  const dragStartXRef = useRef<number | null>(null);
  const isEdgeHoveredRef = useRef(false);
  const drawingFaceRef = useRef<'front' | 'back' | null>(null);
  const [, setInkRevision] = useState(0);

  const frontPageKey = `${sheetIndex}-right`;
  const backPageKey = `${sheetIndex + 1}-left`;

  // Subscribe only when interactivePen is enabled so disabled mode has zero overhead
  useEffect(() => {
    if (!FEATURES.interactivePen) return;
    return inkStore.subscribe(() => setInkRevision((r) => r + 1));
  }, []);

  const showFrontInk =
    FEATURES.interactivePen &&
    ((writingMode && isOpen && isTopRight) ||
      inkStore.hasStrokesOnPage(frontPageKey));
  const showBackInk =
    FEATURES.interactivePen &&
    ((writingMode && isOpen && isTopLeft) ||
      inkStore.hasStrokesOnPage(backPageKey));

  const frontInkTex = showFrontInk
    ? inkStore.getOrCreateTexture(frontPageKey)
    : null;
  const backInkTex = showBackInk
    ? inkStore.getOrCreateTexture(backPageKey)
    : null;

  // Front geometry translated (+PAGE_WIDTH/2, 0, 0); back geometry translated (-PAGE_WIDTH/2, 0, 0)
  // and rotated Math.PI on Y so both faces share exact spine-pivoted bounds without mirroring text.
  const { frontGeo, backGeo } = useMemo(() => {
    const fGeo = new THREE.PlaneGeometry(PAGE_WIDTH, PAGE_HEIGHT, 32, 16);
    fGeo.translate(PAGE_WIDTH / 2, 0, 0);

    const bGeo = new THREE.PlaneGeometry(PAGE_WIDTH, PAGE_HEIGHT, 32, 16);
    bGeo.translate(-PAGE_WIDTH / 2, 0, 0);

    return { frontGeo: fGeo, backGeo: bGeo };
  }, []);

  useEffect(() => {
    return () => {
      frontGeo.dispose();
      backGeo.dispose();
    };
  }, [frontGeo, backGeo]);

  const applyBend = (
    geo: THREE.PlaneGeometry,
    progress: number,
    hoverCurl: number,
    invertZ: boolean
  ) => {
    const pos = geo.attributes.position as THREE.BufferAttribute;
    const count = pos.count;
    const flipArc = Math.sin(progress * Math.PI) * 0.38;
    const sign = invertZ ? -1 : 1;

    for (let i = 0; i < count; i++) {
      const x = pos.getX(i);
      const normalizedX = Math.abs(x) / PAGE_WIDTH; // 0 at spine -> 1 at outer fore-edge
      const curl = Math.sin(normalizedX * Math.PI) * flipArc;
      const edgeLift = Math.pow(normalizedX, 2.2) * hoverCurl;
      pos.setZ(i, sign * (curl + edgeLift));
    }

    pos.needsUpdate = true;
    geo.computeVertexNormals();
  };

  useFrame((_, delta) => {
    if (!groupRef.current) return;
    const dt = Math.min(delta, 0.05);

    const targetProgress = isFlipped ? 1 : 0;
    if (reducedMotion) {
      progressRef.current = targetProgress;
    } else {
      progressRef.current = THREE.MathUtils.damp(
        progressRef.current,
        targetProgress,
        6.4,
        dt
      );
      if (Math.abs(progressRef.current - targetProgress) < 0.001) {
        progressRef.current = targetProgress;
      }
    }

    const settling = Math.abs(progressRef.current - targetProgress) > 0.015;
    if (settling !== isSettlingRef.current) {
      isSettlingRef.current = settling;
      onFlipSettlingChange?.(sheetIndex, settling);
    }

    const targetHoverCurl =
      isOpen && isEdgeHoveredRef.current && !settling ? 0.055 : 0;
    hoverCurlRef.current = THREE.MathUtils.damp(
      hoverCurlRef.current,
      targetHoverCurl,
      10,
      dt
    );
    if (Math.abs(hoverCurlRef.current - targetHoverCurl) < 0.0005) {
      hoverCurlRef.current = targetHoverCurl;
    }

    const p = progressRef.current;
    groupRef.current.rotation.y = -p * Math.PI;

    const rightZ = getRightStackZ(sheetIndex);
    const leftZ = getLeftStackZ(sheetIndex);
    const arcLift = Math.sin(p * Math.PI) * 0.065;
    groupRef.current.position.z = THREE.MathUtils.lerp(rightZ, leftZ, p) + arcLift;

    if (
      Math.abs(p - lastDeformedProgressRef.current) > 0.0004 ||
      Math.abs(hoverCurlRef.current - lastDeformedCurlRef.current) > 0.0004
    ) {
      applyBend(frontGeo, p, hoverCurlRef.current, false);
      applyBend(backGeo, p, hoverCurlRef.current, true);
      lastDeformedProgressRef.current = p;
      lastDeformedCurlRef.current = hoverCurlRef.current;
    }
  });

  const isInteractiveFace = isOpen && (isTopRight || isTopLeft);

  useEffect(() => {
    if (!FEATURES.interactivePen || !writingMode) {
      drawingFaceRef.current = null;
      return;
    }
    const handleWindowUp = () => {
      if (drawingFaceRef.current) {
        drawingFaceRef.current = null;
        if (penTargetRef?.current) {
          penTargetRef.current.pressing = false;
        }
        onStrokeDrawEnd?.();
      }
    };
    window.addEventListener('pointerup', handleWindowUp);
    window.addEventListener('pointercancel', handleWindowUp);
    return () => {
      window.removeEventListener('pointerup', handleWindowUp);
      window.removeEventListener('pointercancel', handleWindowUp);
    };
  }, [writingMode, penTargetRef, onStrokeDrawEnd]);

  const handleFacePointerDown =
    (face: 'front' | 'back') => (e: ThreeEvent<PointerEvent>) => {
      if (!isInteractiveFace) return;
      if (FEATURES.interactivePen && writingMode) {
        const canDrawOnFace =
          (face === 'front' && isTopRight && !isFlipped) ||
          (face === 'back' && isTopLeft && isFlipped);
        if (!canDrawOnFace || !e.uv) return;
        e.stopPropagation();
        const pageKey = face === 'front' ? frontPageKey : backPageKey;
        drawingFaceRef.current = face;
        if (penTargetRef) {
          penTargetRef.current = {
            x: e.point.x,
            y: e.point.y,
            z: e.point.z,
            pressing: true,
          };
        }
        onStrokeDrawStart?.(pageKey);
        inkStore.beginStroke(pageKey, e.uv.x, e.uv.y);
        return;
      }
      e.stopPropagation();
      dragStartXRef.current = e.clientX;
    };

  const handleFacePointerUp =
    (face: 'front' | 'back') => (e: ThreeEvent<PointerEvent>) => {
      if (!isInteractiveFace) return;
      if (FEATURES.interactivePen && writingMode) {
        if (drawingFaceRef.current === face) {
          e.stopPropagation();
          drawingFaceRef.current = null;
          if (penTargetRef?.current) {
            penTargetRef.current.pressing = false;
          }
          onStrokeDrawEnd?.();
        }
        return;
      }
      e.stopPropagation();

      const startX = dragStartXRef.current;
      dragStartXRef.current = null;
      const dx = startX !== null ? e.clientX - startX : 0;

      if (isTopRight && !isFlipped) {
        if (dx <= 12) {
          onFlipForward();
        }
      } else if (isTopLeft && isFlipped) {
        if (dx >= -12) {
          onFlipBackward();
        }
      }
    };

  const handleFacePointerMove =
    (face: 'front' | 'back') => (e: ThreeEvent<PointerEvent>) => {
      if (!isInteractiveFace) return;
      if (FEATURES.interactivePen && writingMode) {
        if (penTargetRef) {
          penTargetRef.current = {
            x: e.point.x,
            y: e.point.y,
            z: e.point.z,
            pressing: drawingFaceRef.current === face,
          };
        }
        if (drawingFaceRef.current === face && e.uv) {
          e.stopPropagation();
          const pageKey = face === 'front' ? frontPageKey : backPageKey;
          inkStore.appendPoint(pageKey, e.uv.x, e.uv.y);
        }
        return;
      }
      if (groupRef.current) {
        _scratchLocalPoint.copy(e.point);
        groupRef.current.worldToLocal(_scratchLocalPoint);
        isEdgeHoveredRef.current = _scratchLocalPoint.x > PAGE_WIDTH * 0.62;
      }
      document.body.style.cursor = 'pointer';
    };

  const handlePointerOut = () => {
    isEdgeHoveredRef.current = false;
    dragStartXRef.current = null;
    if (!(FEATURES.interactivePen && writingMode)) {
      document.body.style.cursor = 'auto';
    }
  };

  return (
    <group ref={groupRef} position={[0, 0, getRightStackZ(sheetIndex)]}>
      {/* Front Mesh: frustumCulled={false} prevents culling after vertex deformation */}
      <mesh
        geometry={frontGeo}
        position={[0, 0, 0.0015]}
        rotation={[0, 0, 0]}
        frustumCulled={false}
        castShadow
        receiveShadow
        onPointerDown={handleFacePointerDown('front')}
        onPointerUp={handleFacePointerUp('front')}
        onPointerMove={handleFacePointerMove('front')}
        onPointerOut={handlePointerOut}
      >
        <meshStandardMaterial
          map={frontTexture}
          side={THREE.FrontSide}
          roughness={0.92}
          metalness={0.0}
        />
      </mesh>

      {/* Transparent Ink Overlay on Front Face (curls identically with frontGeo) */}
      {frontInkTex && (
        <mesh
          geometry={frontGeo}
          position={[0, 0, 0.0023]}
          rotation={[0, 0, 0]}
          frustumCulled={false}
        >
          <meshBasicMaterial
            map={frontInkTex}
            transparent
            depthWrite={false}
            polygonOffset
            polygonOffsetFactor={-1}
            side={THREE.FrontSide}
          />
        </mesh>
      )}

      {/* Back Mesh: rotated Math.PI on Y, positioned -0.0015, frustumCulled={false} */}
      <mesh
        geometry={backGeo}
        position={[0, 0, -0.0015]}
        rotation={[0, Math.PI, 0]}
        frustumCulled={false}
        castShadow
        receiveShadow
        onPointerDown={handleFacePointerDown('back')}
        onPointerUp={handleFacePointerUp('back')}
        onPointerMove={handleFacePointerMove('back')}
        onPointerOut={handlePointerOut}
      >
        <meshStandardMaterial
          map={backTexture}
          side={THREE.FrontSide}
          roughness={0.92}
          metalness={0.0}
        />
      </mesh>

      {/* Transparent Ink Overlay on Back Face (curls identically with backGeo) */}
      {backInkTex && (
        <mesh
          geometry={backGeo}
          position={[0, 0, -0.0023]}
          rotation={[0, Math.PI, 0]}
          frustumCulled={false}
        >
          <meshBasicMaterial
            map={backInkTex}
            transparent
            depthWrite={false}
            polygonOffset
            polygonOffsetFactor={-1}
            side={THREE.FrontSide}
          />
        </mesh>
      )}
    </group>
  );
};
