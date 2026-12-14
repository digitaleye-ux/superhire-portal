import { chromium } from "playwright";
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1080, height: 680 } });
for (const s of ["submit","autofill"]) {
  await p.goto(`http://localhost:4599/?reel=${s}`, { waitUntil: "domcontentloaded" });
  await p.waitForSelector("#reel-target", { timeout: 15000 });
  await p.waitForTimeout(500);
  const r = await p.evaluate(() => { const b = document.getElementById("reel-target").getBoundingClientRect(); return {x:Math.round(b.x),y:Math.round(b.y),w:Math.round(b.width),h:Math.round(b.height)}; });
  console.log(s, JSON.stringify(r));
}
await b.close();
