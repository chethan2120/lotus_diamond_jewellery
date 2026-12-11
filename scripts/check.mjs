import puppeteer from "puppeteer-core";

const browser = await puppeteer.launch({
  executablePath: "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
  headless: true,
});
const page = await browser.newPage();
const errors = [];
page.on("pageerror", (error) => errors.push(String(error)));
await page.setViewport({ width: 390, height: 844 });
await page.goto("http://127.0.0.1:5173/", { waitUntil: "networkidle0" });
await page.screenshot({ path: "_shots/m-hero2.png" });
const overlap = await page.evaluate(() => {
  const ask = document.querySelector(".hd-ask");
  const launch = document.querySelector(".elara-launch");
  const consult = [...document.querySelectorAll("a")].find((node) => node.textContent?.includes("Private Consultation"));
  const a = ask?.getBoundingClientRect();
  const c = consult?.getBoundingClientRect();
  const hit = (r1, r2) => r1 && r2 && !(r1.right < r2.left || r1.left > r2.right || r1.bottom < r2.top || r1.top > r2.bottom);
  return { launchHidden: !launch || getComputedStyle(launch).display === "none", ask: a && { x: a.x, y: a.y }, overlap: hit(a, c) };
});
await page.setViewport({ width: 1440, height: 900 });
await page.goto("http://127.0.0.1:5173/", { waitUntil: "networkidle0" });
await page.screenshot({ path: "_shots/desk.png" });
await page.evaluate(() => {
  const button = [...document.querySelectorAll("button")].find((node) => node.textContent?.includes("Ask Elara"));
  button?.click();
});
await page.waitForSelector("#elara-q");
await page.type("#elara-q", "What are the four Cs?");
await page.click(".elara-form button");
await page.waitForFunction(() => document.body.innerText.includes("Cut is how well"));
await page.evaluate(() => {
  const link = [...document.querySelectorAll("a")].find((node) => node.textContent?.includes("Discover the Collection"));
  link?.click();
});
await page.waitForFunction(() => location.hash === "#collections" || (document.querySelector("#collections")?.getBoundingClientRect().top ?? 999) < 160);
await page.goto("http://127.0.0.1:5173/rings", { waitUntil: "networkidle0" });
const ringCount = await page.$$eval(".catalog a", (nodes) => nodes.length);
await page.goto("http://127.0.0.1:5173/piece/01", { waitUntil: "networkidle0" });
const piece = await page.$eval("h1", (node) => node.textContent);
console.log(JSON.stringify({ errors, overlap, ringCount, piece }, null, 2));
await browser.close();
