'use client';

import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  BookOpen,
  Bookmark,
  Box,
  ChevronLeft,
  ChevronRight,
  Download,
  GitBranch,
  Minus,
  Plus,
  RotateCcw,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { BOOK_SPREADS, PROFILE_INFO } from '@/data/portfolioData';
import { MAX_BOOK_ZOOM, MIN_BOOK_ZOOM } from './DeskScene';

interface RibbonNavProps {
  isOpen: boolean;
  currentSpread: number;
  bookmarkOpen: boolean;
  isMuted: boolean;
  readingMode: boolean;
  zoom: number;
  onOpenBook: () => void;
  onCloseBook: () => void;
  onPrevSpread: () => void;
  onNextSpread: () => void;
  onJumpToSpread: (index: number) => void;
  onToggleBookmark: () => void;
  onToggleMute: () => void;
  onToggleReadingMode: () => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onResetZoom: () => void;
}

export const RibbonNav: React.FC<RibbonNavProps> = ({
  isOpen,
  currentSpread,
  bookmarkOpen,
  isMuted,
  readingMode,
  zoom,
  onOpenBook,
  onCloseBook,
  onPrevSpread,
  onNextSpread,
  onJumpToSpread,
  onToggleBookmark,
  onToggleMute,
  onToggleReadingMode,
  onZoomIn,
  onZoomOut,
  onResetZoom,
}) => {
  const activeSpread = BOOK_SPREADS[currentSpread];

  return (
    <>
      {/* Top-Left Monogram + Recruiter-Ready Resume & Social Links */}
      <div className="fixed top-5 left-6 z-30 flex items-center gap-2.5 flex-wrap">
        <button
          type="button"
          onClick={isOpen ? onCloseBook : onOpenBook}
          className="px-3.5 py-1.5 bg-[#FAF8F3]/90 backdrop-blur-md border border-[#1E1C1A]/18 hover:border-[#1E1C1A]/45 text-[#1E1C1A] font-mono text-[11px] font-semibold tracking-[0.18em] uppercase transition-colors cursor-pointer shadow-sm"
        >
          {isOpen ? 'AKHIL REDDY · COVER' : 'AKHIL REDDY'}
        </button>

        <a
          href={PROFILE_INFO.links.resume}
          target="_blank"
          rel="noreferrer"
          download="Akhil_Reddy_Resume.pdf"
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-[#1E1C1A] hover:bg-[#9E2A2B] text-[#F5EFE4] font-mono text-[11px] font-medium tracking-[0.14em] uppercase transition-colors shadow-sm"
        >
          <span>DOWNLOAD CV</span>
          <Download className="w-3 h-3" />
        </a>

        <a
          href={PROFILE_INFO.links.github}
          target="_blank"
          rel="noreferrer"
          aria-label="GitHub"
          title="GitHub — akhilreddy59"
          className="p-1.5 bg-[#FAF8F3]/90 backdrop-blur-md border border-[#1E1C1A]/18 hover:border-[#1E1C1A]/45 text-[#1E1C1A]/80 hover:text-[#1E1C1A] transition-colors shadow-sm"
        >
          <GitBranch className="w-3.5 h-3.5" />
        </a>

        <a
          href={PROFILE_INFO.links.linkedin}
          target="_blank"
          rel="noreferrer"
          aria-label="LinkedIn"
          title="LinkedIn — akhilkumarreddy09"
          className="p-1.5 bg-[#FAF8F3]/90 backdrop-blur-md border border-[#1E1C1A]/18 hover:border-[#1E1C1A]/45 text-[#1E1C1A]/80 hover:text-[#1E1C1A] transition-colors shadow-sm"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="w-3.5 h-3.5"
            aria-hidden="true"
          >
            <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
            <rect width="4" height="12" x="2" y="9" />
            <circle cx="4" cy="4" r="2" />
          </svg>
        </a>
      </div>

      {/* Top-Right Controls: Reading Mode Toggle + Mute Toggle + Crimson INDEX Bookmark */}
      <div className="fixed top-0 right-6 z-30 flex items-start gap-2.5">
        <button
          type="button"
          onClick={onToggleReadingMode}
          aria-pressed={readingMode}
          title={readingMode ? 'Switch to 3D Book' : 'Switch to Flat Reading Mode'}
          className={`mt-5 inline-flex items-center gap-1.5 px-3 py-1.5 backdrop-blur-md border font-mono text-[10.5px] tracking-wider uppercase transition-colors cursor-pointer shadow-sm ${
            readingMode
              ? 'bg-[#1E1C1A] border-[#1E1C1A] text-[#F5EFE4]'
              : 'bg-[#FAF8F3]/90 border-[#1E1C1A]/18 hover:border-[#1E1C1A]/45 text-[#1E1C1A]'
          }`}
        >
          {readingMode ? (
            <>
              <Box className="w-3.5 h-3.5" />
              <span>3D BOOK</span>
            </>
          ) : (
            <>
              <BookOpen className="w-3.5 h-3.5" />
              <span>READ MODE</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={onToggleMute}
          aria-label={isMuted ? 'Unmute page foley audio' : 'Mute page foley audio'}
          title={isMuted ? 'Enable subtle page foley' : 'Mute page foley'}
          className="mt-5 p-2 bg-[#FAF8F3]/90 backdrop-blur-md border border-[#1E1C1A]/18 hover:border-[#1E1C1A]/45 text-[#1E1C1A]/75 hover:text-[#1E1C1A] transition-colors cursor-pointer shadow-sm"
        >
          {isMuted ? (
            <VolumeX className="w-4 h-4" />
          ) : (
            <Volume2 className="w-4 h-4 text-[#9E2A2B]" />
          )}
        </button>

        <button
          type="button"
          onClick={onToggleBookmark}
          aria-expanded={bookmarkOpen}
          className="group relative flex flex-col items-center bg-[#9E2A2B] hover:bg-[#B23233] text-[#FAF8F3] px-3.5 pt-4 pb-5 shadow-md transition-all cursor-pointer"
          style={{
            clipPath: 'polygon(0 0, 100% 0, 100% 100%, 50% 84%, 0 100%)',
          }}
        >
          <Bookmark className="w-3.5 h-3.5 mb-1.5 opacity-95" />
          <span className="font-mono text-[9.5px] tracking-[0.2em] uppercase">
            INDEX
          </span>
        </button>
      </div>

      {/* Crimson Ribbon Quick-Jump Drawer */}
      <AnimatePresence>
        {bookmarkOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={onToggleBookmark}
              className="fixed inset-0 z-30 bg-[#1E1C1A]/25 backdrop-blur-[2px]"
            />
            <motion.aside
              initial={{ opacity: 0, y: -14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -14 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="fixed top-20 right-6 z-40 w-[335px] bg-[#FAF8F3] border border-[#1E1C1A]/20 shadow-2xl p-5 text-[#1E1C1A]"
            >
              <div className="flex items-center justify-between border-b border-[#1E1C1A]/12 pb-3 mb-3">
                <div>
                  <div className="font-mono text-[10px] tracking-[0.24em] text-[#9E2A2B] uppercase font-semibold">
                    RIBBON BOOKMARK
                  </div>
                  <div
                    className="text-lg font-semibold mt-0.5"
                    style={{ fontFamily: 'var(--font-serif)' }}
                  >
                    Quick Chapter Jump
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onToggleBookmark}
                  className="p-1.5 text-[#1E1C1A]/60 hover:text-[#1E1C1A] cursor-pointer"
                  aria-label="Close bookmark drawer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="flex flex-col gap-1">
                {BOOK_SPREADS.map((spread, idx) => {
                  const active = isOpen && currentSpread === idx;
                  return (
                    <button
                      key={spread.id}
                      type="button"
                      onClick={() => onJumpToSpread(idx)}
                      className={`w-full text-left px-3 py-2 border transition-colors cursor-pointer flex items-center justify-between ${
                        active
                          ? 'bg-[#9E2A2B] border-[#9E2A2B] text-[#FAF8F3]'
                          : 'bg-transparent border-transparent hover:bg-[#1E1C1A]/5 hover:border-[#1E1C1A]/12 text-[#1E1C1A]'
                      }`}
                    >
                      <div className="flex items-baseline gap-2.5 min-w-0">
                        <span
                          className={`font-mono text-[11px] font-semibold ${
                            active ? 'text-[#FAF8F3]' : 'text-[#9E2A2B]'
                          }`}
                        >
                          {spread.chapterCode}
                        </span>
                        <span className="text-[12.5px] font-medium truncate">
                          {spread.shortTitle}
                        </span>
                      </div>
                      <span className="font-mono text-[10px] opacity-65 shrink-0 ml-2">
                        pp. {spread.left.pageNumber}–{spread.right.pageNumber}
                      </span>
                    </button>
                  );
                })}
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Bottom Floating Bar */}
      <div className="fixed bottom-6 inset-x-0 z-20 flex justify-center pointer-events-none px-4">
        {!isOpen ? (
          <button
            type="button"
            onClick={onOpenBook}
            className="pointer-events-auto px-5 py-2.5 bg-[#1E1C1A] hover:bg-[#9E2A2B] text-[#F5EFE4] font-mono text-[11px] tracking-[0.24em] uppercase transition-all cursor-pointer shadow-lg"
          >
            CLICK COVER OR PRESS → TO OPEN
          </button>
        ) : (
          <div className="pointer-events-auto flex items-center gap-1 bg-[#FAF8F3]/95 backdrop-blur-md border border-[#1E1C1A]/18 px-2 py-1.5 shadow-lg text-[#1E1C1A]">
            <button
              type="button"
              onClick={onPrevSpread}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 font-mono text-[11px] tracking-wider text-[#1E1C1A]/80 hover:text-[#1E1C1A] hover:bg-[#1E1C1A]/6 transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              <span>PREV</span>
            </button>

            <div className="px-4 py-1 border-x border-[#1E1C1A]/15 flex items-center gap-2.5 font-mono text-[11px]">
              <span className="text-[#767168]">
                {activeSpread.chapterCode === '00'
                  ? 'PREFACE'
                  : `CH. ${activeSpread.chapterCode}`}{' '}
                / PP. {activeSpread.left.pageNumber}–{activeSpread.right.pageNumber}
              </span>
              <span className="text-[#1E1C1A] font-medium hidden sm:inline">
                · {activeSpread.shortTitle}
              </span>
            </div>

            <button
              type="button"
              onClick={onNextSpread}
              disabled={currentSpread >= BOOK_SPREADS.length - 1}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 font-mono text-[11px] tracking-wider text-[#1E1C1A]/80 hover:text-[#1E1C1A] hover:bg-[#1E1C1A]/6 disabled:opacity-30 disabled:pointer-events-none transition-colors cursor-pointer"
            >
              <span>NEXT</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              onClick={onCloseBook}
              title="Reset to Cover"
              className="ml-1 inline-flex items-center gap-1 px-2.5 py-1.5 border-l border-[#1E1C1A]/15 font-mono text-[10px] tracking-wider text-[#767168] hover:text-[#9E2A2B] transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              <span className="hidden md:inline">Reset to Cover</span>
            </button>
          </div>
        )}
      </div>

      {/* Understated Studio Camera Zoom Controls (3D Book Mode only) */}
      {!readingMode && (
        <div className="fixed bottom-6 right-6 z-20 hidden sm:flex items-center bg-[#FAF8F3]/85 backdrop-blur-md border border-[#1E1C1A]/15 shadow-sm text-[#1E1C1A]">
          <button
            type="button"
            onClick={onZoomOut}
            disabled={zoom <= MIN_BOOK_ZOOM + 0.01}
            aria-label="Zoom out"
            title="Zoom out"
            className="p-2 hover:bg-[#1E1C1A]/6 disabled:opacity-30 disabled:pointer-events-none transition-colors cursor-pointer"
          >
            <Minus className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={onResetZoom}
            disabled={Math.abs(zoom - 1) <= 0.02}
            aria-label="Reset camera zoom"
            title="Reset view"
            className="px-2.5 py-1.5 border-x border-[#1E1C1A]/12 font-mono text-[10px] tabular-nums tracking-wider text-[#767168] hover:text-[#1E1C1A] disabled:opacity-45 disabled:pointer-events-none transition-colors cursor-pointer"
          >
            {Math.round(zoom * 100)}%
          </button>
          <button
            type="button"
            onClick={onZoomIn}
            disabled={zoom >= MAX_BOOK_ZOOM - 0.01}
            aria-label="Zoom in"
            title="Zoom in"
            className="p-2 hover:bg-[#1E1C1A]/6 disabled:opacity-30 disabled:pointer-events-none transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </>
  );
};
