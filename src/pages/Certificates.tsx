const chapters = [
  {
    id: "cut",
    title: "Cut",
    image: "/images/pieces/01-hero.webp",
    alt: "Radiant Solitaire, cut to return the light",
    text: "Cut is how well the facets return light. A well cut stone sends light back to the eye. That is what gives a diamond its brilliance. Two stones of the same weight can look completely different if the cut differs.",
  },
  {
    id: "colour",
    title: "Colour",
    image: "/images/pieces/04-hero.webp",
    alt: "Rainbow Sapphire Oval, a study in colour",
    text: "Colour is graded from D, colourless, down the alphabet as a faint warmth appears. The closer to colourless, the rarer the stone. Coloured stones, such as the sapphires around this oval, are chosen for that colour on purpose.",
  },
  {
    id: "clarity",
    title: "Clarity",
    image: "/images/pieces/02-hero.webp",
    alt: "Oval Halo Bridal Set, the centre stone held in a halo",
    text: "Clarity is how free the stone is of tiny marks. Most of them are visible only under magnification. The papers name what is there, so you can look closely and know what you are seeing.",
  },
  {
    id: "carat",
    title: "Carat",
    image: "/images/pieces/13-hero.webp",
    alt: "Yellow Pavé Dome, a wide band of small diamonds",
    text: "Carat is weight, not size. One carat is 0.2 grams. A wide pavé band can carry many small stones, while a solitaire puts that weight into one. The certificate records the weight of the centre stone.",
  },
];

export function Certificates() {
  return (
    <article className="page certs">
      <header className="cert-hero">
        <div className="cert-hero-copy">
          <p className="kicker" data-reveal="fade">Certificates</p>
          <h1>
            <span data-reveal style={{ ["--d" as string]: 1 }}>Every stone,</span>
            <span data-reveal style={{ ["--d" as string]: 2 }}>with its papers</span>
          </h1>
          <p data-reveal style={{ ["--d" as string]: 3 }}>
            Every stone arrives with its papers. Every piece can be seen in person or on a video call before you decide.
          </p>
        </div>
        <div className="cert-hero-media">
          <div className="cert-hero-shot">
            <img src="/images/campaign/cert-still.jpg" alt="A diamond band beside a loose round brilliant and its papers" />
          </div>
        </div>
      </header>

      <section className="cert-grade" id="grading" aria-labelledby="grade-h">
        <div className="cert-grade-visual">
          <img src="/images/pieces/02-side.webp" alt="An oval diamond seen from the side, the facets returning light" />
        </div>
        <div className="cert-grade-copy">
          <h2 id="grade-h" data-reveal>Diamond Grading</h2>
          <p className="lede" data-reveal style={{ ["--d" as string]: 1 }}>The Four Cs</p>
          <p data-reveal style={{ ["--d" as string]: 2 }}>
            Cut, colour, clarity and carat are the language of a diamond’s papers. Lotus reads them with you. Nothing here is a guarantee Lotus has not already put in writing.
          </p>
          <div className="cert-cs">
            {chapters.map((item, index) => (
              <article id={item.id} key={item.id} data-reveal style={{ ["--d" as string]: index }}>
                <img src={item.image} alt={item.alt} />
                <div>
                  <h3>{item.title}</h3>
                  <p>{item.text}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="cert-story" aria-labelledby="story-h">
        <div className="cert-story-copy" data-reveal>
          <h2 id="story-h">Every Stone Has a Story</h2>
          <p>Every diamond has its own story. Discover the details, quality and documentation behind every Lotus creation.</p>
          <a href="#certification">Explore Your Certificate</a>
        </div>
        <figure data-reveal="right">
          <img src="/images/campaign/cert-still.jpg" alt="A diamond ring beside the papers that record its cut, colour, clarity and carat" />
        </figure>
      </section>

      <section className="cert-row" id="care" aria-labelledby="care-h">
        <img data-reveal="left" src="/images/campaign/consult-silk.jpg" alt="A pear diamond pendant resting on cream silk" />
        <div data-reveal>
          <h2 id="care-h">Jewellery Care</h2>
          <p>Wash a piece in warm water with a drop of mild soap and a soft brush. Rinse it and dry it with a lint-free cloth. Take rings off for sport, the gym and gardening. Keep perfume, hairspray and cleaning products away from the stones. Ask Lotus before using an ultrasonic cleaner.</p>
        </div>
      </section>

      <section className="cert-row flip" id="storage" aria-labelledby="store-h">
        <img data-reveal="right" src="/images/pieces/12-hero.webp" alt="Two eternity bands, kept apart so they do not scratch" />
        <div data-reveal>
          <h2 id="store-h">Storage Tips</h2>
          <p>Keep each piece in its own pouch or a lined compartment of a box. Diamonds are hard enough to scratch gold, and to mark softer stones, if they are stored together. A cool, dry drawer is enough. The bathroom is not.</p>
        </div>
      </section>

      <section className="cert-row" id="certification" aria-labelledby="cert-h">
        <img data-reveal="left" src="/images/pieces/06-side.webp" alt="An eternity band from the side, each stone seated in the metal" />
        <div data-reveal>
          <h2 id="cert-h">Certification</h2>
          <p>Every stone arrives with its papers. The certificate records the cut, colour, clarity and carat, so you know exactly what you are holding. Lotus walks through the papers with you at a private consultation. Details that are still to be confirmed are left to Lotus, and are never guessed.</p>
        </div>
      </section>
    </article>
  );
}
