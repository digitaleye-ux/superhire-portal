/**
 * SuperHire cover reel — abstract component montage.
 *
 * Each slide isolates ONE real Bolt component (rendered by the dev-only
 * harness at ?reel=<slide>) floating on a shared soft gradient ground. The
 * reel cuts between slides with cross-dissolves. Nothing is redrawn: every
 * component is the real one fed real data. This script frames each component,
 * animates its single interaction, and renders per-slide frame sets; the
 * cross-dissolves and final encode are done by film.sh (ffmpeg xfade).
 *
 * Output: per-slide 3240x2040 PNG frames under frames/<slide>/.
 *
 * Usage:
 *   node cover-reel/reel.mjs --poster       # still of the donut (poster)
 *   node cover-reel/reel.mjs --only=donut   # render one slide
 *   node cover-reel/reel.mjs                # render all slides
 */
import { chromium } from "playwright";
import { fileURLToPath } from "node:url";
import path from "node:path";
import fs from "node:fs";

const BASE = "http://localhost:4599";
const HERE = path.dirname(fileURLToPath(import.meta.url));
const FRAMES_DIR = path.join(HERE, "frames");
const POSTER_PATH = path.join(HERE, "poster.png");

const STAGE_W = 1080;
const STAGE_H = 680;
const SCALE = 3;
const FPS = 60;

const posterOnly = process.argv.includes("--poster");
const onlyArg = process.argv.find((a) => a.startsWith("--only="));
const onlySlide = onlyArg ? onlyArg.split("=")[1] : null;

const easeOut = (t) => 1 - Math.pow(1 - t, 3);
const easeInOut = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
const lerp = (a, b, t) => a + (b - a) * t;
// Gentle back-ease: overshoots slightly past 1 then settles. Used for the card
// entrance so it arrives with a little weight instead of a flat glide.
// `s` controls the overshoot amount (small = subtle). Returns ~1 at t=1.
const easeOutBack = (t, s = 1.2) => 1 + (s + 1) * Math.pow(t - 1, 3) + s * Math.pow(t - 1, 2);

// ---- slow camera push-in (Ken Burns) --------------------------------------
// Every slide pushes in by a small amount across its whole duration, so the
// frame is never static. `shoot()` reads this and re-applies the camera zoomed
// toward the stage center before each screenshot. `begin()` arms it per slide
// with the base camera and an estimated total frame count (the push eases in
// over that span); `disarm()` turns it off (intro frames drive the camera
// themselves). Push is intentionally tiny — confident, not showy.
const PUSH = {
  cam: null,
  frame: 0,
  total: 1,
  amount: 0, // final extra zoom (e.g. 0.04 = +4%)
  begin(cam, total, amount = 0.045) { this.cam = cam; this.frame = 0; this.total = Math.max(1, total); this.amount = amount; },
  disarm() { this.cam = null; },
  // factor for the current frame, eased; advances the frame counter.
  nextFactor() {
    if (!this.cam) return 1;
    const t = easeInOut(Math.min(1, this.frame / this.total));
    this.frame += 1;
    return 1 + this.amount * t;
  },
};

// -------------------------------------------- injected camera + cursor -----
const SETUP = () => {
  const ground = document.querySelector("[class*=ground]") || document.body;
  if (!document.getElementById("reel-cam")) {
    // camera wraps the floating surface; we transform the surface, not #root,
    // so the gradient ground stays full-bleed behind it.
    const cursor = document.createElement("div");
    cursor.id = "reel-cursor";
    cursor.style.cssText =
      "position:fixed;left:0;top:0;width:28px;height:28px;z-index:2147483647;pointer-events:none;opacity:0;filter:drop-shadow(0 2px 4px rgba(15,23,42,.4));";
    cursor.innerHTML =
      '<svg width="28" height="28" viewBox="0 0 24 24" fill="none"><path d="M5 2.5l15 8-6.4 1.5-3.5 6.5L5 2.5z" fill="#fff" stroke="#0F172A" stroke-width="1.5" stroke-linejoin="round"/></svg>';
    document.body.appendChild(cursor);
    const ring = document.createElement("div");
    ring.id = "reel-ring";
    ring.style.cssText =
      "position:fixed;left:0;top:0;width:44px;height:44px;margin:-22px;border-radius:999px;border:2px solid rgba(105,56,239,.7);z-index:2147483646;pointer-events:none;opacity:0;transform:scale(.3);";
    document.body.appendChild(ring);
    const style = document.createElement("style");
    style.textContent = "*{transition-duration:0s !important;animation-duration:0s !important;}";
    document.head.appendChild(style);
    document.getElementById("reel-cam") || (() => { const m = document.createElement("meta"); m.id = "reel-cam"; document.head.appendChild(m); })();
  }
  window.__stageW = window.__stageW || 1080;
  window.__stageH = window.__stageH || 680;

  // Fit a focal rect into the stage WITHOUT cropping (expand to stage aspect).
  window.__setCam = (x, y, w, h, ay = 0.5, ax = 0.5) => {
    const AR = window.__stageW / window.__stageH;
    const r = w / h; let fw = w, fh = h, fx = x, fy = y;
    if (r < AR) { fw = h * AR; fx = x - (fw - w) * ax; }
    else { fh = w / AR; fy = y - (fh - h) * ay; }
    const scale = window.__stageW / fw;
    return { x: fx, y: fy, scale, tx: -fx * scale, ty: -fy * scale };
  };
  // Zoom a camera toward the stage center by `factor` (1 = no zoom). Keeps the
  // framed center fixed while scaling up, so the surface pushes in without
  // drifting. Returns a new cam object (same shape) that cursor/ring helpers
  // can use so overlays stay aligned with the pushed surface.
  window.__pushCam = (cam, factor = 1) => {
    if (factor === 1) return cam;
    const cx = window.__stageW / 2, cy = window.__stageH / 2;
    return {
      x: cam.x, y: cam.y,
      scale: cam.scale * factor,
      tx: factor * cam.tx + cx * (1 - factor),
      ty: factor * cam.ty + cy * (1 - factor),
    };
  };
  // Apply camera to the floating surface + a soft intro offset/opacity.
  window.__applyCam = (cam, introY = 0, opacity = 1) => {
    window.__cam = cam;
    const surf = document.getElementById("reel-target");
    if (surf) {
      // Pin the surface to the viewport origin so camera translate/scale is
      // pure (no interaction with grid centering). We measured its natural
      // box in frameSurface; here we place it absolutely and transform it.
      surf.style.position = "fixed";
      surf.style.left = "0px";
      surf.style.top = "0px";
      surf.style.margin = "0";
      surf.style.transformOrigin = "0 0";
      surf.style.transform = `translate(${cam.tx}px, ${cam.ty + introY}px) scale(${cam.scale})`;
      surf.style.opacity = String(opacity);
    }
  };
  window.__cursor = (appX, appY, visible, pressed) => {
    const c = window.__cam || { tx: 0, ty: 0, scale: 1 };
    const cur = document.getElementById("reel-cursor");
    const sx = appX * c.scale + c.tx, sy = appY * c.scale + c.ty;
    cur.style.transform = `translate(${sx}px,${sy}px) scale(${pressed ? 0.8 : 1})`;
    cur.style.opacity = visible ? "1" : "0";
  };
  window.__ring = (appX, appY, t) => {
    const c = window.__cam || { tx: 0, ty: 0, scale: 1 };
    const ring = document.getElementById("reel-ring");
    ring.style.left = (appX * c.scale + c.tx) + "px";
    ring.style.top = (appY * c.scale + c.ty) + "px";
    ring.style.transform = `scale(${0.3 + t * 1.1})`;
    ring.style.opacity = t <= 0 ? 0 : (1 - t) * 0.9;
  };
  window.__setState = (st) => { window.__reelState = { ...(window.__reelState || {}), ...st }; window.__reelRender && window.__reelRender(); };

  // Natural (pre-camera) app coords of an element's center. The surface is
  // pinned at origin and scaled by the camera; getBoundingClientRect returns
  // the already-transformed box, so we divide the element's offset from the
  // surface by the camera scale to recover the natural coords the cursor
  // helpers expect. Returns null if the element isn't found.
  window.__appCoords = (sel) => {
    const surf = document.getElementById("reel-target");
    const el = typeof sel === "string" ? document.querySelector(sel) : sel;
    if (!surf || !el) return null;
    const sc = (window.__cam && window.__cam.scale) || 1;
    const sb = surf.getBoundingClientRect();
    const eb = el.getBoundingClientRect();
    return {
      x: (eb.x + eb.width / 2 - sb.x) / sc,
      y: (eb.y + eb.height / 2 - sb.y) / sc,
    };
  };
};

async function openSlide(page, slide, initialState = {}) {
  await page.goto(`${BASE}/?reel=${slide}`, { waitUntil: "domcontentloaded" });
  await page.waitForSelector("#reel-target", { timeout: 15000 });
  await page.evaluate(SETUP);
  await page.evaluate(({ w, h }) => { window.__stageW = w; window.__stageH = h; }, { w: STAGE_W, h: STAGE_H });
  await page.evaluate((st) => window.__setState(st), initialState);
  await page.waitForTimeout(350);
}

// Center the surface in frame, expanding to the STAGE ASPECT around the
// surface's center so the surface sits centered with margin on all sides and
// there is never a void. `fill` controls how much of the frame the surface's
// longer axis occupies (0.78 = 78%, leaving an even 11% margin each side).
const STAGE_AR = STAGE_W / STAGE_H;
async function frameSurface(page, fill = 0.78) {
  // Pin surface to the origin and measure its natural box as (0,0,w,h).
  const r = await page.evaluate(() => {
    const el = document.getElementById("reel-target");
    el.style.position = "fixed"; el.style.left = "0px"; el.style.top = "0px"; el.style.margin = "0"; el.style.transform = "none";
    const b = el.getBoundingClientRect();
    return { w: b.width, h: b.height };
  });
  // Frame a rect matching stage aspect, centered on the surface, at `fill`.
  let fw = r.w / fill, fh = fw / STAGE_AR;
  if (fh < r.h / fill) { fh = r.h / fill; fw = fh * STAGE_AR; }
  const cx = r.w / 2, cy = r.h / 2;
  const cam = await page.evaluate(([x, y, w, h]) => window.__setCam(x, y, w, h, 0.5, 0.5),
    [cx - fw / 2, cy - fh / 2, fw, fh]);
  return cam;
}

function dirFor(slide) { const d = path.join(FRAMES_DIR, slide); fs.mkdirSync(d, { recursive: true }); return d; }
async function shoot(page, dir, i) {
  // Apply the slow push-in for this frame (when armed) before capturing, so
  // the camera creeps in across the slide. The pushed cam is stored as
  // window.__cam so cursor/ring overlays stay aligned with the surface.
  if (PUSH.cam) {
    const factor = PUSH.nextFactor();
    await page.evaluate(([cam, f]) => { window.__applyCam(window.__pushCam(cam, f), 0, 1); }, [PUSH.cam, factor]);
  }
  await page.screenshot({ path: path.join(dir, `f${String(i).padStart(4, "0")}.png`), clip: { x: 0, y: 0, width: STAGE_W, height: STAGE_H } });
}

// intro: surface rises + fades in; then body(frameIndexStart) runs holds/action.
// `intro` plays the 0.45s rise+fade entrance. Only the FIRST slide (jobcard)
// should do this — the others are cross-dissolved into by film.sh, and playing
// their own fade-in under the dissolve causes a double-fade + vertical pop
// (the "jerk"). Dissolved-into slides start already framed at full opacity so
// the xfade blends settled card -> settled card.
async function renderSlide(page, slide, { initialState = {}, frameState, action, holdSec = 1.4, fill = 0.78, intro = true, pushSec = 5.5, pushAmount = 0.045 } = {}) {
  const dir = dirFor(slide);
  fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
  // If the slide's layout grows during the action (e.g. tracker steps expand
  // their descriptions as they advance), frame the camera against the TALLEST
  // layout (frameState) so nothing overflows, then reset to the start state.
  await openSlide(page, slide, frameState ?? initialState);
  const cam = await frameSurface(page, fill);
  if (frameState) { await page.evaluate((s) => window.__setState(s), initialState); await page.waitForTimeout(60); }
  let i = 0;
  // Intro frames drive the camera themselves (rise + fade), so keep the push
  // disarmed through the entrance.
  PUSH.disarm();
  if (intro) {
    // Intro rise + fade (0.55s). The vertical rise uses a gentle back-ease so
    // the card overshoots a touch past its resting spot and settles — a little
    // weight on the entrance. Opacity stays on a plain ease (no overshoot).
    const introN = Math.round(0.55 * FPS);
    for (let k = 0; k <= introN; k++) {
      const p = k / introN;
      const yEase = easeOutBack(p);      // can exceed 1 near the end (overshoot)
      const oEase = easeOut(p);
      await page.evaluate(([c, y, o]) => window.__applyCam(c, y, o), [cam, (1 - yEase) * 44, oEase]);
      await shoot(page, dir, i++);
    }
  }
  await page.evaluate(([c]) => window.__applyCam(c, 0, 1), [cam]);
  // Arm the slow push-in for the rest of the slide (action + hold). `pushSec`
  // is the span the ease runs over; it's fine if the real frame count differs
  // a little — the push just won't quite reach `pushAmount`, which is subtle
  // either way.
  PUSH.begin(cam, Math.round(pushSec * FPS), pushAmount);
  // slide-specific action (may add frames via the shoot callback)
  if (action) i = await action(page, dir, i, cam);
  // hold
  const holdN = Math.round(holdSec * FPS);
  for (let k = 0; k < holdN; k++) await shoot(page, dir, i++);
  PUSH.disarm();
  console.log(`  ${slide}: ${i} frames`);
  return i;
}

// ============================================================ slide actions
async function run() {
  const browser = await chromium.launch({ args: ["--force-device-scale-factor=" + SCALE, "--hide-scrollbars"] });
  const page = await browser.newPage({ viewport: { width: STAGE_W, height: STAGE_H }, deviceScaleFactor: SCALE });

  if (posterOnly) {
    await openSlide(page, "donut", { sweep: 1 });
    const cam = await frameSurface(page, 0.78);
    await page.evaluate(([c]) => window.__applyCam(c, 0, 1), [cam]);
    await page.waitForTimeout(200);
    await page.screenshot({ path: POSTER_PATH, clip: { x: 0, y: 0, width: STAGE_W, height: STAGE_H } });
    console.log("poster ->", POSTER_PATH);
    await browser.close(); return;
  }

  fs.rmSync(FRAMES_DIR, { recursive: true, force: true });
  fs.mkdirSync(FRAMES_DIR, { recursive: true });

  const want = (s) => !onlySlide || onlySlide === s;

  // --- 1 JOB CARD: cursor glides onto the card, triggers the card's own
  //     hover-reveal (real :hover), holds, then presses with a ring. --------
  if (want("jobcard")) await renderSlide(page, "jobcard", {
    initialState: { selected: false },
    holdSec: 0.6,
    action: async (page, dir, i) => {
      // target the card center in natural (pre-camera) app coords
      const r = await page.evaluate(() => window.__appCoords("#reel-target"));
      // cursor glides in from lower-right
      const from = { x: r.x + 180, y: r.y + 160 };
      let n = Math.round(0.6 * FPS);
      for (let k = 0; k <= n; k++) {
        const t = easeOut(k / n);
        await page.evaluate(([x, y]) => window.__cursor(x, y, true, false), [lerp(from.x, r.x, t), lerp(from.y, r.y, t)]);
        await shoot(page, dir, i++);
      }
      // trigger the REAL hover reveal: move the real pointer (CDP) to the
      // card's on-screen center so CSS :hover fires on .interactive. Clamp
      // into the viewport so the move always lands.
      const hov = await page.evaluate(() => {
        const el = document.querySelector("#reel-target [class*=interactive]") || document.getElementById("reel-target");
        const b = el.getBoundingClientRect();
        const cx = Math.max(4, Math.min(window.innerWidth - 4, b.x + b.width / 2));
        const cy = Math.max(4, Math.min(window.innerHeight - 4, b.y + b.height / 2));
        return { cx, cy };
      });
      await page.mouse.move(hov.cx, hov.cy);
      for (let k = 0; k < Math.round(0.7 * FPS); k++) await shoot(page, dir, i++);
      // press + ring (card becomes selected mid-press)
      const pn = Math.round(0.4 * FPS);
      for (let k = 0; k <= pn; k++) {
        const t = k / pn;
        await page.evaluate(([x, y, p]) => window.__cursor(x, y, true, p), [r.x, r.y, t < 0.5]);
        await page.evaluate(([x, y, t]) => window.__ring(x, y, Math.min(1, t * 1.4)), [r.x, r.y, t]);
        if (k === Math.round(pn * 0.5)) await page.evaluate(() => window.__setState({ selected: true }));
        await shoot(page, dir, i++);
      }
      await page.evaluate(([x, y]) => { window.__ring(x, y, 0); }, [r.x, r.y]);
      // keep the cursor resting on the card through the hold
      await page.evaluate(([x, y]) => window.__cursor(x, y, true, false), [r.x, r.y]);
      return i;
    },
  });

  // --- 2 JOB DETAIL PANEL: quick scroll through the job-detail sections,
  //     then cursor to the sticky footer and click "Submit candidate". ------
  if (want("panel")) await renderSlide(page, "panel", {
    holdSec: 0.9, fill: 0.82, intro: false,
    action: async (page, dir, i) => {
      // settle a beat
      for (let k = 0; k < Math.round(0.4 * FPS); k++) await shoot(page, dir, i++);
      // the scrollable body inside the drawer
      const maxScroll = await page.evaluate(() => {
        const sc = document.querySelector("#reel-target [class*=scroll]");
        return sc ? sc.scrollHeight - sc.clientHeight : 0;
      });
      const target = Math.min(maxScroll, 520);
      const sn = Math.round(0.9 * FPS);
      for (let k = 0; k <= sn; k++) {
        const y = easeInOut(k / sn) * target;
        await page.evaluate((v) => { const sc = document.querySelector("#reel-target [class*=scroll]"); if (sc) sc.scrollTop = v; }, y);
        await shoot(page, dir, i++);
      }
      for (let k = 0; k < Math.round(0.3 * FPS); k++) await shoot(page, dir, i++);
      // locate the footer "Submit candidate" button (natural coords)
      const r = await page.evaluate(() => {
        const btns = [...document.querySelectorAll("#reel-target button")].filter((b) => /submit candidate/i.test(b.textContent || ""));
        const el = btns[btns.length - 1] || [...document.querySelectorAll("#reel-target button")].pop();
        return window.__appCoords(el);
      });
      const from = { x: r.x - 220, y: r.y - 120 };
      let n = Math.round(0.5 * FPS);
      for (let k = 0; k <= n; k++) { const t = easeOut(k / n); await page.evaluate(([x, y]) => window.__cursor(x, y, true, false), [lerp(from.x, r.x, t), lerp(from.y, r.y, t)]); await shoot(page, dir, i++); }
      // press + ring
      n = Math.round(0.35 * FPS);
      for (let k = 0; k <= n; k++) { const t = k / n; await page.evaluate(([x, y, p]) => window.__cursor(x, y, true, p), [r.x, r.y, t < 0.5]); await page.evaluate(([x, y, t]) => window.__ring(x, y, Math.min(1, t * 1.4)), [r.x, r.y, t]); await shoot(page, dir, i++); }
      await page.evaluate(([x, y]) => window.__ring(x, y, 0), [r.x, r.y]);
      await page.evaluate(([x, y]) => window.__cursor(x, y, true, false), [r.x, r.y]);
      return i;
    },
  });

  // --- 3 SUBMIT (resume flow): drop a resume onto the Upload dropzone, quick
  //     scroll to the must-have requirements, check them all, then click the
  //     footer "Submit candidate". ------------------------------------------
  if (want("submit")) await renderSlide(page, "submit", {
    initialState: {}, holdSec: 0.8, fill: 0.82, intro: false,
    action: async (page, dir, i) => {
      const scrollTo = async (v) => page.evaluate((y) => { const sc = document.querySelector("#reel-target [class*=scroll]"); if (sc) sc.scrollTop = y; }, v);
      // settle
      for (let k = 0; k < Math.round(0.35 * FPS); k++) await shoot(page, dir, i++);

      // (a) glide cursor to the Upload resume dropzone, then "drop" a resume
      const drop = await page.evaluate(() => {
        const lbl = [...document.querySelectorAll("#reel-target label, #reel-target [class*=dropzone], #reel-target [class*=upload]")]
          .find((el) => /upload resume|drop it here/i.test(el.textContent || ""));
        return window.__appCoords(lbl || document.querySelector("#reel-target label"));
      });
      const from = { x: drop.x - 200, y: drop.y + 220 };
      let n = Math.round(0.55 * FPS);
      for (let k = 0; k <= n; k++) { const t = easeOut(k / n); await page.evaluate(([x, y]) => window.__cursor(x, y, true, false), [lerp(from.x, drop.x, t), lerp(from.y, drop.y, t)]); await shoot(page, dir, i++); }
      // ring pulse at the dropzone + set the file on the real input (fires onChange)
      for (let k = 0; k <= Math.round(0.3 * FPS); k++) { const t = k / Math.round(0.3 * FPS); await page.evaluate(([x, y, p]) => window.__cursor(x, y, true, p), [drop.x, drop.y, t < 0.5]); await page.evaluate(([x, y, t]) => window.__ring(x, y, Math.min(1, t * 1.3)), [drop.x, drop.y, t]); await shoot(page, dir, i++); }
      await page.setInputFiles("#reel-target input[type=file]", {
        name: "Rohan_Mehta_Resume.pdf", mimeType: "application/pdf", buffer: Buffer.from("Candidate resume on file"),
      }).catch(() => {});
      await page.evaluate(([x, y]) => { window.__ring(x, y, 0); window.__cursor(x, y, false, false); }, [drop.x, drop.y]);
      for (let k = 0; k < Math.round(0.5 * FPS); k++) await shoot(page, dir, i++);

      // (b) one single, slower scroll down to the must-have requirements
      //     section. The requirements are already checked by default, so there
      //     is no per-checkbox animation — we just reveal them verified.
      const reqTop = await page.evaluate(() => {
        const sec = document.querySelector("#reel-target #sc-sec-requirements");
        const sc = document.querySelector("#reel-target [class*=scroll]");
        if (!sec || !sc) return 0;
        // getBoundingClientRect returns SCREEN px (the surface is scaled by the
        // camera), but scrollTop is in UNSCALED content px. Convert the rect
        // delta back to content px by dividing out the camera scale.
        const s = (window.__cam && window.__cam.scale) || 1;
        return sc.scrollTop + (sec.getBoundingClientRect().top - sc.getBoundingClientRect().top) / s - 40;
      });
      // slower single scroll (1.6s) with the cursor parked out of the way
      await page.evaluate(() => window.__cursor(-100, -100, false, false));
      let sn = Math.round(1.6 * FPS);
      const startY = await page.evaluate(() => { const sc = document.querySelector("#reel-target [class*=scroll]"); return sc ? sc.scrollTop : 0; });
      for (let k = 0; k <= sn; k++) { await scrollTo(lerp(startY, reqTop, easeInOut(k / sn))); await shoot(page, dir, i++); }
      // hold a beat on the checked requirements
      for (let k = 0; k < Math.round(0.6 * FPS); k++) await shoot(page, dir, i++);

      // (c) move to the footer and click "Submit candidate"
      const sb = await page.evaluate(() => {
        const btns = [...document.querySelectorAll("#reel-target button")].filter((b) => /submit candidate/i.test(b.textContent || ""));
        return window.__appCoords(btns[btns.length - 1]);
      });
      const prev = { x: sb.x - 240, y: sb.y - 140 };
      n = Math.round(0.55 * FPS);
      for (let k = 0; k <= n; k++) { const t = easeOut(k / n); await page.evaluate(([x, y]) => window.__cursor(x, y, true, false), [lerp(prev.x, sb.x, t), lerp(prev.y, sb.y, t)]); await shoot(page, dir, i++); }
      n = Math.round(0.35 * FPS);
      for (let k = 0; k <= n; k++) { const t = k / n; await page.evaluate(([x, y, p]) => window.__cursor(x, y, true, p), [sb.x, sb.y, t < 0.5]); await page.evaluate(([x, y, t]) => window.__ring(x, y, Math.min(1, t * 1.4)), [sb.x, sb.y, t]); await shoot(page, dir, i++); }
      await page.evaluate(([x, y]) => { window.__ring(x, y, 0); window.__cursor(x, y, true, false); }, [sb.x, sb.y]);
      return i;
    },
  });

  // --- 4 MILESTONE: the full journey walks Submitted (1) -> Joined (6) at a
  //     fast ~0.25s/step, then a longer hold on Joined with confetti. -------
  if (want("milestone")) await renderSlide(page, "milestone", {
    initialState: { advance: 1, confetti: 0, revealRows: 0 }, frameState: { advance: 6, confetti: 0, revealRows: 1 }, holdSec: 1.2, fill: 0.82, intro: false,
    action: async (page, dir, i) => {
      // Staggered row reveal: the header/title and each timeline stage fade +
      // lift into place in a cascade as the slide opens (0.75s). The push-in is
      // already running, so this reveal rides on top of the slow zoom.
      const rn = Math.round(0.75 * FPS);
      for (let k = 0; k <= rn; k++) {
        await page.evaluate((v) => window.__setState({ revealRows: v }), k / rn);
        await shoot(page, dir, i++);
      }
      await page.evaluate(() => window.__setState({ revealRows: 1 }));
      // settle on Submitted
      for (let k = 0; k < Math.round(0.3 * FPS); k++) await shoot(page, dir, i++);
      // fast walk-up: 2 -> 6, ~0.25s per step
      const stepN = Math.round(0.25 * FPS);
      for (let step = 2; step <= 6; step++) {
        await page.evaluate((a) => window.__setState({ advance: a }), step);
        for (let k = 0; k < stepN; k++) await shoot(page, dir, i++);
      }
      // longer hold on Joined, then confetti across ~1.8s
      for (let k = 0; k < Math.round(0.35 * FPS); k++) await shoot(page, dir, i++);
      const cn = Math.round(1.8 * FPS);
      for (let k = 0; k <= cn; k++) {
        await page.evaluate((p) => window.__setState({ confetti: p }), k / cn);
        await shoot(page, dir, i++);
      }
      await page.evaluate(() => window.__setState({ confetti: 0 }));
      return i;
    },
  });

  // --- 5 DONUT: ring reveals with the overview earnings-card sweep — the arc
  //     starts at the top (12 o'clock) and fills clockwise to a full ring over
  //     ~1.2s, then holds. No confetti. ------------------------------------
  if (want("donut")) await renderSlide(page, "donut", {
    initialState: { sweep: 0 }, holdSec: 2.0, fill: 0.82, intro: false,
    action: async (page, dir, i) => {
      const n = Math.round(1.2 * FPS);
      for (let k = 0; k <= n; k++) {
        const sweep = easeInOut(k / n);
        await page.evaluate((sw) => window.__setState({ sweep: sw }), sweep);
        await shoot(page, dir, i++);
      }
      await page.evaluate(() => window.__setState({ sweep: 1 }));
      return i;
    },
  });

  console.log("done.");
  await browser.close();
}

run().catch((e) => { console.error(e); process.exit(1); });
