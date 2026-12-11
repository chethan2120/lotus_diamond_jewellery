import { FormEvent, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { replyTo, waLink, type ElaraReply } from "../data";
import { useElara } from "./elara-context";
import { Mark } from "./Mark";

type Msg = { from: "elara" | "you"; text: string; href?: string; label?: string };

const suggestions = [
  "Tell me about the rings",
  "What are the Four Cs?",
  "Book a consultation",
  "Talk to a human",
];

const welcome: Msg = {
  from: "elara",
  text: "Hello! I'm Elara. How can I help you today?",
};

export function Elara() {
  const { open, setOpen, pending, clearPending } = useElara();
  const [messages, setMessages] = useState<Msg[]>([welcome]);
  const [draft, setDraft] = useState("");
  const scroller = useRef<HTMLDivElement>(null);

  const ask = (question: string) => {
    const reply: ElaraReply = replyTo(question);
    setMessages((current) => [
      ...current,
      { from: "you", text: question },
      { from: "elara", text: reply.text, href: reply.href, label: reply.label },
    ]);
  };

  useEffect(() => {
    if (!pending) return;
    setOpen(true);
    ask(pending);
    clearPending();
  }, [pending, setOpen, clearPending]);

  useEffect(() => {
    const node = scroller.current;
    if (node) node.scrollTop = node.scrollHeight;
  }, [messages, open]);

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    const question = draft.trim();
    if (!question) return;
    setDraft("");
    ask(question);
  };

  return (
    <div className="assist">
      {open ? (
    <aside className="elara" aria-label="Elara, jewellery concierge">
      <header className="elara-h">
        <Mark />
        <div>
          <strong>Elara</strong>
          <span>Your Jewellery Concierge</span>
        </div>
        <button type="button" aria-label="Close Elara" onClick={() => setOpen(false)}>
          ×
        </button>
      </header>
      <div className="elara-log" ref={scroller}>
        {messages.map((message, index) => (
          <p key={index} className={message.from === "you" ? "you" : "her"}>
            {message.text}
            {message.href && message.label && (
              message.href.startsWith("http") ? (
                <a href={message.href} target="_blank" rel="noopener">{message.label}</a>
              ) : (
                <Link to={message.href} onClick={() => setOpen(false)}>{message.label}</Link>
              )
            )}
          </p>
        ))}
        {messages.length === 1 && (
          <div className="elara-chips">
            {suggestions.map((item) => (
              <button key={item} type="button" onClick={() => ask(item)}>
                {item}
              </button>
            ))}
          </div>
        )}
      </div>
      <form className="elara-form" onSubmit={onSubmit}>
        <label className="sr" htmlFor="elara-q">
          Your question for Elara
        </label>
        <input
          id="elara-q"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          placeholder="Ask me anything..."
        />
        <button type="submit">Send</button>
      </form>
      <p className="elara-fine">
        Elara can make mistakes. Prices come from Lotus.{" "}
        <a href={waLink("Hello, I would like to know more about Lotus.")} target="_blank" rel="noopener">
          Continue on WhatsApp
        </a>
      </p>
    </aside>
      ) : (
        <button className="elara-launch" type="button" onClick={() => setOpen(true)} aria-label="Ask Elara">
          <Mark />
        </button>
      )}
      <a className="wa-launch" href={waLink("Hello, I would like to know more about Lotus.")} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp Lotus">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path fill="#25D366" d="M12.04 2C6.58 2 2.15 6.4 2.15 11.83c0 1.74.46 3.44 1.34 4.94L2 22l5.39-1.41a10.1 10.1 0 0 0 4.65 1.12h.01c5.46 0 9.89-4.4 9.89-9.83C21.94 6.4 17.5 2 12.04 2zm5.76 13.87c-.24.68-1.2 1.24-1.96 1.4-.52.11-1.2.2-3.48-.75-2.92-1.21-4.8-4.16-4.95-4.35-.14-.2-1.18-1.57-1.18-3 0-1.42.75-2.12 1.02-2.41.26-.29.58-.36.77-.36.19 0 .38 0 .55.01.18.01.41-.07.64.49.24.57.82 1.97.89 2.11.07.15.12.32.02.51-.09.2-.14.32-.28.49-.14.17-.29.38-.41.51-.14.14-.28.29-.12.56.16.27.71 1.17 1.52 1.9 1.05.93 1.93 1.22 2.2 1.36.27.14.43.12.59-.07.16-.19.67-.78.85-1.05.18-.27.36-.22.6-.13.24.09 1.54.73 1.8.86.27.13.44.2.51.31.06.11.06.64-.18 1.32z" />
        </svg>
      </a>
    </div>
  );
}
