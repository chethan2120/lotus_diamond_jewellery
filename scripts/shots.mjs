import puppeteer from "puppeteer-core";

const browser = await puppeteer.launch({
  executablePath: "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
  headless: true,
  args: ["--hide-scrollbars"],
});
const page = await browser.newPage();
await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });
await page.goto("http://127.0.0.1:5173/", { waitUntil: "networkidle0" });
await new Promise((r) => setTimeout(r, 800));
const dir = "_shots";
await page.screenshot({ path: `${dir}/01-hero.png` });
for (const [name, sel] of [
  ["02-velvet", ".hero-velvet"],
  ["03-collections", ".collections"],
  ["04-showcase", ".showcase"],
  ["05-viewer", ".showroom"],
  ["06-life", ".careband"],
  ["07-consult", ".consult-sec"],
  ["08-footer", ".ft"],
]) {
  await page.$eval(sel, (node) => node.scrollIntoView({ block: "start" }));
  await new Promise((r) => setTimeout(r, 400));
  await page.screenshot({ path: `${dir}/${name}.png` });
}
await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 1 });
await page.goto("http://127.0.0.1:5173/", { waitUntil: "networkidle0" });
await new Promise((r) => setTimeout(r, 500));
await page.screenshot({ path: `${dir}/m-hero.png` });
await page.$eval(".hero-velvet", (node) => node.scrollIntoView({ block: "start" }));
await new Promise((r) => setTimeout(r, 300));
await page.screenshot({ path: `${dir}/m-velvet.png` });
await page.goto("http://127.0.0.1:5173/rings", { waitUntil: "networkidle0" });
await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });
await page.screenshot({ path: `${dir}/09-rings.png` });
await browser.close();
console.log("shots done");
