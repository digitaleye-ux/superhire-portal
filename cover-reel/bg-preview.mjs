/**
 * Render one still per background option for review. Uses the donut slide
 * (self-contained, no interaction) framed exactly like the reel.
 * Output: cover-reel/bg-<name>.png
 */
import { chromium } from "playwright";
import { fileURLToPath } from "node:url";
import path from "node:path";

const BASE = "http://localhost:4599";
const HERE = path.dirname(fileURLToPath(import.meta.url));
const STAGE_W = 1080, STAGE_H = 680, SCALE = 3;
const BGS = process.env.BGS
  ? process.env.BGS.split(",")
  : ["default", "violet", "mesh", "dark", "grid"];

const SETUP = () => {
  if (!document.getElementById("reel-cam")) {
    const style = document.createElement("style");
    style.textContent = "*{transition-duration:0s !important;animation-duration:0s !important;}";
    document.head.appendChild(style);
    const m = document.createElement("meta"); m.id = "reel-cam"; document.head.appendChild(m);
  }
  window.__stageW = 1080; window.__stageH = 680;
  window.__setCam = (x, y, w, h, ay = 0.5, ax = 0.5) => {
    const AR = window.__stageW / window.__stageH;
    const r = w / h; let fw = w, fh = h, fx = x, fy = y;
    if (r < AR) { fw = h * AR; fx = x - (fw - w) * ax; }
    else { fh = w / AR; fy = y - (fh - h) * ay; }
    const scale = window.__stageW / fw;
    return { x: fx, y: fy, scale, tx: -fx * scale, ty: -fy * scale };
  };
  window.__applyCam = (cam) => {
    window.__cam = cam;
    const surf = document.getElementById("reel-target");
    if (surf) {
      surf.style.position = "fixed"; surf.style.left = "0px"; surf.style.top = "0px";
      surf.style.margin = "0"; surf.style.transformOrigin = "0 0";
      surf.style.transform = `translate(${cam.tx}px, ${cam.ty}px) scale(${cam.scale})`;
    }
  };
  window.__setState = (st) => { window.__reelState = { ...(window.__reelState || {}), ...st }; window.__reelRender && window.__reelRender(); };
};

const STAGE_AR = STAGE_W / STAGE_H;
async function frameSurface(page, fill = 0.78) {
  const r = await page.evaluate(() => {
    const el = document.getElementById("reel-target");
    el.style.position = "fixed"; el.style.left = "0px"; el.style.top = "0px"; el.style.margin = "0"; el.style.transform = "none";
    const b = el.getBoundingClientRect();
    return { w: b.width, h: b.height };
  });
  let fw = r.w / fill, fh = fw / STAGE_AR;
  if (fh < r.h / fill) { fh = r.h / fill; fw = fh * STAGE_AR; }
  const cx = r.w / 2, cy = r.h / 2;
  return page.evaluate(([x, y, w, h]) => window.__setCam(x, y, w, h, 0.5, 0.5), [cx - fw / 2, cy - fh / 2, fw, fh]);
}

const browser = await chromium.launch({ args: ["--force-device-scale-factor=" + SCALE, "--hide-scrollbars"] });
const page = await browser.newPage({ viewport: { width: STAGE_W, height: STAGE_H }, deviceScaleFactor: SCALE });
for (const bg of BGS) {
  await page.goto(`${BASE}/?reel=donut&bg=${bg}`, { waitUntil: "domcontentloaded" });
  await page.waitForSelector("#reel-target");
  await page.evaluate(SETUP);
  await page.evaluate(() => window.__setState({ draw: 1, rotate: 0 }));
  await page.waitForTimeout(300);
  const cam = await frameSurface(page, 0.78);
  await page.evaluate((c) => window.__applyCam(c), cam);
  await page.waitForTimeout(150);
  const out = path.join(HERE, `bg-${bg}.png`);
  await page.screenshot({ path: out, clip: { x: 0, y: 0, width: STAGE_W, height: STAGE_H } });
  console.log("wrote", out);
}
await browser.close();
