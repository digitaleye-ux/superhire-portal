import { chromium } from "playwright";
const b = await chromium.launch();
// TRUE stage viewport
const p = await b.newPage({ viewport: { width: 1080, height: 680 }, deviceScaleFactor: 1 });
await p.goto("http://localhost:4599/?tab=dashboard", { waitUntil: "domcontentloaded" });
await p.waitForSelector("button", { timeout: 15000 });
await p.waitForTimeout(1000);
const info = await p.evaluate(() => {
  const g = (s, n = 0) => { const e = document.querySelectorAll(s)[n]; if (!e) return s + " MISSING"; const r = e.getBoundingClientRect(); return `${s}[${n}] = [${Math.round(r.x)},${Math.round(r.y)} ${Math.round(r.width)}x${Math.round(r.height)}]`; };
  const docH = document.documentElement.scrollHeight;
  const navW = (() => { const e = document.querySelector("nav"); return e ? Math.round(e.getBoundingClientRect().width) : "?"; })();
  return {
    docH, navW,
    rows: [
      g("h1"),
      g("._section_u04r2_203"),
      g("._stageCell_1c77h_22", 0),
      g("._stageCell_1c77h_22", 3),
      g("._stageCell_1c77h_22", 4),
      g("._stageCell_1c77h_22", 7),
      g("._card_1b1gr_1", 0),
      g("[class*=surfaceCard]", 0),
    ],
  };
});
console.log("docHeight:", info.docH, "navW:", info.navW);
console.log(info.rows.join("\n"));
await b.close();
