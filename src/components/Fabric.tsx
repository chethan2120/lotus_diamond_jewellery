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
    let videoHandle = 0;

    const syncPlayback = () => {
      if (state.live) void state.active.play().catch(() => {});
      else {
        state.active.pause();
        state.idle.pause();
      }
    };

    const finishFade = () => {
      state.active.pause();
      state.active.style.opacity = "0";
      state.idle.style.opacity = "1";
      const swap = state.active;
      state.active = state.idle;
      state.idle = swap;
      state.fading = false;
      watchActive();
    };

    const tick = () => {
      frame = 0;
      if (!state.live || !state.fading) return;
      const duration = state.active.duration;
      if (!duration) return;
      const remain = Math.max(0, Math.min(1, (duration - state.active.currentTime) / fade));
      state.active.style.opacity = String(remain);
      state.idle.style.opacity = String(1 - remain);
      if (state.active.ended || state.active.currentTime >= duration - 0.05) finishFade();
      else frame = requestAnimationFrame(tick);
    };

    const armFade = () => {
      if (!state.live || state.fading) return;
      const duration = state.active.duration;
      if (!duration || state.active.currentTime < duration - fade) return;
      state.fading = true;
      state.idle.currentTime = 0;
      void state.idle.play().catch(() => {});
      if (!frame) frame = requestAnimationFrame(tick);
    };

    const watchActive = () => {
      const video = state.active as HTMLVideoElement & { requestVideoFrameCallback?: (cb: () => void) => number; cancelVideoFrameCallback?: (id: number) => void };
      if (videoHandle && state.idle.cancelVideoFrameCallback) state.idle.cancelVideoFrameCallback(videoHandle);
      if (!video.requestVideoFrameCallback) return;
      const step = () => {
        if (state.active !== video || !state.live) return;
        armFade();
        videoHandle = video.requestVideoFrameCallback?.(step) ?? 0;
      };
      videoHandle = video.requestVideoFrameCallback(step);
    };

    const onTime = () => armFade();

    const watch = new IntersectionObserver(([entry]) => {
      state.live = entry.isIntersecting && document.visibilityState === "visible";
      syncPlayback();
      if (state.live) watchActive();
    }, { rootMargin: "120px 0px", threshold: 0 });
    const onVis = () => {
      const box = root.getBoundingClientRect();
      state.live = box.bottom > 0 && box.top < window.innerHeight && document.visibilityState === "visible";
      syncPlayback();
      if (state.live) watchActive();
    };

    first.style.opacity = "1";
    second.style.opacity = "0";
    first.addEventListener("timeupdate", onTime);
    second.addEventListener("timeupdate", onTime);
    first.addEventListener("ended", onTime);
    watch.observe(root);
    document.addEventListener("visibilitychange", onVis);
    void first.play().catch(() => {});
    watchActive();
    return () => {
      cancelAnimationFrame(frame);
      const video = state.active as HTMLVideoElement & { cancelVideoFrameCallback?: (id: number) => void };
      video.cancelVideoFrameCallback?.(videoHandle);
      first.removeEventListener("timeupdate", onTime);
      second.removeEventListener("timeupdate", onTime);
      first.removeEventListener("ended", onTime);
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
          <video ref={aRef} src={src} poster={poster} muted playsInline preload="metadata" onError={() => setFailed(true)} />
          <video ref={bRef} src={src} poster={poster} muted playsInline preload="none" />
        </>
      )}
    </div>
  );
}
