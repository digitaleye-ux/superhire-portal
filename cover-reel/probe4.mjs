import { chromium } from "playwright";
const BASE = "http://localhost:4599";
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1080, height: 680 }, deviceScaleFactor: 1 });

async function ready() {
  await p.waitForSelector("button", { timeout: 15000 });
  await p.waitForTimeout(1000);
}
function dump(label) {
  return p.evaluate((label) => {
    const out = [label];
    const seen = new Set();
    const push = (prefix, el) => {
      const r = el.getBoundingClientRect();
      if (r.width < 6 || r.height < 6) return;
      const cls = (typeof el.className === "string" ? el.className : "").split(" ")[0];
      const txt = (el.textContent || "").trim().replace(/\s+/g, " ").slice(0, 36);
      const key = prefix + cls + txt + Math.round(r.x) + Math.round(r.y);
      if (seen.has(key)) return; seen.add(key);
      out.push(`${prefix} ${cls} [${Math.round(r.x)},${Math.round(r.y)} ${Math.round(r.width)}x${Math.round(r.height)}] "${txt}"`);
    };
    document.querySelectorAll("button").forEach((e) => push("BTN", e));
    document.querySelectorAll("[class*=card],[class*=Card]").forEach((e) => push("CARD", e));
    document.querySelectorAll("[class*=drawer],[class*=Drawer],[class*=panel],[class*=Panel],[class*=detail],[class*=Detail]").forEach((e) => push("PANEL", e));
    return out.slice(0, 50);
  }, label);
}

// Candidates tab: find a candidate card + its clickable target
await p.goto(`${BASE}/?tab=track`, { waitUntil: "domcontentloaded" });
await ready();
console.log((await dump("=== TRACK ===")).join("\n"));

// Click first candidate card, see what panel opens
await p.evaluate(() => {
  const card = document.querySelector("[class*=card_ti2co], [class*=interactive]");
  if (card) (card.querySelector("button,a,[role=button]") || card).dispatchEvent(new MouseEvent("click", { bubbles: true }));
});
await p.waitForTimeout(1000);
console.log((await dump("=== TRACK after card click ===")).join("\n"));

await b.close();
