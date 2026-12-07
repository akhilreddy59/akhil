import * as THREE from 'three';

export const INK_CANVAS_WIDTH = 768;
export const INK_CANVAS_HEIGHT = 1056;
export const INK_COLOR = '#261C15'; // Restrained dark espresso ink

export interface InkPoint {
  u: number;
  v: number;
}

export interface InkStroke {
  pageKey: string;
  points: InkPoint[];
}

interface PageSurface {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  texture: THREE.CanvasTexture;
}

/**
 * Ephemeral in-memory handwriting store.
 * Never persists to localStorage, sessionStorage, or any external server.
 */
class EphemeralInkStore {
  private surfaces = new Map<string, PageSurface>();
  private strokes: InkStroke[] = [];
  private activeStroke: InkStroke | null = null;
  private listeners = new Set<() => void>();

  public subscribe(fn: () => void): () => void {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  private notify() {
    this.listeners.forEach((fn) => fn());
  }

  public getOrCreateTexture(pageKey: string): THREE.CanvasTexture {
    const existing = this.surfaces.get(pageKey);
    if (existing) return existing.texture;

    const canvas = document.createElement('canvas');
    canvas.width = INK_CANVAS_WIDTH;
    canvas.height = INK_CANVAS_HEIGHT;
    const ctx = canvas.getContext('2d')!;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 4;
    texture.needsUpdate = true;

    const surface: PageSurface = { canvas, ctx, texture };
    this.surfaces.set(pageKey, surface);

    // Rehydrate if strokes already existed in memory before texture was requested
    if (this.strokes.some((s) => s.pageKey === pageKey)) {
      this.redrawPage(pageKey);
    }

    return texture;
  }

  public hasStrokesOnPage(pageKey: string): boolean {
    return (
      (this.activeStroke?.pageKey === pageKey &&
        this.activeStroke.points.length > 0) ||
      this.strokes.some((s) => s.pageKey === pageKey)
    );
  }

  public getTotalStrokeCount(): number {
    return this.strokes.length;
  }

  public beginStroke(pageKey: string, u: number, v: number) {
    const surface = this.surfaces.get(pageKey);
    if (!surface) {
      this.getOrCreateTexture(pageKey);
    }
    this.activeStroke = {
      pageKey,
      points: [{ u, v }],
    };
    this.drawDot(pageKey, u, v);
  }

  public appendPoint(pageKey: string, u: number, v: number) {
    if (!this.activeStroke || this.activeStroke.pageKey !== pageKey) return;
    const pts = this.activeStroke.points;
    const prev = pts[pts.length - 1];
    const du = u - prev.u;
    const dv = v - prev.v;
    // Skip redundant micro-movements (< ~1px)
    if (du * du + dv * dv < 0.0000025) return;

    pts.push({ u, v });
    this.drawSegment(pageKey, prev, { u, v });
  }

  public endStroke() {
    if (!this.activeStroke) return;
    if (this.activeStroke.points.length > 0) {
      this.strokes.push(this.activeStroke);
    }
    this.activeStroke = null;
    this.notify();
  }

  public undoLastStroke(allowedPageKeys?: string[]): boolean {
    if (this.strokes.length === 0) return false;

    let removeIdx = -1;
    if (allowedPageKeys && allowedPageKeys.length > 0) {
      for (let i = this.strokes.length - 1; i >= 0; i--) {
        if (allowedPageKeys.includes(this.strokes[i].pageKey)) {
          removeIdx = i;
          break;
        }
      }
    } else {
      removeIdx = this.strokes.length - 1;
    }

    if (removeIdx === -1) return false;
    const [removed] = this.strokes.splice(removeIdx, 1);
    this.redrawPage(removed.pageKey);
    this.notify();
    return true;
  }

  public clearPages(pageKeys: string[]) {
    const keySet = new Set(pageKeys);
    const before = this.strokes.length;
    this.strokes = this.strokes.filter((s) => !keySet.has(s.pageKey));
    pageKeys.forEach((key) => this.redrawPage(key));
    if (this.strokes.length !== before || pageKeys.length > 0) {
      this.notify();
    }
  }

  public disposeAll() {
    this.surfaces.forEach((s) => s.texture.dispose());
    this.surfaces.clear();
  }

  public copyPageToCanvas(pageKey: string, target: HTMLCanvasElement) {
    const tCtx = target.getContext('2d');
    if (!tCtx) return;
    tCtx.clearRect(0, 0, target.width, target.height);
    const surface = this.surfaces.get(pageKey);
    if (surface) {
      tCtx.drawImage(surface.canvas, 0, 0, target.width, target.height);
      return;
    }
    if (this.strokes.some((s) => s.pageKey === pageKey)) {
      this.getOrCreateTexture(pageKey);
      const created = this.surfaces.get(pageKey);
      if (created) {
        tCtx.drawImage(created.canvas, 0, 0, target.width, target.height);
      }
    }
  }

  private toCanvasCoords(pt: InkPoint) {
    return {
      x: pt.u * INK_CANVAS_WIDTH,
      y: (1 - pt.v) * INK_CANVAS_HEIGHT,
    };
  }

  private drawDot(pageKey: string, u: number, v: number) {
    const surface = this.surfaces.get(pageKey);
    if (!surface) return;
    const { ctx, texture } = surface;
    const { x, y } = this.toCanvasCoords({ u, v });

    ctx.fillStyle = INK_COLOR;
    ctx.beginPath();
    ctx.arc(x, y, 1.45, 0, Math.PI * 2);
    ctx.fill();
    texture.needsUpdate = true;
  }

  private drawSegment(pageKey: string, from: InkPoint, to: InkPoint) {
    const surface = this.surfaces.get(pageKey);
    if (!surface) return;
    const { ctx, texture } = surface;
    const p1 = this.toCanvasCoords(from);
    const p2 = this.toCanvasCoords(to);

    ctx.strokeStyle = INK_COLOR;
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(p1.x, p1.y);
    ctx.lineTo(p2.x, p2.y);
    ctx.stroke();
    texture.needsUpdate = true;
  }

  private redrawPage(pageKey: string) {
    const surface = this.surfaces.get(pageKey);
    if (!surface) return;
    const { ctx, canvas, texture } = surface;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const pageStrokes = this.strokes.filter((s) => s.pageKey === pageKey);
    ctx.strokeStyle = INK_COLOR;
    ctx.fillStyle = INK_COLOR;
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    for (const stroke of pageStrokes) {
      if (stroke.points.length === 0) continue;
      if (stroke.points.length === 1) {
        const p = this.toCanvasCoords(stroke.points[0]);
        ctx.beginPath();
        ctx.arc(p.x, p.y, 1.45, 0, Math.PI * 2);
        ctx.fill();
        continue;
      }

      ctx.beginPath();
      const first = this.toCanvasCoords(stroke.points[0]);
      ctx.moveTo(first.x, first.y);
      for (let i = 1; i < stroke.points.length - 1; i++) {
        const curr = this.toCanvasCoords(stroke.points[i]);
        const next = this.toCanvasCoords(stroke.points[i + 1]);
        const midX = (curr.x + next.x) / 2;
        const midY = (curr.y + next.y) / 2;
        ctx.quadraticCurveTo(curr.x, curr.y, midX, midY);
      }
      const last = this.toCanvasCoords(stroke.points[stroke.points.length - 1]);
      ctx.lineTo(last.x, last.y);
      ctx.stroke();
    }

    texture.needsUpdate = true;
  }
}

export const inkStore = new EphemeralInkStore();
