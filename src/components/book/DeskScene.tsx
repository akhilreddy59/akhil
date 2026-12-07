'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { ContactShadows } from '@react-three/drei';
import { BOOK_SPREADS } from '@/data/portfolioData';
import { FEATURES } from '@/config/features';
import { inkStore } from '@/lib/inkStore';
import {
  renderLeftPageTexture,
  renderRightPageTexture,
  renderTravertineDeskTextures,
} from '@/lib/renderPageTexture';
import {
  PAGE_HEIGHT,
  PAGE_WIDTH,
  RIGHT_FLYLEAF_Z,
  TOTAL_TURNABLE_SHEETS,
} from './BookConstants';
import { BookCover } from './BookCover';
import { DeskProps, PenTarget } from './DeskProps';
import { PageSheet } from './PageSheet';
import { PageInteractiveOverlay } from './PageInteractiveOverlay';

// Crisp fountain-pen nib cursor (dark espresso + brass tip) for writing mode
const PEN_NIB_CURSOR = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24'%3E%3Cpath d='M3 21l2.5-6.5L16.8 3.2a1.8 1.8 0 0 1 2.5 0l1.5 1.5a1.8 1.8 0 0 1 0 2.5L9.5 18.5 3 21z' fill='%231E1C1A' stroke='%23C5A059' stroke-width='1.4'/%3E%3Cpath d='M3 21l3.5-3.5' stroke='%23FAF7F0' stroke-width='1.2'/%3E%3C/svg%3E") 2 22, crosshair`;

export const MIN_BOOK_ZOOM = 0.72;
export const MAX_BOOK_ZOOM = 1.55;

interface DeskSceneProps {
  isOpen: boolean;
  currentSpread: number;
  zoom: number;
  reducedMotion?: boolean;
  writingMode?: boolean;
  onZoomChange: (nextZoom: number) => void;
  onOpenBook: () => void;
  onNextSpread: () => void;
  onPrevSpread: () => void;
  onJumpToSpread: (targetSpread: number) => void;
  onToggleBookmark: () => void;
  onPickUpPen?: () => void;
  onActiveDrawPageChange?: (pageKey: string) => void;
}

const CameraRig: React.FC<{
  isOpen: boolean;
  zoom: number;
  reducedMotion?: boolean;
}> = ({ isOpen, zoom, reducedMotion = false }) => {
  const { camera, size } = useThree();
  const initializedRef = useRef(false);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const aspect = size.width / Math.max(size.height, 1);
    const narrowOffset = aspect < 1.4 ? (1.4 - aspect) * 4.4 : 0;

    const clampedZoom = THREE.MathUtils.clamp(zoom, MIN_BOOK_ZOOM, MAX_BOOK_ZOOM);
    const baseY = (isOpen ? 7.85 : 6.9) + narrowOffset;
    const baseZ = isOpen ? 2.05 : 2.35;

    const targetY = baseY / clampedZoom;
    const targetZ = baseZ / clampedZoom;

    const dx = Math.abs(camera.position.x);
    const dy = Math.abs(camera.position.y - targetY);
    const dz = Math.abs(camera.position.z - targetZ);

    if (initializedRef.current && dx < 0.001 && dy < 0.001 && dz < 0.001) {
      return;
    }

    if (reducedMotion) {
      camera.position.set(0, targetY, targetZ);
    } else {
      camera.position.x = THREE.MathUtils.damp(camera.position.x, 0, 5.5, dt);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, targetY, 5.5, dt);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, targetZ, 5.5, dt);
    }
    camera.lookAt(0, -0.05, 0);
    initializedRef.current = true;
  });

  return null;
};

const BookAssembly: React.FC<
  DeskSceneProps & {
    penTargetRef: React.MutableRefObject<PenTarget | null>;
    onBookHoverChange: (hovered: boolean) => void;
  }
> = ({
  isOpen,
  currentSpread,
  reducedMotion = false,
  writingMode = false,
  penTargetRef,
  onOpenBook,
  onNextSpread,
  onPrevSpread,
  onJumpToSpread,
  onToggleBookmark,
  onActiveDrawPageChange,
  onBookHoverChange,
}) => {
  const bookRootRef = useRef<THREE.Group>(null);
  const [fontsLoadedTick, setFontsLoadedTick] = useState(0);
  const [coverSettledOpen, setCoverSettledOpen] = useState(false);
  const [settlingMap, setSettlingMap] = useState<Record<number, boolean>>({});
  const [isCascading, setIsCascading] = useState(false);
  const drawingFlyleafRef = useRef(false);
  const [, setInkRevision] = useState(0);

  const rightFlyleafKey = `${BOOK_SPREADS.length - 1}-right`;

  useEffect(() => {
    if (!FEATURES.interactivePen) return;
    return inkStore.subscribe(() => setInkRevision((r) => r + 1));
  }, []);

  const handleStrokeDrawStart = useCallback(
    (pageKey: string) => {
      onActiveDrawPageChange?.(pageKey);
    },
    [onActiveDrawPageChange]
  );

  const handleStrokeDrawEnd = useCallback(() => {
    inkStore.endStroke();
  }, []);

  useEffect(() => {
    if (!FEATURES.interactivePen || !writingMode) {
      drawingFlyleafRef.current = false;
      return;
    }
    const handleUp = () => {
      if (drawingFlyleafRef.current) {
        drawingFlyleafRef.current = false;
        if (penTargetRef.current) {
          penTargetRef.current.pressing = false;
        }
        handleStrokeDrawEnd();
      }
    };
    window.addEventListener('pointerup', handleUp);
    window.addEventListener('pointercancel', handleUp);
    return () => {
      window.removeEventListener('pointerup', handleUp);
      window.removeEventListener('pointercancel', handleUp);
    };
  }, [writingMode, penTargetRef, handleStrokeDrawEnd]);

  // Sheet indices 0..6: Sheet idx is flipped whenever idx < currentSpread
  const [sheetStates, setSheetStates] = useState<boolean[]>(() =>
    Array.from({ length: TOTAL_TURNABLE_SHEETS }, (_, idx) => idx < currentSpread)
  );
  const sheetStatesRef = useRef(sheetStates);
  sheetStatesRef.current = sheetStates;

  useEffect(() => {
    let active = true;
    if (typeof document !== 'undefined' && document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (active) setFontsLoadedTick((t) => t + 1);
      });
    }
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const current = sheetStatesRef.current;
    const indicesToChange: number[] = [];

    for (let i = 0; i < TOTAL_TURNABLE_SHEETS; i++) {
      const shouldBeFlipped = i < currentSpread;
      if (current[i] !== shouldBeFlipped) {
        indicesToChange.push(i);
      }
    }

    if (indicesToChange.length === 0) {
      setIsCascading(false);
      return;
    }

    const movingForward = indicesToChange[0] < currentSpread;
    const ordered = movingForward ? indicesToChange : [...indicesToChange].reverse();

    if (ordered.length === 1) {
      const idx = ordered[0];
      setSheetStates((prev) => {
        const next = [...prev];
        next[idx] = idx < currentSpread;
        return next;
      });
      setIsCascading(false);
      return;
    }

    setIsCascading(true);
    const timers: ReturnType<typeof setTimeout>[] = [];

    ordered.forEach((idx, step) => {
      const t = setTimeout(() => {
        setSheetStates((prev) => {
          const next = [...prev];
          next[idx] = idx < currentSpread;
          return next;
        });
        if (step === ordered.length - 1) {
          setIsCascading(false);
        }
      }, step * 85);
      timers.push(t);
    });

    return () => {
      timers.forEach(clearTimeout);
    };
  }, [currentSpread]);

  const pageTextures = useMemo(() => {
    void fontsLoadedTick;
    return BOOK_SPREADS.map((spread) => ({
      left: renderLeftPageTexture(spread.left),
      right: renderRightPageTexture(spread.right),
    }));
  }, [fontsLoadedTick]);

  useEffect(() => {
    return () => {
      pageTextures.forEach((pair) => {
        pair.left.dispose();
        pair.right.dispose();
      });
    };
  }, [pageTextures]);

  const handleFlipSettlingChange = useCallback(
    (sheetIndex: number, isSettling: boolean) => {
      setSettlingMap((prev) => {
        if (!!prev[sheetIndex] === isSettling) return prev;
        return { ...prev, [sheetIndex]: isSettling };
      });
    },
    []
  );

  useFrame((_, delta) => {
    if (!bookRootRef.current) return;
    const dt = Math.min(delta, 0.05);
    const targetX = isOpen ? 0 : -PAGE_WIDTH / 2;
    bookRootRef.current.position.x = THREE.MathUtils.damp(
      bookRootRef.current.position.x,
      targetX,
      5.0,
      dt
    );
  });

  const anySheetSettling = Object.values(settlingMap).some(Boolean);
  const isStationaryOpen =
    isOpen && coverSettledOpen && !anySheetSettling && !isCascading;

  const isLastSpread = currentSpread === BOOK_SPREADS.length - 1;
  const showFlyleafInk =
    FEATURES.interactivePen &&
    ((writingMode && isOpen && isLastSpread) ||
      inkStore.hasStrokesOnPage(rightFlyleafKey));
  const flyleafInkTex = showFlyleafInk
    ? inkStore.getOrCreateTexture(rightFlyleafKey)
    : null;

  return (
    <group
      ref={bookRootRef}
      position={[-PAGE_WIDTH / 2, -0.135, 0]}
      rotation={[-Math.PI / 2, 0, 0]}
      onPointerOver={() => onBookHoverChange(true)}
      onPointerOut={() => onBookHoverChange(false)}
    >
      <BookCover
        isOpen={isOpen}
        currentSpread={currentSpread}
        totalSpreads={BOOK_SPREADS.length}
        writingMode={writingMode}
        penTargetRef={penTargetRef}
        onStrokeDrawStart={handleStrokeDrawStart}
        onStrokeDrawEnd={handleStrokeDrawEnd}
        frontFlyleafTexture={pageTextures[0]?.left ?? null}
        onOpenBook={onOpenBook}
        onBookmarkClick={onToggleBookmark}
        onCoverSettledChange={setCoverSettledOpen}
      />

      {/* Turnable Page Sheets 0..6 */}
      {Array.from({ length: TOTAL_TURNABLE_SHEETS }, (_, idx) => {
        const frontTex = pageTextures[idx]?.right;
        const backTex = pageTextures[idx + 1]?.left;
        if (!frontTex || !backTex) return null;

        return (
          <PageSheet
            key={idx}
            sheetIndex={idx}
            isFlipped={sheetStates[idx]}
            isOpen={isOpen}
            isTopRight={currentSpread === idx}
            isTopLeft={currentSpread === idx + 1}
            reducedMotion={reducedMotion}
            writingMode={writingMode}
            penTargetRef={penTargetRef}
            onStrokeDrawStart={handleStrokeDrawStart}
            onStrokeDrawEnd={handleStrokeDrawEnd}
            frontTexture={frontTex}
            backTexture={backTex}
            onFlipForward={onNextSpread}
            onFlipBackward={onPrevSpread}
            onFlipSettlingChange={handleFlipSettlingChange}
          />
        );
      })}

      {/* Stationary Right Flyleaf (Page 14: Colophon on Spread 7) */}
      {pageTextures[BOOK_SPREADS.length - 1]?.right && (
        <mesh
          position={[PAGE_WIDTH / 2, 0, RIGHT_FLYLEAF_Z]}
          frustumCulled={false}
          receiveShadow
          onPointerDown={
            FEATURES.interactivePen && writingMode && isOpen && isLastSpread
              ? (e) => {
                  if (!e.uv) return;
                  e.stopPropagation();
                  drawingFlyleafRef.current = true;
                  penTargetRef.current = {
                    x: e.point.x,
                    y: e.point.y,
                    z: e.point.z,
                    pressing: true,
                  };
                  handleStrokeDrawStart(rightFlyleafKey);
                  inkStore.beginStroke(rightFlyleafKey, e.uv.x, e.uv.y);
                }
              : undefined
          }
          onPointerMove={
            FEATURES.interactivePen && writingMode && isOpen && isLastSpread
              ? (e) => {
                  penTargetRef.current = {
                    x: e.point.x,
                    y: e.point.y,
                    z: e.point.z,
                    pressing: drawingFlyleafRef.current,
                  };
                  if (drawingFlyleafRef.current && e.uv) {
                    e.stopPropagation();
                    inkStore.appendPoint(rightFlyleafKey, e.uv.x, e.uv.y);
                  }
                }
              : undefined
          }
          onClick={(e) => {
            if (isOpen && isLastSpread) {
              e.stopPropagation();
            }
          }}
        >
          <planeGeometry args={[PAGE_WIDTH, PAGE_HEIGHT]} />
          <meshStandardMaterial
            map={pageTextures[BOOK_SPREADS.length - 1].right}
            side={THREE.FrontSide}
            roughness={0.92}
            metalness={0.0}
          />
        </mesh>
      )}

      {/* Transparent Ink Overlay for Right Flyleaf (Page 14) */}
      {flyleafInkTex && (
        <mesh
          position={[PAGE_WIDTH / 2, 0, RIGHT_FLYLEAF_Z + 0.0012]}
          frustumCulled={false}
        >
          <planeGeometry args={[PAGE_WIDTH, PAGE_HEIGHT]} />
          <meshBasicMaterial
            map={flyleafInkTex}
            transparent
            depthWrite={false}
            polygonOffset
            polygonOffsetFactor={-1}
            side={THREE.FrontSide}
          />
        </mesh>
      )}

      {/* Interactive HTML Portal synced to stationary active spread (disabled while writing) */}
      <PageInteractiveOverlay
        spread={BOOK_SPREADS[currentSpread]}
        spreadIndex={currentSpread}
        visible={isStationaryOpen && !(FEATURES.interactivePen && writingMode)}
        onJumpToSpread={onJumpToSpread}
      />
    </group>
  );
};

const TravertineDeskSurface: React.FC = () => {
  const { colorMap, roughnessMap, bumpMap } = useMemo(
    () => renderTravertineDeskTextures(),
    []
  );

  useEffect(() => {
    return () => {
      colorMap.dispose();
      roughnessMap.dispose();
      bumpMap.dispose();
    };
  }, [colorMap, roughnessMap, bumpMap]);

  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.22, 0]} receiveShadow>
      <planeGeometry args={[42, 42]} />
      <meshStandardMaterial
        map={colorMap}
        roughnessMap={roughnessMap}
        bumpMap={bumpMap}
        bumpScale={0.006}
        color="#E3DCCE"
        roughness={0.9}
        metalness={0.02}
      />
    </mesh>
  );
};

export const DeskScene: React.FC<DeskSceneProps> = (props) => {
  const penTargetRef = useRef<PenTarget | null>(null);
  const isPenWriting = FEATURES.interactivePen && !!props.writingMode;
  const containerRef = useRef<HTMLDivElement>(null);
  const isPointerOverBookRef = useRef(false);
  const pinchDistRef = useRef<number | null>(null);
  const zoomRef = useRef(props.zoom);
  zoomRef.current = props.zoom;

  const { onZoomChange } = props;

  useEffect(() => {
    if (!FEATURES.interactivePen) return;
    return () => {
      inkStore.disposeAll();
    };
  }, []);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const handleWheel = (e: WheelEvent) => {
      if (!isPointerOverBookRef.current) return;
      e.preventDefault();
      const next = THREE.MathUtils.clamp(
        zoomRef.current - e.deltaY * 0.0008,
        MIN_BOOK_ZOOM,
        MAX_BOOK_ZOOM
      );
      onZoomChange(next);
    };

    const getTouchDistance = (t1: Touch, t2: Touch) =>
      Math.hypot(t1.clientX - t2.clientX, t1.clientY - t2.clientY);

    const handleTouchStart = (e: TouchEvent) => {
      if (e.touches.length === 2) {
        pinchDistRef.current = getTouchDistance(e.touches[0], e.touches[1]);
      }
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (e.touches.length === 2 && pinchDistRef.current !== null) {
        e.preventDefault();
        const dist = getTouchDistance(e.touches[0], e.touches[1]);
        const delta = dist - pinchDistRef.current;
        pinchDistRef.current = dist;
        const next = THREE.MathUtils.clamp(
          zoomRef.current + delta * 0.0035,
          MIN_BOOK_ZOOM,
          MAX_BOOK_ZOOM
        );
        onZoomChange(next);
      }
    };

    const handleTouchEnd = (e: TouchEvent) => {
      if (e.touches.length < 2) {
        pinchDistRef.current = null;
      }
    };

    el.addEventListener('wheel', handleWheel, { passive: false });
    el.addEventListener('touchstart', handleTouchStart, { passive: true });
    el.addEventListener('touchmove', handleTouchMove, { passive: false });
    el.addEventListener('touchend', handleTouchEnd, { passive: true });

    return () => {
      el.removeEventListener('wheel', handleWheel);
      el.removeEventListener('touchstart', handleTouchStart);
      el.removeEventListener('touchmove', handleTouchMove);
      el.removeEventListener('touchend', handleTouchEnd);
    };
  }, [onZoomChange]);

  const handleBookHoverChange = useCallback((hovered: boolean) => {
    isPointerOverBookRef.current = hovered;
  }, []);

  return (
    <div
      ref={containerRef}
      className="w-full h-full relative bg-[#EAE4D7]"
      style={{
        cursor: isPenWriting ? PEN_NIB_CURSOR : undefined,
        touchAction: isPenWriting ? 'none' : 'auto',
      }}
    >
      <Canvas
        shadows
        dpr={[1, 2]}
        camera={{ position: [0, 6.9, 2.35], fov: 38, near: 0.1, far: 40 }}
        gl={{
          antialias: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.0,
        }}
      >
        <color attach="background" args={['#EAE4D7']} />
        <fog attach="fog" args={['#EAE4D7', 14, 28]} />

        <CameraRig
          isOpen={props.isOpen}
          zoom={props.zoom}
          reducedMotion={props.reducedMotion}
        />

        {/* Studio Daylight Lighting Rig */}
        <ambientLight intensity={0.85} color="#FFFDF9" />

        <directionalLight
          position={[3, 8, 5]}
          intensity={1.6}
          color="#FFF8EB"
          castShadow
          shadow-mapSize-width={2048}
          shadow-mapSize-height={2048}
          shadow-camera-near={1}
          shadow-camera-far={22}
          shadow-camera-left={-7}
          shadow-camera-right={7}
          shadow-camera-top={7}
          shadow-camera-bottom={-7}
          shadow-bias={-0.0004}
        />

        <directionalLight
          position={[-5, 4, 3]}
          intensity={0.55}
          color="#F2F5FA"
        />

        <TravertineDeskSurface />

        <ContactShadows
          position={[0, -0.218, 0]}
          opacity={0.38}
          scale={14}
          blur={2.2}
          far={2.8}
          color="#8C8272"
        />

        <BookAssembly
          {...props}
          penTargetRef={penTargetRef}
          onBookHoverChange={handleBookHoverChange}
        />
        <DeskProps
          writingMode={props.writingMode}
          isBookOpen={props.isOpen}
          reducedMotion={props.reducedMotion}
          penTargetRef={penTargetRef}
          onOpenBook={props.onOpenBook}
          onPickUpPen={props.onPickUpPen}
        />
      </Canvas>
    </div>
  );
};
