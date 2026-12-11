import { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { pieceById } from "../data";
import { Mark } from "../components/Mark";

type StudioPiece = {
  id: string;
  slug: string;
  name: string;
  kind: string;
  category: string;
  film?: string[];
};

const pieces: StudioPiece[] = [
  { id: "01", slug: "radiant-solitaire", name: "Radiant Solitaire", kind: "Radiant cut solitaire ring", category: "Rings", film: ["p000", "p040", "p080", "p120", "p160", "p200", "p239"] },
  { id: "04", slug: "rainbow-sapphire-oval", name: "Rainbow Sapphire Oval", kind: "Oval ring with a halo of coloured sapphires", category: "Rings" },
  { id: "07", slug: "yellow-pear-drops", name: "Yellow Pear Drops", kind: "Yellow pear drop earrings", category: "Earrings" },
  { id: "10", slug: "green-cushion-halo", name: "Green Cushion Halo", kind: "Green cushion ring with a pink halo", category: "Rings" },
  { id: "12", slug: "eternity-pair", name: "Eternity Pair", kind: "White and yellow eternity bands", category: "Bands" },
  { id: "13", slug: "yellow-pave-dome", name: "Yellow Pavé Dome", kind: "Yellow centre stone on a pavé dome band", category: "Rings" },
  { id: "02", slug: "oval-halo-bridal-set", name: "Oval Halo Bridal Set", kind: "Oval halo ring with a matching band", category: "Rings" },
  { id: "03", slug: "rose-gold-square-solitaire", name: "Rose Gold Square Solitaire", kind: "Square cut solitaire in rose gold", category: "Rings" },
];

const turns = ["t-h1-a00", "t-h1-a12", "t-h1-a24", "t-h1-a36"];

function fileOf(slug: string, file: string) {
  return `/archive/lab/jewellery/renders/${slug}/${file}.webp`;
}

export function Studio() {
  const [params, setParams] = useSearchParams();
  const initial = pieces.find((piece) => piece.id === params.get("piece")) ?? pieces[0];
  const [piece, setPiece] = useState(initial);
  const [studio, setStudio] = useState<"white" | "velvet">("velvet");
  const [pillow, setPillow] = useState<"black" | "white">("black");
  const [view, setView] = useState<"front" | "side" | "turn">("front");
  const [angle, setAngle] = useState(0);
  const [assembly, setAssembly] = useState(turns.length - 1);
  const [playing, setPlaying] = useState(false);
  const specs = pieceById(piece.id);
  const [zoom, setZoom] = useState(1);
  const drag = useRef<{ x: number; angle: number } | null>(null);

  useEffect(() => {
    setParams({ piece: piece.id }, { replace: true });
  }, [piece, setParams]);

  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => {
      setAssembly((value) => {
        const max = (piece.film?.length ?? turns.length) - 1;
        return value >= max ? 0 : value + 1;
      });
      setView("turn");
    }, 700);
    return () => window.clearInterval(timer);
  }, [playing, piece]);

  const sequence = piece.film ?? turns;
  const shown = view === "front"
    ? fileOf(piece.slug, "front")
    : view === "side"
      ? fileOf(piece.slug, "side")
      : piece.film
        ? `/archive/lab/jewellery/renders/${piece.slug}/film/${sequence[Math.min(assembly, sequence.length - 1)]}.webp`
        : fileOf(piece.slug, turns[((angle % turns.length) + turns.length) % turns.length]);

  return (
    <section className={`studio studio-${studio}`} data-theme="dark">
      <div className="studio-top">
        <Link to="/" className="studio-brand" aria-label="Lotus, home"><Mark /><span>Lotus</span><em>Jewellery Foundry</em></Link>
      </div>
      <aside className="studio-list">
        <p>Pieces</p>
        {pieces.map((item) => (
          <button key={item.id} type="button" className={item.id === piece.id ? "on" : ""} onClick={() => { setPiece(item); setAssembly(0); setAngle(0); setPlaying(false); }}>
            {item.name}
          </button>
        ))}
      </aside>
      <div
        className="studio-stage"
        onDoubleClick={() => setZoom((value) => value === 1 ? 1.35 : 1)}
        onPointerDown={(event) => { drag.current = { x: event.clientX, angle: piece.film ? assembly : angle }; setView("turn"); setPlaying(false); }}
        onPointerMove={(event) => {
          if (!drag.current) return;
          const step = Math.round((event.clientX - drag.current.x) / 48);
          if (step === 0) return;
          if (piece.film) setAssembly(Math.max(0, Math.min(piece.film.length - 1, drag.current.angle + step)));
          else setAngle(drag.current.angle + step);
        }}
        onPointerUp={() => { drag.current = null; }}
      >
        <img className="studio-ground" src={pillow === "black" ? "/archive/public/images/studio/leather-pillow-black.webp" : "/images/pillow/white.webp"} alt="" />
        <img className="studio-piece" style={{ transform: `scale(${zoom})` }} src={shown} alt={piece.name} />
      </div>
      <aside className="studio-info">
        <p>{piece.category}</p>
        <h1>{piece.name}</h1>
        <p className="studio-kind">{piece.kind}</p>
        <dl>
          <div><dt>Carat</dt><dd>{specs?.carat}</dd></div>
          <div><dt>Metal</dt><dd>{specs?.metal}</dd></div>
        </dl>
        <p className="studio-note">Drag to turn the rendered views. This is a sequence of studio renders, not a live 3D mesh.</p>
      </aside>
      <div className="studio-controls">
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
        <label className="studio-assembly">
          Assembly
          <input
            type="range"
            min={0}
            max={sequence.length - 1}
            value={Math.min(assembly, sequence.length - 1)}
            onChange={(event) => { setAssembly(Number(event.target.value)); setView("turn"); setPlaying(false); }}
          />
          <button type="button" onClick={() => setPlaying((value) => !value)}>{playing ? "Pause" : "Play"}</button>
        </label>
      </div>
    </section>
  );
}
