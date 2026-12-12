import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { drawReel, layoutReel, peekReel, reelFor, TURN_PERIOD, type Reel } from "../turn/sheets";

type TurnProps = {
  pieceId: string;
  label: string;
  frame?: number;
  onFrame?: (frame: number) => void;
  pillow?: boolean;
  pillowSrc?: string;
  clear?: boolean;
  nativeSize?: boolean;
  fit?: boolean;
  spin?: boolean;
  period?: number;
  onHold?: (holding: boolean) => void;
  onReady?: (total: number) => void;
};

export function Turntable({
  pieceId,
  label,
  frame,
  onFrame,
  pillow = false,
  pillowSrc = "/images/pillow/black.webp",
  clear = false,
  nativeSize = false,
  fit = false,
  spin = false,
  period = TURN_PERIOD,
  onHold,
  onReady,
}: TurnProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reelRef = useRef<Reel | null>(null);
  const cursor = useRef(6);
  const held = useRef(false);
  const seen = useRef(false);
  const paintRef = useRef<() => void>(() => {});
  const startRef = useRef<() => void>(() => {});
  const drag = useRef<{ x: number; frame: number } | null>(null);
  const onFrameRef = useRef(onFrame);
  const onHoldRef = useRef(onHold);
  const onReadyRef = useRef(onReady);
  onFrameRef.current = onFrame;
  onHoldRef.current = onHold;
  onReadyRef.current = onReady;
  const [ready, setReady] = useState(() => Boolean(peekReel(pieceId, clear)));

  useEffect(() => {
    let dead = false;
    cursor.current = 6;
    const known = peekReel(pieceId, clear);
    reelRef.current = known ?? null;
    setReady(Boolean(known));
    reelFor(pieceId, clear)
      .then((reel) => {
        if (dead) return;
        reelRef.current = reel;
        setReady(true);
        onReadyRef.current?.(reel.cycle);
      })
      .catch(() => {
        if (!dead) setReady(false);
      });
    return () => {
      dead = true;
    };
  }, [pieceId, clear]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const root = canvas?.parentElement;
    if (!canvas || !root || !ready) return;
    let raf = 0;
    let last = 0;
    let shown = -1;
    let shownBaked = -1;
    let alive = true;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");

    const paint = () => {
      const reel = reelRef.current;
      if (!reel) return;
      drawReel(canvas, reel, cursor.current, fit, nativeSize);
    };
    paintRef.current = paint;

    const running = () => spin && seen.current && !held.current && document.visibilityState === "visible" && !reduced.matches;

    const tick = (now: number) => {
      if (!alive) return;
      const reel = reelRef.current;
      const gap = last ? (now - last) / 1000 : 0;
      const dt = last ? Math.min(gap, 0.25) : 0;
      last = now;
      if (reel && running()) cursor.current = (cursor.current + dt * (reel.cycle / period)) % reel.cycle;
      const frameNow = reel ? Math.floor(((cursor.current % reel.cycle) + reel.cycle) % reel.cycle) : -1;
      const baked = reel?.baked ?? 0;
      if (frameNow !== shown || baked !== shownBaked) {
        shown = frameNow;
        shownBaked = baked;
        paint();
      }
      raf = running() ? requestAnimationFrame(tick) : 0;
    };

    const start = () => {
      if (raf || !running()) {
        paint();
        return;
      }
      last = 0;
      raf = requestAnimationFrame(tick);
    };
    startRef.current = start;

    const watch = new IntersectionObserver(([entry]) => {
      seen.current = entry.isIntersecting;
      if (seen.current) start();
      else if (raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    }, { rootMargin: "180px 0px", threshold: 0 });
    watch.observe(root);

    const onVis = () => {
      if (document.visibilityState === "visible") start();
      else if (raf) {
        cancelAnimationFrame(raf);
        raf = 0;
        last = 0;
      }
    };
    const onReduce = () => start();
    document.addEventListener("visibilitychange", onVis);
    reduced.addEventListener("change", onReduce);
    const resize = new ResizeObserver(() => {
      const reel = reelRef.current;
      if (reel) layoutReel(canvas, reel, nativeSize);
      paint();
    });
    resize.observe(root);
    start();

    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      watch.disconnect();
      resize.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      reduced.removeEventListener("change", onReduce);
      paintRef.current = () => {};
      startRef.current = () => {};
    };
  }, [ready, spin, fit, nativeSize, pieceId, period]);

  useEffect(() => {
    if (spin || frame === undefined) return;
    const canvas = canvasRef.current;
    const reel = reelRef.current;
    if (!canvas || !reel) return;
    cursor.current = frame;
    drawReel(canvas, reel, frame, fit, nativeSize);
  }, [frame, spin, ready, fit, nativeSize]);

  const onPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = { x: event.clientX, frame: cursor.current };
    held.current = true;
    onHoldRef.current?.(true);
  };
  const onPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!drag.current) return;
    const next = drag.current.frame - (event.clientX - drag.current.x) / 14;
    cursor.current = next;
    if (spin) paintRef.current();
    else onFrameRef.current?.(Math.round(next));
  };
  const endDrag = () => {
    if (!drag.current) return;
    drag.current = null;
    held.current = false;
    onHoldRef.current?.(false);
    if (spin) startRef.current();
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
