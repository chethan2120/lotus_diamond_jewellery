"use client"

import * as React from "react"
import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"

/**
 * A scroll-driven queue. The front piece walks off while the next one steps
 * forward. Lotus uses it for rings, bands and earrings.
 */

gsap.registerPlugin(ScrollTrigger)

export type RunwayProduct = {
  name: string
  /** Kept for the original component. Lotus does not show a price. */
  price?: string
  /** Two short lines about the piece. */
  note?: string
  src?: string
  crop?: { top: number; bottom: number; x?: number }
}

export type RunwayLink = string | { label: string; href?: string }

export type RunwayLook = {
  src: string
  alt?: string
  products?: RunwayProduct[]
}

export type RunwayLookbookProps = {
  looks: RunwayLook[]
  /** Height of the pinned stage. Must be a definite length. */
  height?: string
  brand?: string
  tabs?: RunwayLink[]
  activeTab?: number
  nav?: RunwayLink[]
  activeNav?: number
  onNavigate?: (target: { kind: "tab" | "nav" | "login" | "search" | "wishlist" | "cart"; index?: number; label?: string }) => void
  title?: string
  blurb?: string
  firstNumber?: number
  /** Word in front of the rolling number. */
  indexLabel?: string
  ctaLabel?: string
  onShopLook?: (index: number) => void
  cartCount?: number
  rail?: boolean
  scrollPerLook?: number
  loop?: boolean
  /** `null` keeps the site font. */
  fontSrc?: string | null
  onIndexChange?: (index: number) => void
  ariaLabel?: string
  className?: string
  /** The fashion header and category row. Off when the page already has a header. */
  chrome?: boolean
  /** ScrollTrigger start, so the stage can clear a fixed header. */
  scrollStart?: string
}

export function offsetOf(i: number, pos: number, n: number): number {
  if (n <= 0) return 0
  const d = (((i - pos + 1) % n) + n) % n
  return d - 1
}

export function wrapIndex(i: number, n: number): number {
  if (n <= 0) return 0
  return ((Math.round(i) % n) + n) % n
}

const SLOTS = [
  { x: 1.28, feet: 0.93, h: 0.83, blur: 0, alpha: 1 },
  { x: 0.7, feet: 0.88, h: 0.72, blur: 0, alpha: 1 },
  { x: 0.46, feet: 0.8, h: 0.54, blur: 0.0016, alpha: 1 },
  { x: 0.33, feet: 0.74, h: 0.4, blur: 0.004, alpha: 0.95 },
  { x: 0.24, feet: 0.7, h: 0.31, blur: 0.007, alpha: 0.78 },
  { x: 0.17, feet: 0.67, h: 0.25, blur: 0.01, alpha: 0.52 },
  { x: 0.11, feet: 0.65, h: 0.21, blur: 0.013, alpha: 0.26 },
  { x: 0.07, feet: 0.64, h: 0.18, blur: 0.016, alpha: 0 },
]

const NARROW_X = [1.3, 0.62, 0.36, 0.24, 0.16, 0.1, 0.06, 0.03]

export type Pose = { x: number; y: number; scale: number; blur: number; alpha: number }

export function pose(d: number, w: number, h: number, n = Infinity): Pose & { base: number } {
  const narrow = w < 0.9 * h
  const k = narrow ? Math.min(1, w / (0.62 * h)) : 1
  const s = Math.max(-1, Math.min(SLOTS.length - 2, d)) + 1
  const i = Math.min(SLOTS.length - 2, Math.floor(s))
  const t = s - i
  const a = SLOTS[i]
  const b = SLOTS[i + 1]
  const mix = (p: number, q: number) => p + (q - p) * t
  const xs = narrow ? mix(NARROW_X[i], NARROW_X[i + 1]) : mix(a.x, b.x)
  const base = SLOTS[1].h * h * k
  return {
    base,
    x: xs * w,
    y: mix(a.feet, b.feet) * h,
    scale: (mix(a.h, b.h) * h * k) / base,
    blur: mix(a.blur, b.blur) * h,
    alpha: mix(a.alpha, b.alpha) * Math.max(0, Math.min(1, n - 1 - d)),
  }
}

export function railStops(counts: number[], cardH: number, gap: number): { tops: number[]; groups: number[]; total: number } {
  const tops: number[] = []
  const groups: number[] = []
  let y = 0
  for (const c of counts) {
    groups.push(y)
    for (let j = 0; j < c; j++) {
      tops.push(y)
      y += cardH + gap
    }
  }
  return { tops, groups, total: y }
}

export function railScroll(pos: number, groups: number[], total: number): number {
  const n = groups.length
  if (!n) return 0
  const lap = Math.floor(pos / n)
  const p = pos - lap * n
  const i = Math.floor(p)
  const t = p - i
  const from = groups[i]
  const to = i + 1 < n ? groups[i + 1] : total
  return lap * total + from + (to - from) * t
}

export function wrapOffset(y: number, total: number, span: number): number {
  if (total <= 0) return y
  return ((((y + span) % total) + total) % total) - span
}

export function spans(count: number, loop: boolean): number {
  return Math.max(0, loop ? count : count - 1)
}

export function positionAt(progress: number, laps: number, steps: number): number {
  return (progress + laps) * steps
}

const FONT = "rwl-display"

const CSS =
  ".rwl-track{position:relative;background:var(--color-background);color:var(--color-foreground)}" +
  ".rwl-pin{position:sticky;top:0;display:flex;flex-direction:column;overflow:hidden;background:var(--color-background)}" +
  ".rwl-cap{font-family:" + FONT + ",var(--serif),ui-serif,Georgia,serif;text-transform:none;letter-spacing:0}" +
  ".rwl-head{flex:none;display:grid;grid-template-columns:1fr auto 1fr;align-items:center;padding:0 clamp(16px,3.4vw,44px);height:clamp(48px,6.4vh,64px)}" +
  ".rwl-brand{font-size:11px;font-weight:600;letter-spacing:.22em;text-transform:uppercase;white-space:nowrap}" +
  ".rwl-lnk{appearance:none;background:none;border:0;margin:0;padding:0;font:inherit;letter-spacing:inherit;text-transform:inherit;color:inherit;text-decoration:none;cursor:pointer;white-space:nowrap;transition:color .35s ease,opacity .35s ease}" +
  ".rwl-lnk:focus-visible{outline:1px solid var(--color-primary);outline-offset:4px}" +
  ".rwl-tabs{display:flex;align-items:center;gap:clamp(16px,2.2vw,34px);font-size:12px;letter-spacing:.14em;text-transform:uppercase}" +
  ".rwl-tabs .rwl-lnk{color:var(--color-muted-foreground)}" +
  ".rwl-tabs .rwl-lnk:hover,.rwl-tabs .rwl-lnk[aria-current]{color:var(--color-foreground)}" +
  ".rwl-util{justify-self:end;display:flex;align-items:center;gap:14px;font-size:11px;letter-spacing:.12em;text-transform:uppercase}" +
  ".rwl-body{position:relative;flex:1;min-height:0;display:flex}" +
  ".rwl-stage{position:relative;flex:1;min-width:0;overflow:hidden;" +
  "background:linear-gradient(90deg,#f3efe8,#efe8de 58%,#f7f4ef)}" +
  ".rwl-fig{position:absolute;left:0;top:0;width:0;height:0;will-change:transform,filter,opacity;transform-origin:0 0}" +
  ".rwl-fig>img{position:absolute;bottom:0;left:0;width:auto;max-width:none;object-fit:contain;transform:translateX(-50%);pointer-events:none;user-select:none}" +
  ".rwl-hit{position:absolute;bottom:0;left:0;transform:translateX(-50%);background:none;border:0;padding:0;cursor:pointer}" +
  ".rwl-hit:focus-visible{outline:1px solid var(--color-primary);outline-offset:4px}" +
  ".rwl-copy{position:absolute;left:clamp(16px,3.4vw,44px);top:clamp(20px,4.5vh,44px);z-index:500;max-width:min(420px,46%);pointer-events:none}" +
  ".rwl-title{margin:0 0 12px;font-family:var(--serif),Georgia,serif;font-size:clamp(32px,3vw,52px);font-weight:500;letter-spacing:-0.02em;line-height:0.96;text-transform:none}" +
  ".rwl-blurb{margin:0;max-width:28em;font-size:14px;line-height:1.6;color:var(--color-muted-foreground)}" +
  ".rwl-foot{position:absolute;left:clamp(16px,3.4vw,44px);bottom:clamp(20px,4.5vh,40px);z-index:500}" +
  ".rwl-look{margin:0;display:flex;align-items:flex-end;gap:.45em;font-family:var(--serif),Georgia,serif;font-size:clamp(22px,2vw,34px);font-weight:500;line-height:1}" +
  ".rwl-num{display:flex;font-variant-numeric:tabular-nums}" +
  ".rwl-dg{display:block;overflow:hidden;height:1.15em;line-height:1.15em}" +
  ".rwl-dg>span{display:block}" +
  ".rwl-shop{margin-top:12px;display:inline-block;background:none;border:0;padding:0 0 2px;color:var(--color-foreground);cursor:pointer;font-size:12px;letter-spacing:.14em;text-transform:uppercase;border-bottom:1px solid currentColor}" +
  ".rwl-shop:focus-visible{outline:1px solid var(--color-primary);outline-offset:3px}" +
  ".rwl-rail{position:relative;flex:none;width:28%;min-width:220px;max-width:360px;overflow:hidden;background:var(--color-background);border-left:1px solid var(--color-border)}" +
  ".rwl-card{position:absolute;left:0;right:0;top:0;display:flex;flex-direction:column;padding:18px 18px 16px;will-change:transform;box-sizing:border-box}" +
  ".rwl-pic{position:relative;flex:1;min-height:0;overflow:hidden;margin:0 8px 14px;background:#f3efe8}" +
  ".rwl-pic>img{position:absolute;inset:0;width:100%;height:100%;max-width:none;object-fit:contain;pointer-events:none;user-select:none}" +
  ".rwl-meta{display:flex;flex-direction:column;gap:6px}" +
  ".rwl-pname{font-family:var(--serif),Georgia,serif;font-size:22px;font-weight:500;line-height:1.05}" +
  ".rwl-note{font-size:13px;line-height:1.45;color:var(--color-muted-foreground);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}" +
  ".rwl-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}" +
  ".rwl-track[data-narrow] .rwl-tabs,.rwl-track[data-narrow] .rwl-rail{display:none}" +
  ".rwl-track[data-narrow] .rwl-copy{max-width:70%}" +
  "@media (prefers-reduced-motion:reduce){.rwl-lnk{transition:none}}"

const labelOf = (l: RunwayLink) => (typeof l === "string" ? l : l.label)

function NavLink({ link, current, onPress }: { link: RunwayLink; current: boolean; onPress: () => void }) {
  const href = typeof link === "string" ? undefined : link.href
  const label = labelOf(link)
  if (href)
    return (
      <a className="rwl-lnk" href={href} aria-current={current ? "page" : undefined}>
        {label}
      </a>
    )
  return (
    <button type="button" className="rwl-lnk" aria-current={current ? "page" : undefined} onClick={onPress}>
      {label}
    </button>
  )
}

function Digit({ ch, reduced }: { ch: string; reduced: boolean }) {
  const ref = React.useRef(null as HTMLSpanElement | null)
  const first = React.useRef(true)
  React.useEffect(() => {
    if (first.current) {
      first.current = false
      return
    }
    if (reduced || !ref.current) return
    const tw = gsap.fromTo(ref.current, { yPercent: 105 }, { yPercent: 0, duration: 0.7, ease: "power3.out" })
    return () => void tw.kill()
  }, [ch, reduced])
  return (
    <span className="rwl-dg">
      <span ref={ref}>{ch}</span>
    </span>
  )
}

export default function RunwayLookbook({
  looks,
  height = "100svh",
  brand = "Lotus",
  tabs = ["Rings", "Bands", "Earrings"],
  activeTab = 0,
  nav = [],
  activeNav = -1,
  onNavigate,
  title = "The Collection",
  blurb = "Rings, bands and earrings. Scroll, and the next piece steps forward.",
  firstNumber = 1,
  indexLabel = "Piece",
  ctaLabel = "View this piece",
  onShopLook,
  rail = true,
  scrollPerLook = 0.72,
  loop = true,
  fontSrc = null,
  onIndexChange,
  ariaLabel = "Jewellery lookbook",
  className = "",
  chrome = false,
  scrollStart = "top top",
}: RunwayLookbookProps) {
  const count = looks.length
  const trackRef = React.useRef(null as HTMLDivElement | null)
  const stageRef = React.useRef(null as HTMLDivElement | null)
  const railRef = React.useRef(null as HTMLDivElement | null)
  const figRefs = React.useRef([] as (HTMLDivElement | null)[])
  const cardRefs = React.useRef([] as (HTMLDivElement | null)[])
  const pos = React.useRef({ v: 0 })
  const st = React.useRef(null as ScrollTrigger | null)
  const size = React.useRef({ w: 1, h: 1, railH: 1 })
  const [index, setIndex] = React.useState(0)
  const [narrow, setNarrow] = React.useState(false)
  const [reduced, setReduced] = React.useState(false)
  const onIndexRef = React.useRef(onIndexChange)
  onIndexRef.current = onIndexChange

  const cards = React.useMemo(() => {
    const out: { look: number; j: number; p: RunwayProduct; src: string }[] = []
    looks.forEach((lk, look) => (lk.products ?? []).forEach((p, j) => out.push({ look, j, p, src: p.src ?? lk.src })))
    return out
  }, [looks])
  const counts = React.useMemo(() => looks.map((lk) => Math.max(1, (lk.products ?? []).length)), [looks])

  const render = React.useCallback(() => {
    const { w, h, railH } = size.current
    const p = pos.current.v
    for (let i = 0; i < count; i++) {
      const el = figRefs.current[i]
      if (!el) continue
      const d = offsetOf(i, p, count)
      const q = pose(d, w, h, count)
      el.style.transform = "translate3d(" + q.x.toFixed(2) + "px," + q.y.toFixed(2) + "px,0) scale(" + q.scale.toFixed(4) + ")"
      el.style.filter = q.blur > 0.4 ? "blur(" + (q.blur / Math.max(q.scale, 0.2)).toFixed(2) + "px)" : "none"
      el.style.opacity = q.alpha.toFixed(3)
      el.style.visibility = q.alpha < 0.02 || q.x > w * 1.45 ? "hidden" : "visible"
      el.style.zIndex = String(Math.round(400 - d * 40))
    }
    const cardH = Math.max(210, railH * 0.62)
    const gap = 10
    const stops = railStops(counts, cardH, gap)
    const scroll = railScroll(p, stops.groups, stops.total)
    for (let c = 0; c < cards.length; c++) {
      const el = cardRefs.current[c]
      if (!el) continue
      const y = wrapOffset(stops.tops[c] - scroll, stops.total, cardH + gap)
      el.style.height = cardH + "px"
      el.style.transform = "translate3d(0," + y.toFixed(2) + "px,0)"
    }
    const now = wrapIndex(p, count)
    setIndex((prev) => (prev === now ? prev : now))
  }, [count, counts, cards.length])

  React.useEffect(() => {
    onIndexRef.current?.(index)
  }, [index])

  React.useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)")
    const on = () => setReduced(mq.matches)
    on()
    mq.addEventListener("change", on)
    return () => mq.removeEventListener("change", on)
  }, [])

  React.useEffect(() => {
    const el = stageRef.current
    const track = trackRef.current
    if (!el || !track) return
    const ro = new ResizeObserver(() => {
      const isNarrow = track.clientWidth < 760
      setNarrow(isNarrow)
      size.current = { w: el.clientWidth, h: el.clientHeight, railH: railRef.current?.clientHeight ?? el.clientHeight }
      const base = pose(0, el.clientWidth, el.clientHeight).base
      for (const f of figRefs.current) {
        if (!f) continue
        const img = f.firstElementChild as HTMLImageElement | null
        if (img) {
          img.style.height = base + "px"
          img.style.width = Math.round(base * 0.86) + "px"
        }
        const hit = f.children[1] as HTMLElement | undefined
        if (hit) {
          hit.style.height = base + "px"
          hit.style.width = Math.round(base * 0.7) + "px"
        }
      }
      render()
    })
    ro.observe(el)
    ro.observe(track)
    return () => ro.disconnect()
  }, [render])

  const steps = spans(count, loop)
  React.useEffect(() => {
    const track = trackRef.current
    if (!track || count < 2) return
    let laps = 0
    let target = 0
    const trigger = ScrollTrigger.create({
      trigger: track,
      start: scrollStart,
      end: "bottom bottom",
      snap: reduced
        ? undefined
        : { snapTo: 1 / steps, duration: { min: 0.55, max: 1.15 }, delay: 0.08, ease: "power2.inOut" },
      onUpdate: (self) => {
        if (loop && self.progress >= 1 && self.direction > 0) {
          laps += 1
          self.scroll(self.start + 1)
          return
        }
        target = positionAt(self.progress, laps, steps)
      },
    })
    const onWheel = (e: WheelEvent) => {
      if (!loop || e.deltaY >= 0 || trigger.scroll() > trigger.start + 1) return
      const r = track.getBoundingClientRect()
      if (r.top > 80 || r.bottom < window.innerHeight - 1) return
      laps -= 1
      trigger.scroll(trigger.end - 1)
    }
    window.addEventListener("wheel", onWheel, { passive: true })
    target = positionAt(trigger.progress, 0, steps)
    pos.current.v = target
    const tick = (_t: number, dt: number) => {
      const p = pos.current.v
      const next = reduced ? target : p + (target - p) * (1 - Math.exp(-dt / 220))
      if (Math.abs(next - p) < 1e-4 && next === target) return
      pos.current.v = Math.abs(target - next) < 1e-4 ? target : next
      render()
    }
    gsap.ticker.add(tick)
    st.current = trigger
    render()
    return () => {
      gsap.ticker.remove(tick)
      window.removeEventListener("wheel", onWheel)
      trigger.kill()
      st.current = null
    }
  }, [count, steps, loop, reduced, render, scrollStart])

  const bringForward = (i: number) => {
    const s = st.current
    if (!s || !steps) return
    let k = i
    if (loop && i < index) k = i + count
    const top = s.start + (Math.min(k, steps) / steps) * (s.end - s.start)
    window.scrollTo({ top, behavior: reduced ? "auto" : "smooth" })
  }

  const number = String(firstNumber + index)
  const look = looks[index]
  return (
    <div
      ref={trackRef}
      className={"rwl-track " + className}
      data-narrow={narrow ? "" : undefined}
      style={{ height: "calc(" + height + " * " + (1 + steps * scrollPerLook) + ")" }}
      role="region"
      aria-roledescription="carousel"
      aria-label={ariaLabel}
    >
      <style>{(fontSrc ? "@font-face{font-family:" + FONT + ";src:url(" + fontSrc + ") format('woff2');font-weight:200 600;font-display:swap}" : "") + CSS}</style>
      <div className="rwl-pin" style={{ height }}>
        {chrome && (
          <header className="rwl-head">
            <span className="rwl-brand">{brand}</span>
            <nav className="rwl-tabs" aria-label="Sections">
              {tabs.map((t, i) => (
                <NavLink key={labelOf(t)} link={t} current={i === activeTab} onPress={() => onNavigate?.({ kind: "tab", index: i, label: labelOf(t) })} />
              ))}
            </nav>
            <div className="rwl-util" />
          </header>
        )}
        {chrome && nav.length > 0 && (
          <nav className="rwl-nav" aria-label="Categories">
            {nav.map((t, i) => (
              <NavLink key={labelOf(t)} link={t} current={i === activeNav} onPress={() => onNavigate?.({ kind: "nav", index: i, label: labelOf(t) })} />
            ))}
          </nav>
        )}
        <div className="rwl-body">
          <div ref={stageRef} className="rwl-stage">
            <div className="rwl-copy">
              <h2 className="rwl-title">{title}</h2>
              {blurb && <p className="rwl-blurb">{blurb}</p>}
            </div>
            {looks.map((lk, i) => (
              <div
                key={lk.src + i}
                ref={(el) => {
                  figRefs.current[i] = el
                }}
                className="rwl-fig"
              >
                <img src={lk.src} alt={lk.alt ?? ""} draggable={false} decoding="async" />
                <button
                  type="button"
                  className="rwl-hit"
                  tabIndex={i === index ? -1 : 0}
                  aria-label={(lk.alt ? lk.alt : "Piece " + (firstNumber + i))}
                  onClick={() => bringForward(i)}
                />
              </div>
            ))}
            <div className="rwl-foot">
              <p className="rwl-look" aria-hidden="true">
                <span>{indexLabel}</span>
                <span className="rwl-num">
                  {number.split("").map((ch, i) => (
                    <Digit key={number.length + "-" + i} ch={ch} reduced={reduced} />
                  ))}
                </span>
              </p>
              <button type="button" className="rwl-shop" onClick={() => onShopLook?.(index)}>
                {ctaLabel}
              </button>
            </div>
          </div>
          {rail && cards.length > 0 && (
            <div ref={railRef} className="rwl-rail" aria-label={"Pieces beside " + (look?.alt ?? "the stage")}>
              {cards.map((c, k) => (
                <div
                  key={c.src + k}
                  ref={(el) => {
                    cardRefs.current[k] = el
                  }}
                  className="rwl-card"
                  aria-hidden={c.look !== index}
                >
                  <div className="rwl-pic">
                    <img src={c.src} alt="" draggable={false} decoding="async" />
                  </div>
                  <div className="rwl-meta">
                    <span className="rwl-pname">{c.p.name}</span>
                    {c.p.note && <span className="rwl-note">{c.p.note}</span>}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
        <p className="rwl-sr" aria-live="polite">
          {count ? indexLabel + " " + number + " of " + count + (look?.alt ? ": " + look.alt : "") : ""}
        </p>
      </div>
    </div>
  )
}
