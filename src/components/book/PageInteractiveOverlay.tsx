'use client';

import React, { useState } from 'react';
import { Html } from '@react-three/drei';
import { ArrowUpRight, Check, Copy, Download, GitBranch } from 'lucide-react';
import { BOOK_SPREADS } from '@/data/portfolioData';
import {
  getLeftStackZ,
  getRightStackZ,
  PAGE_WIDTH,
  RIGHT_FLYLEAF_Z,
} from './BookConstants';
import { BookSpread } from '@/types/book';

interface PageInteractiveOverlayProps {
  spread: BookSpread;
  spreadIndex: number;
  visible: boolean;
  onJumpToSpread: (targetIndex: number) => void;
}

export const PageInteractiveOverlay: React.FC<PageInteractiveOverlayProps> = ({
  spread,
  spreadIndex,
  visible,
  onJumpToSpread,
}) => {
  const [copiedEmail, setCopiedEmail] = useState(false);

  if (!visible) return null;

  const isLastSpread = spreadIndex >= BOOK_SPREADS.length - 1;
  const rightZ =
    (isLastSpread ? RIGHT_FLYLEAF_Z : getRightStackZ(spreadIndex)) + 0.004;
  const leftZ =
    (spreadIndex > 0 ? getLeftStackZ(spreadIndex - 1) : 0.002) + 0.004;

  const right = spread.right;
  const left = spread.left;

  const handleCopyEmail = async (email: string) => {
    try {
      await navigator.clipboard.writeText(email);
    } catch {
      // Ignore clipboard restrictions
    }
    setCopiedEmail(true);
    setTimeout(() => setCopiedEmail(false), 2200);
  };

  return (
    <>
      {/* Interactive Right-Hand Page Portal (640x880px at distanceFactor=2 => 3.2 x 4.4 units) */}
      <Html
        transform
        distanceFactor={2}
        position={[PAGE_WIDTH / 2, 0, rightZ]}
        zIndexRange={[40, 0]}
      >
        <div
          className="w-[640px] h-[880px] pointer-events-none select-none flex flex-col justify-between pl-[50px] pr-[75px] pt-[152px] pb-[86px] text-[#141414]"
          style={{ fontFamily: 'var(--font-sans)' }}
        >
          {/* SPREAD 0: Interactive Table of Contents */}
          {right.kind === 'toc' && (
            <div className="pointer-events-auto mt-2 flex flex-col bg-[#FAF8F3]/95">
              {(right.tocEntries ?? []).map((entry) => (
                <button
                  key={entry.chapterNumber}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onJumpToSpread(entry.spreadIndex);
                  }}
                  className="group w-full text-left border-t border-[#141414]/15 py-2.5 px-2 -mx-2 rounded-sm transition-colors hover:bg-[#141414]/[0.05] cursor-pointer"
                >
                  <div className="flex items-baseline justify-between">
                    <div className="flex items-baseline gap-2.5">
                      <span className="font-mono text-[11px] font-semibold text-[#8B1E1E] w-5">
                        {entry.chapterNumber}
                      </span>
                      <span
                        className="text-[15.5px] font-semibold text-[#141414] group-hover:text-[#8B1E1E] transition-colors"
                        style={{ fontFamily: 'var(--font-serif)' }}
                      >
                        {entry.title}
                      </span>
                    </div>
                    <span className="font-mono text-[10.5px] text-[#767168] group-hover:text-[#141414]">
                      {entry.pageRange} →
                    </span>
                  </div>
                  <p className="mt-0.5 pl-7 text-[11.5px] text-[#3F3D39]">
                    {entry.subtitle}
                  </p>
                </button>
              ))}
            </div>
          )}

          {/* SPREADS 1..5: Action Stamps below Canvas Blueprint */}
          {right.kind === 'project-blueprint' && (
            <div className="mt-auto pointer-events-auto flex flex-wrap items-center gap-2.5 pt-3 bg-[#FAF8F3]/90">
              {(right.links ?? []).map((link) => (
                <a
                  key={link.label}
                  href={link.url}
                  target="_blank"
                  rel="noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 font-mono text-[10.5px] font-semibold tracking-wide transition-colors ${
                    link.kind === 'live'
                      ? 'bg-[#141414] text-[#FAF8F3] hover:bg-[#8B1E1E]'
                      : 'bg-[#FAF8F3] text-[#141414] border border-[#141414]/35 hover:border-[#141414]'
                  }`}
                >
                  {link.kind === 'github' && <GitBranch className="w-3.5 h-3.5" />}
                  <span>{link.label}</span>
                </a>
              ))}
            </div>
          )}

          {/* SPREAD 7: Download Curriculum Vitae (PDF) Stamp */}
          {right.kind === 'colophon-craft' && right.resumeUrl && (
            <div className="pointer-events-auto mt-[215px]">
              <a
                href={right.resumeUrl}
                download="Akhil_Reddy_Resume.pdf"
                onClick={(e) => e.stopPropagation()}
                className="group flex items-center justify-between p-4 bg-[#F2EFE8] border border-[#141414]/25 hover:bg-[#141414] hover:text-[#FAF8F3] transition-colors shadow-sm"
              >
                <div>
                  <div className="font-mono text-[10px] font-semibold text-[#8B1E1E] group-hover:text-[#FAF8F3]/75">
                    CURRICULUM VITAE
                  </div>
                  <div
                    className="text-[17px] font-semibold mt-0.5"
                    style={{ fontFamily: 'var(--font-serif)' }}
                  >
                    {right.resumeLabel ?? 'Download Curriculum Vitae (PDF)'}
                  </div>
                </div>
                <Download className="w-4 h-4 opacity-75 group-hover:opacity-100" />
              </a>
            </div>
          )}
        </div>
      </Html>

      {/* SPREAD 7 Left Page: 1-Click Copy Email Stamp + Direct Social Links */}
      {left.kind === 'colophon-contact' && (
        <Html
          transform
          distanceFactor={2}
          position={[-PAGE_WIDTH / 2, 0, leftZ]}
          zIndexRange={[40, 0]}
        >
          <div className="w-[640px] h-[880px] pointer-events-none flex flex-col pl-[75px] pr-[50px] pt-[296px] gap-3">
            {left.email && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleCopyEmail(left.email!);
                }}
                className="pointer-events-auto w-full text-left bg-[#F2EFE8] border border-dashed border-[#141414]/40 hover:border-[#8B1E1E] p-4 transition-all cursor-pointer group shadow-sm"
              >
                <div className="flex items-center justify-between font-mono text-[10px] text-[#767168]">
                  <span>DIRECT CORRESPONDENCE</span>
                  <span className="inline-flex items-center gap-1 text-[#8B1E1E] font-semibold">
                    {copiedEmail ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        COPIED!
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        COPY EMAIL
                      </>
                    )}
                  </span>
                </div>
                <div className="mt-1.5 font-mono text-[14px] font-semibold text-[#141414] group-hover:text-[#8B1E1E] transition-colors">
                  {left.email}
                </div>
              </button>
            )}

            <div className="pointer-events-auto flex flex-col gap-2.5 mt-1">
              {(left.directLinks ?? []).map((link) => (
                <a
                  key={link.label}
                  href={link.url}
                  target="_blank"
                  rel="noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="group flex items-center justify-between px-3.5 py-2.5 bg-[#FAF8F3] border border-[#141414]/20 hover:bg-[#141414] hover:text-[#FAF8F3] transition-colors"
                >
                  <div>
                    <div className="font-mono text-[9.5px] font-semibold text-[#8B1E1E] group-hover:text-[#FAF8F3]/70">
                      {link.label.toUpperCase()}
                    </div>
                    <div className="text-[12.5px] font-medium mt-0.5">
                      {link.handle}
                    </div>
                  </div>
                  <ArrowUpRight className="w-3.5 h-3.5 opacity-65 group-hover:opacity-100" />
                </a>
              ))}
            </div>
          </div>
        </Html>
      )}
    </>
  );
};
