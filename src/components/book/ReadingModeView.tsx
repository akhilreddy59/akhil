'use client';

import React, { useState } from 'react';
import { ArrowUpRight, Check, Copy, Download, GitBranch } from 'lucide-react';
import { BOOK_COVER, BOOK_SPREADS } from '@/data/portfolioData';

interface ReadingModeViewProps {
  isOpen: boolean;
  currentSpread: number;
  onOpenBook: () => void;
  onJumpToSpread: (index: number) => void;
}

export const ReadingModeView: React.FC<ReadingModeViewProps> = ({
  isOpen,
  currentSpread,
  onOpenBook,
  onJumpToSpread,
}) => {
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [expandedNodeIdx, setExpandedNodeIdx] = useState<number | null>(0);

  const handleCopyEmail = async (email: string) => {
    try {
      await navigator.clipboard.writeText(email);
    } catch {
      // Ignore clipboard failure
    }
    setCopiedEmail(true);
    setTimeout(() => setCopiedEmail(false), 2200);
  };

  if (!isOpen) {
    return (
      <div className="w-full h-full bg-[#EAE4D7] flex items-center justify-center p-6 pt-20 pb-24">
        <button
          type="button"
          onClick={onOpenBook}
          className="group relative w-[340px] sm:w-[380px] aspect-[3.34/4.68] bg-[#1E1C1A] border border-[#1E1C1A]/30 shadow-[0_28px_70px_rgba(60,52,40,0.28)] p-10 flex flex-col items-center justify-between text-center cursor-pointer transition-transform hover:-translate-y-1"
        >
          <div className="absolute right-0 top-3 bottom-3 w-2.5 bg-[#FAF7F0] border-l border-[#1E1C1A]/20" />
          <div className="w-16 h-16 rounded-full border border-[#F5EFE4]/40 flex items-center justify-center font-mono text-xs text-[#F5EFE4] mt-3">
            {BOOK_COVER.monogram}
          </div>
          <div>
            <h1
              className="text-4xl font-bold text-[#F5EFE4] tracking-tight"
              style={{ fontFamily: 'var(--font-serif)' }}
            >
              {BOOK_COVER.title}
            </h1>
            <p className="mt-3 text-xs text-[#F5EFE4]/75 leading-relaxed">
              {BOOK_COVER.subtitle}
            </p>
          </div>
          <div className="w-full">
            <div className="font-mono text-[10px] tracking-[0.22em] text-[#F5EFE4]/70">
              {BOOK_COVER.author}
            </div>
            <div className="font-mono text-[9.5px] tracking-[0.2em] text-[#F5EFE4]/45 mt-1">
              {BOOK_COVER.editionYear}
            </div>
            <div className="mt-6 font-mono text-[10px] tracking-[0.24em] text-[#9E2A2B] bg-[#FAF7F0] py-2 px-3 font-semibold">
              {BOOK_COVER.prompt}
            </div>
          </div>
        </button>
      </div>
    );
  }

  const spread = BOOK_SPREADS[currentSpread];
  const { left, right } = spread;

  return (
    <div className="w-full h-full bg-[#EAE4D7] flex items-center justify-center px-6 pt-20 pb-24 overflow-y-auto">
      <div className="w-full max-w-[1040px] bg-[#FAF7F0] shadow-[0_24px_64px_rgba(70,60,46,0.18)] border border-[#1E1C1A]/15 grid grid-cols-1 md:grid-cols-2 relative min-h-[620px]">
        {/* Subtle center spine gutter shadow */}
        <div className="hidden md:block pointer-events-none absolute inset-y-0 left-1/2 -translate-x-1/2 w-10 bg-gradient-to-r from-transparent via-[#1E1C1A]/[0.08] to-transparent z-10" />

        {/* LEFT PAGE */}
        <section className="flex flex-col justify-between pl-10 pr-8 md:pl-12 md:pr-9 py-9 border-b md:border-b-0 md:border-r border-[#1E1C1A]/10 text-[#141414]">
          <div>
            <div className="flex items-center justify-between border-b border-[#1E1C1A]/12 pb-2.5 font-mono text-[10px] text-[#767168] tracking-widest">
              <span>{left.runningHeader}</span>
              <span>{left.marginalia}</span>
            </div>

            <div className="mt-6">
              <div className="font-mono text-[10px] font-semibold text-[#9E2A2B] tracking-widest">
                {left.chapterLabel}
              </div>
              <h2
                className="text-3xl font-bold mt-1.5 leading-tight"
                style={{ fontFamily: 'var(--font-serif)' }}
              >
                {left.title}
              </h2>
              {left.subtitle && (
                <p
                  className="text-sm italic text-[#3F3D39] mt-1"
                  style={{ fontFamily: 'var(--font-serif)' }}
                >
                  {left.subtitle}
                </p>
              )}
              <div className="w-12 h-px bg-[#1E1C1A]/25 my-4" />
            </div>

            {left.kind === 'preface' && (
              <div className="space-y-4 text-[14px] leading-[1.65] text-[#141414]">
                {(left.bioLines ?? []).map((line, i) => (
                  <p
                    key={line}
                    className={
                      i === 0
                        ? 'first-letter:font-serif first-letter:text-[42px] first-letter:font-bold first-letter:text-[#9E2A2B] first-letter:float-left first-letter:mr-2.5 first-letter:leading-[0.85]'
                        : undefined
                    }
                  >
                    {line}
                  </p>
                ))}
                <div className="mt-5 border-t border-b border-[#1E1C1A]/15 py-3.5 space-y-2.5 text-[12.5px]">
                  <div>
                    <span className="font-mono text-[9.5px] text-[#767168] block">
                      EDUCATION
                    </span>
                    <span className="font-medium">{left.education}</span>
                  </div>
                  <div>
                    <span className="font-mono text-[9.5px] text-[#767168] block">
                      EXPERIENCE
                    </span>
                    <span className="font-semibold text-[#9E2A2B]">
                      {left.experience}
                    </span>
                  </div>
                </div>
                <div
                  className="pt-3 text-xl italic text-[#141414]"
                  style={{ fontFamily: 'var(--font-serif)' }}
                >
                  {left.signatureText}
                </div>
              </div>
            )}

            {left.kind === 'project-chapter' && (
              <div className="space-y-5">
                <p className="text-[14px] leading-[1.65] text-[#141414] first-letter:font-serif first-letter:text-[42px] first-letter:font-bold first-letter:text-[#9E2A2B] first-letter:float-left first-letter:mr-2.5 first-letter:leading-[0.85]">
                  {left.narrative}
                </p>
                <div>
                  <div className="font-mono text-[10px] font-semibold text-[#767168] tracking-wider mb-2.5">
                    ARCHITECTURE &amp; EXECUTION
                  </div>
                  <ul className="space-y-2.5 text-[13px] leading-relaxed text-[#3F3D39]">
                    {(left.architecturePoints ?? []).map((pt) => (
                      <li key={pt} className="flex gap-2.5">
                        <span className="text-[#9E2A2B] shrink-0">—</span>
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}

            {left.kind === 'arsenal-skills' && (
              <div className="space-y-4">
                {(left.skillGroups ?? []).map((group) => (
                  <div
                    key={group.category}
                    className="border-b border-[#1E1C1A]/12 pb-3"
                  >
                    <div className="font-mono text-[10px] font-semibold text-[#9E2A2B] uppercase tracking-wider">
                      {group.category}
                    </div>
                    <p className="mt-1.5 text-[14px] font-medium text-[#141414]">
                      {group.items.join('  ·  ')}
                    </p>
                  </div>
                ))}
              </div>
            )}

            {left.kind === 'colophon-contact' && (
              <div className="space-y-4">
                <p
                  className="text-lg font-semibold leading-snug"
                  style={{ fontFamily: 'var(--font-serif)' }}
                >
                  {left.availability}
                </p>
                {left.email && (
                  <button
                    type="button"
                    onClick={() => handleCopyEmail(left.email!)}
                    className="w-full text-left border border-dashed border-[#1E1C1A]/35 hover:border-[#9E2A2B] bg-[#F2EFE8] p-4 transition-colors cursor-pointer"
                  >
                    <div className="flex items-center justify-between font-mono text-[10px] text-[#767168]">
                      <span>DIRECT CORRESPONDENCE</span>
                      <span className="inline-flex items-center gap-1 text-[#9E2A2B] font-semibold">
                        {copiedEmail ? (
                          <>
                            <Check className="w-3.5 h-3.5" /> COPIED!
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" /> COPY EMAIL
                          </>
                        )}
                      </span>
                    </div>
                    <div className="mt-1 font-mono text-[13.5px] font-semibold text-[#141414]">
                      {left.email}
                    </div>
                  </button>
                )}
                <div className="space-y-2 pt-1">
                  {(left.directLinks ?? []).map((link) => (
                    <a
                      key={link.label}
                      href={link.url}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center justify-between px-3.5 py-2.5 border border-[#1E1C1A]/15 hover:bg-[#1E1C1A] hover:text-[#FAF7F0] transition-colors"
                    >
                      <div>
                        <div className="font-mono text-[9.5px] text-[#9E2A2B]">
                          {link.label.toUpperCase()}
                        </div>
                        <div className="text-[13px] font-medium">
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

          <div className="mt-8 pt-2.5 border-t border-[#1E1C1A]/12 flex items-center justify-between">
            <span
              className="text-sm font-semibold"
              style={{ fontFamily: 'var(--font-serif)' }}
            >
              {left.pageNumber}
            </span>
            <span className="font-mono text-[9.5px] text-[#767168]">
              SELECTED SYSTEMS · MONOGRAPH
            </span>
          </div>
        </section>

        {/* RIGHT PAGE */}
        <section className="flex flex-col justify-between pl-8 pr-10 md:pl-9 md:pr-12 py-9 text-[#141414]">
          <div>
            <div className="flex items-center justify-between border-b border-[#1E1C1A]/12 pb-2.5 font-mono text-[10px] text-[#767168] tracking-widest">
              <span>{right.marginalia}</span>
              <span>{right.runningHeader}</span>
            </div>

            <div className="mt-6">
              <h2
                className="text-2xl font-bold leading-tight"
                style={{ fontFamily: 'var(--font-serif)' }}
              >
                {right.title}
              </h2>
              {right.caption && (
                <p className="text-[12.5px] text-[#3F3D39] mt-1.5 leading-relaxed">
                  {right.caption}
                </p>
              )}
            </div>

            {right.kind === 'toc' && (
              <div className="mt-5 flex flex-col">
                {(right.tocEntries ?? []).map((entry, idx, arr) => (
                  <button
                    key={entry.chapterNumber}
                    type="button"
                    onClick={() => onJumpToSpread(entry.spreadIndex)}
                    className={`group w-full text-left border-t border-[#8C8272]/25 py-3 px-2 -mx-2 hover:bg-[#8C8272]/[0.07] transition-colors cursor-pointer ${
                      idx === arr.length - 1 ? 'border-b border-[#8C8272]/25' : ''
                    }`}
                  >
                    <div className="flex items-baseline justify-between gap-4">
                      <div className="flex items-baseline gap-3 min-w-0">
                        <span className="font-mono text-[11px] font-medium text-[#9E2A2B]/85 w-6 shrink-0">
                          {entry.chapterNumber}
                        </span>
                        <span
                          className="text-[16px] font-semibold text-[#1E1C1A] group-hover:text-[#0F0E0D] transition-colors truncate"
                          style={{ fontFamily: 'var(--font-serif)' }}
                        >
                          {entry.title}
                        </span>
                      </div>
                      <span className="font-mono text-[10.5px] tabular-nums text-[#767168] group-hover:text-[#1E1C1A] shrink-0 inline-flex items-center gap-1.5 transition-colors">
                        <span>{entry.pageRange}</span>
                        <span className="inline-block transition-transform duration-200 group-hover:translate-x-0.5">
                          →
                        </span>
                      </span>
                    </div>
                    <p className="text-[11.5px] text-[#6B655C] pl-9 mt-1 leading-snug">
                      {entry.subtitle}
                    </p>
                  </button>
                ))}
              </div>
            )}

            {right.kind === 'project-blueprint' && (
              <div className="mt-5 space-y-4">
                <div className="space-y-2">
                  {(right.diagramNodes ?? []).map((node, idx) => {
                    const expanded = expandedNodeIdx === idx;
                    return (
                      <div key={node.label}>
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedNodeIdx(expanded ? null : idx)
                          }
                          className={`w-full text-left p-3 border transition-colors cursor-pointer ${
                            expanded
                              ? 'bg-[#F2EFE8] border-[#1E1C1A]/35'
                              : 'bg-[#FAF7F0] border-[#1E1C1A]/15 hover:border-[#1E1C1A]/30'
                          }`}
                        >
                          <div className="flex items-baseline justify-between">
                            <div className="flex items-baseline gap-2.5">
                              <span className="font-mono text-[10px] font-semibold text-[#9E2A2B]">
                                0{idx + 1}
                              </span>
                              <span
                                className="text-[15px] font-semibold"
                                style={{ fontFamily: 'var(--font-serif)' }}
                              >
                                {node.label}
                              </span>
                            </div>
                            <span className="font-mono text-[10px] text-[#767168]">
                              {expanded ? '−' : '+'}
                            </span>
                          </div>
                          {expanded && (
                            <p className="text-[12px] text-[#3F3D39] pl-6 mt-1">
                              {node.detail}
                            </p>
                          )}
                        </button>
                        {idx < (right.diagramNodes?.length ?? 0) - 1 && (
                          <div className="text-center font-mono text-[11px] text-[#9E2A2B]/70 leading-none py-0.5">
                            ↓
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                <div className="grid grid-cols-2 gap-3 pt-1">
                  {(right.metrics ?? []).map((m) => (
                    <div
                      key={m.label}
                      className="border border-[#1E1C1A]/15 bg-[#F2EFE8]/60 p-3"
                    >
                      <div
                        className="text-xl font-bold"
                        style={{ fontFamily: 'var(--font-serif)' }}
                      >
                        {m.value}
                      </div>
                      <div className="font-mono text-[9.5px] text-[#767168] uppercase mt-0.5">
                        {m.label}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="font-mono text-[10.5px] text-[#767168]">
                  SPEC // {(right.stack ?? []).join(' · ')}
                </div>

                <div className="flex flex-wrap gap-2 pt-1">
                  {(right.links ?? []).map((link) => (
                    <a
                      key={link.label}
                      href={link.url}
                      target="_blank"
                      rel="noreferrer"
                      className={`inline-flex items-center gap-1.5 px-3.5 py-2 font-mono text-[10.5px] font-semibold transition-colors ${
                        link.kind === 'live'
                          ? 'bg-[#1E1C1A] text-[#FAF7F0] hover:bg-[#9E2A2B]'
                          : 'border border-[#1E1C1A]/30 text-[#1E1C1A] hover:border-[#1E1C1A]'
                      }`}
                    >
                      {link.kind === 'github' && (
                        <GitBranch className="w-3.5 h-3.5" />
                      )}
                      <span>{link.label}</span>
                    </a>
                  ))}
                </div>
              </div>
            )}

            {right.kind === 'credentials' && (
              <div className="mt-5 space-y-3">
                {(right.certifications ?? []).map((cert) => (
                  <div
                    key={cert}
                    className="p-4 border border-[#1E1C1A]/15 bg-[#F2EFE8]/60"
                  >
                    <div className="font-mono text-[9.5px] font-semibold text-[#9E2A2B]">
                      VERIFIED CREDENTIAL
                    </div>
                    <div
                      className="text-[15.5px] font-semibold mt-1"
                      style={{ fontFamily: 'var(--font-serif)' }}
                    >
                      {cert}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {right.kind === 'colophon-craft' && (
              <div className="mt-5 space-y-4">
                {(right.colophonParagraphs ?? []).map((p) => (
                  <p
                    key={p}
                    className="text-[13.5px] leading-[1.65] text-[#3F3D39]"
                  >
                    {p}
                  </p>
                ))}
                {right.resumeUrl && (
                  <a
                    href={right.resumeUrl}
                    download="Akhil_Reddy_Resume.pdf"
                    className="group flex items-center justify-between p-4 bg-[#F2EFE8] border border-[#1E1C1A]/25 hover:bg-[#1E1C1A] hover:text-[#FAF7F0] transition-colors"
                  >
                    <div>
                      <div className="font-mono text-[9.5px] font-semibold text-[#9E2A2B] group-hover:text-[#FAF7F0]/70">
                        CURRICULUM VITAE
                      </div>
                      <div
                        className="text-base font-semibold mt-0.5"
                        style={{ fontFamily: 'var(--font-serif)' }}
                      >
                        {right.resumeLabel ?? 'Download Curriculum Vitae (PDF)'}
                      </div>
                    </div>
                    <Download className="w-4 h-4" />
                  </a>
                )}
                <p
                  className="pt-3 text-base italic text-[#3F3D39] leading-relaxed"
                  style={{ fontFamily: 'var(--font-serif)' }}
                >
                  “{right.signOffQuote}”
                </p>
              </div>
            )}
          </div>

          <div className="mt-8 pt-2.5 border-t border-[#1E1C1A]/12 flex items-center justify-between">
            <span className="font-mono text-[9.5px] text-[#767168]">
              2026 ARCHIVAL EDITION
            </span>
            <span
              className="text-sm font-semibold"
              style={{ fontFamily: 'var(--font-serif)' }}
            >
              {right.pageNumber}
            </span>
          </div>
        </section>
      </div>
    </div>
  );
};
