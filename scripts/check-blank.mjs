import puppeteer from "puppeteer-core";

const browser = await puppeteer.launch({
  executablePath: "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
  headless: true,
});
const page = await browser.newPage();
const errors = [];
page.on("pageerror", (error) => errors.push(String(error)));
await page.setViewport({ width: 1280, height: 800 });
const routes = ["/", "/white", "/velvet", "/rings", "/bands", "/earrings", "/consult", "/certificates", "/showroom", "/piece/01"];
const report = [];
for (const route of routes) {
  errors.length = 0;
  await page.goto("http://127.0.0.1:5173" + route, { waitUntil: "networkidle0", timeout: 20000 });
  await new Promise((r) => setTimeout(r, 300));
  const info = await page.evaluate(() => ({
    text: document.body.innerText.replace(/\s+/g, " ").trim().slice(0, 180),
    chars: document.body.innerText.trim().length,
    root: document.getElementById("root")?.childElementCount ?? 0,
  }));
  report.push({ route, ...info, errors: [...errors] });
}
console.log(JSON.stringify(report, null, 2));
await browser.close();
