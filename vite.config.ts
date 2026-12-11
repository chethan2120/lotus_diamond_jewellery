import fs from "node:fs";
import path from "node:path";
import type { IncomingMessage, ServerResponse } from "node:http";
import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";

const subscribers = path.resolve("data/subscribers.json");

function readBody(req: IncomingMessage) {
  return new Promise<string>((resolve, reject) => {
    const chunks: Buffer[] = [];
    req.on("data", (chunk) => chunks.push(Buffer.from(chunk)));
    req.on("end", () => resolve(Buffer.concat(chunks).toString("utf8")));
    req.on("error", reject);
  });
}

function newsletterApi(req: IncomingMessage, res: ServerResponse, next: () => void) {
  const url = req.url?.split("?")[0];
  if (url !== "/api/newsletter" || req.method !== "POST") {
    next();
    return;
  }
  void readBody(req).then((raw) => {
    let email = "";
    try {
      email = String(JSON.parse(raw).email || "").trim();
    } catch {
      email = "";
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      res.statusCode = 400;
      res.setHeader("Content-Type", "application/json");
      res.end(JSON.stringify({ ok: false, error: "Enter a valid email address." }));
      return;
    }
    const current = fs.existsSync(subscribers) ? JSON.parse(fs.readFileSync(subscribers, "utf8")) as string[] : [];
    if (!current.includes(email)) current.push(email);
    fs.mkdirSync(path.dirname(subscribers), { recursive: true });
    fs.writeFileSync(subscribers, JSON.stringify(current, null, 2));
    res.statusCode = 200;
    res.setHeader("Content-Type", "application/json");
    res.end(JSON.stringify({ ok: true }));
  }).catch(() => {
    res.statusCode = 500;
    res.setHeader("Content-Type", "application/json");
    res.end(JSON.stringify({ ok: false, error: "Subscription could not be saved." }));
  });
}

function newsletterPlugin(): Plugin {
  return {
    name: "lotus-newsletter",
    configureServer(server) {
      server.middlewares.use(newsletterApi);
    },
    configurePreviewServer(server) {
      server.middlewares.use(newsletterApi);
    },
  };
}

export default defineConfig({
  plugins: [react(), newsletterPlugin()],
});
