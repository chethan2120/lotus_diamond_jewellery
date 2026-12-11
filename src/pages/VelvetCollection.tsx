import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Cutout } from "../components/Cutout";
import { Mark } from "../components/Mark";
import { Turntable } from "../components/Turntable";
import { JewelleryRunway } from "./Collection";
import { pieces, waLink, type Piece } from "../data";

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

const film = [
  { src: "/archive/lab/jewellery/renders/radiant-solitaire/film/p000.webp", title: "Molten metal", text: "The band begins as metal, before any stone is set." },
  { src: "/archive/lab/jewellery/renders/radiant-solitaire/film/p040.webp", title: "The claws rise", text: "Four claws rise to meet the centre stone." },
  { src: "/archive/lab/jewellery/renders/radiant-solitaire/film/p080.webp", title: "The first diamonds", text: "Small diamonds are placed along the band." },
  { src: "/archive/lab/jewellery/renders/radiant-solitaire/film/p120.webp", title: "One by one", text: "More stones are seated along the shoulders." },
  { src: "/archive/lab/jewellery/renders/radiant-solitaire/film/p160.webp", title: "The setting", text: "The head is ready for the radiant stone." },
  { src: "/archive/lab/jewellery/renders/radiant-solitaire/film/p200.webp", title: "The stone is lowered", text: "The centre stone is lowered into the claws." },
  { src: "/archive/lab/jewellery/renders/radiant-solitaire/film/p239.webp", title: "Finished", text: "The Radiant Solitaire, complete on its pillow." },
];

function still(piece: Piece, view: "front" | "side") {
  if (lab.has(piece.id)) return `/archive/lab/jewellery/renders/${slug[piece.id]}/${view}.webp`;
  return view === "front" ? piece.hero : piece.side;
}

function category(piece: Piece) {
  if (piece.type === "band") return "Bands";
  if (piece.type === "earring") return "Earrings";
  return "Rings";
}

export function VelvetCollection() {
  const [studio, setStudio] = useState<"velvet" | "white">("velvet");
  const [pillow, setPillow] = useState<"black" | "white">("black");
  const [view, setView] = useState<"front" | "side" | "turn">("turn");
  const [group, setGroup] = useState<"All" | "Rings" | "Bands" | "Earrings">("All");
  const [piece, setPiece] = useState<Piece>(pieces[0]);
  const [frame, setFrame] = useState(4);
  const [total, setTotal] = useState(48);
  const [filmAt, setFilmAt] = useState(film.length - 1);
  const [playing, setPlaying] = useState(false);
  const pillowSrc = pillow === "white" ? "/images/pillow/white.webp" : "/images/pillow/black.webp";
  const listed = pieces.filter((item) => group === "All" || category(item) === group);

  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => {
      setFilmAt((value) => (value + 1) % film.length);
      setView("turn");
    }, 700);
    return () => window.clearInterval(timer);
  }, [playing]);

  const select = (next: Piece) => {
    setPiece(next);
    setFrame(4);
    setPlaying(false);
    setView("turn");
  };

  const showingFilm = piece.id === "01" && playing;

  return (
    <article className={`showroom-v sv-${studio}`}>
      <section className="sv-intro">
        <p>The Velvet Edition</p>
        <h1>Diamond jewellery, seen from every side.</h1>
        <p>Turn each piece on its pillow, then see it in your hand.</p>
        <div className="sv-pillow solo">
          <Cutout src={pieces[0].hero} alt="Radiant Solitaire" pillow={pillowSrc} />
        </div>
        <a className="sv-jump" href="#sv-pieces">See the pieces</a>
      </section>

      <section className="sv-pillows" id="sv-pieces" aria-label="Pieces on pillows">
        <h2>The pieces</h2>
        <ul>
          {pieces.map((item) => (
            <li key={item.id}>
              <button type="button" onClick={() => { select(item); document.getElementById("sv-room")?.scrollIntoView({ behavior: "smooth" }); }}>
                <Cutout src={item.hero} alt="" pillow={pillowSrc} />
                <span>{item.name}</span>
              </button>
            </li>
          ))}
        </ul>
      </section>

      <section className="sv-room" id="sv-room" data-theme={studio === "velvet" ? "dark" : undefined}>
        <aside className="sv-list">
          <Link to="/" className="sv-brand" aria-label="Lotus, home"><Mark /><span>LOTUS</span></Link>
          <div className="sv-groups">
            {(["All", "Rings", "Bands", "Earrings"] as const).map((item) => (
              <button key={item} type="button" className={group === item ? "on" : ""} onClick={() => setGroup(item)}>{item}</button>
            ))}
          </div>
          <p>Pieces</p>
          <div>
            {listed.map((item) => (
              <button key={item.id} type="button" className={item.id === piece.id ? "on" : ""} onClick={() => select(item)}>
                {item.name}
              </button>
            ))}
          </div>
        </aside>

        <div
          className="sv-stage"
          onDoubleClick={() => setView("turn")}
        >
          {view === "turn" && !showingFilm ? (
            <Turntable
              key={`${piece.id}-${pillow}`}
              pieceId={piece.id}
              frame={frame}
              clear
              pillow
              pillowSrc={pillowSrc}
              nativeSize
              label={`${piece.name} on a leather pillow. Drag to turn.`}
              onFrame={setFrame}
              onReady={setTotal}
            />
          ) : (
            <Cutout src={showingFilm ? film[filmAt].src : still(piece, view === "side" ? "side" : "front")} alt={piece.name} pillow={pillowSrc} />
          )}
        </div>

        <aside className="sv-info">
          <p>{category(piece)}</p>
          <h1>{piece.name}</h1>
          <p className="sv-kind">{piece.kind}</p>
          <p>{piece.note}</p>
          <dl>
            <div><dt>Carat</dt><dd>To be confirmed</dd></div>
            <div><dt>Metal</dt><dd>To be confirmed</dd></div>
          </dl>
          {view === "turn" && !showingFilm && <p className="sv-note">Drag to turn. {piece.id === "01" ? `${total} angles in the Radiant Solitaire sheets.` : "This piece uses the single angle sheet in the archive, not 48 angles at four heights."}</p>}
          {showingFilm && <p className="sv-note">{film[filmAt].title}. {film[filmAt].text}</p>}
          <div className="sv-links">
            <Link to={`/piece/${piece.id}`}>View the piece</Link>
            <a href={waLink(`Hello, I would like to enquire about the ${piece.name}.`)} target="_blank" rel="noopener noreferrer">Enquire on WhatsApp</a>
            <Link to="/consult">Private consultation</Link>
          </div>
        </aside>

        <div className="sv-controls">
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
            <button type="button" className={view === "front" && !playing ? "on" : ""} onClick={() => { setPlaying(false); setView("front"); }}>Front</button>
            <button type="button" className={view === "side" && !playing ? "on" : ""} onClick={() => { setPlaying(false); setView("side"); }}>Side</button>
            <button type="button" className={view === "turn" && !playing ? "on" : ""} onClick={() => { setPlaying(false); setView("turn"); }}>Turn</button>
          </fieldset>
          {piece.id === "01" && (
            <label className="sv-assembly">
              Assembly
              <input
                type="range"
                min={0}
                max={film.length - 1}
                value={filmAt}
                aria-label="Assembly progress"
                onChange={(event) => { setPlaying(false); setFilmAt(Number(event.target.value)); }}
              />
              <button type="button" onClick={() => { setView("turn"); setPlaying((value) => !value); }}>{playing ? "Pause" : "Play"}</button>
              <span>{filmAt + 1}/{film.length}</span>
            </label>
          )}
        </div>
      </section>
      <JewelleryRunway />
    </article>
  );
}
