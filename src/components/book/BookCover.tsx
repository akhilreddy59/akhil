'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { ThreeEvent, useFrame } from '@react-three/fiber';
import { BOOK_COVER } from '@/data/portfolioData';
import { FEATURES } from '@/config/features';
import { inkStore } from '@/lib/inkStore';
import {
  renderCoverTextures,
  renderPageBlockEdgeTextures,
} from '@/lib/renderPageTexture';
import {
  BACK_COVER_TOP_Z,
  BACK_COVER_Z,
  BLOCK_DEPTH,
  COVER_HEIGHT,
  COVER_THICKNESS,
  COVER_WIDTH,
  FRONT_COVER_LOCAL_Z,
  FRONT_COVER_PIVOT_Z,
  getLeftStackZ,
  getRightStackZ,
  HINGE_GROOVE_WIDTH,
  LEFT_ENDPAPER_LOCAL_Z,
  PAGE_HEIGHT,
  PAGE_WIDTH,
} from './BookConstants';

import type { PenTarget } from './DeskProps';

interface BookCoverProps {
  isOpen: boolean;
  currentSpread: number;
  totalSpreads: number;
  writingMode?: boolean;
  penTargetRef?: React.MutableRefObject<PenTarget | null>;
  onStrokeDrawStart?: (pageKey: string) => void;
  onStrokeDrawEnd?: () => void;
  frontFlyleafTexture: THREE.Texture | null;
  onOpenBook: () => void;
  onBookmarkClick: () => void;
  onCoverSettledChange?: (settledOpen: boolean) => void;
}

export const BookCover: React.FC<BookCoverProps> = ({
  isOpen,
  currentSpread,
  totalSpreads,
  writingMode = false,
  penTargetRef,
  onStrokeDrawStart,
  onStrokeDrawEnd,
  frontFlyleafTexture,
  onOpenBook,
  onBookmarkClick,
  onCoverSettledChange,
}) => {
  const frontPivotRef = useRef<THREE.Group>(null);
  const spineGroupRef = useRef<THREE.Group>(null);
  const leftBlockRef = useRef<THREE.Mesh>(null);
  const rightBlockRef = useRef<THREE.Mesh>(null);

  const [hovered, setHovered] = useState(false);
  const coverRotRef = useRef(0);
  const lastSettledOpenRef = useRef(false);
  const drawingEndpaperRef = useRef(false);
  const [, setInkRevision] = useState(0);

  const endpaperKey = '0-left';

  useEffect(() => {
    if (!FEATURES.interactivePen) return;
    return inkStore.subscribe(() => setInkRevision((r) => r + 1));
  }, []);

  useEffect(() => {
    if (!FEATURES.interactivePen || !writingMode) {
      drawingEndpaperRef.current = false;
      return;
    }
    const handleUp = () => {
      if (drawingEndpaperRef.current) {
        drawingEndpaperRef.current = false;
        if (penTargetRef?.current) {
          penTargetRef.current.pressing = false;
        }
        onStrokeDrawEnd?.();
      }
    };
    window.addEventListener('pointerup', handleUp);
    window.addEventListener('pointercancel', handleUp);
    return () => {
      window.removeEventListener('pointerup', handleUp);
      window.removeEventListener('pointercancel', handleUp);
    };
  }, [writingMode, penTargetRef, onStrokeDrawEnd]);

  const showEndpaperInk =
    FEATURES.interactivePen &&
    ((writingMode && isOpen && currentSpread === 0) ||
      inkStore.hasStrokesOnPage(endpaperKey));
  const endpaperInkTex = showEndpaperInk
    ? inkStore.getOrCreateTexture(endpaperKey)
    : null;

  const { colorMap, bumpMap } = useMemo(() => renderCoverTextures(BOOK_COVER), []);
  const edgeTex = useMemo(() => renderPageBlockEdgeTextures(), []);

  const pageBlockMaterials = useMemo(() => {
    const foreMat = new THREE.MeshStandardMaterial({
      map: edgeTex.foreColor,
      bumpMap: edgeTex.foreBump,
      bumpScale: 0.008,
      color: '#FAF7F0',
      roughness: 0.92,
      metalness: 0.0,
    });
    const topBottomMat = new THREE.MeshStandardMaterial({
      map: edgeTex.topBottomColor,
      bumpMap: edgeTex.topBottomBump,
      bumpScale: 0.008,
      color: '#FAF7F0',
      roughness: 0.92,
      metalness: 0.0,
    });
    const flatMat = new THREE.MeshStandardMaterial({
      color: '#FAF7F0',
      roughness: 0.94,
      metalness: 0.0,
    });
    return [foreMat, foreMat, topBottomMat, topBottomMat, flatMat, flatMat];
  }, [edgeTex]);

  const linenMaterialProps = useMemo(
    () => ({
      color: '#1E1C1A',
      roughness: 0.92,
      metalness: 0.03,
      bumpMap,
      bumpScale: 0.012,
    }),
    [bumpMap]
  );

  // Thin #8B1E1E crimson silk ribbon emerging from the top spine and draping onto the desk
  const ribbonGeometry = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.02, PAGE_HEIGHT / 2 - 0.14, 0.08),
      new THREE.Vector3(0.05, PAGE_HEIGHT / 2 + 0.18, 0.01),
      new THREE.Vector3(0.14, PAGE_HEIGHT / 2 + 0.46, -0.06),
      new THREE.Vector3(0.24, PAGE_HEIGHT / 2 + 0.78, -0.08),
    ]);
    const shape = new THREE.Shape();
    shape.moveTo(-0.005, -0.065);
    shape.lineTo(0.005, -0.065);
    shape.lineTo(0.005, 0.065);
    shape.lineTo(-0.005, 0.065);
    shape.closePath();

    return new THREE.ExtrudeGeometry(shape, {
      steps: 22,
      bevelEnabled: false,
      extrudePath: curve,
    });
  }, []);

  // Dispose procedural GPU resources cleanly on unmount
  useEffect(() => {
    return () => {
      colorMap.dispose();
      bumpMap.dispose();
      edgeTex.foreColor.dispose();
      edgeTex.foreBump.dispose();
      edgeTex.topBottomColor.dispose();
      edgeTex.topBottomBump.dispose();
      pageBlockMaterials.forEach((m) => m.dispose());
      ribbonGeometry.dispose();
    };
  }, [colorMap, bumpMap, edgeTex, pageBlockMaterials, ribbonGeometry]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);

    const targetRot = isOpen ? -Math.PI : hovered ? -0.085 : 0;
    coverRotRef.current = THREE.MathUtils.damp(
      coverRotRef.current,
      targetRot,
      isOpen ? 5.2 : 8.5,
      dt
    );

    if (frontPivotRef.current) {
      frontPivotRef.current.rotation.y = coverRotRef.current;
    }

    const isSettledOpen = isOpen && Math.abs(coverRotRef.current + Math.PI) < 0.04;
    if (isSettledOpen !== lastSettledOpenRef.current) {
      lastSettledOpenRef.current = isSettledOpen;
      onCoverSettledChange?.(isSettledOpen);
    }

    if (spineGroupRef.current) {
      const openProgress = THREE.MathUtils.clamp(-coverRotRef.current / Math.PI, 0, 1);
      spineGroupRef.current.rotation.y = -openProgress * (Math.PI / 2);
      spineGroupRef.current.position.z = THREE.MathUtils.lerp(
        FRONT_COVER_PIVOT_Z,
        BACK_COVER_Z,
        openProgress
      );
      spineGroupRef.current.position.x = THREE.MathUtils.lerp(-0.035, 0, openProgress);
    }

    // Strict Z-safe page-block heights: top of each block stays 0.006 below the active sheet
    if (rightBlockRef.current) {
      let targetRightHeight = 0.255; // Closed book full thickness
      if (isOpen) {
        if (currentSpread >= totalSpreads - 1) {
          targetRightHeight = 0.002;
        } else {
          const topRightZ = getRightStackZ(currentSpread) - 0.006;
          targetRightHeight = Math.max(0.004, topRightZ - BACK_COVER_TOP_Z);
        }
      }
      const targetScale = targetRightHeight / BLOCK_DEPTH;
      rightBlockRef.current.scale.z = THREE.MathUtils.damp(
        rightBlockRef.current.scale.z,
        targetScale,
        6.5,
        dt
      );
      const currentH = BLOCK_DEPTH * rightBlockRef.current.scale.z;
      rightBlockRef.current.position.z = BACK_COVER_TOP_Z + currentH / 2;
      rightBlockRef.current.visible = !isOpen || currentH > 0.005;
    }

    if (leftBlockRef.current) {
      let targetLeftHeight = 0.001;
      if (isOpen && currentSpread > 0) {
        const topLeftZ = getLeftStackZ(currentSpread - 1) - 0.006;
        targetLeftHeight = Math.max(0.004, topLeftZ - BACK_COVER_TOP_Z);
      }
      const targetScale = targetLeftHeight / BLOCK_DEPTH;
      leftBlockRef.current.scale.z = THREE.MathUtils.damp(
        leftBlockRef.current.scale.z,
        targetScale,
        6.5,
        dt
      );
      const currentH = BLOCK_DEPTH * leftBlockRef.current.scale.z;
      leftBlockRef.current.position.z = BACK_COVER_TOP_Z + currentH / 2;
      leftBlockRef.current.visible = isOpen && currentSpread > 0 && currentH > 0.005;
    }
  });

  const handleCoverPointerOver = (e: ThreeEvent<PointerEvent>) => {
    if (!isOpen) {
      e.stopPropagation();
      setHovered(true);
      document.body.style.cursor = 'pointer';
    }
  };

  const handleCoverPointerOut = () => {
    if (!isOpen) {
      setHovered(false);
      document.body.style.cursor = 'auto';
    }
  };

  const handleCoverClick = (e: ThreeEvent<MouseEvent>) => {
    if (!isOpen) {
      e.stopPropagation();
      setHovered(false);
      document.body.style.cursor = 'auto';
      onOpenBook();
    }
  };

  const spineDepth = BLOCK_DEPTH + COVER_THICKNESS * 2;
  const boardCenterX = COVER_WIDTH / 2;

  return (
    <group>
      {/* Back Cover Board (extends 0.14 past page block) */}
      <group position={[0, 0, BACK_COVER_Z]}>
        <mesh position={[HINGE_GROOVE_WIDTH / 2, 0, 0]} castShadow receiveShadow>
          <boxGeometry
            args={[HINGE_GROOVE_WIDTH, COVER_HEIGHT, COVER_THICKNESS * 0.78]}
          />
          <meshStandardMaterial {...linenMaterialProps} />
        </mesh>
        <mesh
          position={[
            HINGE_GROOVE_WIDTH + (COVER_WIDTH - HINGE_GROOVE_WIDTH) / 2,
            0,
            0,
          ]}
          castShadow
          receiveShadow
        >
          <boxGeometry
            args={[
              COVER_WIDTH - HINGE_GROOVE_WIDTH,
              COVER_HEIGHT,
              COVER_THICKNESS,
            ]}
          />
          <meshStandardMaterial {...linenMaterialProps} />
        </mesh>
      </group>

      {/* Rigid Curved Spine */}
      <group ref={spineGroupRef} position={[-0.035, 0, FRONT_COVER_PIVOT_Z]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[COVER_THICKNESS, COVER_HEIGHT, spineDepth]} />
          <meshStandardMaterial {...linenMaterialProps} />
        </mesh>
        <mesh
          position={[-COVER_THICKNESS * 0.42, 0, 0]}
          scale={[0.45, 1, 1]}
          castShadow
        >
          <cylinderGeometry
            args={[spineDepth / 2, spineDepth / 2, COVER_HEIGHT, 16]}
          />
          <meshStandardMaterial {...linenMaterialProps} />
        </mesh>
        {/* Smyth-sewn woven headbands at top and bottom of spine */}
        <mesh position={[0.02, PAGE_HEIGHT / 2 + 0.015, 0]} castShadow>
          <boxGeometry args={[0.045, 0.032, BLOCK_DEPTH * 0.88]} />
          <meshStandardMaterial color="#9E2A2B" roughness={0.78} />
        </mesh>
        <mesh position={[0.02, -PAGE_HEIGHT / 2 - 0.015, 0]} castShadow>
          <boxGeometry args={[0.045, 0.032, BLOCK_DEPTH * 0.88]} />
          <meshStandardMaterial color="#9E2A2B" roughness={0.78} />
        </mesh>
      </group>

      {/* Right Page Block (#EAE5D9 stacked paper-leaf edges) */}
      <mesh
        ref={rightBlockRef}
        position={[PAGE_WIDTH / 2, 0, 0.11]}
        material={pageBlockMaterials}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[PAGE_WIDTH - 0.015, PAGE_HEIGHT - 0.015, BLOCK_DEPTH]} />
      </mesh>

      {/* Left Page Block (grows strictly beneath flipped left pages) */}
      <mesh
        ref={leftBlockRef}
        position={[-PAGE_WIDTH / 2, 0, BACK_COVER_TOP_Z]}
        material={pageBlockMaterials}
        castShadow
        receiveShadow
        visible={false}
      >
        <boxGeometry args={[PAGE_WIDTH - 0.015, PAGE_HEIGHT - 0.015, BLOCK_DEPTH]} />
      </mesh>

      {/* Crimson Silk Bookmark Ribbon (#8B1E1E) emerging from top spine onto desk */}
      <mesh
        geometry={ribbonGeometry}
        castShadow
        receiveShadow
        onClick={(e) => {
          e.stopPropagation();
          onBookmarkClick();
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          document.body.style.cursor = 'auto';
        }}
      >
        <meshStandardMaterial
          color="#9E2A2B"
          roughness={0.44}
          metalness={0.08}
        />
      </mesh>

      {/* Hinged Front Cover (pivots at x = 0 spine edge, 0 to -Math.PI) */}
      <group ref={frontPivotRef} position={[0, 0, FRONT_COVER_PIVOT_Z]}>
        <mesh
          position={[HINGE_GROOVE_WIDTH / 2, 0, FRONT_COVER_LOCAL_Z]}
          castShadow
          receiveShadow
        >
          <boxGeometry
            args={[HINGE_GROOVE_WIDTH, COVER_HEIGHT, COVER_THICKNESS * 0.78]}
          />
          <meshStandardMaterial {...linenMaterialProps} />
        </mesh>

        <mesh
          position={[boardCenterX + HINGE_GROOVE_WIDTH * 0.25, 0, FRONT_COVER_LOCAL_Z]}
          castShadow
          receiveShadow
          onPointerOver={handleCoverPointerOver}
          onPointerOut={handleCoverPointerOut}
          onClick={handleCoverClick}
        >
          <boxGeometry
            args={[
              COVER_WIDTH - HINGE_GROOVE_WIDTH * 0.5,
              COVER_HEIGHT,
              COVER_THICKNESS,
            ]}
          />
          <meshStandardMaterial
            map={colorMap}
            bumpMap={bumpMap}
            bumpScale={0.018}
            roughness={0.92}
            metalness={0.03}
          />
        </mesh>

        {/* Inner Front Endpaper (Page i: Preface, lands at +0.002 when cover opens -180deg) */}
        {frontFlyleafTexture && (
          <mesh
            position={[PAGE_WIDTH / 2, 0, LEFT_ENDPAPER_LOCAL_Z]}
            rotation={[0, Math.PI, 0]}
            frustumCulled={false}
            receiveShadow
            onPointerDown={
              FEATURES.interactivePen && writingMode && isOpen && currentSpread === 0
                ? (e) => {
                    if (!e.uv) return;
                    e.stopPropagation();
                    drawingEndpaperRef.current = true;
                    if (penTargetRef) {
                      penTargetRef.current = {
                        x: e.point.x,
                        y: e.point.y,
                        z: e.point.z,
                        pressing: true,
                      };
                    }
                    onStrokeDrawStart?.(endpaperKey);
                    inkStore.beginStroke(endpaperKey, e.uv.x, e.uv.y);
                  }
                : undefined
            }
            onPointerMove={
              FEATURES.interactivePen && writingMode && isOpen && currentSpread === 0
                ? (e) => {
                    if (penTargetRef) {
                      penTargetRef.current = {
                        x: e.point.x,
                        y: e.point.y,
                        z: e.point.z,
                        pressing: drawingEndpaperRef.current,
                      };
                    }
                    if (drawingEndpaperRef.current && e.uv) {
                      e.stopPropagation();
                      inkStore.appendPoint(endpaperKey, e.uv.x, e.uv.y);
                    }
                  }
                : undefined
            }
          >
            <planeGeometry args={[PAGE_WIDTH, PAGE_HEIGHT]} />
            <meshStandardMaterial
              map={frontFlyleafTexture}
              roughness={0.94}
              metalness={0.0}
            />
          </mesh>
        )}

        {/* Transparent Ink Overlay for Inner Front Endpaper (Page i) */}
        {endpaperInkTex && (
          <mesh
            position={[PAGE_WIDTH / 2, 0, LEFT_ENDPAPER_LOCAL_Z - 0.0012]}
            rotation={[0, Math.PI, 0]}
            frustumCulled={false}
          >
            <planeGeometry args={[PAGE_WIDTH, PAGE_HEIGHT]} />
            <meshBasicMaterial
              map={endpaperInkTex}
              transparent
              depthWrite={false}
              polygonOffset
              polygonOffsetFactor={-1}
              side={THREE.FrontSide}
            />
          </mesh>
        )}
      </group>
    </group>
  );
};
