import { useState } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import { useElara } from "../components/elara-context";
import { pieceById, pieces, waLink } from "../data";

export function PiecePage() {
  const { id } = useParams();
  const piece = pieceById(id);
  const { ask } = useElara();
  const [zoom, setZoom] = useState<string | null>(null);
  if (!piece) return <Navigate to="/" replace />;

  const collection = piece.type === "earring" ? "earrings" : piece.type === "band" ? "bands" : "rings";
  const collectionName = piece.type === "earring" ? "Earrings" : piece.type === "band" ? "Bands" : "Rings";
  const more = pieces.filter((item) => item.type === piece.type && item.id !== piece.id).slice(0, 4);

  return (
    <article className="pp">
      <nav className="crumbs" aria-label="You are here">
        <Link to="/">Lotus</Link>
        <span aria-hidden="true">/</span>
        <Link to={`/${collection}`}>{collectionName}</Link>
        <span aria-hidden="true">/</span>
        <span>{piece.name}</span>
      </nav>
      <div className="pp-grid">
        <div className="pp-gal" aria-label="Pictures of the piece">
          <button className="pp-shot" type="button" onClick={() => setZoom(piece.hero)} aria-label="Look closer at the front">
            <img src={piece.hero} alt={piece.name} />
          </button>
          <button className="pp-shot" type="button" onClick={() => setZoom(piece.side)} aria-label="Look closer at the side">
            <img src={piece.side} alt={`${piece.name}, side`} />
          </button>
        </div>
        <div className="pp-info">
          <h1>{piece.name}</h1>
          <p className="pp-kind">{piece.kind}</p>
          <p className="pp-note">{piece.note}</p>
          <dl className="pp-specs">
            <div><dt>Carat</dt><dd>{piece.carat}</dd></div>
            <div><dt>Metal</dt><dd>{piece.metal}</dd></div>
            <div><dt>Certificate</dt><dd>Papers supplied with the stone</dd></div>
            <div><dt>Price</dt><dd>On request</dd></div>
          </dl>
          <div className="acts col">
            <a className="btn" href={waLink(`Hello, I would like to enquire about the ${piece.name}.`)} target="_blank" rel="noopener noreferrer">Enquire on WhatsApp</a>
            <Link className="btn ghost" to="/consult">Book a private consultation</Link>
            <button className="tl" type="button" onClick={() => ask(`Tell me about the ${piece.name}.`)}>Ask Elara about this piece</button>
          </div>
          <div className="acc">
            <details>
              <summary>Certificate</summary>
              <p>Each piece will list its grading lab and report number, so you can check the stone yourself before you visit.</p>
            </details>
            <details>
              <summary>Care</summary>
              <p>Clean it in warm water with a drop of mild soap and a soft brush, then dry it with a lint-free cloth. Keep each piece in its own pouch.</p>
            </details>
            <details>
              <summary>Private consultation</summary>
              <p>See the piece in person or on a video call. Message Lotus on WhatsApp to set a time.</p>
            </details>
          </div>
        </div>
      </div>
      {more.length > 0 && (
        <section className="more" aria-labelledby="more-h">
          <h2 id="more-h">More pieces</h2>
          <ul className="grid n4">
            {more.map((item) => (
              <li className="pc" key={item.id}>
                <Link to={`/piece/${item.id}`}>
                  <span className="pc-img">
                    <img className="pc-a" src={item.hero} alt={item.name} />
                    <img className="pc-b" src={item.side} alt="" />
                  </span>
                  <span className="pc-t">{item.name}</span>
                  <span className="pc-s">{item.kind}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
      {zoom && (
        <div className="zoom" role="dialog" aria-label="Close-up" onClick={() => setZoom(null)}>
          <img src={zoom} alt="" />
          <button className="zoom-x" type="button">Close</button>
        </div>
      )}
    </article>
  );
}
