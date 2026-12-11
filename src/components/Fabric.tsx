import { useEffect, useRef, useState } from "react";

type Props = {
  desktop: string;
  mobile: string;
  poster: string;
  className?: string;
};

export function Fabric({ desktop, mobile, poster, className }: Props) {
  const aRef = useRef<HTMLVideoElement>(null);
  const bRef = useRef<HTMLVideoElement>(null);
  const [reduce, setReduce] = useState(false);
  const [narrow, setNarrow] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const width = window.matchMedia("(max-width: 760px)");
    const sync = () => {
      setReduce(motion.matches);
      setNarrow(width.matches);
    };
    sync();
    motion.addEventListener("change", sync);
    width.addEventListener("change", sync);
    return () => {
      motion.removeEventListener("change", sync);
      width.removeEventListener("change", sync);
    };
  }, []);

  const src = narrow ? mobile : desktop;

  useEffect(() => {
    const first = aRef.current;
    const second = bRef.current;
    const root = first?.parentElement;
    if (!first || !second || !root || reduce || failed) return;

    const state = { active: first, idle: second, fading: false, live: true };
    const fade = 0.7;
    let frame = 0;

    const syncPlayback = () => {
      if (state.live) void state.active.play().catch(() => {});
      else {
        state.active.pause();
        state.idle.pause();
      }
    };

    const tick = () => {
      if (state.live) {
        const duration = state.active.duration;
        if (duration && !state.fading && state.active.currentTime >= duration - fade) {
          state.fading = true;
          state.idle.currentTime = 0;
          void state.idle.play().catch(() => {});
        }
        if (state.fading && duration) {
          const remain = Math.max(0, Math.min(1, (duration - state.active.currentTime) / fade));
          state.active.style.opacity = String(remain);
          state.idle.style.opacity = String(1 - remain);
          if (state.active.ended || state.active.currentTime >= duration - 0.05) {
            state.active.pause();
            state.active.style.opacity = "0";
            state.idle.style.opacity = "1";
            const swap = state.active;
            state.active = state.idle;
            state.idle = swap;
            state.fading = false;
          }
        }
      }
      frame = requestAnimationFrame(tick);
    };

    const watch = new IntersectionObserver(([entry]) => {
      state.live = entry.isIntersecting && document.visibilityState === "visible";
      syncPlayback();
    }, { threshold: 0.08 });
    const onVis = () => {
      const box = root.getBoundingClientRect();
      state.live = box.bottom > 0 && box.top < window.innerHeight && document.visibilityState === "visible";
      syncPlayback();
    };

    first.style.opacity = "1";
    second.style.opacity = "0";
    watch.observe(root);
    document.addEventListener("visibilitychange", onVis);
    void first.play().catch(() => {});
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      watch.disconnect();
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [src, reduce, failed]);

  return (
    <div className={`fabric ${className ?? ""}`} aria-hidden="true">
      {reduce || failed ? (
        <img src={poster} alt="" />
      ) : (
        <>
          <video ref={aRef} src={src} poster={poster} muted playsInline preload="auto" onError={() => setFailed(true)} />
          <video ref={bRef} src={src} poster={poster} muted playsInline preload="auto" />
        </>
      )}
    </div>
  );
}
