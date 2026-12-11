import { useState } from "react";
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
  const [studio, setStudio] = useState<"velvet" | "white">("velvet");
  const [pillow, setPillow] = useState<"black" | "white">("black");
  const [view, setView] = useState<"front" | "side" | "turn">("turn");
  const [piece, setPiece] = useState<Piece>(pieces[0]);
  const [zoom, setZoom] = useState(1);
  const pillowSrc = pillow === "white" ? "/images/pillow/white.webp" : "/images/pillow/black.webp";

  const choose = (next: Piece) => {
    setPiece(next);
    setView("turn");
  };

  const zoomBy = (delta: number) => {
    setZoom((value) => Math.min(2.2, Math.max(0.75, Math.round((value + delta) * 100) / 100)));
  };

  return (
    <section className={`atelier atelier-${studio}`} aria-labelledby="atelier-h">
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
        {view === "turn" ? (
          <Turntable
            key={piece.id}
            pieceId={piece.id}
            spin
            clear
            pillow
            pillowSrc={pillowSrc}
            fit
            label={`${piece.name}. Drag to turn.`}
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
          <div><dt>Carat</dt><dd>{piece.carat}</dd></div>
          <div><dt>Metal</dt><dd>{piece.metal}</dd></div>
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
          <button type="button" className={view === "front" ? "on" : ""} onClick={() => setView("front")}>Front</button>
          <button type="button" className={view === "side" ? "on" : ""} onClick={() => setView("side")}>Side</button>
          <button type="button" className={view === "turn" ? "on" : ""} onClick={() => setView("turn")}>Turn</button>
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
