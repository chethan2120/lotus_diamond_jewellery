import { Link, useNavigate } from "react-router-dom";
import RunwayLookbook, { type RunwayLook } from "../components/ui/runway-lookbook";
import { RingsShowroom } from "../components/RingsShowroom";
import { Showroom } from "../components/Showroom";
import { pieces, waLink, type Piece } from "../data";

const pages = {
  rings: {
    title: "Rings",
    line: "Solitaires, halos and coloured stones.",
    banner: "/images/banners/banner-rings-1500.webp",
    alt: "Lotus rings on white",
  },
  bands: {
    title: "Bands",
    line: "Eternity bands, set with diamonds all the way round.",
    banner: "/images/banners/banner-bands-1500.webp",
    alt: "Eternity bands on white",
  },
  earrings: {
    title: "Earrings",
    line: "Yellow pear drops in a halo of diamonds.",
    banner: "/images/banners/banner-earrings-1500.webp",
    alt: "Yellow pear drop earrings on white",
  },
} as const;

const others = {
  rings: [
    { href: "/bands", label: "Bands" },
    { href: "/earrings", label: "Earrings" },
  ],
  bands: [
    { href: "/rings", label: "Rings" },
    { href: "/earrings", label: "Earrings" },
  ],
  earrings: [
    { href: "/rings", label: "Rings" },
    { href: "/bands", label: "Bands" },
  ],
};

const runwayPieces = [
  ...pieces.filter((piece) => piece.type === "ring"),
  ...pieces.filter((piece) => piece.type === "band"),
  ...pieces.filter((piece) => piece.type === "earring"),
];

const runwayLooks: RunwayLook[] = runwayPieces.map((piece) => ({
  src: piece.hero,
  alt: piece.name,
  products: [{ name: piece.name, note: piece.note, src: piece.hero }],
}));

export function JewelleryRunway() {
  const navigate = useNavigate();
  return (
    <RunwayLookbook
      className="lotus-runway"
      looks={runwayLooks}
      chrome={false}
      loop={false}
      height="calc(100svh - var(--hd))"
      scrollStart="top 78px"
      title="The Collection"
      blurb="Rings, bands and earrings. Scroll, and the next piece steps forward."
      indexLabel="Piece"
      ctaLabel="View this piece"
      onShopLook={(index) => navigate(`/piece/${runwayPieces[index].id}`)}
      ariaLabel="Rings, bands and earrings"
    />
  );
}

function Card({ piece }: { piece: Piece }) {
  return (
    <li className="pc">
      <Link to={`/piece/${piece.id}`}>
        <span className="pc-img">
          <img className="pc-a" src={piece.hero} alt={piece.name} />
          <img className="pc-b" src={piece.side} alt="" />
        </span>
        <span className="pc-t">{piece.name}</span>
        <span className="pc-s">{piece.kind}</span>
      </Link>
    </li>
  );
}

export function CollectionShowroom() {
  return (
    <>
      <Showroom />
      <JewelleryRunway />
    </>
  );
}

export function CollectionPage({ which }: { which: "rings" | "bands" | "earrings" }) {
  if (which === "rings") return <RingsShowroom />;
  const page = pages[which];
  const items = pieces.filter((piece) => piece.type === (which === "earrings" ? "earring" : which === "bands" ? "band" : "ring"));

  return (
    <article>
      <section className="ch" aria-labelledby="ch-h">
        <div className="ch-frame">
          <img src={page.banner} alt={page.alt} />
          <div className="ch-text">
            <h1 id="ch-h">{page.title}</h1>
            <p>{page.line}</p>
          </div>
        </div>
      </section>
      <section className="grid-wrap" aria-label={page.title}>
        <div className="grid-bar">
          <p>{items.length} {items.length === 1 ? "piece" : "pieces"}</p>
          <nav aria-label="Other collections">
            {others[which].map((item) => (
              <Link key={item.href} to={item.href}>{item.label}</Link>
            ))}
          </nav>
          <div className="grid-acts">
            <a href={waLink(`Hello, I would like to enquire about Lotus ${page.title.toLowerCase()}.`)} target="_blank" rel="noopener noreferrer">Enquire</a>
            <Link to="/consult">Private consultation</Link>
          </div>
        </div>
        <ul className={`grid ${items.length === 1 ? "n1" : items.length === 2 ? "n2" : ""}`}>
          {items.map((piece) => <Card key={piece.id} piece={piece} />)}
        </ul>
      </section>
    </article>
  );
}

