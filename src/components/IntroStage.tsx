'use client';

import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import { BOOK_COVER } from '@/data/portfolioData';

interface IntroStageProps {
  videoSrc?: string;
  onComplete: () => void;
}

export const IntroStage: React.FC<IntroStageProps> = ({
  videoSrc,
  onComplete,
}) => {
  useEffect(() => {
    if (!videoSrc) {
      const timer = setTimeout(onComplete, 650);
      return () => clearTimeout(timer);
    }
  }, [videoSrc, onComplete]);

  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
      className="fixed inset-0 z-50 bg-[#000000] flex items-center justify-center"
    >
      {videoSrc ? (
        <>
          <video
            src={videoSrc}
            autoPlay
            muted
            playsInline
            onEnded={onComplete}
            className="w-full h-full object-cover"
          />
          <button
            type="button"
            onClick={onComplete}
            className="absolute bottom-8 right-8 px-4 py-2 border border-[#FAF8F3]/25 text-[#FAF8F3]/80 hover:text-[#FAF8F3] hover:border-[#FAF8F3]/60 font-mono text-xs tracking-widest uppercase transition-colors cursor-pointer"
          >
            Skip Intro →
          </button>
        </>
      ) : (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.35 }}
          className="flex flex-col items-center gap-3 text-center select-none"
        >
          <div className="w-12 h-12 rounded-full border border-[#FAF8F3]/25 flex items-center justify-center font-serif text-sm text-[#FAF8F3]/80">
            {BOOK_COVER.monogram}
          </div>
          <span className="font-mono text-[10px] tracking-[0.35em] text-[#FAF8F3]/45 uppercase">
            {BOOK_COVER.editionYear}
          </span>
        </motion.div>
      )}
    </motion.div>
  );
};
