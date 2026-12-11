import { ConsultForm } from "../components/ConsultForm";
import { waLink } from "../data";

export function Consult() {
  return (
    <article className="cn">
      <div className="cn-media">
        <img src="/images/pieces/02-hero.webp" alt="The Oval Halo Bridal Set" />
      </div>
      <section className="cn-text" aria-labelledby="cn-h">
        <h1 id="cn-h">See it in your hand before you decide</h1>
        <p>Tell us what you are looking for. We reply on WhatsApp to set a time, in person or on a video call.</p>
        <ConsultForm />
        <div className="visit">
          <h2>Visit Lotus</h2>
          <p>Lotus replies on WhatsApp with the address and a time that suits you.</p>
          <p className="acts">
            <a className="tl" href={waLink("Hello, I would like to visit Lotus. Could you share the address and a good time?")} target="_blank" rel="noopener noreferrer">Message on WhatsApp</a>
            <a className="tl" href="tel:+918444833573">Call</a>
          </p>
        </div>
      </section>
    </article>
  );
}
