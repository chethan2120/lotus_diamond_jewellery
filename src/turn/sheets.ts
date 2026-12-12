export type Reel = {
  frames: Array<HTMLCanvasElement | undefined>;
  cycle: number;
  frac: number;
  baked: number;
};

/** Seconds for one full turn of the studio angles. */
export const TURN_PERIOD = 6;

function bakeEdge(cell: number) {
  const narrow = window.matchMedia("(max-width: 760px)").matches;
  return Math.max(2, Math.min(narrow ? 400 : 640, Math.round(cell)));
}

const bitmapSize = new WeakMap<HTMLCanvasElement, number>();

const pending = new Map<string, Promise<Reel>>();
const ready = new Map<string, Reel>();
const order: string[] = [];

function loadImage(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.decoding = "async";
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error(src));
    image.src = src;
  });
}

function knockOut(ctx: CanvasRenderingContext2D, size: number) {
  const frame = ctx.getImageData(0, 0, size, size);
  const data = frame.data;
  for (let i = 0; i < data.length; i += 4) {
    if (data[i] < 12 && data[i + 1] < 12 && data[i + 2] < 12) data[i + 3] = 0;
  }
  ctx.putImageData(frame, 0, 0);
}

function yieldFrame() {
  return new Promise<void>((resolve) => {
    requestAnimationFrame(() => resolve());
  });
}

function remember(key: string, reel: Reel) {
  ready.set(key, reel);
  const index = order.indexOf(key);
  if (index >= 0) order.splice(index, 1);
  order.push(key);
  while (order.length > 3) {
    const stale = order.shift();
    if (!stale) break;
    pending.delete(stale);
    ready.delete(stale);
  }
}

function cutFrame(sheet: HTMLImageElement, local: number, cols: number, size: number, inset: number, clear: boolean) {
  const fw = sheet.width / cols;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return undefined;
  ctx.drawImage(
    sheet,
    (local % cols) * fw + inset,
    Math.floor(local / cols) * fw + inset,
    Math.max(1, fw - inset * 2),
    Math.max(1, fw - inset * 2),
    0,
    0,
    size,
    size,
  );
  if (clear) knockOut(ctx, size);
  return canvas;
}

async function build(pieceId: string, clear: boolean, publish: (reel: Reel) => void) {
  const spec = pieceId === "01" ? { cols: 4, files: ["h00", "h01", "h02"] } : { cols: 8, files: ["s0"] };
  const images = await Promise.all(spec.files.map((file) => loadImage(`/images/turn/${pieceId}/${file}.webp`)));
  const cell = images[0].width / spec.cols;
  const rows = Math.max(1, Math.round(images[0].height / cell));
  const per = spec.cols * rows;
  const total = per * images.length;
  const size = bakeEdge(cell);
  const inset = Math.min(3, Math.floor(cell / 24));
  const frames: Array<HTMLCanvasElement | undefined> = new Array(total);
  const reel: Reel = { frames, cycle: total, frac: 0.82, baked: 0 };
  for (let index = 0; index < total; index += 1) {
    const sheet = images[Math.min(images.length - 1, Math.floor(index / per))];
    frames[index] = cutFrame(sheet, index % per, spec.cols, size, inset, clear);
    reel.baked = index + 1;
    publish(reel);
    await yieldFrame();
  }
  const readyFrames = frames.filter((frame): frame is HTMLCanvasElement => Boolean(frame));
  reel.frac = measure(readyFrames);
  reel.cycle = seam(readyFrames);
  publish(reel);
}

function measure(frames: HTMLCanvasElement[]) {
  const sample = frames.filter((_, index) => index % Math.max(1, Math.floor(frames.length / 6)) === 0).slice(0, 6);
  let max = 0;
  sample.forEach((frame) => {
    const ctx = frame.getContext("2d", { willReadFrequently: true });
    if (!ctx) return;
    const size = frame.width;
    const data = ctx.getImageData(0, 0, size, size).data;
    let minX = size;
    let minY = size;
    let maxX = 0;
    let maxY = 0;
    let found = false;
    for (let y = 0; y < size; y += 3) {
      for (let x = 0; x < size; x += 3) {
        if (data[(y * size + x) * 4 + 3] < 16) continue;
        found = true;
        if (x < minX) minX = x;
        if (y < minY) minY = y;
        if (x > maxX) maxX = x;
        if (y > maxY) maxY = y;
      }
    }
    if (found) max = Math.max(max, Math.max(maxX - minX, maxY - minY) / size);
  });
  return max || 0.82;
}

function seam(frames: HTMLCanvasElement[]) {
  if (frames.length < 3) return Math.max(1, frames.length);
  const n = 20;
  const probe = document.createElement("canvas");
  probe.width = n;
  probe.height = n;
  const ctx = probe.getContext("2d", { willReadFrequently: true });
  if (!ctx) return frames.length;
  const read = (frame: HTMLCanvasElement) => {
    ctx.clearRect(0, 0, n, n);
    ctx.drawImage(frame, 0, 0, n, n);
    return ctx.getImageData(0, 0, n, n).data;
  };
  const first = read(frames[0]);
  const last = read(frames[frames.length - 1]);
  let diff = 0;
  for (let i = 0; i < first.length; i += 4) {
    diff += Math.abs(first[i] - last[i]) + Math.abs(first[i + 1] - last[i + 1]) + Math.abs(first[i + 2] - last[i + 2]);
  }
  return diff / (n * n) < 6 ? frames.length - 1 : frames.length;
}

function reelKey(pieceId: string, clear: boolean) {
  const narrow = window.matchMedia("(max-width: 760px)").matches ? 1 : 0;
  return `${pieceId}:${clear ? 1 : 0}:${narrow}`;
}

export function peekReel(pieceId: string, clear = true) {
  return ready.get(reelKey(pieceId, clear));
}

export function reelFor(pieceId: string, clear = true) {
  const key = reelKey(pieceId, clear);
  const cached = pending.get(key);
  if (cached) return cached;
  let opened = false;
  let resolveReel: (reel: Reel) => void = () => undefined;
  let rejectReel: (error: unknown) => void = () => undefined;
  const task = new Promise<Reel>((resolve, reject) => {
    resolveReel = resolve;
    rejectReel = reject;
  });
  pending.set(key, task);
  void build(pieceId, clear, (reel) => {
    remember(key, reel);
    if (!opened) {
      opened = true;
      resolveReel(reel);
    }
  }).catch((error) => {
    pending.delete(key);
    if (!opened) rejectReel(error);
  });
  return task;
}

const contexts = new WeakMap<HTMLCanvasElement, CanvasRenderingContext2D>();

export function paintReel(ctx: CanvasRenderingContext2D, reel: Reel, position: number, size: number, scale = 1) {
  const cycle = Math.max(1, reel.cycle);
  const pos = ((position % cycle) + cycle) % cycle;
  const index = Math.floor(pos) % cycle;
  const frame = reel.frames[index] ?? reel.frames.find((item) => item);
  if (!frame) return;
  const draw = size * scale;
  const offset = (size - draw) / 2;
  ctx.globalCompositeOperation = "source-over";
  ctx.globalAlpha = 1;
  ctx.clearRect(0, 0, size, size);
  ctx.imageSmoothingEnabled = true;
  ctx.drawImage(frame, offset, offset, draw, draw);
}

export function layoutReel(canvas: HTMLCanvasElement, reel: Reel, nativeSize: boolean) {
  const frame = reel.frames[0];
  if (!frame) return 0;
  const narrow = window.matchMedia("(max-width: 760px)").matches;
  const dpr = Math.min(window.devicePixelRatio || 1, narrow ? 1.5 : 2);
  let px = frame.width;
  if (nativeSize) {
    const css = Math.max(1, Math.round(frame.width / dpr));
    if (canvas.style.width !== `${css}px`) {
      canvas.style.width = `${css}px`;
      canvas.style.height = `${css}px`;
    }
  } else {
    const rect = canvas.getBoundingClientRect();
    const css = Math.round(Math.min(rect.width, rect.height) || canvas.clientWidth);
    if (css < 2) return bitmapSize.get(canvas) ?? 0;
    const cap = narrow ? 400 : frame.width;
    px = Math.min(frame.width, cap, Math.max(1, Math.round(css * dpr)));
    if (canvas.style.width) {
      canvas.style.width = "";
      canvas.style.height = "";
    }
  }
  if (canvas.width !== px) {
    canvas.width = px;
    canvas.height = px;
  }
  bitmapSize.set(canvas, px);
  return px;
}

export function drawReel(canvas: HTMLCanvasElement, reel: Reel, position: number, fit: boolean, nativeSize: boolean) {
  const px = bitmapSize.get(canvas) || layoutReel(canvas, reel, nativeSize);
  if (px < 2) return;
  let ctx = contexts.get(canvas);
  if (!ctx) {
    const next = canvas.getContext("2d");
    if (!next) return;
    contexts.set(canvas, next);
    ctx = next;
  }
  const scale = fit ? 0.88 / Math.max(0.5, reel.frac) : 1;
  paintReel(ctx, reel, position, px, scale);
}
