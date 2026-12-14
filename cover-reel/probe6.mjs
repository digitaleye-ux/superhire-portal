import { chromium } from "playwright";
const BASE = "http://localhost:4599";
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1080, height: 680 }, deviceScaleFactor: 1 });
await p.goto(`${BASE}/?tab=track`, { waitUntil: "domcontentloaded" });
await p.waitForSelector("button", { timeout: 15000 });
await p.waitForTimeout(900);
await p.evaluate(() => {
  const card = document.querySelector("[class*=card_ti2co]");
  const r = card.getBoundingClientRect();
  const el = document.elementFromPoint(r.x + 80, r.y + 40);
  (el || card).dispatchEvent(new MouseEvent("click", { bubbles: true, clientX: r.x + 80, clientY: r.y + 40 }));
});
await p.waitForTimeout(800);
const info = await p.evaluate(() => {
  const g = (sel) => {
    const e = document.querySelector(sel);
    if (!e) return sel + " MISSING";
    const r = e.getBoundingClientRect();
    const t = (e.textContent||"").trim().replace(/\s+/g," ").slice(0,44);
    return `${sel} [${Math.round(r.x)},${Math.round(r.y)} ${Math.round(r.width)}x${Math.round(r.height)}] "${t}"`;
  };
  // list candidate-detail related containers
  const list = [];
  document.querySelectorAll("[class*=detail_jijpe],[class*=tracker],[class*=header],[class*=Header],[class*=hero],[class*=summary],[class*=Summary]").forEach(e=>{
    const r = e.getBoundingClientRect();
    if (r.width<40||r.height<30) return;
    const cls=(e.className||"").toString().split(" ")[0];
    const t=(e.textContent||"").trim().replace(/\s+/g," ").slice(0,40);
    list.push(`${cls} [${Math.round(r.x)},${Math.round(r.y)} ${Math.round(r.width)}x${Math.round(r.height)}] "${t}"`);
  });
  return { panel: g("._detail_jijpe_69"), items: [...new Set(list)].slice(0,16) };
});
console.log("PANEL:", info.panel);
console.log(info.items.join("\n"));
await b.close();
