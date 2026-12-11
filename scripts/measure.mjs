import puppeteer from "puppeteer-core";

const browser = await puppeteer.launch({
  executablePath: "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
  headless: true,
});
const page = await browser.newPage();
await page.setViewport({ width: 1440, height: 900 });
await page.goto("http://127.0.0.1:5173/", { waitUntil: "networkidle0" });
await page.evaluate(() => document.querySelector(".showroom")?.scrollIntoView());
await new Promise((r) => setTimeout(r, 900));
const box = await page.evaluate(() => {
  const canvas = document.querySelector(".showroom canvas");
  const turn = document.querySelector(".showroom .turn");
  const stage = document.querySelector(".showroom-stage");
  const rect = (node) => {
    if (!node) return null;
    const r = node.getBoundingClientRect();
    return { w: Math.round(r.width), h: Math.round(r.height) };
  };
  return { canvas: rect(canvas), bitmap: canvas && [canvas.width, canvas.height], turn: rect(turn), stage: rect(stage) };
});
console.log(JSON.stringify(box));
await page.screenshot({ path: "_shots/showroom-close.png" });
await browser.close();
