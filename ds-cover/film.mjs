/**
 * Bolt Design System cover-reel renderer.
 *
 * Captures 600 deterministic frames (10.0s @ 60fps) of /?proto=ds-cover&bg=mesh-blue
 * at 1080×680 logical px × 3× DPR = 3240×2040 px (exact match to cover-reel.mp4),
 * saves ds-cover/poster.png, and encodes ds-cover/ds-cover.mp4 via ffmpeg.
 */
import { chromium } from "playwright";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const FRAMES_DIR = path.join(HERE, "frames");
const POSTER_PATH = path.join(HERE, "poster.png");
const OUT_MP4 = path.join(HERE, "ds-cover.mp4");

const PORT = process.env.PORT || 4598;
const BG = process.env.BG || "mesh-blue";
const URL = `http://localhost:${PORT}/?proto=ds-cover&bg=${BG}`;

const STAGE_W = 1080;
const STAGE_H = 680;
const SCALE = 3;
const FPS = 60;
const DURATION = 10.0;
const TOTAL_FRAMES = Math.round(DURATION * FPS);
const POSTER_FRAME = Math.round(7.0 * FPS);

const clamp01 = (v) => Math.min(1, Math.max(0, v));
const easeOut = (t) => 1 - Math.pow(1 - clamp01(t), 3);
const easeInOut = (t) => {
  const x = clamp01(t);
  return x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
};
const lerp = (a, b, t) => a + (b - a) * t;
const win = (t, start, end) => clamp01((t - start) / (end - start));

fs.rmSync(FRAMES_DIR, { recursive: true, force: true });
fs.mkdirSync(FRAMES_DIR, { recursive: true });

const browser = await chromium.launch();
const page = await browser.newPage({
  viewport: { width: STAGE_W, height: STAGE_H },
  deviceScaleFactor: SCALE,
});

await page.goto(URL, { waitUntil: "networkidle" });
await page.evaluate(async () => {
  await document.fonts.ready;
  await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));

  // Disable browser CSS transitions/animations so every frame is deterministic.
  const style = document.createElement("style");
  style.textContent = "*{transition-duration:0s !important;animation-duration:0s !important;}";
  document.head.appendChild(style);

  // Inject crisp StageShow cursor + click ring overlay.
  const cursor = document.createElement("div");
  cursor.id = "ds-cursor";
  cursor.style.cssText =
    "position:fixed;left:0;top:0;width:24px;height:24px;z-index:2147483647;pointer-events:none;opacity:0;filter:drop-shadow(0 2px 4px rgba(15,23,42,.35));transform:translate(-40px,-40px);";
  cursor.innerHTML =
    '<svg width="24" height="24" viewBox="0 0 24 24" fill="none"><path d="M5 2.5l15 8-6.4 1.5-3.5 6.5L5 2.5z" fill="#fff" stroke="#0F172A" stroke-width="1.6" stroke-linejoin="round"/></svg>';
  document.body.appendChild(cursor);

  const ring = document.createElement("div");
  ring.id = "ds-ring";
  ring.style.cssText =
    "position:fixed;left:0;top:0;width:36px;height:36px;margin:-18px;border-radius:999px;border:2px solid rgba(105,56,239,.75);z-index:2147483646;pointer-events:none;opacity:0;transform:scale(.3);";
  document.body.appendChild(ring);
});

// Measure real DOM target centers once at settled layout.
const targets = await page.evaluate(() => {
  const center = (sel) => {
    const el = document.querySelector(sel);
    if (!el) return { x: 540, y: 340 };
    const r = el.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  };
  const seg = document.querySelector('[data-target="ctrl-segmented"]');
  const segBtn = seg ? seg.querySelectorAll("button")[1] : null;
  const segRect = segBtn ? segBtn.getBoundingClientRect() : null;
  const pag = document.querySelector('[data-target="ctrl-pagination"]');
  const pagBtns = pag ? Array.from(pag.querySelectorAll("button")) : [];
  const page2Btn = pagBtns.find((b) => b.textContent?.trim() === "2");
  const pagRect = page2Btn ? page2Btn.getBoundingClientRect() : null;

  return {
    rest: { x: 740, y: 360 },
    segmented: segRect
      ? { x: segRect.left + segRect.width / 2, y: segRect.top + segRect.height / 2 }
      : center('[data-target="ctrl-segmented"]'),
    toggle: center('[data-target="ctrl-switch"]'),
    checkbox: center('[data-target="ctrl-checkbox"]'),
    radio: center('[data-target="ctrl-radio"]'),
    page2: pagRect
      ? { x: pagRect.left + pagRect.width / 2, y: pagRect.top + pagRect.height / 2 }
      : center('[data-target="ctrl-pagination"]'),
    input: center('input[aria-label="Search components"]'),
  };
});

// Waypoints for smooth cursor choreography.
const waypoints = [
  { t: 2.9, ...targets.rest, opacity: 0 },
  { t: 3.15, ...targets.rest, opacity: 1 },
  { t: 3.5, ...targets.segmented, opacity: 1 },
  { t: 3.95, ...targets.toggle, opacity: 1 },
  { t: 4.3, ...targets.checkbox, opacity: 1 },
  { t: 4.65, ...targets.radio, opacity: 1 },
  { t: 5.0, ...targets.page2, opacity: 1 },
  { t: 5.4, ...targets.input, opacity: 1 },
  { t: 6.2, ...targets.input, opacity: 1 },
  { t: 6.55, x: targets.input.x + 28, y: targets.input.y + 22, opacity: 0 },
];

const clicks = [3.5, 3.95, 4.3, 4.65, 5.0];

function sampleCursor(t) {
  if (t < waypoints[0].t || t > waypoints[waypoints.length - 1].t) {
    return { x: -40, y: -40, opacity: 0, ringOpacity: 0, ringScale: 0.3 };
  }
  let a = waypoints[0];
  let b = waypoints[waypoints.length - 1];
  for (let i = 0; i < waypoints.length - 1; i++) {
    if (t >= waypoints[i].t && t <= waypoints[i + 1].t) {
      a = waypoints[i];
      b = waypoints[i + 1];
      break;
    }
  }
  const u = easeInOut((t - a.t) / Math.max(0.001, b.t - a.t));
  let ringOpacity = 0;
  let ringScale = 0.3;
  for (const ct of clicks) {
    const dt = t - ct;
    if (dt >= 0 && dt <= 0.32) {
      const p = dt / 0.32;
      ringOpacity = (1 - p) * 0.8;
      ringScale = 0.35 + p * 0.9;
    }
  }
  return {
    x: lerp(a.x, b.x, u),
    y: lerp(a.y, b.y, u),
    opacity: lerp(a.opacity, b.opacity, u),
    ringOpacity,
    ringScale,
  };
}

const SWATCH_STEPS = ["300", "400", "500", "600"];
const TYPE_WORD = "Priority";

for (let i = 0; i < TOTAL_FRAMES; i++) {
  const t = i / FPS;

  // 1) Staggered diagonal entrance (0.0s -> 1.25s)
  const starts = [0.0, 0.08, 0.14, 0.2, 0.24, 0.3];
  const tiles = starts.map((st) => easeOut(win(t, st, st + 0.65)));

  // 2) Donut sweep & Progress bar (hero stat pills stay static)
  const countProgress = 1;
  const donutSweep = easeInOut(win(t, 0.45, 2.25));
  const progress = Math.round(easeOut(win(t, 0.55, 2.15)) * 100);

  // 3) Color ramp glide (1.5s -> 2.75s)
  let activeSwatch = "600";
  if (t >= 1.5 && t < 2.75) {
    const idx = Math.min(
      SWATCH_STEPS.length - 1,
      Math.floor(win(t, 1.5, 2.75) * SWATCH_STEPS.length)
    );
    activeSwatch = SWATCH_STEPS[idx];
  } else if (t < 1.5) {
    activeSwatch = "300";
  }

  // 4) Interactive controls timeline
  const tab = t >= 3.5 ? "components" : "tokens";
  const switchOn = t >= 3.95;
  const checked = t >= 4.3;
  const radioOn = t >= 4.65;
  const pageNum = t >= 5.0 ? 2 : 1;

  // 5) Input typewriter (5.4s -> 6.1s)
  let query = "";
  if (t >= 5.4 && t < 9.2) {
    const chars = Math.min(
      TYPE_WORD.length,
      Math.floor(win(t, 5.4, 6.1) * (TYPE_WORD.length + 0.5))
    );
    query = TYPE_WORD.slice(0, chars);
  }

  // 6) Gentle Ken Burns push + loop fade reset
  const stageScale = 1 + 0.018 * easeInOut(win(t, 0.0, 9.2));
  const stageOpacity = t > 9.3 ? 1 - easeInOut(win(t, 9.3, 10.0)) : 1;

  const cursor = sampleCursor(t);

  const state = {
    tiles,
    stageOpacity,
    stageScale,
    countProgress,
    activeSwatch,
    donutSweep,
    progress,
    tab,
    switchOn,
    checked,
    radioOn,
    page: pageNum,
    query,
  };

  await page.evaluate(
    ({ st, cur }) => {
      window.__dsState = st;
      window.__dsRender?.();
      const c = document.getElementById("ds-cursor");
      const r = document.getElementById("ds-ring");
      if (c) {
        c.style.opacity = String(cur.opacity);
        c.style.transform = `translate(${(cur.x - 4).toFixed(1)}px, ${(cur.y - 2).toFixed(1)}px)`;
      }
      if (r) {
        r.style.opacity = String(cur.ringOpacity);
        r.style.left = `${cur.x.toFixed(1)}px`;
        r.style.top = `${cur.y.toFixed(1)}px`;
        r.style.transform = `scale(${cur.ringScale.toFixed(3)})`;
      }
    },
    { st: state, cur: cursor }
  );

  const framePath = path.join(FRAMES_DIR, `f${String(i).padStart(4, "0")}.png`);
  await page.screenshot({ path: framePath, fullPage: false });

  if (i === POSTER_FRAME) {
    fs.copyFileSync(framePath, POSTER_PATH);
  }

  if (i % 60 === 0 || i === TOTAL_FRAMES - 1) {
    console.log(`frame ${i + 1}/${TOTAL_FRAMES} (${t.toFixed(2)}s)`);
  }
}

await browser.close();

// Encode seamless 60fps MP4
execFileSync(
  "ffmpeg",
  [
    "-y",
    "-framerate",
    String(FPS),
    "-i",
    path.join(FRAMES_DIR, "f%04d.png"),
    "-c:v",
    "libx264",
    "-preset",
    "slow",
    "-crf",
    "14",
    "-pix_fmt",
    "yuv420p",
    "-movflags",
    "+faststart",
    OUT_MP4,
  ],
  { stdio: "inherit" }
);

console.log("done:", OUT_MP4);
