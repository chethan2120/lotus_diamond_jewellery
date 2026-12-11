import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Cutout } from "./Cutout";
import { Turntable } from "./Turntable";
import { pieces, type Piece } from "../data";
import "../atelier.css";

const lab = new Set(["01", "02", "03", "04", "07", "10", "12", "13"]);
const slug: Record<string, string> = {
  "01": "radiant-solitaire",
  "02": "oval-halo-bridal-set",
  "03": "rose-gold-square-solitaire",
  "04": "rainbow-sapphire-oval",
  "07": "yellow-pear-drops",
  "10": "green-cushion-halo",
  "12": "eternity-pair",
  "13": "yellow-pave-dome",
};

function still(piece: Piece, view: "front" | "side") {
  if (lab.has(piece.id)) return `/archive/lab/jewellery/renders/${slug[piece.id]}/${view}.webp`;
  return view === "front" ? piece.hero : piece.side;
}

function groupOf(piece: Piece) {
  if (piece.type === "band") return "Bands";
  if (piece.type === "earring") return "Earrings";
  return "Rings";
}

export function Atelier() {
  const section = useRef<HTMLElement>(null);
  const [live, setLive] = useState(false);
  const [studio, setStudio] = useState<"velvet" | "white">("velvet");
  const [pillow, setPillow] = useState<"black" | "white">("black");
  const [view, setView] = useState<"front" | "side" | "turn">("turn");
  const [piece, setPiece] = useState<Piece>(pieces[0]);
  const [frame, setFrame] = useState(6);
  const [total, setTotal] = useState(48);
  const [holding, setHolding] = useState(false);
  const [zoom, setZoom] = useState(1);
  const cursor = useRef(6);
  const pillowSrc = pillow === "white" ? "/images/pillow/white.webp" : "/images/pillow/black.webp";

  useEffect(() => {
    const node = section.current;
    if (!node) return;
    const watch = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) setLive(true);
    }, { rootMargin: "400px 0px" });
    watch.observe(node);
    return () => watch.disconnect();
  }, []);

  useEffect(() => {
    if (!live || holding || view !== "turn") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const count = total || 48;
      cursor.current = (cursor.current + ((now - last) / 1000) * (count / 9)) % count;
      last = now;
      const next = Math.floor(cursor.current);
      setFrame((current) => (current === next ? current : next));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [live, holding, view, total]);

  const choose = (next: Piece) => {
    setPiece(next);
    cursor.current = 4;
    setFrame(4);
    setView("turn");
    setHolding(false);
  };

  const zoomBy = (delta: number) => {
    setZoom((value) => Math.min(2.2, Math.max(0.75, Math.round((value + delta) * 100) / 100)));
  };

  return (
    <section className={`atelier atelier-${studio}`} ref={section} aria-labelledby="atelier-h">
      <aside className="atelier-list">
        <p>Pieces</p>
        <div>
          {pieces.map((item) => (
            <button key={item.id} type="button" className={item.id === piece.id ? "on" : ""} onClick={() => choose(item)}>
              {item.name}
            </button>
          ))}
        </div>
      </aside>

      <div className="atelier-stage" style={{ ["--zoom" as string]: zoom }}>
        {live && view === "turn" ? (
          <Turntable
            key={`${piece.id}-${pillow}`}
            pieceId={piece.id}
            frame={frame}
            clear
            pillow
            pillowSrc={pillowSrc}
            fit
            label={`${piece.name}. Drag to turn.`}
            onHold={setHolding}
            onFrame={(next) => {
              cursor.current = next;
              setFrame(next);
            }}
            onReady={setTotal}
          />
        ) : (
          <Cutout
            src={still(piece, view === "side" ? "side" : "front")}
            alt={piece.name}
            pillow={pillowSrc}
            fitted
          />
        )}
      </div>

      <aside className="atelier-info">
        <p className="atelier-kicker">{groupOf(piece)}</p>
        <h2 id="atelier-h">{piece.name}</h2>
        <p className="atelier-kind">{piece.kind}</p>
        <p>{piece.note}</p>
        <dl>
          <div><dt>Carat</dt><dd>To be confirmed</dd></div>
          <div><dt>Metal</dt><dd>To be confirmed</dd></div>
        </dl>
        <Link className="atelier-link" to={`/piece/${piece.id}`}>Discover this piece</Link>
      </aside>

      <div className="atelier-controls">
        <fieldset>
          <legend>Studio</legend>
          <button type="button" className={studio === "white" ? "on" : ""} onClick={() => setStudio("white")}>White</button>
          <button type="button" className={studio === "velvet" ? "on" : ""} onClick={() => setStudio("velvet")}>Velvet</button>
        </fieldset>
        <fieldset>
          <legend>Pillow</legend>
          <button type="button" className={pillow === "black" ? "on" : ""} onClick={() => setPillow("black")}>Black</button>
          <button type="button" className={pillow === "white" ? "on" : ""} onClick={() => setPillow("white")}>White</button>
        </fieldset>
        <fieldset>
          <legend>View</legend>
          <button type="button" className={view === "front" ? "on" : ""} onClick={() => { setHolding(false); setView("front"); }}>Front</button>
          <button type="button" className={view === "side" ? "on" : ""} onClick={() => { setHolding(false); setView("side"); }}>Side</button>
          <button type="button" className={view === "turn" ? "on" : ""} onClick={() => { setHolding(false); setView("turn"); }}>Turn</button>
        </fieldset>
        <fieldset>
          <legend>Zoom</legend>
          <button type="button" onClick={() => zoomBy(-0.15)} aria-label="Zoom out">−</button>
          <button type="button" onClick={() => zoomBy(0.15)} aria-label="Zoom in">+</button>
        </fieldset>
      </div>
    </section>
  );
}
