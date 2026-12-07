'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { BOOK_SPREADS } from '@/data/portfolioData';
import { FEATURES } from '@/config/features';
import { foleyAudio } from '@/lib/foleyAudio';
import { ExperienceStage } from '@/types/book';
import { IntroStage } from './IntroStage';
import { DeskScene, MAX_BOOK_ZOOM, MIN_BOOK_ZOOM } from './book/DeskScene';
import { MobileNotebookView } from './book/MobileNotebookView';
import { ReadingModeView } from './book/ReadingModeView';
import { RibbonNav } from './book/RibbonNav';
import { WritingToolbar } from './book/WritingToolbar';

const INTRO_SKIP_KEY = 'systems_craft_intro_seen';
const BOOK_STATE_KEY = 'akhil_portfolio_book_state';

export const PortfolioExperience: React.FC = () => {
  const [stage, setStage] = useState<ExperienceStage>('intro');
  const [isOpen, setIsOpen] = useState(false);
  const [currentSpread, setCurrentSpread] = useState(0);
  const [bookmarkOpen, setBookmarkOpen] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [isMobile, setIsMobile] = useState(false);
  const [readingMode, setReadingMode] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [writingMode, setWritingMode] = useState(false);
  const [activeDrawPageKey, setActiveDrawPageKey] = useState<string | null>(null);
  const [zoom, setZoom] = useState(1.0);
  const [stateHydrated, setStateHydrated] = useState(false);

  // Restore sessionStorage intro skip flag & localStorage reading position
  useEffect(() => {
    try {
      if (sessionStorage.getItem(INTRO_SKIP_KEY) === '1') {
        setStage('book');
      }
    } catch {
      setStage('book');
    }

    try {
      const raw = localStorage.getItem(BOOK_STATE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as {
          isOpen?: boolean;
          currentSpread?: number;
          currentPage?: number;
        };
        if (typeof parsed.isOpen === 'boolean') {
          setIsOpen(parsed.isOpen);
        }
        const savedIndex =
          typeof parsed.currentSpread === 'number'
            ? parsed.currentSpread
            : typeof parsed.currentPage === 'number'
              ? parsed.currentPage
              : 0;
        setCurrentSpread(
          Math.max(0, Math.min(savedIndex, BOOK_SPREADS.length - 1))
        );
      }
    } catch {
      // Ignore storage errors
    } finally {
      setStateHydrated(true);
    }
  }, []);

  // Persist reading state to localStorage
  useEffect(() => {
    if (!stateHydrated) return;
    try {
      localStorage.setItem(
        BOOK_STATE_KEY,
        JSON.stringify({ isOpen, currentSpread })
      );
    } catch {
      // Ignore storage errors
    }
  }, [isOpen, currentSpread, stateHydrated]);

  // Responsive breakpoint & reduced-motion listeners
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(max-width: 767px)');
    const rm = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => {
      setIsMobile(mq.matches);
      setReducedMotion(rm.matches);
    };
    sync();
    mq.addEventListener('change', sync);
    rm.addEventListener('change', sync);
    return () => {
      mq.removeEventListener('change', sync);
      rm.removeEventListener('change', sync);
    };
  }, []);

  const handleCompleteIntro = useCallback(() => {
    try {
      sessionStorage.setItem(INTRO_SKIP_KEY, '1');
    } catch {
      // Ignore storage errors
    }
    setStage('book');
  }, []);

  const handleOpenBook = useCallback(() => {
    if (!isOpen) {
      foleyAudio.playCoverToggle(true);
      setIsOpen(true);
    }
  }, [isOpen]);

  const handleCloseBook = useCallback(() => {
    if (isOpen) {
      foleyAudio.playCoverToggle(false);
      setBookmarkOpen(false);
      setWritingMode(false);
      setIsOpen(false);
      setCurrentSpread(0);
    }
  }, [isOpen]);

  const handleNextSpread = useCallback(() => {
    if (!isOpen) {
      foleyAudio.playCoverToggle(true);
      setIsOpen(true);
      return;
    }
    setCurrentSpread((prev) => {
      if (prev >= BOOK_SPREADS.length - 1) return prev;
      foleyAudio.playPageTurn();
      return prev + 1;
    });
  }, [isOpen]);

  const handlePrevSpread = useCallback(() => {
    if (!isOpen) return;
    if (currentSpread === 0) {
      foleyAudio.playCoverToggle(false);
      setIsOpen(false);
      return;
    }
    foleyAudio.playPageTurn();
    setCurrentSpread((prev) => Math.max(prev - 1, 0));
  }, [isOpen, currentSpread]);

  const handleJumpToSpread = useCallback(
    (targetIndex: number) => {
      const clamped = Math.max(0, Math.min(targetIndex, BOOK_SPREADS.length - 1));
      if (!isOpen) {
        foleyAudio.playCoverToggle(true);
      } else if (clamped !== currentSpread) {
        foleyAudio.playPageTurn();
      }
      setIsOpen(true);
      setCurrentSpread(clamped);
      setBookmarkOpen(false);
    },
    [isOpen, currentSpread]
  );

  const handleToggleMute = useCallback(() => {
    setIsMuted((prev) => {
      const next = !prev;
      foleyAudio.setMuted(next);
      return next;
    });
  }, []);

  const handleZoomChange = useCallback((nextZoom: number) => {
    setZoom(Math.max(MIN_BOOK_ZOOM, Math.min(MAX_BOOK_ZOOM, nextZoom)));
  }, []);

  const handleZoomIn = useCallback(() => {
    setZoom((z) => Math.min(MAX_BOOK_ZOOM, Number((z + 0.18).toFixed(2))));
  }, []);

  const handleZoomOut = useCallback(() => {
    setZoom((z) => Math.max(MIN_BOOK_ZOOM, Number((z - 0.18).toFixed(2))));
  }, []);

  const handleResetZoom = useCallback(() => {
    setZoom(1.0);
  }, []);

  // Keyboard navigation: ArrowLeft, ArrowRight, Escape
  useEffect(() => {
    if (stage !== 'book') return;
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;

      if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleNextSpread();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handlePrevSpread();
      } else if (e.key === 'Escape') {
        if (FEATURES.interactivePen && writingMode) {
          setWritingMode(false);
          document.body.style.cursor = 'auto';
        } else if (bookmarkOpen) {
          setBookmarkOpen(false);
        } else if (isOpen) {
          handleCloseBook();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    stage,
    isOpen,
    bookmarkOpen,
    writingMode,
    handleNextSpread,
    handlePrevSpread,
    handleCloseBook,
  ]);

  return (
    <main className="relative w-screen h-screen overflow-hidden bg-[#EAE4D7]">
      <AnimatePresence>
        {stage === 'intro' && (
          <IntroStage onComplete={handleCompleteIntro} />
        )}
      </AnimatePresence>

      {isMobile ? (
        <MobileNotebookView
          isOpen={isOpen}
          currentSpread={currentSpread}
          bookmarkOpen={bookmarkOpen}
          isMuted={isMuted}
          onOpenBook={handleOpenBook}
          onCloseBook={handleCloseBook}
          onJumpToSpread={handleJumpToSpread}
          onToggleBookmark={() => setBookmarkOpen((o) => !o)}
          onToggleMute={handleToggleMute}
          onPlayPageTurn={() => foleyAudio.playPageTurn()}
        />
      ) : (
        <>
          {readingMode ? (
            <ReadingModeView
              isOpen={isOpen}
              currentSpread={currentSpread}
              onOpenBook={handleOpenBook}
              onJumpToSpread={handleJumpToSpread}
            />
          ) : (
            <DeskScene
              isOpen={isOpen}
              currentSpread={currentSpread}
              zoom={zoom}
              reducedMotion={reducedMotion}
              writingMode={FEATURES.interactivePen && writingMode}
              onZoomChange={handleZoomChange}
              onOpenBook={handleOpenBook}
              onNextSpread={handleNextSpread}
              onPrevSpread={handlePrevSpread}
              onJumpToSpread={handleJumpToSpread}
              onToggleBookmark={() => setBookmarkOpen((o) => !o)}
              onPickUpPen={
                FEATURES.interactivePen
                  ? () => {
                      setBookmarkOpen(false);
                      setWritingMode(true);
                    }
                  : undefined
              }
              onActiveDrawPageChange={
                FEATURES.interactivePen ? setActiveDrawPageKey : undefined
              }
            />
          )}

          {stage === 'book' && !(FEATURES.interactivePen && writingMode) && (
            <RibbonNav
              isOpen={isOpen}
              currentSpread={currentSpread}
              bookmarkOpen={bookmarkOpen}
              isMuted={isMuted}
              readingMode={readingMode}
              zoom={zoom}
              onOpenBook={handleOpenBook}
              onCloseBook={handleCloseBook}
              onPrevSpread={handlePrevSpread}
              onNextSpread={handleNextSpread}
              onJumpToSpread={handleJumpToSpread}
              onToggleBookmark={() => setBookmarkOpen((o) => !o)}
              onToggleMute={handleToggleMute}
              onToggleReadingMode={() => {
                setWritingMode(false);
                setReadingMode((r) => !r);
              }}
              onZoomIn={handleZoomIn}
              onZoomOut={handleZoomOut}
              onResetZoom={handleResetZoom}
            />
          )}

          {FEATURES.interactivePen && stage === 'book' && !readingMode && (
            <WritingToolbar
              visible={writingMode && isOpen}
              currentSpread={currentSpread}
              activeDrawPageKey={activeDrawPageKey}
              onDone={() => {
                setWritingMode(false);
                document.body.style.cursor = 'auto';
              }}
            />
          )}
        </>
      )}
    </main>
  );
};
