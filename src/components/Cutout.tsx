import { useEffect, useRef, useState } from "react";

function knockOut(data: Uint8ClampedArray, w: number, h: number) {
  const sample = (x0: number, y0: number) => {
    let r = 0;
    let g = 0;
    let b = 0;
    let n = 0;
    for (let y = y0; y < y0 + 8; y++) {
      for (let x = x0; x < x0 + 8; x++) {
        const i = (y * w + x) * 4;
        r += data[i];
        g += data[i + 1];
        b += data[i + 2];
        n += 1;
      }
    }
    return [r / n, g / n, b / n];
  };
  const corners = [sample(2, 2), sample(w - 10, 2), sample(2, h - 10), sample(w - 10, h - 10)];
  const bg = corners.reduce((acc, corner) => [acc[0] + corner[0], acc[1] + corner[1], acc[2] + corner[2]], [0, 0, 0]).map((value) => value / 4);
  const bgLum = 0.2126 * bg[0] + 0.7152 * bg[1] + 0.0722 * bg[2];
  const count = w * h;
  const distAt = (p: number) => {
    const i = p * 4;
    return Math.hypot(data[i] - bg[0], data[i + 1] - bg[1], data[i + 2] - bg[2]);
  };
  const satAt = (p: number) => {
    const i = p * 4;
    const max = Math.max(data[i], data[i + 1], data[i + 2]);
    const min = Math.min(data[i], data[i + 1], data[i + 2]);
    return max === 0 ? 0 : (max - min) / max;
  };
  const lumAt = (p: number) => {
    const i = p * 4;
    return 0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2];
  };

  const limit = bgLum < 40 ? 22 : 20;
  const bgMask = new Uint8Array(count);
  for (let p = 0; p < count; p++) if (distAt(p) < limit) bgMask[p] = 1;

  const remove = new Uint8Array(count);
  const stack: number[] = [];
  for (let x = 0; x < w; x++) stack.push(x, (h - 1) * w + x);
  for (let y = 0; y < h; y++) stack.push(y * w, y * w + w - 1);
  while (stack.length) {
    const p = stack.pop()!;
    if (remove[p] || !bgMask[p]) continue;
    remove[p] = 1;
    const x = p % w;
    if (x > 0) stack.push(p - 1);
    if (x < w - 1) stack.push(p + 1);
    if (p - w >= 0) stack.push(p - w);
    if (p + w < count) stack.push(p + w);
  }

  const seen = new Uint8Array(count);
  for (let p = 0; p < count; p++) {
    if (!bgMask[p] || remove[p] || seen[p]) continue;
    const comp: number[] = [];
    const queue = [p];
    seen[p] = 1;
    while (queue.length) {
      const c = queue.pop()!;
      comp.push(c);
      const x = c % w;
      if (x > 0 && bgMask[c - 1] && !seen[c - 1]) {
        seen[c - 1] = 1;
        queue.push(c - 1);
      }
      if (x < w - 1 && bgMask[c + 1] && !seen[c + 1]) {
        seen[c + 1] = 1;
        queue.push(c + 1);
      }
      if (c - w >= 0 && bgMask[c - w] && !seen[c - w]) {
        seen[c - w] = 1;
        queue.push(c - w);
      }
      if (c + w < count && bgMask[c + w] && !seen[c + w]) {
        seen[c + w] = 1;
        queue.push(c + w);
      }
    }
    if (comp.length > count * 0.01) for (const c of comp) remove[c] = 1;
  }

  if (bgLum >= 40) {
    for (let pass = 0; pass < 4; pass++) {
      const extra: number[] = [];
      for (let p = 0; p < count; p++) {
        if (remove[p] || distAt(p) > 34 || satAt(p) > 0.08) continue;
        const x = p % w;
        const touch = (x > 0 && remove[p - 1]) || (x < w - 1 && remove[p + 1]) || (p - w >= 0 && remove[p - w]) || (p + w < count && remove[p + w]);
        if (!touch) continue;
        let contrast = 0;
        const i = p * 4;
        for (const n of [p - 1, p + 1, p - w, p + w]) {
          if (n < 0 || n >= count) continue;
          const j = n * 4;
          contrast = Math.max(contrast, Math.abs(data[i] - data[j]) + Math.abs(data[i + 1] - data[j + 1]) + Math.abs(data[i + 2] - data[j + 2]));
        }
        if (contrast < 16) extra.push(p);
      }
      for (const p of extra) remove[p] = 1;
    }

    let minX = w;
    let minY = h;
    let maxX = 0;
    let maxY = 0;
    let solid = false;
    for (let p = 0; p < count; p++) {
      if (remove[p]) continue;
      const contrast = (() => {
        const x = p % w;
        const i = p * 4;
        let value = 0;
        if (x > 0) {
          const j = (p - 1) * 4;
          value = Math.max(value, Math.abs(data[i] - data[j]) + Math.abs(data[i + 1] - data[j + 1]) + Math.abs(data[i + 2] - data[j + 2]));
        }
        return value;
      })();
      if (satAt(p) > 0.08 || lumAt(p) < 175 || contrast > 42) {
        solid = true;
        const x = p % w;
        const y = (p / w) | 0;
        if (x < minX) minX = x;
        if (y < minY) minY = y;
        if (x > maxX) maxX = x;
        if (y > maxY) maxY = y;
      }
    }
    if (solid) {
      for (let p = 0; p < count; p++) {
        if (remove[p] || satAt(p) > 0.1 || lumAt(p) < 150) continue;
        const x = p % w;
        const y = (p / w) | 0;
        if (y > maxY - 8 || x < minX - 4 || x > maxX + 4) remove[p] = 1;
      }
    }

    const cutY = minY + (maxY - minY) * 0.46;
    for (let p = 0; p < count; p++) {
      if (remove[p] || satAt(p) > 0.1 || lumAt(p) < 168) continue;
      const y = (p / w) | 0;
      if (y < cutY) continue;
      const x = p % w;
      const i = p * 4;
      let contrast = 0;
      if (x > 1) {
        const j = (p - 2) * 4;
        contrast = Math.abs(data[i] - data[j]) + Math.abs(data[i + 1] - data[j + 1]) + Math.abs(data[i + 2] - data[j + 2]);
      }
      if (contrast < 24) remove[p] = 1;
    }
  }

  for (let p = 0; p < count; p++) if (remove[p]) data[p * 4 + 3] = 0;
}

function alphaBox(data: Uint8ClampedArray, w: number, h: number) {
  let minX = w;
  let minY = h;
  let maxX = 0;
  let maxY = 0;
  let n = 0;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (data[(y * w + x) * 4 + 3] < 12) continue;
      n += 1;
      if (x < minX) minX = x;
      if (y < minY) minY = y;
      if (x > maxX) maxX = x;
      if (y > maxY) maxY = y;
    }
  }
  if (!n) return null;
  return { minX, minY, maxX, maxY };
}

export function Cutout({ src, alt, pillow = "/images/pillow/black.webp", fitted = false }: { src: string; alt: string; pillow?: string; fitted?: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let dead = false;
    setReady(false);
    const image = new Image();
    image.decoding = "async";
    image.onload = () => {
      if (dead) return;
      const canvas = canvasRef.current;
      if (!canvas) return;
      const scale = Math.min(1, 1100 / Math.max(image.naturalWidth, image.naturalHeight));
      const w = Math.max(1, Math.round(image.naturalWidth * scale));
      const h = Math.max(1, Math.round(image.naturalHeight * scale));
      const source = document.createElement("canvas");
      source.width = w;
      source.height = h;
      const srcCtx = source.getContext("2d", { willReadFrequently: true });
      const ctx = canvas.getContext("2d");
      if (!srcCtx || !ctx) return;
      srcCtx.drawImage(image, 0, 0, w, h);
      const frame = srcCtx.getImageData(0, 0, w, h);
      knockOut(frame.data, w, h);
      srcCtx.putImageData(frame, 0, 0);
      const box = alphaBox(frame.data, w, h);
      if (fitted && box) {
        const out = 980;
        canvas.width = out;
        canvas.height = out;
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = "high";
        ctx.clearRect(0, 0, out, out);
        const bw = box.maxX - box.minX + 1;
        const bh = box.maxY - box.minY + 1;
        const scaleTo = (out * 0.86) / Math.max(bw, bh);
        const dw = bw * scaleTo;
        const dh = bh * scaleTo;
        ctx.drawImage(source, box.minX, box.minY, bw, bh, (out - dw) / 2, (out - dh) / 2, dw, dh);
      } else {
        canvas.width = w;
        canvas.height = h;
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = "high";
        ctx.clearRect(0, 0, w, h);
        ctx.drawImage(source, 0, 0);
      }
      setReady(true);
    };
    image.src = src;
    return () => {
      dead = true;
    };
  }, [src, fitted]);

  return (
    <div className="turn has-pillow cutout">
      <img className="turn-pillow" src={pillow} alt="" />
      <canvas ref={canvasRef} role="img" aria-label={alt} />
      {!ready && <p className="turn-wait">Loading the piece</p>}
    </div>
  );
}
