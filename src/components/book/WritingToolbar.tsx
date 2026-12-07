'use client';

import React, { useEffect, useState } from 'react';
import { Check, Eraser, PenTool, Undo2 } from 'lucide-react';
import { FEATURES } from '@/config/features';
import { inkStore } from '@/lib/inkStore';

interface WritingToolbarProps {
  visible: boolean;
  currentSpread: number;
  activeDrawPageKey: string | null;
  onDone: () => void;
}

export const WritingToolbar: React.FC<WritingToolbarProps> = ({
  visible,
  currentSpread,
  activeDrawPageKey,
  onDone,
}) => {
  const [, setTick] = useState(0);

  useEffect(() => {
    if (!FEATURES.interactivePen || !visible) return;
    return inkStore.subscribe(() => setTick((t) => t + 1));
  }, [visible]);

  if (!FEATURES.interactivePen || !visible) return null;

  const spreadKeys = [`${currentSpread}-left`, `${currentSpread}-right`];
  const hasAnyOnSpread = spreadKeys.some((k) => inkStore.hasStrokesOnPage(k));

  const handleUndo = () => {
    inkStore.undoLastStroke(spreadKeys);
  };

  const handleClearPage = () => {
    if (activeDrawPageKey && spreadKeys.includes(activeDrawPageKey)) {
      if (inkStore.hasStrokesOnPage(activeDrawPageKey)) {
        inkStore.clearPages([activeDrawPageKey]);
        return;
      }
    }
    inkStore.clearPages(spreadKeys);
  };

  return (
    <>
      {/* Subtle top-center WRITING MODE notification */}
      <div className="pointer-events-none fixed top-5 inset-x-0 z-30 flex justify-center">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-[#1E1C1A] text-[#FAF7F0] font-mono text-[10px] tracking-[0.22em] uppercase shadow-md border border-[#C5A059]/35">
          <PenTool className="w-3 h-3 text-[#C5A059]" />
          <span>WRITING MODE</span>
        </div>
      </div>

      {/* Unobtrusive bottom-center editorial writing controls */}
      <div className="fixed bottom-6 inset-x-0 z-30 flex justify-center pointer-events-none px-4">
        <div className="pointer-events-auto flex items-center gap-1 bg-[#FAF8F3]/95 backdrop-blur-md border border-[#1E1C1A]/20 px-2 py-1.5 shadow-lg text-[#1E1C1A]">
          <button
            type="button"
            onClick={handleUndo}
            disabled={!hasAnyOnSpread}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 font-mono text-[11px] tracking-wider text-[#1E1C1A]/85 hover:text-[#1E1C1A] hover:bg-[#1E1C1A]/6 disabled:opacity-35 disabled:pointer-events-none transition-colors cursor-pointer"
          >
            <Undo2 className="w-3.5 h-3.5" />
            <span>Undo</span>
          </button>

          <button
            type="button"
            onClick={handleClearPage}
            disabled={!hasAnyOnSpread}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 border-x border-[#1E1C1A]/15 font-mono text-[11px] tracking-wider text-[#1E1C1A]/85 hover:text-[#9E2A2B] hover:bg-[#1E1C1A]/6 disabled:opacity-35 disabled:pointer-events-none transition-colors cursor-pointer"
          >
            <Eraser className="w-3.5 h-3.5" />
            <span>Clear Page</span>
          </button>

          <button
            type="button"
            onClick={onDone}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-[#1E1C1A] hover:bg-[#9E2A2B] text-[#FAF7F0] font-mono text-[11px] tracking-wider transition-colors cursor-pointer ml-1"
          >
            <Check className="w-3.5 h-3.5" />
            <span>Done</span>
          </button>
        </div>
      </div>
    </>
  );
};
