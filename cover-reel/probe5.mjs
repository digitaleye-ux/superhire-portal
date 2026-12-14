import { chromium } from "playwright";
const BASE = "http://localhost:4599";
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1080, height: 680 }, deviceScaleFactor: 1 });
async function ready() { await p.waitForSelector("button", { timeout: 15000 }); await p.waitForTimeout(900); }

// A candidate detail is shown when selectedId is set; the shell reads ?tab + we can
// click the card's main body. Let's click the card title area, avoiding the menu btn.
await p.goto(`${BASE}/?tab=track`, { waitUntil: "domcontentloaded" });
await ready();
const before = await p.evaluate(() => document.body.innerText.length);
await p.evaluate(() => {
  const card = document.querySelector("[class*=card_ti2co]");
  // click near the name, top-left of card, not the menu button on the right
  const r = card.getBoundingClientRect();
  const el = document.elementFromPoint(r.x + 80, r.y + 40);
  (el || card).dispatchEvent(new MouseEvent("click", { bubbles: true, clientX: r.x + 80, clientY: r.y + 40 }));
});
await p.waitForTimeout(1200);
const info = await p.evaluate(() => {
  const out = [];
  out.push("URL: " + location.search);
  document.querySelectorAll("[class*=detail],[class*=Detail],[class*=profile],[class*=Profile],[class*=tracker],[class*=Tracker],[class*=milestone],[class*=Milestone],[class*=panel],[class*=Panel]").forEach((e) => {
    const r = e.getBoundingClientRect();
    if (r.width < 20 || r.height < 20) return;
    const cls = (e.className||"").toString().split(" ")[0];
    const txt = (e.textContent||"").trim().replace(/\s+/g," ").slice(0,50);
    out.push(`${cls} [${Math.round(r.x)},${Math.round(r.y)} ${Math.round(r.width)}x${Math.round(r.height)}] "${txt}"`);
  });
  return out.slice(0, 30);
});
console.log("=== after card body click ===\n" + info.join("\n"));
await b.close();
