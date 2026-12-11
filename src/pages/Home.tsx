import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Atelier } from "../components/Atelier";
import { ConsultForm } from "../components/ConsultForm";
import { Fabric } from "../components/Fabric";
import { Turntable } from "../components/Turntable";
import { pieces } from "../data";

const selectedIds = ["01", "04", "02", "10", "08", "13"];
const selected = selectedIds.map((id) => pieces.find((piece) => piece.id === id)!);

const statement = "Every stone arrives with its papers. Every piece can be seen in person or on a video call before you decide.";

function Statement() {
  const ref = useRef<HTMLParagraphElement>(null);
  const words = statement.split(" ");

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const marks = [...node.querySelectorAll<HTMLElement>("span")];
    const paint = () => {
      if (reduce) {
        marks.forEach((mark) => mark.classList.add("on"));
        return;
      }
      const rect = node.getBoundingClientRect();
      const progress = 1 - (rect.top + rect.height * 0.35) / (window.innerHeight * 0.85);
      marks.forEach((mark, index) => {
        mark.classList.toggle("on", progress >= index / marks.length);
      });
    };
    paint();
    window.addEventListener("scroll", paint, { passive: true });
    window.addEventListener("resize", paint);
    return () => {
      window.removeEventListener("scroll", paint);
      window.removeEventListener("resize", paint);
    };
  }, []);

  return (
    <p className="say-l" ref={ref}>
      {words.map((word, index) => (
        <span key={`${word}-${index}`}>{word} </span>
      ))}
    </p>
  );
}

function Selected() {
  const pin = useRef<HTMLElement>(null);
  const track = useRef<HTMLUListElement>(null);
  const [index, setIndex] = useState(0);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const paint = () => {
      const section = pin.current;
      const row = track.current;
      if (!section || !row) return;
      if (reduce) {
        row.style.transform = "none";
        return;
      }
      const distance = Math.max(1, section.offsetHeight - window.innerHeight);
      const p = Math.min(1, Math.max(0, (window.scrollY - section.offsetTop) / distance));
      const view = row.parentElement?.clientWidth ?? window.innerWidth;
      const shift = p * Math.max(0, row.scrollWidth - view);
      row.style.transform = `translate3d(${-shift}px, 0, 0)`;
      setIndex(Math.round(p * (selected.length - 1)));
      setProgress(p);
    };
    paint();
    window.addEventListener("scroll", paint, { passive: true });
    window.addEventListener("resize", paint);
    return () => {
      window.removeEventListener("scroll", paint);
      window.removeEventListener("resize", paint);
    };
  }, []);

  const step = (direction: number) => {
    const section = pin.current;
    if (!section) return;
    const next = Math.min(selected.length - 1, Math.max(0, index + direction));
    const distance = Math.max(0, section.offsetHeight - window.innerHeight);
    window.scrollTo({ top: section.offsetTop + (next / (selected.length - 1)) * distance, behavior: "smooth" });
  };

  return (
    <section className="sel-pin" ref={pin} aria-labelledby="sel-h">
      <div className="sel-sticky">
        <div className="sel-head">
          <h2 id="sel-h">Selected Pieces</h2>
          <p className="sel-count">
            <b>{index + 1}</b> / {selected.length}
          </p>
          <div className="sel-nav">
            <button className="sel-b" type="button" data-dir="-1" aria-label="Previous piece" onClick={() => step(-1)} />
            <button className="sel-b" type="button" data-dir="1" aria-label="Next piece" onClick={() => step(1)} />
          </div>
        </div>
        <div className="sel-window">
          <ul className="sel-row" ref={track} aria-label="Selected pieces">
            {selected.map((piece) => (
              <li className="pc" key={piece.id}>
                <Link to={`/piece/${piece.id}`}>
                  <span className="pc-img">
                    <img className="pc-a" src={piece.hero} alt={piece.name} />
                    <img className="pc-b" src={piece.side} alt="" />
                  </span>
                  <span className="pc-t">{piece.name}</span>
                  <span className="pc-s">{piece.kind}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div className="sel-bar" aria-hidden="true">
          <i style={{ transform: `scaleX(${Math.max(progress, 1 / selected.length)})` }} />
        </div>
      </div>
    </section>
  );
}

function Drops() {
  const pin = useRef<HTMLElement>(null);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const paint = () => {
      const section = pin.current;
      if (!section) return;
      if (reduce) {
        section.style.setProperty("--ps", "1");
        section.style.setProperty("--po", "1");
        return;
      }
      const distance = Math.max(1, section.offsetHeight - window.innerHeight);
      const tp = Math.min(1, Math.max(0, -section.getBoundingClientRect().top / distance));
      const eased = 1 - Math.pow(1 - Math.min(1, tp / 0.7), 3);
      section.style.setProperty("--ps", (1 + 0.32 * eased).toFixed(4));
      section.style.setProperty("--po", Math.min(1, Math.max(0, (tp - 0.38) / 0.24)).toFixed(3));
    };
    paint();
    window.addEventListener("scroll", paint, { passive: true });
    window.addEventListener("resize", paint);
    return () => {
      window.removeEventListener("scroll", paint);
      window.removeEventListener("resize", paint);
    };
  }, []);

  return (
    <section className="push-pin" ref={pin} aria-labelledby="ear-h">
      <div className="push">
        <div className="push-media">
          <picture>
            <source media="(max-width: 899px)" srcSet="/images/pieces/07-side.webp" />
            <img src="/images/banners/banner-earrings-1500.webp" alt="Yellow pear drop earrings" />
          </picture>
        </div>
        <div className="push-text">
          <h2 id="ear-h">Yellow Pear Drops</h2>
          <p>Yellow pear shaped stones in a halo of small diamonds.</p>
          <Link className="tl" to="/earrings">Explore the earrings</Link>
        </div>
      </div>
    </section>
  );
}

const collections = [
  { href: "/rings", title: "Rings", text: "Solitaires, halos and coloured stones.", image: "/images/pieces/01-hero.webp" },
  { href: "/bands", title: "Bands", text: "Eternity bands, set with diamonds all the way round.", image: "/images/pieces/12-hero.webp" },
  { href: "/earrings", title: "Earrings", text: "Yellow pear drops in a halo of diamonds.", image: "/images/pieces/07-hero.webp" },
];

const grades = [
  { id: "cut", title: "Cut", text: "How well the facets return light." },
  { id: "colour", title: "Colour", text: "Graded from D, colourless, down the alphabet." },
  { id: "clarity", title: "Clarity", text: "How free the stone is of tiny marks." },
  { id: "carat", title: "Carat", text: "Weight, not size. One carat is 0.2 grams." },
];

const bandFrames = [
  { src: "/images/pieces/06-hero.webp", alt: "A single eternity band" },
  { src: "/images/pieces/12-hero.webp", alt: "A pair of eternity bands" },
  { src: "/images/pieces/06-side.webp", alt: "An eternity band from the side" },
];

function BandSpread() {
  const pin = useRef<HTMLElement>(null);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const paint = () => {
      const section = pin.current;
      if (!section) return;
      if (reduce) {
        section.style.setProperty("--spread", "1");
        return;
      }
      const distance = Math.max(1, section.offsetHeight - window.innerHeight);
      const p = Math.min(1, Math.max(0, -section.getBoundingClientRect().top / distance));
      section.style.setProperty("--spread", p.toFixed(3));
    };
    paint();
    window.addEventListener("scroll", paint, { passive: true });
    window.addEventListener("resize", paint);
    return () => {
      window.removeEventListener("scroll", paint);
      window.removeEventListener("resize", paint);
    };
  }, []);

  return (
    <section className="spread-pin" ref={pin} aria-label="Eternity bands opening from one to three">
      <div className="spread">
        <div className="spread-row">
          {bandFrames.map((item) => (
            <figure key={item.src}>
              <img src={item.src} alt={item.alt} />
            </figure>
          ))}
        </div>
        <div className="spread-copy">
          <h2 id="bands-h">Eternity Bands</h2>
          <p>Diamonds set the whole way round.</p>
          <Link className="tl" to="/bands">Discover the Bands</Link>
        </div>
      </div>
    </section>
  );
}

function SilkRing() {
  const box = useRef<HTMLDivElement>(null);
  const hold = useRef(false);
  const frameRef = useRef(6);
  const [frame, setFrame] = useState(6);
  const [total, setTotal] = useState(48);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const node = box.current;
    let raf = 0;
    let last = performance.now();
    let cursor = frameRef.current;
    let live = !reduce.matches;
    const tick = (now: number) => {
      const count = total || 48;
      if (live && !hold.current) {
        cursor = (cursor + ((now - last) / 1000) * (count / 8)) % count;
        const next = Math.floor(cursor);
        if (next !== frameRef.current) {
          frameRef.current = next;
          setFrame(next);
        }
      } else {
        cursor = frameRef.current;
      }
      last = now;
      raf = requestAnimationFrame(tick);
    };
    const watch = node
      ? new IntersectionObserver(([entry]) => {
          live = entry.isIntersecting && !reduce.matches && document.visibilityState === "visible";
        }, { threshold: 0.08 })
      : null;
    if (node && watch) watch.observe(node);
    const onVis = () => {
      const shown = node ? node.getBoundingClientRect().bottom > 0 && node.getBoundingClientRect().top < window.innerHeight : true;
      live = shown && document.visibilityState === "visible" && !reduce.matches;
    };
    document.addEventListener("visibilitychange", onVis);
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      watch?.disconnect();
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [total]);

  return (
    <div className="hero-ring" ref={box}>
      <Turntable
        pieceId="01"
        frame={frame}
        clear
        fit
        label="Radiant Solitaire. Drag to turn the ring."
        onFrame={(next) => {
          frameRef.current = next;
          setFrame(next);
        }}
        onHold={(holding) => {
          hold.current = holding;
        }}
        onReady={setTotal}
      />
    </div>
  );
}

export function Home() {
  return (
    <>
      <section className="hero hero-silk" aria-labelledby="hero-h">
        <Fabric desktop="/video/silk.mp4" mobile="/video/silk-mobile.mp4" poster="/video/silk-poster.jpg" />
        <div className="veil veil-silk" aria-hidden="true" />
        <div className="hero-copy">
          <p className="hero-eyebrow">Timeless Beauty</p>
          <h1 id="hero-h">
            <span>Timeless</span>
            <span>Elegance</span>
          </h1>
          <p>A celebration of love, crafted in brilliance.</p>
          <div className="acts">
            <Link className="btn" to="/#collections">
              Discover the Collection
              <span className="btn-arrow" aria-hidden="true">→</span>
            </Link>
            <Link className="btn ghost" to="/consult">Book a Consultation</Link>
          </div>
          <ul className="hero-points">
            <li>
              <svg viewBox="0 0 32 32" aria-hidden="true">
                <path d="M16 4.5 26.5 12 16 27.5 5.5 12 16 4.5Z" />
                <path d="M5.5 12h21M9.2 12 16 4.5 22.8 12M9.2 12 16 27.5 22.8 12" />
              </svg>
              <span>Exquisite<br />Craftsmanship</span>
            </li>
            <li>
              <svg viewBox="0 0 32 32" aria-hidden="true">
                <path d="M16 4.2 25.5 8v8.4c0 5.6-3.7 9-9.5 11-5.8-2-9.5-5.4-9.5-11V8L16 4.2Z" />
                <path d="m11.2 16.2 2.7 2.7 5.8-6" />
              </svg>
              <span>Certified<br />Quality</span>
            </li>
            <li>
              <svg viewBox="0 0 32 32" aria-hidden="true">
                <path d="M16 5.5c.6 4.2 1.2 8 1.2 12.2 0 2.8-.5 5.2-1.2 7.3" />
                <path d="M16.6 10.2c2.8-.2 5.2 1 6.4 2.8-2.6.5-4.6 1.4-6.2 2.6" />
                <path d="M16.8 16.2c3-.1 5.4 1.1 6.6 2.8-2.8.6-5 1.4-6.8 2.6" />
                <path d="M15.4 10.2c-2.8-.2-5.2 1-6.4 2.8 2.6.5 4.6 1.4 6.2 2.6" />
                <path d="M15.2 16.2c-3-.1-5.4 1.1-6.6 2.8 2.8.6 5 1.4 6.8 2.6" />
              </svg>
              <span>A Lifetime<br />of Brilliance</span>
            </li>
          </ul>
        </div>
        <SilkRing />
      </section>

      <section className="say" aria-label="About Lotus">
        <Statement />
      </section>

      <section className="tri" id="collections" aria-labelledby="tri-h">
        <h2 id="tri-h">The Collections</h2>
        <ul>
          {collections.map((item) => (
            <li key={item.href}>
              <Link to={item.href}>
                <span className="tri-img">
                  <img src={item.image} alt="" loading="lazy" />
                </span>
                <span className="tri-t">{item.title}</span>
                <span className="tri-s">{item.text}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <Atelier />

      <Selected />

      <Drops />

      <section className="duo" id="consult" aria-labelledby="duo-h">
        <div className="duo-media">
          <img src="/images/banners/banner-bridal43-1500.webp" alt="An oval halo bridal set, a rose gold square solitaire and a cluster ring" />
        </div>
        <div className="duo-text">
          <h2 id="duo-h">The Private Consultation</h2>
          <p>Tell us what you are looking for. We reply on WhatsApp to set a time, in person or on a video call.</p>
          <dl className="steps">
            <div data-reveal="up">
              <dt>Message</dt>
              <dd>Your name and what you have in mind. A photo of something you like helps.</dd>
            </div>
            <div data-reveal="up">
              <dt>Meet</dt>
              <dd>See the pieces in person or on a video call.</dd>
            </div>
            <div data-reveal="up">
              <dt>Decide</dt>
              <dd>Look closely, ask anything, take your time. Each stone comes with its papers.</dd>
            </div>
          </dl>
          <ConsultForm />
        </div>
      </section>

      <BandSpread />

      <section className="four" id="brilliance" aria-labelledby="cs-h">
        <h2 id="cs-h">The Four Cs</h2>
        <ul>
          {grades.map((item) => (
            <li key={item.id}>
              <Link to={`/certificates#${item.id}`}>
                <b>{item.title}</b>
                <span>{item.text}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
