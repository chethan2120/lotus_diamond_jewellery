import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { pieces, waLink, type Piece } from "../data";
import { Mark } from "./Mark";
import { JewelViewer, type AngleName, type CushionName, type StudioName } from "../showroom/viewer";
import "../showroom.css";

type Group = "All" | "Rings" | "Bands" | "Earrings";

const groups: Group[] = ["All", "Rings", "Bands", "Earrings"];

function category(piece: Piece): Exclude<Group, "All"> {
  if (piece.type === "band") return "Bands";
  if (piece.type === "earring") return "Earrings";
  return "Rings";
}

export function Showroom() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const viewerRef = useRef<JewelViewer | null>(null);
  const zoomRef = useRef(0);
  const [group, setGroup] = useState<Group>("All");
  const [piece, setPiece] = useState<Piece>(pieces[0]);
  const [studio, setStudio] = useState<StudioName>("studio");
  const [cushion, setCushion] = useState<CushionName>("velvet");
  const [angle, setAngle] = useState<AngleName>("front");
  const [zoom, setZoom] = useState(0);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [menu, setMenu] = useState(false);

  const listed = useMemo(
    () => pieces.filter((item) => group === "All" || category(item) === group),
    [group],
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let viewer: JewelViewer | null = null;
    try {
      viewer = new JewelViewer(canvas, {
        onReady: () => setStatus("ready"),
        onError: () => setStatus("error"),
        onZoom: (value) => {
          zoomRef.current = value;
          setZoom(value);
        },
      });
    } catch {
      setStatus("error");
      return;
    }
    viewerRef.current = viewer;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    viewer.setReduced(reduced.matches);
    const onReduce = () => viewer?.setReduced(reduced.matches);
    reduced.addEventListener("change", onReduce);
    const watch = new ResizeObserver(() => viewer?.resize());
    watch.observe(canvas);
    const seen = new IntersectionObserver(([entry]) => viewer?.setActive(entry.isIntersecting), { rootMargin: "160px 0px", threshold: 0 });
    seen.observe(canvas);
    return () => {
      reduced.removeEventListener("change", onReduce);
      watch.disconnect();
      seen.disconnect();
      viewer?.dispose();
      viewerRef.current = null;
    };
  }, []);

  useEffect(() => {
    viewerRef.current?.setPiece(piece.id);
  }, [piece.id]);

  const chooseGroup = (next: Group) => {
    setGroup(next);
    const items = pieces.filter((item) => next === "All" || category(item) === next);
    if (!items.some((item) => item.id === piece.id) && items[0]) setPiece(items[0]);
    setMenu(false);
  };

  const chooseAngle = (next: AngleName) => {
    setAngle(next);
    viewerRef.current?.setAngle(next);
  };

  const changeZoom = (value: number) => {
    const next = Math.min(1, Math.max(0, value));
    zoomRef.current = next;
    setZoom(next);
    viewerRef.current?.setZoom(next);
  };

  return (
    <section className={`room ${studio === "white" ? "room-light" : ""}`} data-theme={studio === "studio" ? "dark" : undefined} aria-label="Jewellery showroom">
      <div className="room-stage">
        <canvas ref={canvasRef} aria-label={`${piece.name}. Drag to turn the piece.`} />
        {status !== "ready" && (
          <p className={`room-wait ${status === "error" ? "is-error" : ""}`}>
            {status === "error" ? "This view could not be opened in this browser." : "Preparing the piece"}
          </p>
        )}
      </div>

      <aside className={`room-nav ${menu ? "open" : ""}`}>
        <Link className="room-brand" to="/" aria-label="Lotus, home">
          <Mark />
          <span>LOTUS</span>
        </Link>
        <div className="room-groups" role="tablist" aria-label="Categories">
          {groups.map((item) => (
            <button key={item} type="button" className={group === item ? "on" : ""} onClick={() => chooseGroup(item)}>
              {item}
            </button>
          ))}
        </div>
        <p>Pieces</p>
        <ul className="room-pieces">
          {listed.map((item) => (
            <li key={item.id}>
              <button
                type="button"
                className={item.id === piece.id ? "on" : ""}
                onClick={() => {
                  setPiece(item);
                  setMenu(false);
                }}
              >
                {item.name}
                {item.id === piece.id && <span aria-hidden="true">›</span>}
              </button>
            </li>
          ))}
        </ul>
      </aside>

      <aside className="room-info">
        <p className="room-cat">{category(piece)}</p>
        <h1>{piece.name}</h1>
        <p className="room-kind">{piece.kind}</p>
        <p className="room-note">{piece.note}</p>
        <dl>
          <div>
            <dt>Carat</dt>
            <dd>{piece.carat}</dd>
          </div>
          <div>
            <dt>Metal</dt>
            <dd>{piece.metal}</dd>
          </div>
        </dl>
        <div className="room-links">
          <Link to={`/piece/${piece.id}`}>View the piece <span aria-hidden="true">→</span></Link>
          <a href={waLink(`Hello, I would like to enquire about the ${piece.name}.`)} target="_blank" rel="noopener noreferrer">
            Enquire on WhatsApp
          </a>
        </div>
      </aside>

      <div className="room-bar">
        <div className="room-pills" role="group" aria-label="Environment">
          <button type="button" className={studio === "studio" ? "on" : ""} onClick={() => { setStudio("studio"); viewerRef.current?.setEnvironment("studio"); }}>Studio</button>
          <button type="button" className={studio === "white" ? "on" : ""} onClick={() => { setStudio("white"); viewerRef.current?.setEnvironment("white"); }}>White</button>
        </div>
        <div className="room-pills" role="group" aria-label="Cushion">
          {(["velvet", "black", "white"] as const).map((item) => (
            <button key={item} type="button" className={cushion === item ? "on" : ""} onClick={() => { setCushion(item); viewerRef.current?.setCushion(item); }}>
              {item}
            </button>
          ))}
        </div>
        <div className="room-pills" role="group" aria-label="Viewing angle">
          {(["front", "side", "top"] as const).map((item) => (
            <button key={item} type="button" className={angle === item ? "on" : ""} onClick={() => chooseAngle(item)}>
              {item}
            </button>
          ))}
        </div>
        <div className="room-zoom">
          <button type="button" aria-label="Zoom out" onClick={() => changeZoom(zoomRef.current - 0.25)}>−</button>
          <input
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={zoom}
            aria-label="Zoom level"
            tabIndex={-1}
            readOnly
          />
          <button type="button" aria-label="Zoom in" onClick={() => changeZoom(zoomRef.current + 0.25)}>+</button>
          <button
            type="button"
            onClick={() => {
              setAngle("front");
              viewerRef.current?.reset();
            }}
          >
            Reset
          </button>
        </div>
      </div>

      <div className="room-filters">
        <label>
          <span className="sr">Category</span>
          <select aria-label="Category" value={group} onChange={(event) => chooseGroup(event.target.value as Group)}>
            {groups.map((item) => (
              <option key={item} value={item}>{item}</option>
            ))}
          </select>
        </label>
        <label>
          <span className="sr">Piece</span>
          <select
            aria-label="Piece"
            value={piece.id}
            onChange={(event) => {
              const next = listed.find((item) => item.id === event.target.value);
              if (next) setPiece(next);
            }}
          >
            {listed.map((item) => (
              <option key={item.id} value={item.id}>{item.name}</option>
            ))}
          </select>
        </label>
      </div>
    </section>
  );
}
