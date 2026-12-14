import { chromium } from "playwright";
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1440, height: 1200 } });
await p.goto("http://localhost:4599/?tab=dashboard", { waitUntil: "domcontentloaded" });
await p.waitForSelector("button", { timeout: 15000 });
await p.waitForTimeout(1000);
const info = await p.evaluate(() => {
  const out = [];
  const cells = [...document.querySelectorAll("._stageCell_1c77h_22")];
  let el = cells[0];
  for (let i = 0; i < 7 && el; i++) {
    el = el.parentElement;
    const r = el.getBoundingClientRect();
    out.push(`up${i}: ${el.tagName}.${(el.className || "").toString().split(" ")[0]} [${Math.round(r.x)},${Math.round(r.y)} ${Math.round(r.width)}x${Math.round(r.height)}]`);
  }
  return out;
});
console.log(info.join("\n"));
await b.close();
