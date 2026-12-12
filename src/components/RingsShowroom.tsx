import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Turntable } from "./Turntable";
import { pieces, waLink, type Piece } from "../data";
import "../rings-showroom.css";

const VELVET = "/archive/public/images/textures/velvet-background.webp";
const PILLOW = "/archive/public/images/studio/leather-pillow-black.webp";

const film = [0, 40, 80, 120, 160, 200, 239].map(
  (frame) => `/archive/lab/jewellery/renders/radiant-solitaire/film/p${String(frame).padStart(3, "0")}.webp`,
);

const rings = pieces.filter((piece) => piece.type === "ring");

function Entrance() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const node = root.current;
    if (!node) return;
    const fine = window.matchMedia("(pointer: fine)").matches;
    if (!fine) return;
    const onMove = (event: PointerEvent) => {
      const rect = node.getBoundingClientRect();
      const x = ((event.clientX - rect.left) / rect.width) * 100;
      const y = ((event.clientY - rect.top) / rect.height) * 100;
      node.style.setProperty("--mx", `${x.toFixed(1)}%`);
      node.style.setProperty("--my", `${y.toFixed(1)}%`);
    };
    node.addEventListener("pointermove", onMove);
    return () => node.removeEventListener("pointermove", onMove);
  }, []);

  return (
    <section className="rs-enter" ref={root} aria-labelledby="rs-h">
      <div className="rs-velvet" style={{ backgroundImage: `url(${VELVET})` }} />
      <div className="rs-sheen" aria-hidden="true" />
      <div className="rs-enter-copy">
        <p>Rings</p>
        <h1 id="rs-h">The Art<br />of Forever</h1>
        <p>
          An exploration of exceptional craftsmanship, distinctive stones and timeless design. Discover each piece in an
          environment created to reveal its finest details.
        </p>
      </div>
    </section>
  );
}

function Formation() {
  const pin = useRef<HTMLElement>(null);
  const [index, setIndex] = useState(0);
  const [armed, setArmed] = useState(false);

  useEffect(() => {
    const node = pin.current;
    if (!node) return;
    const watch = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      film.forEach((src) => {
        const image = new Image();
        image.src = src;
      });
      setArmed(true);
      watch.disconnect();
    }, { rootMargin: "500px 0px" });
    watch.observe(node);
    return () => watch.disconnect();
  }, []);

  useEffect(() => {
    const node = pin.current;
    if (!node) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0;
    const paint = () => {
      if (reduce) {
        setIndex(film.length - 1);
        return;
      }
      const distance = Math.max(1, node.offsetHeight - window.innerHeight);
      const progress = Math.min(1, Math.max(0, -node.getBoundingClientRect().top / distance));
      const next = Math.round(progress * (film.length - 1));
      setIndex((current) => (current === next ? current : next));
    };
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(paint);
    };
    paint();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <section className="rs-form" ref={pin} aria-label="The Radiant Solitaire taking shape">
      <div className="rs-form-sticky">
        <div className="rs-form-stage">
          {armed && <img className="rs-film" src={film[index]} alt="Radiant Solitaire forming on its pillow" />}
        </div>
        <div className="rs-form-copy">
          <p>Radiant Solitaire</p>
          <h2>Taking shape</h2>
          <p>Scroll, and the ring gathers on its pillow, from the first setting to the finished stone.</p>
        </div>
      </div>
    </section>
  );
}

function Display({ piece }: { piece: Piece }) {
  const stage = useRef<HTMLDivElement>(null);
  const [live, setLive] = useState(false);

  useEffect(() => {
    const node = stage.current;
    if (!node) return;
    const watch = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) setLive(true);
    }, { rootMargin: "280px 0px" });
    watch.observe(node);
    return () => watch.disconnect();
  }, []);

  return (
    <article className="rs-piece">
      <div className="rs-stage" ref={stage}>
        <img className="rs-pillow" src={PILLOW} alt="" />
        {live ? (
          <Turntable
            pieceId={piece.id}
            spin
            clear
            fit
            label={`${piece.name}. Drag to explore.`}
          />
        ) : (
          <img className="rs-still" src={piece.hero} alt="" />
        )}
        <p className="rs-drag">Drag to explore</p>
      </div>
      <div className="rs-info">
        <p>{piece.kind}</p>
        <h2>{piece.name}</h2>
        <p>{piece.note}</p>
        <Link className="rs-go" to={`/piece/${piece.id}`}>Explore</Link>
      </div>
    </article>
  );
}

export function RingsShowroom() {
  return (
    <article className="rs" data-theme="dark">
      <Entrance />
      <Formation />
      <section className="rs-list" aria-label="Rings">
        {rings.map((piece) => (
          <Display key={piece.id} piece={piece} />
        ))}
      </section>
      <section className="rs-close">
        <p>Each ring can be seen in person, or on a video call.</p>
        <div>
          <a href={waLink("Hello, I would like to enquire about the Lotus rings.")} target="_blank" rel="noopener noreferrer">Enquire on WhatsApp</a>
          <Link to="/consult">Private consultation</Link>
        </div>
      </section>
    </article>
  );
}
