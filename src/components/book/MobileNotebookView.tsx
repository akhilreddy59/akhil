'use client';

import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowUpRight,
  Bookmark,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  Eraser,
  GitBranch,
  PenTool,
  Undo2,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { FEATURES } from '@/config/features';
import { BOOK_COVER, BOOK_SPREADS, PROFILE_INFO } from '@/data/portfolioData';
import { inkStore } from '@/lib/inkStore';
import { LeftPageData, RightPageData } from '@/types/book';

interface MobileNotebookViewProps {
  isOpen: boolean;
  currentSpread: number;
  bookmarkOpen: boolean;
  isMuted: boolean;
  onOpenBook: () => void;
  onCloseBook: () => void;
  onJumpToSpread: (spreadIndex: number) => void;
  onToggleBookmark: () => void;
  onToggleMute: () => void;
  onPlayPageTurn: () => void;
}

type MobilePageEntry =
  | { kind: 'left'; spreadIndex: number; data: LeftPageData }
  | { kind: 'right'; spreadIndex: number; data: RightPageData };

const MOBILE_PAGES: MobilePageEntry[] = BOOK_SPREADS.flatMap((spread, idx) => [
  { kind: 'left', spreadIndex: idx, data: spread.left },
  { kind: 'right', spreadIndex: idx, data: spread.right },
]);

export const MobileNotebookView: React.FC<MobileNotebookViewProps> = ({
  isOpen,
  currentSpread,
  bookmarkOpen,
  isMuted,
  onOpenBook,
  onCloseBook,
  onJumpToSpread,
  onToggleBookmark,
  onToggleMute,
  onPlayPageTurn,
}) => {
  const [pageIdx, setPageIdx] = useState(currentSpread * 2);
  const [direction, setDirection] = useState(1);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [mobileWriting, setMobileWriting] = useState(false);
  const [, setInkTick] = useState(0);
  const touchStartX = useRef<number | null>(null);
  const inkCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDrawingRef = useRef(false);

  const activeEntry = MOBILE_PAGES[pageIdx];
  const activePageKey = `${activeEntry.spreadIndex}-${activeEntry.kind}`;

  useEffect(() => {
    if (!FEATURES.interactivePen) return;
    return inkStore.subscribe(() => setInkTick((t) => t + 1));
  }, []);

  useEffect(() => {
    if (!FEATURES.interactivePen || !isOpen || !inkCanvasRef.current) return;
    inkStore.copyPageToCanvas(activePageKey, inkCanvasRef.current);
  });

  const goToPage = (next: number) => {
    const clamped = Math.max(0, Math.min(next, MOBILE_PAGES.length - 1));
    if (clamped === pageIdx) return;
    setDirection(clamped > pageIdx ? 1 : -1);
    setPageIdx(clamped);
    onPlayPageTurn();
    onJumpToSpread(Math.floor(clamped / 2));
  };

  const handleJumpChapter = (spreadIdx: number) => {
    const targetPage = spreadIdx * 2;
    setDirection(targetPage >= pageIdx ? 1 : -1);
    setPageIdx(targetPage);
    onPlayPageTurn();
    onJumpToSpread(spreadIdx);
  };

  const handleCopyEmail = async (email: string) => {
    try {
      await navigator.clipboard.writeText(email);
    } catch {
      // Ignore clipboard failure
    }
    setCopiedEmail(true);
    setTimeout(() => setCopiedEmail(false), 2000);
  };

  if (!isOpen) {
    return (
      <div className="w-full h-full bg-[#EAE4D7] flex flex-col items-center justify-center p-6 relative">
        <div className="absolute top-5 inset-x-5 flex items-center justify-between">
          <a
            href={PROFILE_INFO.links.resume}
            target="_blank"
            rel="noreferrer"
            download="Akhil_Reddy_Resume.pdf"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#1E1C1A] text-[#F5EFE4] font-mono text-[10px] tracking-widest uppercase shadow-sm"
          >
            <span>DOWNLOAD CV</span>
            <Download className="w-3 h-3" />
          </a>

          {FEATURES.interactivePen && (
            <button
              type="button"
              onClick={() => setMobileWriting((w) => !w)}
              aria-label="Toggle writing mode"
              className={`p-1.5 border ${
                mobileWriting
                  ? 'bg-[#1E1C1A] border-[#1E1C1A] text-[#C5A059]'
                  : 'bg-[#FAF8F3] border-[#1E1C1A]/20 text-[#1E1C1A]/75'
              }`}
            >
              <PenTool className="w-3.5 h-3.5" />
            </button>
          )}
          <button
            type="button"
            onClick={onToggleMute}
            aria-label="Toggle sound"
            className="p-2 bg-[#FAF8F3] border border-[#1E1C1A]/18 text-[#1E1C1A]/75 shadow-sm"
          >
            {isMuted ? (
              <VolumeX className="w-4 h-4" />
            ) : (
              <Volume2 className="w-4 h-4 text-[#9E2A2B]" />
            )}
          </button>
        </div>

        <motion.button
          type="button"
          whileTap={{ scale: 0.98 }}
          onClick={() => {
            setPageIdx(0);
            onOpenBook();
          }}
          className="w-full max-w-[310px] aspect-[3.2/4.4] bg-[#1E1C1A] border border-[#1E1C1A]/20 shadow-[0_24px_60px_rgba(60,52,40,0.32)] p-7 flex flex-col items-center justify-between text-center relative overflow-hidden cursor-pointer"
        >
          <div className="absolute right-0 top-2 bottom-2 w-2 bg-[#FAF7F0]" />

          <div className="w-14 h-14 rounded-full border border-[#F5EFE4]/40 flex items-center justify-center font-mono text-xs text-[#F5EFE4] mt-4">
            {BOOK_COVER.monogram}
          </div>

          <div className="px-2">
            <h1
              className="text-3xl font-bold tracking-tight text-[#F5EFE4] leading-tight"
              style={{ fontFamily: 'var(--font-serif)' }}
            >
              {BOOK_COVER.title}
            </h1>
            <p className="mt-3 text-xs text-[#F5EFE4]/75 leading-relaxed">
              {BOOK_COVER.subtitle}
            </p>
          </div>

          <div className="w-full">
            <div className="font-mono text-[10px] tracking-[0.2em] text-[#F5EFE4]/75">
              {BOOK_COVER.author}
            </div>
            <div className="font-mono text-[9.5px] tracking-[0.2em] text-[#F5EFE4]/50 mt-1">
              {BOOK_COVER.editionYear}
            </div>
            <div className="mt-6 font-mono text-[10px] tracking-[0.25em] text-[#9E2A2B] bg-[#FAF8F3] py-1.5 px-2 uppercase font-semibold">
              TAP TO OPEN VOLUME →
            </div>
          </div>
        </motion.button>
      </div>
    );
  }

  const entry = MOBILE_PAGES[pageIdx];

  return (
    <div
      className="w-full h-full bg-[#EAE4D7] flex flex-col justify-between p-3 pt-4 pb-5 relative overflow-hidden"
      onTouchStart={(e) => {
        if (FEATURES.interactivePen && mobileWriting) return;
        touchStartX.current = e.touches[0].clientX;
      }}
      onTouchEnd={(e) => {
        if (FEATURES.interactivePen && mobileWriting) return;
        if (touchStartX.current === null) return;
        const dx = e.changedTouches[0].clientX - touchStartX.current;
        touchStartX.current = null;
        if (dx < -48) goToPage(pageIdx + 1);
        else if (dx > 48) goToPage(pageIdx - 1);
      }}
    >
      {/* Top Pocket Header */}
      <div className="flex items-center justify-between px-1 pb-2.5 gap-2">
        <button
          type="button"
          onClick={onCloseBook}
          className="font-mono text-[10px] tracking-[0.16em] text-[#1E1C1A] border border-[#1E1C1A]/20 px-2.5 py-1.5 bg-[#FAF8F3]"
        >
          COVER
        </button>

        <div className="flex items-center gap-1.5">
          <a
            href={PROFILE_INFO.links.resume}
            target="_blank"
            rel="noreferrer"
            download="Akhil_Reddy_Resume.pdf"
            className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-[#1E1C1A] text-[#F5EFE4] font-mono text-[10px] tracking-wider uppercase"
          >
            <span>CV</span>
            <Download className="w-3 h-3" />
          </a>
          {FEATURES.interactivePen && (
            <button
              type="button"
              onClick={() => setMobileWriting((w) => !w)}
              aria-label="Toggle writing mode"
              className={`p-1.5 border ${
                mobileWriting
                  ? 'bg-[#1E1C1A] border-[#1E1C1A] text-[#C5A059]'
                  : 'bg-[#FAF8F3] border-[#1E1C1A]/20 text-[#1E1C1A]/75'
              }`}
            >
              <PenTool className="w-3.5 h-3.5" />
            </button>
          )}
          <button
            type="button"
            onClick={onToggleMute}
            aria-label="Toggle sound"
            className="p-1.5 bg-[#FAF8F3] border border-[#1E1C1A]/20 text-[#1E1C1A]/75"
          >
            {isMuted ? (
              <VolumeX className="w-3.5 h-3.5" />
            ) : (
              <Volume2 className="w-3.5 h-3.5 text-[#9E2A2B]" />
            )}
          </button>
          <button
            type="button"
            onClick={onToggleBookmark}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 bg-[#9E2A2B] text-[#FAF8F3] font-mono text-[10px] tracking-widest uppercase"
          >
            <Bookmark className="w-3 h-3" />
            <span>INDEX</span>
          </button>
        </div>
      </div>

      {/* Single-Page Pocket Notebook Sheet */}
      <div className="flex-1 min-h-0 relative">
        <AnimatePresence mode="wait" custom={direction}>
          <motion.article
            key={pageIdx}
            custom={direction}
            initial={{ opacity: 0, x: direction * 28 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -direction * 28 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="w-full h-full bg-[#FAF8F3] text-[#141414] shadow-2xl border border-[#141414]/15 flex flex-col justify-between p-5 overflow-y-auto paper-scroll"
          >
            <div>
              <div className="flex items-center justify-between border-b border-[#141414]/15 pb-2 font-mono text-[10px] text-[#767168]">
                <span className="truncate pr-2">{entry.data.runningHeader}</span>
                <span className="shrink-0 font-serif font-semibold text-[#141414]">
                  {entry.data.pageNumber}
                </span>
              </div>

              {/* Left Page Content */}
              {entry.kind === 'left' && (
                <div className="mt-4">
                  <div className="font-mono text-[10px] font-semibold text-[#8B1E1E] tracking-widest">
                    {entry.data.chapterLabel}
                  </div>
                  <h2
                    className="text-3xl font-bold mt-1 leading-tight"
                    style={{ fontFamily: 'var(--font-serif)' }}
                  >
                    {entry.data.title}
                  </h2>
                  {entry.data.subtitle && (
                    <p
                      className="text-sm italic text-[#3F3D39] mt-1"
                      style={{ fontFamily: 'var(--font-serif)' }}
                    >
                      {entry.data.subtitle}
                    </p>
                  )}

                  {entry.data.kind === 'preface' && (
                    <div className="mt-4 space-y-3 text-[13.5px] leading-relaxed text-[#141414]">
                      {(entry.data.bioLines ?? []).map((line, i) => (
                        <p
                          key={line}
                          className={
                            i === 0
                              ? 'first-letter:font-serif first-letter:text-[40px] first-letter:font-bold first-letter:text-[#8B1E1E] first-letter:float-left first-letter:mr-2.5 first-letter:leading-[0.85]'
                              : undefined
                          }
                        >
                          {line}
                        </p>
                      ))}
                      <div className="mt-4 border border-[#141414]/15 p-3 bg-[#F2EFE8] space-y-2">
                        <div>
                          <div className="font-mono text-[9px] text-[#767168]">
                            EDUCATION
                          </div>
                          <div className="text-xs font-medium mt-0.5">
                            {entry.data.education}
                          </div>
                        </div>
                        <div>
                          <div className="font-mono text-[9px] text-[#767168]">
                            EXPERIENCE
                          </div>
                          <div className="text-xs font-semibold text-[#8B1E1E] mt-0.5">
                            {entry.data.experience}
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {entry.data.kind === 'project-chapter' && (
                    <div className="mt-4 space-y-4">
                      <p className="text-[13.5px] leading-relaxed text-[#141414] first-letter:font-serif first-letter:text-[40px] first-letter:font-bold first-letter:text-[#8B1E1E] first-letter:float-left first-letter:mr-2.5 first-letter:leading-[0.85]">
                        {entry.data.narrative}
                      </p>
                      <ul className="space-y-2 text-[12.5px] text-[#3F3D39]">
                        {(entry.data.architecturePoints ?? []).map((n) => (
                          <li key={n} className="flex gap-2">
                            <span className="text-[#8B1E1E]">—</span>
                            <span>{n}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {entry.data.kind === 'arsenal-skills' && (
                    <div className="mt-4 space-y-3">
                      {(entry.data.skillGroups ?? []).map((g) => (
                        <div key={g.category} className="border-b border-[#141414]/12 pb-2.5">
                          <div className="font-mono text-[9.5px] text-[#8B1E1E] font-semibold uppercase">
                            {g.category}
                          </div>
                          <div className="flex flex-wrap gap-1.5 mt-1.5">
                            {g.items.map((item) => (
                              <span
                                key={item}
                                className="px-2 py-0.5 bg-[#F2EFE8] border border-[#141414]/12 font-mono text-[10.5px]"
                              >
                                {item}
                              </span>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {entry.data.kind === 'colophon-contact' && (
                    <div className="mt-4 space-y-3">
                      <p
                        className="text-base font-semibold"
                        style={{ fontFamily: 'var(--font-serif)' }}
                      >
                        {entry.data.availability}
                      </p>
                      {entry.data.email && (
                        <button
                          type="button"
                          onClick={() => handleCopyEmail(entry.data.email!)}
                          className="w-full text-left border border-dashed border-[#141414]/35 bg-[#F2EFE8] p-3.5"
                        >
                          <div className="flex items-center justify-between font-mono text-[9.5px] text-[#767168]">
                            <span>DIRECT EMAIL</span>
                            <span className="text-[#8B1E1E] inline-flex items-center gap-1">
                              {copiedEmail ? (
                                <>
                                  <Check className="w-3 h-3" /> COPIED!
                                </>
                              ) : (
                                <>
                                  <Copy className="w-3 h-3" /> COPY EMAIL
                                </>
                              )}
                            </span>
                          </div>
                          <div className="font-mono text-xs font-semibold mt-1 break-all">
                            {entry.data.email}
                          </div>
                        </button>
                      )}
                      <div className="space-y-2">
                        {(entry.data.directLinks ?? []).map((link) => (
                          <a
                            key={link.label}
                            href={link.url}
                            target="_blank"
                            rel="noreferrer"
                            className="flex items-center justify-between p-2.5 border border-[#141414]/15 bg-[#F2EFE8]"
                          >
                            <div>
                              <div className="font-mono text-[9px] text-[#8B1E1E]">
                                {link.label.toUpperCase()}
                              </div>
                              <div className="text-xs font-medium">
                                {link.handle}
                              </div>
                            </div>
                            <ArrowUpRight className="w-3.5 h-3.5" />
                          </a>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Right Page Content */}
              {entry.kind === 'right' && (
                <div className="mt-4">
                  <h2
                    className="text-2xl font-bold leading-tight"
                    style={{ fontFamily: 'var(--font-serif)' }}
                  >
                    {entry.data.title}
                  </h2>
                  {entry.data.caption && (
                    <p className="text-xs text-[#3F3D39] mt-1.5 leading-relaxed">
                      {entry.data.caption}
                    </p>
                  )}

                  {entry.data.kind === 'toc' && (
                    <div className="mt-3 divide-y divide-[#141414]/15">
                      {(entry.data.tocEntries ?? []).map((item) => (
                        <button
                          key={item.chapterNumber}
                          type="button"
                          onClick={() => handleJumpChapter(item.spreadIndex)}
                          className="w-full text-left py-2.5 flex items-baseline justify-between gap-2"
                        >
                          <div>
                            <span className="font-mono text-[10px] text-[#8B1E1E] mr-2">
                              {item.chapterNumber}
                            </span>
                            <span
                              className="text-sm font-semibold"
                              style={{ fontFamily: 'var(--font-serif)' }}
                            >
                              {item.title}
                            </span>
                            <p className="text-[11px] text-[#3F3D39] mt-0.5 pl-5">
                              {item.subtitle}
                            </p>
                          </div>
                          <span className="font-mono text-[10px] text-[#767168] shrink-0">
                            {item.pageRange} →
                          </span>
                        </button>
                      ))}
                    </div>
                  )}

                  {entry.data.kind === 'project-blueprint' && (
                    <div className="mt-3 space-y-3">
                      <div className="space-y-2">
                        {(entry.data.diagramNodes ?? []).map((node, idx) => (
                          <div
                            key={node.label}
                            className="bg-[#F2EFE8] border border-[#141414]/15 p-2.5"
                          >
                            <div className="flex items-baseline gap-2">
                              <span className="font-mono text-[10px] font-semibold text-[#8B1E1E]">
                                0{idx + 1}
                              </span>
                              <span
                                className="text-sm font-semibold"
                                style={{ fontFamily: 'var(--font-serif)' }}
                              >
                                {node.label}
                              </span>
                            </div>
                            <p className="text-[11px] text-[#3F3D39] pl-6 mt-0.5">
                              {node.detail}
                            </p>
                          </div>
                        ))}
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        {(entry.data.metrics ?? []).map((m) => (
                          <div
                            key={m.label}
                            className="bg-[#F2EFE8] border border-[#141414]/12 p-2.5"
                          >
                            <div
                              className="text-base font-bold"
                              style={{ fontFamily: 'var(--font-serif)' }}
                            >
                              {m.value}
                            </div>
                            <div className="font-mono text-[9px] text-[#767168]">
                              {m.label}
                            </div>
                          </div>
                        ))}
                      </div>

                      <div className="flex flex-wrap gap-1">
                        {(entry.data.stack ?? []).map((s) => (
                          <span
                            key={s}
                            className="px-2 py-0.5 bg-[#F2EFE8] border border-[#141414]/12 font-mono text-[10px]"
                          >
                            {s}
                          </span>
                        ))}
                      </div>

                      <div className="flex flex-wrap gap-2 pt-1">
                        {(entry.data.links ?? []).map((link) => (
                          <a
                            key={link.label}
                            href={link.url}
                            target="_blank"
                            rel="noreferrer"
                            className={`inline-flex items-center gap-1.5 px-3 py-2 font-mono text-[10.5px] font-semibold ${
                              link.kind === 'live'
                                ? 'bg-[#141414] text-[#FAF8F3]'
                                : 'border border-[#141414]/30 text-[#141414]'
                            }`}
                          >
                            {link.kind === 'github' && (
                              <GitBranch className="w-3 h-3" />
                            )}
                            <span>{link.label}</span>
                          </a>
                        ))}
                      </div>
                    </div>
                  )}

                  {entry.data.kind === 'credentials' && (
                    <div className="mt-4 space-y-2.5">
                      {(entry.data.certifications ?? []).map((cert) => (
                        <div
                          key={cert}
                          className="p-3 bg-[#F2EFE8] border border-[#141414]/15"
                        >
                          <div className="font-mono text-[9px] text-[#8B1E1E]">
                            VERIFIED CREDENTIAL
                          </div>
                          <div
                            className="text-sm font-semibold mt-1"
                            style={{ fontFamily: 'var(--font-serif)' }}
                          >
                            {cert}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {entry.data.kind === 'colophon-craft' && (
                    <div className="mt-4 space-y-3">
                      {(entry.data.colophonParagraphs ?? []).map((p) => (
                        <p key={p} className="text-xs leading-relaxed text-[#3F3D39]">
                          {p}
                        </p>
                      ))}
                      {entry.data.resumeUrl && (
                        <a
                          href={entry.data.resumeUrl}
                          download="Akhil_Reddy_Resume.pdf"
                          className="flex items-center justify-between p-3.5 bg-[#141414] text-[#FAF8F3]"
                        >
                          <div>
                            <div className="font-mono text-[9px] text-[#FAF8F3]/65">
                              CURRICULUM VITAE
                            </div>
                            <div
                              className="text-sm font-semibold mt-0.5"
                              style={{ fontFamily: 'var(--font-serif)' }}
                            >
                              {entry.data.resumeLabel}
                            </div>
                          </div>
                          <Download className="w-4 h-4" />
                        </a>
                      )}
                      <p
                        className="pt-2 text-sm italic text-[#3F3D39]"
                        style={{ fontFamily: 'var(--font-serif)' }}
                      >
                        “{entry.data.signOffQuote}”
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="mt-5 pt-2 border-t border-[#141414]/12 flex items-center justify-between font-mono text-[9px] text-[#767168]">
              <span>{entry.data.marginalia}</span>
              <span>SWIPE ↔</span>
            </div>
          </motion.article>
        </AnimatePresence>

        {/* Ephemeral Mobile Ink Overlay Canvas (when interactivePen is enabled) */}
        {FEATURES.interactivePen && (
          <canvas
            ref={inkCanvasRef}
            width={512}
            height={704}
            onPointerDown={
              mobileWriting
                ? (e) => {
                    const rect = e.currentTarget.getBoundingClientRect();
                    const u = (e.clientX - rect.left) / rect.width;
                    const v = 1 - (e.clientY - rect.top) / rect.height;
                    isDrawingRef.current = true;
                    e.currentTarget.setPointerCapture(e.pointerId);
                    inkStore.beginStroke(activePageKey, u, v);
                    inkStore.copyPageToCanvas(activePageKey, e.currentTarget);
                  }
                : undefined
            }
            onPointerMove={
              mobileWriting
                ? (e) => {
                    if (!isDrawingRef.current) return;
                    const rect = e.currentTarget.getBoundingClientRect();
                    const u = Math.max(
                      0,
                      Math.min(1, (e.clientX - rect.left) / rect.width)
                    );
                    const v = Math.max(
                      0,
                      Math.min(1, 1 - (e.clientY - rect.top) / rect.height)
                    );
                    inkStore.appendPoint(activePageKey, u, v);
                    inkStore.copyPageToCanvas(activePageKey, e.currentTarget);
                  }
                : undefined
            }
            onPointerUp={
              mobileWriting
                ? () => {
                    if (!isDrawingRef.current) return;
                    isDrawingRef.current = false;
                    inkStore.endStroke();
                  }
                : undefined
            }
            onPointerCancel={
              mobileWriting
                ? () => {
                    if (!isDrawingRef.current) return;
                    isDrawingRef.current = false;
                    inkStore.endStroke();
                  }
                : undefined
            }
            className={`absolute inset-0 w-full h-full z-10 ${
              mobileWriting
                ? 'pointer-events-auto touch-none'
                : 'pointer-events-none'
            }`}
          />
        )}
      </div>

      {/* Bottom Mobile Navigation or Writing Controls */}
      {FEATURES.interactivePen && mobileWriting ? (
        <div className="pt-3 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => {
              inkStore.undoLastStroke([activePageKey]);
              if (inkCanvasRef.current) {
                inkStore.copyPageToCanvas(activePageKey, inkCanvasRef.current);
              }
            }}
            disabled={!inkStore.hasStrokesOnPage(activePageKey)}
            className="px-3 py-2 bg-[#FAF8F3] border border-[#1E1C1A]/20 text-[#1E1C1A] font-mono text-[11px] disabled:opacity-35 inline-flex items-center gap-1"
          >
            <Undo2 className="w-3.5 h-3.5" /> Undo
          </button>
          <button
            type="button"
            onClick={() => {
              inkStore.clearPages([activePageKey]);
              if (inkCanvasRef.current) {
                inkStore.copyPageToCanvas(activePageKey, inkCanvasRef.current);
              }
            }}
            disabled={!inkStore.hasStrokesOnPage(activePageKey)}
            className="px-3 py-2 bg-[#FAF8F3] border border-[#1E1C1A]/20 text-[#1E1C1A] font-mono text-[11px] disabled:opacity-35 inline-flex items-center gap-1"
          >
            <Eraser className="w-3.5 h-3.5" /> Clear
          </button>
          <button
            type="button"
            onClick={() => setMobileWriting(false)}
            className="px-3.5 py-2 bg-[#1E1C1A] text-[#FAF7F0] font-mono text-[11px] inline-flex items-center gap-1"
          >
            <Check className="w-3.5 h-3.5" /> Done
          </button>
        </div>
      ) : (
        <div className="pt-3 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => goToPage(pageIdx - 1)}
            disabled={pageIdx === 0}
            className="px-3 py-2 bg-[#FAF8F3] border border-[#1E1C1A]/20 text-[#1E1C1A] font-mono text-[11px] disabled:opacity-35 inline-flex items-center gap-1"
          >
            <ChevronLeft className="w-3.5 h-3.5" /> PREV
          </button>
          <div className="font-mono text-[11px] text-[#1E1C1A]/75 font-medium">
            P. {entry.data.pageNumber} ({pageIdx + 1}/{MOBILE_PAGES.length})
          </div>
          <button
            type="button"
            onClick={() => goToPage(pageIdx + 1)}
            disabled={pageIdx === MOBILE_PAGES.length - 1}
            className="px-3 py-2 bg-[#FAF8F3] border border-[#1E1C1A]/20 text-[#1E1C1A] font-mono text-[11px] disabled:opacity-35 inline-flex items-center gap-1"
          >
            NEXT <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Mobile Bookmark Drawer */}
      <AnimatePresence>
        {bookmarkOpen && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            className="fixed inset-x-3 top-14 z-40 bg-[#FAF8F3] border border-[#1E1C1A]/20 p-4 shadow-2xl text-[#1E1C1A]"
          >
            <div className="flex items-center justify-between pb-2.5 border-b border-[#1E1C1A]/12 mb-2">
              <span className="font-mono text-[10px] tracking-[0.2em] text-[#9E2A2B] font-semibold">
                CHAPTER INDEX
              </span>
              <button
                type="button"
                onClick={onToggleBookmark}
                className="p-1 text-[#1E1C1A]/70"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-1">
              {BOOK_SPREADS.map((sp, idx) => (
                <button
                  key={sp.id}
                  type="button"
                  onClick={() => handleJumpChapter(idx)}
                  className={`w-full text-left px-3 py-2 flex justify-between items-center font-mono text-xs ${
                    Math.floor(pageIdx / 2) === idx
                      ? 'bg-[#9E2A2B] text-[#FAF8F3]'
                      : 'text-[#1E1C1A]/85'
                  }`}
                >
                  <span className="truncate pr-2">
                    {sp.chapterCode} · {sp.shortTitle}
                  </span>
                  <span className="text-[10px] opacity-65 shrink-0">
                    p.{sp.left.pageNumber}
                  </span>
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
