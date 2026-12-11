import puppeteer from "puppeteer-core";

const browser = await puppeteer.launch({
  executablePath: "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
  headless: true,
});
const page = await browser.newPage();
const errors = [];
page.on("pageerror", (error) => errors.push(String(error)));
await page.setViewport({ width: 1440, height: 900 });
const shot = async (url, file) => {
  await page.goto(url, { waitUntil: "networkidle0" });
  await new Promise((r) => setTimeout(r, 400));
  await page.screenshot({ path: `_shots/${file}` });
};
await shot("http://127.0.0.1:5173/", "r-hero.png");
const hero = await page.evaluate(() => {
  const img = document.querySelector(".hero-white .hero-visual img");
  const r = img.getBoundingClientRect();
  return { w: Math.round(r.width), h: Math.round(r.height), top: Math.round(r.top), bottom: Math.round(r.bottom), src: img.getAttribute("src") };
});
await page.evaluate(() => document.querySelector("#reel").scrollIntoView());
await new Promise((r) => setTimeout(r, 200));
await page.click(".reel button[aria-label='Next piece']");
const reel = await page.$eval(".reel h2", (node) => node.textContent);
await shot("http://127.0.0.1:5173/consult", "r-consult.png");
await shot("http://127.0.0.1:5173/showroom?piece=03", "r-studio.png");
const studio = await page.evaluate(() => ({
  title: document.querySelector(".studio-info h1")?.textContent,
  pieces: document.querySelectorAll(".studio-list button").length,
}));
await page.click(".studio-list button:nth-of-type(3)");
const switched = await page.$eval(".studio-info h1", (node) => node.textContent);
await shot("http://127.0.0.1:5173/rings", "r-rings.png");
await shot("http://127.0.0.1:5173/earrings", "r-ears.png");
await page.goto("http://127.0.0.1:5173/", { waitUntil: "networkidle0" });
await page.evaluate(() => document.querySelector(".ft").scrollIntoView());
await page.screenshot({ path: "_shots/r-footer.png" });
console.log(JSON.stringify({ errors, hero, reel, studio, switched }, null, 2));
await browser.close();
