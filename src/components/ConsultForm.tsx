import { FormEvent, useState } from "react";
import { waLink } from "../data";

const categories = ["Rings", "Bands", "Earrings", "A piece from the collection", "Not sure yet"];
const methods = ["In person", "Video call", "WhatsApp"];

export function ConsultForm() {
  const [status, setStatus] = useState<"idle" | "sending" | "ok" | "error">("idle");
  const [note, setNote] = useState("");

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const name = String(data.get("name") || "").trim();
    const email = String(data.get("email") || "").trim();
    const phone = String(data.get("phone") || "").trim();
    const category = String(data.get("category") || "").trim();
    const date = String(data.get("date") || "").trim();
    const method = String(data.get("method") || "").trim();
    const message = String(data.get("message") || "").trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setStatus("error");
      setNote("Enter a valid email address.");
      return;
    }
    setStatus("sending");
    setNote("");
    const text = [
      "Hello, I would like to request a private consultation with Lotus.",
      `Name: ${name}`,
      `Email: ${email}`,
      `Phone: ${phone}`,
      `Category: ${category}`,
      date ? `Preferred date: ${date}` : "",
      `Consultation method: ${method}`,
      message ? `Message: ${message}` : "",
    ]
      .filter(Boolean)
      .join("\n");
    const link = document.createElement("a");
    link.href = waLink(text);
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.click();
    setStatus("ok");
    setNote("Your request is ready on WhatsApp. Lotus will confirm the time.");
  };

  return (
    <form className="consult" onSubmit={onSubmit}>
      <div className="consult-grid">
        <label>
          Full Name
          <input name="name" autoComplete="name" required />
        </label>
        <label>
          Email Address
          <input name="email" type="email" autoComplete="email" required />
        </label>
        <label>
          Phone Number
          <input name="phone" type="tel" autoComplete="tel" required />
        </label>
        <label>
          Select Category
          <select name="category" defaultValue="" required>
            <option value="" disabled>
              Select
            </option>
            {categories.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>
        </label>
        <label>
          Preferred Date
          <input name="date" type="date" />
        </label>
        <label>
          Consultation Method
          <select name="method" defaultValue="In person">
            {methods.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>
        </label>
      </div>
      <label>
        Message
        <textarea name="message" rows={4} />
      </label>
      <button className="btn" type="submit" disabled={status === "sending"}>
        {status === "sending" ? "Opening WhatsApp" : "Request Consultation"}
      </button>
      {note && <p className={status === "error" ? "consult-note bad" : "consult-note"} role="status">{note}</p>}
    </form>
  );
}
