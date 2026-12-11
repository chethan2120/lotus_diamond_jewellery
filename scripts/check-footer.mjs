import puppeteer from "puppeteer-core";

const bad = await fetch("http://127.0.0.1:5173/api/newsletter", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ email: "not-an-email" }),
});
const good = await fetch("http://127.0.0.1:5173/api/newsletter", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ email: "lotus-guest@example.com" }),
});
console.log("api", bad.status, await bad.json(), good.status, await good.json());

const browser = await puppeteer.launch({
  executablePath: "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
  headless: true,
});
const page = await browser.newPage();
const errors = [];
page.on("pageerror", (error) => errors.push(String(error)));
await page.setViewport({ width: 1440, height: 900 });
await page.goto("http://127.0.0.1:5173/", { waitUntil: "networkidle0" });
const top = await page.evaluate(() => document.querySelector(".hd").className);
await page.evaluate(() => window.scrollTo(0, 700));
await new Promise((r) => setTimeout(r, 500));
const mid = await page.evaluate(() => document.querySelector(".hd").className);
await page.evaluate(() => document.querySelector("#showroom").scrollIntoView());
await new Promise((r) => setTimeout(r, 400));
const dark = await page.evaluate(() => document.querySelector(".hd").className);
const sections = await page.evaluate(() =>
  ["collections", "showcase", "showroom", "brilliance", "consult"].map((id) => Boolean(document.getElementById(id))),
);
const credit = await page.evaluate(() => {
  const link = document.querySelector(".ft-base a");
  return {
    text: link?.textContent,
    href: link?.getAttribute("href"),
    target: link?.getAttribute("target"),
    rel: link?.getAttribute("rel"),
    sentence: link?.parentElement?.textContent,
  };
});
await page.evaluate(() => document.querySelector(".ft").scrollIntoView());
await page.type("#news-email", "bad");
await page.click(".ft-news button");
const invalid = await page.$eval(".ft-note", (node) => node.textContent);
await page.click("#news-email", { clickCount: 3 });
await page.type("#news-email", "guest@lotus.example");
await page.click(".ft-news button");
await page.waitForFunction(() => document.body.innerText.includes("You are on the list"));
const links = await page.$$eval(".ft nav a, .ft nav button", (nodes) => nodes.map((node) => node.textContent.trim()));
console.log(JSON.stringify({ errors, top, mid, dark, sections, credit, invalid, links }, null, 2));
await browser.close();
