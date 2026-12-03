import * as THREE from 'three';
import { BookCoverConfig, LeftPageData, RightPageData } from '@/types/book';

export const PAGE_TEX_WIDTH = 1400;
export const PAGE_TEX_HEIGHT = 1925;

// Asymmetric bookbinding print margins
const MARGIN_INNER = 110;
const MARGIN_OUTER = 165;
const MARGIN_TOP = 116;
const MARGIN_BOTTOM = 180;

const PAPER_BG = '#FAF8F3';
const INK_PRIMARY = '#141414';
const INK_SECONDARY = '#3F3D39';
const INK_MUTED = '#767168';
const RULE_COLOR = 'rgba(20, 20, 20, 0.14)';
const ACCENT_CRIMSON = '#8B1E1E';

function getResolvedFonts() {
  if (typeof window === 'undefined') {
    return {
      serif: 'Georgia, serif',
      sans: 'system-ui, sans-serif',
      mono: 'ui-monospace, monospace',
    };
  }
  const styles = getComputedStyle(document.documentElement);
  const serif = styles.getPropertyValue('--font-serif').trim() || 'Georgia, serif';
  const sans = styles.getPropertyValue('--font-sans').trim() || 'system-ui, sans-serif';
  const mono = styles.getPropertyValue('--font-mono').trim() || 'ui-monospace, monospace';
  return { serif, sans, mono };
}

function fontSerif(size: number, weight: number | string = 600, italic = false): string {
  const { serif } = getResolvedFonts();
  return `${italic ? 'italic ' : ''}${weight} ${size}px ${serif}, Georgia, serif`;
}

function fontSans(size: number, weight: number | string = 400): string {
  const { sans } = getResolvedFonts();
  return `${weight} ${size}px ${sans}, system-ui, sans-serif`;
}

function fontMono(size: number, weight: number | string = 400): string {
  const { mono } = getResolvedFonts();
  return `${weight} ${size}px ${mono}, ui-monospace, monospace`;
}

function getColumnBounds(side: 'left' | 'right') {
  const leftX = side === 'left' ? MARGIN_OUTER : MARGIN_INNER;
  const rightX = PAGE_TEX_WIDTH - (side === 'left' ? MARGIN_INNER : MARGIN_OUTER);
  return { leftX, rightX, maxW: rightX - leftX };
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number
): number {
  const words = text.split(' ');
  let line = '';
  let currentY = y;

  for (let i = 0; i < words.length; i++) {
    const testLine = line ? `${line} ${words[i]}` : words[i];
    if (ctx.measureText(testLine).width > maxWidth && line) {
      ctx.fillText(line, x, currentY);
      line = words[i];
      currentY += lineHeight;
    } else {
      line = testLine;
    }
  }
  if (line) {
    ctx.fillText(line, x, currentY);
    currentY += lineHeight;
  }
  return currentY;
}

function drawParagraphWithDropCap(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  bodySize: number,
  lineHeight: number
): number {
  if (!text) return y;
  const firstChar = text.charAt(0);
  const restText = text.slice(1);

  ctx.save();
  ctx.fillStyle = ACCENT_CRIMSON;
  ctx.font = fontSerif(bodySize * 3.1, 700);
  ctx.textBaseline = 'top';
  ctx.textAlign = 'left';
  const indentW = Math.ceil(ctx.measureText(firstChar).width) + 20;
  ctx.fillText(firstChar, x, y - 10);
  ctx.restore();

  ctx.fillStyle = INK_PRIMARY;
  ctx.font = fontSans(bodySize, 400);
  ctx.textBaseline = 'alphabetic';
  ctx.textAlign = 'left';

  const words = restText.split(' ');
  let line = '';
  let lineIdx = 0;
  let currentY = y + bodySize * 0.85;

  for (let i = 0; i < words.length; i++) {
    const isIndented = lineIdx < 2;
    const lineX = isIndented ? x + indentW : x;
    const availW = isIndented ? maxWidth - indentW : maxWidth;
    const testLine = line ? `${line} ${words[i]}` : words[i];

    if (ctx.measureText(testLine).width > availW && line) {
      ctx.fillText(line, lineX, currentY);
      line = words[i];
      lineIdx += 1;
      currentY += lineHeight;
    } else {
      line = testLine;
    }
  }
  if (line) {
    const isIndented = lineIdx < 2;
    ctx.fillText(line, isIndented ? x + indentW : x, currentY);
    currentY += lineHeight;
  }

  return Math.max(currentY, y + lineHeight * 2.15);
}

function drawPaperBase(ctx: CanvasRenderingContext2D, side: 'left' | 'right') {
  ctx.fillStyle = PAPER_BG;
  ctx.fillRect(0, 0, PAGE_TEX_WIDTH, PAGE_TEX_HEIGHT);

  let seed = side === 'left' ? 1337 : 7331;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };

  for (let i = 0; i < 6800; i++) {
    const px = rand() * PAGE_TEX_WIDTH;
    const py = rand() * PAGE_TEX_HEIGHT;
    const w = 1 + rand() * 2;
    const dark = rand() > 0.45;
    ctx.fillStyle = dark ? 'rgba(30, 26, 20, 0.048)' : 'rgba(255, 255, 255, 0.06)';
    ctx.fillRect(px, py, w, w);
  }

  if (side === 'left') {
    const grad = ctx.createLinearGradient(PAGE_TEX_WIDTH - 135, 0, PAGE_TEX_WIDTH, 0);
    grad.addColorStop(0, 'rgba(20, 18, 15, 0)');
    grad.addColorStop(0.65, 'rgba(20, 18, 15, 0.05)');
    grad.addColorStop(0.92, 'rgba(20, 18, 15, 0.16)');
    grad.addColorStop(1, 'rgba(15, 13, 10, 0.28)');
    ctx.fillStyle = grad;
    ctx.fillRect(PAGE_TEX_WIDTH - 135, 0, 135, PAGE_TEX_HEIGHT);
  } else {
    const grad = ctx.createLinearGradient(0, 0, 135, 0);
    grad.addColorStop(0, 'rgba(15, 13, 10, 0.28)');
    grad.addColorStop(0.08, 'rgba(20, 18, 15, 0.16)');
    grad.addColorStop(0.35, 'rgba(20, 18, 15, 0.05)');
    grad.addColorStop(1, 'rgba(20, 18, 15, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 135, PAGE_TEX_HEIGHT);
  }
}

function drawRunningChrome(
  ctx: CanvasRenderingContext2D,
  side: 'left' | 'right',
  runningHeader: string,
  pageNumber: string,
  marginalia: string
) {
  const { leftX, rightX } = getColumnBounds(side);

  // Small-caps style running header at top
  ctx.fillStyle = INK_MUTED;
  ctx.font = fontMono(19, 500);
  ctx.textBaseline = 'alphabetic';

  if (side === 'left') {
    ctx.textAlign = 'left';
    ctx.fillText(runningHeader, leftX, MARGIN_TOP);
  } else {
    ctx.textAlign = 'right';
    ctx.fillText(runningHeader, rightX, MARGIN_TOP);
  }

  // Top hairline rule
  ctx.strokeStyle = RULE_COLOR;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(leftX, MARGIN_TOP + 22);
  ctx.lineTo(rightX, MARGIN_TOP + 22);
  ctx.stroke();

  // Bottom hairline rule + serif page numbers in outer bottom corners
  const footerRuleY = PAGE_TEX_HEIGHT - MARGIN_BOTTOM;
  ctx.beginPath();
  ctx.moveTo(leftX, footerRuleY);
  ctx.lineTo(rightX, footerRuleY);
  ctx.stroke();

  ctx.fillStyle = INK_PRIMARY;
  ctx.font = fontSerif(26, 600);
  if (side === 'left') {
    ctx.textAlign = 'left';
    ctx.fillText(pageNumber, leftX, footerRuleY + 46);
    ctx.fillStyle = INK_MUTED;
    ctx.font = fontMono(17, 400);
    ctx.textAlign = 'right';
    ctx.fillText('SELECTED SYSTEMS · MONOGRAPH', rightX, footerRuleY + 44);
  } else {
    ctx.textAlign = 'right';
    ctx.fillText(pageNumber, rightX, footerRuleY + 46);
    ctx.fillStyle = INK_MUTED;
    ctx.font = fontMono(17, 400);
    ctx.textAlign = 'left';
    ctx.fillText('2026 ARCHIVAL EDITION', leftX, footerRuleY + 44);
  }

  // Vertical outer marginalia
  ctx.save();
  ctx.fillStyle = 'rgba(118, 113, 104, 0.72)';
  ctx.font = fontMono(16, 400);
  ctx.textAlign = 'center';
  if (side === 'left') {
    ctx.translate(72, PAGE_TEX_HEIGHT / 2);
    ctx.rotate(-Math.PI / 2);
  } else {
    ctx.translate(PAGE_TEX_WIDTH - 72, PAGE_TEX_HEIGHT / 2);
    ctx.rotate(Math.PI / 2);
  }
  ctx.fillText(marginalia, 0, 0);
  ctx.restore();
}

export function renderLeftPageTexture(data: LeftPageData): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = PAGE_TEX_WIDTH;
  canvas.height = PAGE_TEX_HEIGHT;
  const ctx = canvas.getContext('2d')!;

  drawPaperBase(ctx, 'left');
  drawRunningChrome(ctx, 'left', data.runningHeader, data.pageNumber, data.marginalia);

  const { leftX: x, maxW } = getColumnBounds('left');
  let y = 220;

  ctx.fillStyle = ACCENT_CRIMSON;
  ctx.font = fontMono(20, 600);
  ctx.textAlign = 'left';
  ctx.fillText(data.chapterLabel, x, y);
  y += 66;

  ctx.fillStyle = INK_PRIMARY;
  ctx.font = fontSerif(70, 700);
  y = wrapText(ctx, data.title, x, y, maxW, 78);

  if (data.subtitle) {
    y += 8;
    ctx.fillStyle = INK_SECONDARY;
    ctx.font = fontSerif(30, 400, true);
    y = wrapText(ctx, data.subtitle, x, y, maxW, 42);
  }

  y += 22;
  ctx.strokeStyle = 'rgba(20, 20, 20, 0.22)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + 125, y);
  ctx.stroke();
  y += 48;

  if (data.kind === 'preface') {
    const lines = data.bioLines ?? [];
    if (lines.length > 0) {
      y = drawParagraphWithDropCap(ctx, lines[0], x, y, maxW, 29, 45);
      y += 22;
    }
    ctx.fillStyle = INK_PRIMARY;
    ctx.font = fontSans(29, 400);
    for (let i = 1; i < lines.length; i++) {
      y = wrapText(ctx, lines[i], x, y, maxW, 45);
      y += 22;
    }

    y += 26;
    ctx.strokeStyle = RULE_COLOR;
    ctx.lineWidth = 2;
    ctx.strokeRect(x, y, maxW, 290);

    ctx.fillStyle = INK_MUTED;
    ctx.font = fontMono(18, 500);
    ctx.fillText('EDUCATION', x + 32, y + 52);
    ctx.fillStyle = INK_PRIMARY;
    ctx.font = fontSans(24, 500);
    wrapText(ctx, data.education ?? '', x + 32, y + 92, maxW - 64, 34);

    ctx.fillStyle = INK_MUTED;
    ctx.font = fontMono(18, 500);
    ctx.fillText('EXPERIENCE', x + 32, y + 186);
    ctx.fillStyle = ACCENT_CRIMSON;
    ctx.font = fontSans(24, 600);
    wrapText(ctx, data.experience ?? '', x + 32, y + 226, maxW - 64, 34);

    const sigY = PAGE_TEX_HEIGHT - MARGIN_BOTTOM - 72;
    ctx.fillStyle = INK_PRIMARY;
    ctx.font = fontSerif(42, 500, true);
    ctx.fillText(data.signatureText ?? 'Akhil Reddy', x, sigY);
    ctx.strokeStyle = 'rgba(20, 20, 20, 0.35)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x, sigY + 16);
    ctx.quadraticCurveTo(x + 150, sigY + 6, x + 310, sigY + 18);
    ctx.stroke();
  } else if (data.kind === 'project-chapter') {
    y = drawParagraphWithDropCap(
      ctx,
      data.narrative ?? '',
      x,
      y,
      maxW,
      27,
      41
    );
    y += 34;

    ctx.fillStyle = INK_MUTED;
    ctx.font = fontMono(19, 600);
    ctx.fillText('ARCHITECTURE & EXECUTION', x, y);
    y += 40;

    ctx.font = fontSans(25, 400);
    for (const point of data.architecturePoints ?? []) {
      ctx.fillStyle = ACCENT_CRIMSON;
      ctx.fillText('—', x, y);
      ctx.fillStyle = INK_SECONDARY;
      y = wrapText(ctx, point, x + 36, y, maxW - 36, 38);
      y += 22;
    }
  } else if (data.kind === 'arsenal-skills') {
    for (const group of data.skillGroups ?? []) {
      ctx.fillStyle = ACCENT_CRIMSON;
      ctx.font = fontMono(20, 600);
      ctx.fillText(group.category.toUpperCase(), x, y);
      y += 42;

      ctx.fillStyle = INK_PRIMARY;
      ctx.font = fontSans(28, 500);
      y = wrapText(ctx, group.items.join('   ·   '), x, y, maxW, 42);
      y += 24;

      ctx.strokeStyle = RULE_COLOR;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + maxW, y);
      ctx.stroke();
      y += 44;
    }
  } else if (data.kind === 'colophon-contact') {
    ctx.fillStyle = INK_MUTED;
    ctx.font = fontMono(19, 600);
    ctx.fillText('AVAILABILITY', x, y);
    y += 40;

    ctx.fillStyle = INK_PRIMARY;
    ctx.font = fontSerif(34, 600);
    y = wrapText(ctx, data.availability ?? '', x, y, maxW, 48);
    y += 44;

    // 1-click Copy Email stamp frame (HTML portal mounts over this region when stationary)
    ctx.fillStyle = 'rgba(20, 20, 20, 0.03)';
    ctx.fillRect(x, y, maxW, 185);
    ctx.strokeStyle = 'rgba(20, 20, 20, 0.25)';
    ctx.setLineDash([8, 8]);
    ctx.lineWidth = 2;
    ctx.strokeRect(x, y, maxW, 185);
    ctx.setLineDash([]);

    ctx.fillStyle = INK_MUTED;
    ctx.font = fontMono(18, 500);
    ctx.fillText('DIRECT CORRESPONDENCE', x + 32, y + 52);

    ctx.fillStyle = INK_PRIMARY;
    ctx.font = fontMono(29, 600);
    ctx.fillText(data.email ?? '', x + 32, y + 110);

    ctx.fillStyle = ACCENT_CRIMSON;
    ctx.font = fontMono(18, 600);
    ctx.fillText('CLICK TO COPY EMAIL', x + 32, y + 154);

    y += 235;
    for (const link of data.directLinks ?? []) {
      ctx.strokeStyle = RULE_COLOR;
      ctx.lineWidth = 1.5;
      ctx.strokeRect(x, y, maxW, 118);

      ctx.fillStyle = ACCENT_CRIMSON;
      ctx.font = fontMono(17, 600);
      ctx.fillText(link.label.toUpperCase(), x + 28, y + 44);

      ctx.fillStyle = INK_PRIMARY;
      ctx.font = fontSans(25, 500);
      ctx.fillText(link.handle, x + 28, y + 88);
      y += 140;
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  texture.needsUpdate = true;
  return texture;
}

export function renderRightPageTexture(data: RightPageData): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = PAGE_TEX_WIDTH;
  canvas.height = PAGE_TEX_HEIGHT;
  const ctx = canvas.getContext('2d')!;

  drawPaperBase(ctx, 'right');
  drawRunningChrome(ctx, 'right', data.runningHeader, data.pageNumber, data.marginalia);

  const { leftX: x, maxW } = getColumnBounds('right');
  let y = 220;

  ctx.fillStyle = INK_PRIMARY;
  ctx.font = fontSerif(56, 700);
  ctx.textAlign = 'left';
  y = wrapText(ctx, data.title, x, y, maxW, 66);

  if (data.caption) {
    y += 8;
    ctx.fillStyle = INK_SECONDARY;
    ctx.font = fontSans(25, 400);
    y = wrapText(ctx, data.caption, x, y, maxW, 38);
  }

  y += 32;

  if (data.kind === 'toc') {
    for (const entry of data.tocEntries ?? []) {
      ctx.strokeStyle = RULE_COLOR;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + maxW, y);
      ctx.stroke();

      ctx.fillStyle = ACCENT_CRIMSON;
      ctx.font = fontMono(21, 600);
      ctx.textAlign = 'left';
      ctx.fillText(entry.chapterNumber, x, y + 50);

      ctx.fillStyle = INK_PRIMARY;
      ctx.font = fontSerif(31, 600);
      ctx.fillText(entry.title, x + 56, y + 50);

      ctx.fillStyle = INK_MUTED;
      ctx.font = fontMono(20, 400);
      ctx.textAlign = 'right';
      ctx.fillText(entry.pageRange, x + maxW, y + 50);

      ctx.textAlign = 'left';
      ctx.fillStyle = INK_SECONDARY;
      ctx.font = fontSans(21, 400);
      ctx.fillText(entry.subtitle, x + 56, y + 90);

      y += 132;
    }
  } else if (data.kind === 'project-blueprint') {
    // Framed architectural blueprint card with nodes, data-flow arrows, metrics & stack
    const nodes = data.diagramNodes ?? [];
    const boxW = maxW;
    const nodeH = 128;
    const gap = 36;

    nodes.forEach((node, idx) => {
      const ny = y + idx * (nodeH + gap);

      ctx.fillStyle = '#F2EFE8';
      ctx.fillRect(x, ny, boxW, nodeH);
      ctx.strokeStyle = 'rgba(20, 20, 20, 0.22)';
      ctx.lineWidth = 2;
      ctx.strokeRect(x, ny, boxW, nodeH);

      ctx.fillStyle = ACCENT_CRIMSON;
      ctx.font = fontMono(18, 600);
      ctx.fillText(`0${idx + 1}`, x + 28, ny + 48);

      ctx.fillStyle = INK_PRIMARY;
      ctx.font = fontSerif(30, 600);
      ctx.fillText(node.label, x + 78, ny + 50);

      ctx.fillStyle = INK_SECONDARY;
      ctx.font = fontSans(22, 400);
      ctx.fillText(node.detail, x + 78, ny + 94);

      if (idx < nodes.length - 1) {
        const ax = x + boxW / 2;
        ctx.strokeStyle = 'rgba(139, 30, 30, 0.55)';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(ax, ny + nodeH + 4);
        ctx.lineTo(ax, ny + nodeH + gap - 6);
        ctx.stroke();

        ctx.fillStyle = ACCENT_CRIMSON;
        ctx.font = fontMono(20, 600);
        ctx.textAlign = 'center';
        ctx.fillText('↓', ax, ny + nodeH + gap - 8);
        ctx.textAlign = 'left';
      }
    });

    // Two-column metrics block
    const metricsY = y + nodes.length * (nodeH + gap) + 18;
    const colW = (maxW - 28) / 2;
    (data.metrics ?? []).slice(0, 2).forEach((m, idx) => {
      const mx = x + idx * (colW + 28);
      ctx.fillStyle = 'rgba(20, 20, 20, 0.035)';
      ctx.fillRect(mx, metricsY, colW, 128);
      ctx.strokeStyle = RULE_COLOR;
      ctx.strokeRect(mx, metricsY, colW, 128);

      ctx.fillStyle = INK_PRIMARY;
      ctx.font = fontSerif(44, 700);
      ctx.fillText(m.value, mx + 26, metricsY + 64);

      ctx.fillStyle = INK_MUTED;
      ctx.font = fontMono(18, 500);
      ctx.fillText(m.label.toUpperCase(), mx + 26, metricsY + 104);
    });

    // Tech stack colophon tags
    const stackY = metricsY + 178;
    ctx.fillStyle = INK_MUTED;
    ctx.font = fontMono(19, 500);
    wrapText(ctx, `STACK // ${(data.stack ?? []).join(' · ')}`, x, stackY, maxW, 32);
  } else if (data.kind === 'credentials') {
    for (const cert of data.certifications ?? []) {
      ctx.fillStyle = 'rgba(20, 20, 20, 0.03)';
      ctx.fillRect(x, y, maxW, 172);
      ctx.strokeStyle = RULE_COLOR;
      ctx.lineWidth = 2;
      ctx.strokeRect(x, y, maxW, 172);

      ctx.fillStyle = ACCENT_CRIMSON;
      ctx.font = fontMono(18, 600);
      ctx.fillText('VERIFIED CREDENTIAL', x + 32, y + 52);

      ctx.fillStyle = INK_PRIMARY;
      ctx.font = fontSerif(31, 600);
      wrapText(ctx, cert, x + 32, y + 104, maxW - 64, 42);

      y += 206;
    }
  } else if (data.kind === 'colophon-craft') {
    for (const p of data.colophonParagraphs ?? []) {
      ctx.fillStyle = INK_PRIMARY;
      ctx.font = fontSans(28, 400);
      y = wrapText(ctx, p, x, y, maxW, 44);
      y += 32;
    }

    y += 40;
    ctx.fillStyle = 'rgba(20, 20, 20, 0.04)';
    ctx.fillRect(x, y, maxW, 175);
    ctx.strokeStyle = 'rgba(20, 20, 20, 0.25)';
    ctx.lineWidth = 2;
    ctx.strokeRect(x, y, maxW, 175);

    ctx.fillStyle = ACCENT_CRIMSON;
    ctx.font = fontMono(19, 600);
    ctx.fillText('CURRICULUM VITAE', x + 34, y + 58);

    ctx.fillStyle = INK_PRIMARY;
    ctx.font = fontSerif(34, 600);
    ctx.fillText(data.resumeLabel ?? 'Download Curriculum Vitae (PDF)', x + 34, y + 120);

    y += 260;
    ctx.fillStyle = INK_SECONDARY;
    ctx.font = fontSerif(32, 400, true);
    wrapText(ctx, `“${data.signOffQuote ?? ''}”`, x, y, maxW, 50);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  texture.needsUpdate = true;
  return texture;
}

export function renderCoverTextures(config: BookCoverConfig): {
  colorMap: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const w = 1200;
  const h = 1650;

  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = w;
  colorCanvas.height = h;
  const ctx = colorCanvas.getContext('2d')!;

  ctx.fillStyle = '#1E1C1A';
  ctx.fillRect(0, 0, w, h);

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = w;
  bumpCanvas.height = h;
  const bctx = bumpCanvas.getContext('2d')!;
  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, w, h);

  for (let y = 0; y < h; y += 4) {
    ctx.fillStyle = y % 8 === 0 ? 'rgba(255,255,255,0.018)' : 'rgba(0,0,0,0.14)';
    ctx.fillRect(0, y, w, 2);
    bctx.fillStyle = y % 8 === 0 ? '#8c8c8c' : '#747474';
    bctx.fillRect(0, y, w, 2);
  }
  for (let x = 0; x < w; x += 4) {
    ctx.fillStyle = x % 8 === 0 ? 'rgba(255,255,255,0.015)' : 'rgba(0,0,0,0.12)';
    ctx.fillRect(x, 0, 2, h);
    bctx.fillStyle = x % 8 === 0 ? '#8a8a8a' : '#767676';
    bctx.fillRect(x, 0, 2, h);
  }

  const grooveGrad = ctx.createLinearGradient(58, 0, 102, 0);
  grooveGrad.addColorStop(0, 'rgba(0,0,0,0.58)');
  grooveGrad.addColorStop(0.5, 'rgba(0,0,0,0.22)');
  grooveGrad.addColorStop(1, 'rgba(255,255,255,0.05)');
  ctx.fillStyle = grooveGrad;
  ctx.fillRect(58, 0, 44, h);

  bctx.fillStyle = '#2c2c2c';
  bctx.fillRect(66, 0, 28, h);

  // Debossed warm-gold/cream outer border frame
  ctx.strokeStyle = 'rgba(245, 239, 228, 0.28)';
  ctx.lineWidth = 3;
  ctx.strokeRect(130, 110, w - 210, h - 220);

  bctx.strokeStyle = '#383838';
  bctx.lineWidth = 4;
  bctx.strokeRect(130, 110, w - 210, h - 220);

  // Monogram AR // 26
  const cx = w / 2 + 24;
  ctx.strokeStyle = 'rgba(245, 239, 228, 0.5)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(cx, 390, 76, 0, Math.PI * 2);
  ctx.stroke();

  bctx.strokeStyle = '#303030';
  bctx.lineWidth = 4;
  bctx.beginPath();
  bctx.arc(cx, 390, 76, 0, Math.PI * 2);
  bctx.stroke();

  ctx.fillStyle = '#F5EFE4';
  ctx.font = fontMono(28, 600);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(config.monogram, cx, 392);

  // Title: AKHIL REDDY
  ctx.fillStyle = '#F5EFE4';
  ctx.font = fontSerif(92, 700);
  ctx.fillText(config.title, cx, 665);

  bctx.fillStyle = '#282828';
  bctx.font = fontSerif(92, 700);
  bctx.textAlign = 'center';
  bctx.textBaseline = 'middle';
  bctx.fillText(config.title, cx, 665);

  ctx.fillStyle = 'rgba(245, 239, 228, 0.78)';
  ctx.font = fontSans(27, 400);
  ctx.fillText(config.subtitle, cx, 770);

  ctx.fillStyle = 'rgba(245, 239, 228, 0.72)';
  ctx.font = fontMono(22, 500);
  ctx.fillText(config.author, cx, 1185);

  ctx.fillStyle = 'rgba(245, 239, 228, 0.55)';
  ctx.font = fontMono(20, 400);
  ctx.fillText(config.editionYear, cx, 1235);

  ctx.fillStyle = 'rgba(245, 239, 228, 0.52)';
  ctx.font = fontMono(18, 500);
  ctx.fillText(config.prompt, cx, h - 185);

  const colorMap = new THREE.CanvasTexture(colorCanvas);
  colorMap.colorSpace = THREE.SRGBColorSpace;
  colorMap.anisotropy = 8;
  colorMap.needsUpdate = true;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.anisotropy = 8;
  bumpMap.needsUpdate = true;

  return { colorMap, bumpMap };
}

export function renderPageBlockEdgeTextures(): {
  foreColor: THREE.CanvasTexture;
  foreBump: THREE.CanvasTexture;
  topBottomColor: THREE.CanvasTexture;
  topBottomBump: THREE.CanvasTexture;
} {
  const makePair = (vertical: boolean) => {
    const colorCanvas = document.createElement('canvas');
    colorCanvas.width = 256;
    colorCanvas.height = 256;
    const ctx = colorCanvas.getContext('2d')!;

    const bumpCanvas = document.createElement('canvas');
    bumpCanvas.width = 256;
    bumpCanvas.height = 256;
    const bctx = bumpCanvas.getContext('2d')!;

    ctx.fillStyle = '#FAF7F0';
    ctx.fillRect(0, 0, 256, 256);
    bctx.fillStyle = '#808080';
    bctx.fillRect(0, 0, 256, 256);

    for (let i = 0; i < 256; i += 3) {
      const dark = i % 6 === 0;
      ctx.fillStyle = dark ? 'rgba(92, 82, 66, 0.14)' : 'rgba(255, 255, 252, 0.45)';
      bctx.fillStyle = dark ? '#585858' : '#a8a8a8';
      if (vertical) {
        ctx.fillRect(i, 0, 1.5, 256);
        bctx.fillRect(i, 0, 1.5, 256);
      } else {
        ctx.fillRect(0, i, 256, 1.5);
        bctx.fillRect(0, i, 256, 1.5);
      }
    }

    const color = new THREE.CanvasTexture(colorCanvas);
    color.colorSpace = THREE.SRGBColorSpace;
    color.wrapS = THREE.RepeatWrapping;
    color.wrapT = THREE.RepeatWrapping;
    color.anisotropy = 4;

    const bump = new THREE.CanvasTexture(bumpCanvas);
    bump.wrapS = THREE.RepeatWrapping;
    bump.wrapT = THREE.RepeatWrapping;
    bump.anisotropy = 4;

    return { color, bump };
  };

  const fore = makePair(true);
  const topBottom = makePair(false);

  return {
    foreColor: fore.color,
    foreBump: fore.bump,
    topBottomColor: topBottom.color,
    topBottomBump: topBottom.bump,
  };
}

export function renderTravertineDeskTextures(): {
  colorMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const size = 1024;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const ctx = colorCanvas.getContext('2d')!;

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rctx = roughCanvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bctx = bumpCanvas.getContext('2d')!;

  // Matte warm-beige / light travertine-linen (#E3DCCE)
  ctx.fillStyle = '#E3DCCE';
  ctx.fillRect(0, 0, size, size);

  rctx.fillStyle = '#e5e5e5'; // ~0.90 roughness
  rctx.fillRect(0, 0, size, size);

  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, size, size);

  let seed = 4242;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };

  // Subtle organic travertine / linen weave variations
  for (let i = 0; i < 900; i++) {
    const y = rand() * size;
    const h = 1 + rand() * 4;
    const alpha = 0.018 + rand() * 0.032;
    const light = rand() > 0.48;
    ctx.fillStyle = light
      ? `rgba(255, 252, 244, ${alpha})`
      : `rgba(148, 136, 118, ${alpha})`;
    ctx.fillRect(0, y, size, h);

    const rShade = Math.floor(215 + rand() * 35);
    rctx.fillStyle = `rgb(${rShade},${rShade},${rShade})`;
    rctx.fillRect(0, y, size, h * 0.7);

    const bShade = light ? 134 : 118;
    bctx.fillStyle = `rgb(${bShade},${bShade},${bShade})`;
    bctx.fillRect(0, y, size, 1.5);
  }

  for (let i = 0; i < 4200; i++) {
    const x = rand() * size;
    const y = rand() * size;
    ctx.fillStyle = rand() > 0.5 ? 'rgba(255,253,248,0.04)' : 'rgba(130,118,100,0.035)';
    ctx.fillRect(x, y, 2, 1.5);
  }

  const setupWrap = (tex: THREE.CanvasTexture, srgb = false) => {
    if (srgb) tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(4, 4);
    tex.anisotropy = 8;
    tex.needsUpdate = true;
    return tex;
  };

  return {
    colorMap: setupWrap(new THREE.CanvasTexture(colorCanvas), true),
    roughnessMap: setupWrap(new THREE.CanvasTexture(roughCanvas)),
    bumpMap: setupWrap(new THREE.CanvasTexture(bumpCanvas)),
  };
}
