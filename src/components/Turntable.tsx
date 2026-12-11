import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";

type SheetPack = {
  images: HTMLImageElement[];
  cols: number;
  per: number;
  total: number;
  frac?: number;
};

const cache = new Map<string, Promise<SheetPack>>();

function loadImage(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.decoding = "async";
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error(src));
    image.src = src;
  });
}

function packFor(pieceId: string) {
  let pending = cache.get(pieceId);
  if (!pending) {
    const spec = pieceId === "01" ? { cols: 4, files: ["h00", "h01", "h02"] } : { cols: 8, files: ["s0"] };
    pending = Promise.all(spec.files.map((file) => loadImage(`/images/turn/${pieceId}/${file}.webp`))).then((images) => {
      const frame = images[0].width / spec.cols;
      const rows = Math.max(1, Math.round(images[0].height / frame));
      const per = spec.cols * rows;
      return { images, cols: spec.cols, per, total: per * images.length };
    });
    cache.set(pieceId, pending);
  }
  return pending;
}

function contentFrac(pack: SheetPack) {
  if (pack.frac) return pack.frac;
  const probe = document.createElement("canvas");
  const fw = pack.images[0].width / pack.cols;
  const size = Math.max(1, Math.round(fw));
  probe.width = size;
  probe.height = size;
  const ctx = probe.getContext("2d", { willReadFrequently: true });
  if (!ctx) return 0.82;
  let max = 0;
  const step = Math.max(1, Math.floor(pack.total / 6));
  for (let frame = 0; frame < pack.total; frame += step) {
    const sheetIndex = Math.min(pack.images.length - 1, Math.floor(frame / pack.per));
    const cell = frame % pack.per;
    const image = pack.images[sheetIndex];
    const cellW = image.width / pack.cols;
    ctx.clearRect(0, 0, size, size);
    ctx.drawImage(image, (cell % pack.cols) * cellW, Math.floor(cell / pack.cols) * cellW, cellW, cellW, 0, 0, size, size);
    const data = ctx.getImageData(0, 0, size, size).data;
    let minX = size;
    let minY = size;
    let maxX = 0;
    let maxY = 0;
    let n = 0;
    for (let y = 0; y < size; y += 2) {
      for (let x = 0; x < size; x += 2) {
        const i = (y * size + x) * 4;
        if (data[i] < 18 && data[i + 1] < 18 && data[i + 2] < 18) continue;
        n += 1;
        if (x < minX) minX = x;
        if (y < minY) minY = y;
        if (x > maxX) maxX = x;
        if (y > maxY) maxY = y;
      }
    }
    if (n) max = Math.max(max, Math.max(maxX - minX, maxY - minY) / size);
  }
  pack.frac = max || 0.82;
  return pack.frac;
}

function paint(canvas: HTMLCanvasElement, pack: SheetPack, frame: number, clearBlack = false, nativeSize = false, fit = false) {
  const index = ((frame % pack.total) + pack.total) % pack.total;
  const sheetIndex = Math.min(pack.images.length - 1, Math.floor(index / pack.per));
  const cell = index % pack.per;
  const image = pack.images[sheetIndex];
  const fw = image.width / pack.cols;
  const inset = 3;
  const source = Math.max(1, Math.round(fw - inset * 2));
  const sx = (cell % pack.cols) * fw + inset;
  const sy = Math.floor(cell / pack.cols) * fw + inset;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  let px = source;
  let fitScale = 1;
  if (fit) {
    const rect = canvas.getBoundingClientRect();
    const css = Math.max(1, Math.round(Math.min(rect.width, rect.height) || canvas.clientWidth || source));
    px = Math.min(Math.round(css * dpr), Math.round(source * 2));
    fitScale = 0.88 / contentFrac(pack);
    canvas.style.width = "";
    canvas.style.height = "";
  } else if (!nativeSize) {
    const rect = canvas.getBoundingClientRect();
    const size = Math.max(1, Math.round(Math.min(rect.width, rect.height) || canvas.clientWidth || 80));
    px = Math.round(size * dpr);
    canvas.style.width = "";
    canvas.style.height = "";
  } else {
    const css = Math.max(1, Math.round(source / dpr));
    canvas.style.width = `${css}px`;
    canvas.style.height = `${css}px`;
  }
  if (canvas.width !== px) {
    canvas.width = px;
    canvas.height = px;
  }
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.clearRect(0, 0, px, px);
  if (fit) {
    const draw = px * fitScale;
    const offset = (px - draw) / 2;
    ctx.drawImage(image, sx, sy, fw - inset * 2, fw - inset * 2, offset, offset, draw, draw);
  } else {
    ctx.drawImage(image, sx, sy, fw - inset * 2, fw - inset * 2, 0, 0, px, px);
  }
  if (!clearBlack) return;
  const pixels = ctx.getImageData(0, 0, px, px);
  const data = pixels.data;
  for (let i = 0; i < data.length; i += 4) {
    if (data[i] < 18 && data[i + 1] < 18 && data[i + 2] < 18) data[i + 3] = 0;
  }
  ctx.putImageData(pixels, 0, 0);
}

type TurnProps = {
  pieceId: string;
  frame: number;
  onFrame: (frame: number) => void;
  label: string;
  pillow?: boolean;
  pillowSrc?: string;
  clear?: boolean;
  nativeSize?: boolean;
  fit?: boolean;
  onHold?: (holding: boolean) => void;
  onReady?: (total: number) => void;
};

export function Turntable({ pieceId, frame, onFrame, label, pillow = false, pillowSrc = "/images/pillow/black.webp", clear = false, nativeSize = false, fit = false, onHold, onReady }: TurnProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const packRef = useRef<SheetPack | null>(null);
  const drag = useRef<{ x: number; frame: number } | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let dead = false;
    setReady(false);
    packFor(pieceId)
      .then((pack) => {
        if (dead) return;
        packRef.current = pack;
        setReady(true);
        onReady?.(pack.total);
      })
      .catch(() => {
        if (!dead) setReady(false);
      });
    return () => {
      dead = true;
    };
  }, [pieceId, onReady]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !ready) return;
    const draw = () => {
      const pack = packRef.current;
      if (pack) paint(canvas, pack, frame, clear, nativeSize, fit);
    };
    draw();
    const observer = new ResizeObserver(draw);
    observer.observe(canvas);
    return () => observer.disconnect();
  }, [ready, frame, pieceId, clear, nativeSize, fit]);

  const onPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = { x: event.clientX, frame };
    onHold?.(true);
  };
  const onPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!drag.current) return;
    const step = Math.round((event.clientX - drag.current.x) / 12);
    if (step !== 0) onFrame(drag.current.frame - step);
  };
  const endDrag = () => {
    if (!drag.current) return;
    drag.current = null;
    onHold?.(false);
  };

  return (
    <div
      className={`turn ${pillow ? "has-pillow" : ""} ${nativeSize ? "native" : ""}`}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
    >
      {pillow && <img className="turn-pillow" src={pillowSrc} alt="" />}
      <canvas ref={canvasRef} role="img" aria-label={label} />
      {!ready && <p className="turn-wait">Loading the piece</p>}
    </div>
  );
}

export function FrameThumb({ pieceId, frame, active, onPick }: { pieceId: string; frame: number; active: boolean; onPick: () => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    let dead = false;
    packFor(pieceId).then((pack) => {
      const canvas = canvasRef.current;
      if (dead || !canvas) return;
      paint(canvas, pack, frame);
    }).catch(() => undefined);
    return () => {
      dead = true;
    };
  }, [pieceId, frame]);

  return (
    <button type="button" className={active ? "on" : ""} onClick={onPick} aria-label={`Viewing angle ${frame + 1}`}>
      <canvas ref={canvasRef} />
    </button>
  );
}
