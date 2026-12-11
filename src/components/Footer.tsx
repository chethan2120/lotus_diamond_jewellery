import { FormEvent, useState } from "react";
import { Link } from "react-router-dom";
import { waLink } from "../data";
import { Mark } from "./Mark";

const endpoint = import.meta.env.VITE_NEWSLETTER_ENDPOINT || "/api/newsletter";

type Props = {
  tone: "ink" | "ivory";
  onAsk: () => void;
};

export function Footer({ tone, onAsk }: Props) {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "ok" | "error">("idle");
  const [note, setNote] = useState("");

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const value = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
      setStatus("error");
      setNote("Enter a valid email address.");
      return;
    }
    setStatus("sending");
    setNote("");
    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: value }),
      });
      const payload = (await response.json().catch(() => null)) as { ok?: boolean; error?: string } | null;
      if (!response.ok || payload?.ok !== true) {
        setStatus("error");
        setNote(payload?.error || "That could not be saved from this page. Message Lotus on WhatsApp and we will add you.");
        return;
      }
      setStatus("ok");
      setEmail("");
      setNote("You are on the list. Lotus will write when there is something worth sending.");
    } catch {
      setStatus("error");
      setNote("Subscription could not be completed. Please try again.");
    }
  };

  return (
    <footer className={`ft ft-${tone}`}>
      <div className="ft-mark">
        <Link className="ft-brand" to="/" aria-label="Lotus, home">
          <Mark />
          <span>LOTUS</span>
        </Link>
        <p className="ft-lead">Diamond jewellery from Lotus. Every stone arrives with its papers, and every piece can be seen in person.</p>
      </div>
      <div className="ft-cols">
        <div>
          <h3>Collections</h3>
          <p><Link to="/rings">Rings</Link></p>
          <p><Link to="/bands">Bands</Link></p>
          <p><Link to="/earrings">Earrings</Link></p>
        </div>
        <div>
          <h3>Services</h3>
          <p><Link to="/consult">Private consultation</Link></p>
          <p><Link to="/certificates">Certificates</Link></p>
          <p><Link to="/certificates#care">Care</Link></p>
          <p><button type="button" onClick={onAsk}>Ask Elara</button></p>
        </div>
        <div>
          <h3>Contact</h3>
          <p><a href={waLink("Hello, I would like to know more about Lotus.")} target="_blank" rel="noopener noreferrer">WhatsApp</a></p>
          <p><a href="tel:+918444833573">+91 84448 33573</a></p>
        </div>
        <form className="ft-news" onSubmit={onSubmit} noValidate>
          <h3>Notes from Lotus</h3>
          <label className="sr" htmlFor="news-email">Email address</label>
          <div className="ft-news-row">
            <input
              id="news-email"
              type="email"
              name="email"
              autoComplete="email"
              placeholder="Email address"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              aria-invalid={status === "error"}
              required
            />
            <button type="submit" disabled={status === "sending"}>
              {status === "sending" ? "Sending" : "Subscribe"}
            </button>
          </div>
          {note && <p className={status === "error" ? "ft-note bad" : "ft-note"} role="status">{note}</p>}
        </form>
      </div>
      <div className="ft-base">
        <p>© 2026 Lotus. All Rights Reserved.</p>
        <p>
          Designed and Maintained by{" "}
          <a href="https://webnxt.co/" target="_blank" rel="noopener noreferrer">WebNxt</a>
        </p>
      </div>
    </footer>
  );
}
