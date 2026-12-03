export const PAGE_WIDTH = 3.2;
export const PAGE_HEIGHT = 4.4;

// Hardcover boards extend 0.14 units beyond the paper block on fore-edge, top, and bottom
export const COVER_OVERHANG = 0.14;
export const COVER_WIDTH = PAGE_WIDTH + COVER_OVERHANG; // 3.34
export const COVER_HEIGHT = PAGE_HEIGHT + COVER_OVERHANG * 2; // 4.68
export const COVER_THICKNESS = 0.068;
export const HINGE_GROOVE_WIDTH = 0.08;

export const BLOCK_DEPTH = 0.28;
export const TOTAL_SPREADS = 8; // Spreads 0..7 (16 pages: i, ii, 01..14)
export const TOTAL_TURNABLE_SHEETS = TOTAL_SPREADS - 1; // 7 sheets (indices 0..6)

export const FRONT_COVER_PIVOT_Z = 0.13;
export const BACK_COVER_Z = -0.05;
export const BACK_COVER_TOP_Z = BACK_COVER_Z + COVER_THICKNESS / 2; // -0.016
export const FRONT_COVER_LOCAL_Z = 0.18; // Closed: +0.31 | Open: -0.05 (flush with back cover)
export const LEFT_ENDPAPER_LOCAL_Z = 0.128; // Open: 0.13 - 0.128 = +0.002

export const STACK_STEP = 0.032;

export function getRightStackZ(sheetIndex: number): number {
  // sheetIndex 0..6 -> Sheet 0 sits highest at +0.224, Sheet 6 at +0.032
  return (TOTAL_TURNABLE_SHEETS - sheetIndex) * STACK_STEP;
}

export function getLeftStackZ(sheetIndex: number): number {
  // sheetIndex 0..6 -> Sheet 0 flips to +0.032, Sheet 6 sits highest at +0.224
  return (sheetIndex + 1) * STACK_STEP;
}

export const RIGHT_FLYLEAF_Z = 0.002;
