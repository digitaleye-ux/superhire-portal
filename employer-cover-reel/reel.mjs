/**
 * SuperHire Employer Portal cover reel — isolated real-component montage.
 *
 * Sibling of cover-reel/reel.mjs (the recruiter reel). Each slide isolates
 * ONE real Bolt/employer component (rendered at ?ereel=<slide>) floating on a
 * shared mesh-ocean ground. Nothing is redrawn: every component is production
 * code fed real store data and driven through real DOM interactions.
 *
 * Output: per-slide 3240x2040 PNG frames under employer-cover-reel/frames/<slide>/.
 *
 * Usage:
 *   node employer-cover-reel/reel.mjs --only=post-drawer   # render one slide
 *   node employer-cover-reel/reel.mjs                      # render all slides
 */
import { chromium } from "playwright";
import { fileURLToPath } from "node:url";
import path from "node:path";
import fs from "node:fs";

const BASE = "http://localhost:4599";
const HERE = path.dirname(fileURLToPath(import.meta.url));
const FRAMES_DIR = path.join(HERE, "frames");

const STAGE_W = 1080;
const STAGE_H = 680;
const SCALE = 3;
const FPS = 60;

const onlyArg = process.argv.find((a) => a.startsWith("--only="));
const onlySlide = onlyArg ? onlyArg.split("=")[1] : null;
const bgArg = process.argv.find((a) => a.startsWith("--bg="));
const BG = bgArg ? bgArg.split("=")[1] : "mesh-forest";

const easeOut = (t) => 1 - Math.pow(1 - t, 3);
const easeInOut = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
const lerp = (a, b, t) => a + (b - a) * t;
const easeOutBack = (t, s = 1.2) => 1 + (s + 1) * Math.pow(t - 1, 3) + s * Math.pow(t - 1, 2);

// ---- slow camera push-in (Ken Burns) --------------------------------------
const PUSH = {
  cam: null,
  frame: 0,
  total: 1,
  amount: 0,
  start: 0,
  begin(cam, total, amount = 0.045, start = 0) {
    this.cam = cam;
    this.frame = 0;
    this.total = Math.max(1, total);
    this.amount = amount;
    this.start = start;
  },
  disarm() {
    this.cam = null;
  },
  nextFactor() {
    if (!this.cam) return 1;
    const t = easeInOut(Math.min(1, this.frame / this.total));
    this.frame += 1;
    return 1 + this.start + this.amount * t;
  },
};

// ---- injected camera + cursor helpers -------------------------------------
const SETUP = () => {
  if (!document.getElementById("reel-cam")) {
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

    const m = document.createElement("meta");
    m.id = "reel-cam";
    document.head.appendChild(m);
  }

  window.__stageW = window.__stageW || 1080;
  window.__stageH = window.__stageH || 680;

  window.__setCam = (x, y, w, h, ay = 0.5, ax = 0.5) => {
    const AR = window.__stageW / window.__stageH;
    const r = w / h;
    let fw = w, fh = h, fx = x, fy = y;
    if (r < AR) { fw = h * AR; fx = x - (fw - w) * ax; }
    else { fh = w / AR; fy = y - (fh - h) * ay; }
    const scale = window.__stageW / fw;
    return { x: fx, y: fy, scale, tx: -fx * scale, ty: -fy * scale };
  };

  window.__pushCam = (cam, factor = 1) => {
    if (factor === 1) return cam;
    const cx = window.__stageW / 2, cy = window.__stageH / 2;
    return {
      x: cam.x,
      y: cam.y,
      scale: cam.scale * factor,
      tx: factor * cam.tx + cx * (1 - factor),
      ty: factor * cam.ty + cy * (1 - factor),
    };
  };

  window.__applyCam = (cam, introY = 0, opacity = 1) => {
    window.__cam = cam;
    const surf = document.getElementById("reel-target");
    if (surf) {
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
    const sx = appX * c.scale + c.tx;
    const sy = appY * c.scale + c.ty;
    cur.style.transform = `translate(${sx}px,${sy}px) scale(${pressed ? 0.8 : 1})`;
    cur.style.opacity = visible ? "1" : "0";
  };

  window.__ring = (appX, appY, t) => {
    const c = window.__cam || { tx: 0, ty: 0, scale: 1 };
    const ring = document.getElementById("reel-ring");
    ring.style.left = `${appX * c.scale + c.tx}px`;
    ring.style.top = `${appY * c.scale + c.ty}px`;
    ring.style.transform = `scale(${0.3 + t * 1.1})`;
    ring.style.opacity = t <= 0 ? "0" : String((1 - t) * 0.9);
  };

  window.__setState = (st) => {
    window.__reelState = { ...(window.__reelState || {}), ...st };
    window.__reelRender && window.__reelRender();
  };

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

async function openSlide(page, slide, initialState = {}, waitSelector = "#reel-target") {
  await page.goto(`${BASE}/?ereel=${slide}&bg=${BG}`, { waitUntil: "domcontentloaded" });
  await page.waitForSelector(waitSelector, { timeout: 15000 });
  await page.evaluate(SETUP);
  await page.evaluate(({ w, h }) => {
    window.__stageW = w;
    window.__stageH = h;
  }, { w: STAGE_W, h: STAGE_H });
  await page.evaluate((st) => window.__setState(st), initialState);
  await page.waitForTimeout(350);
}

const STAGE_AR = STAGE_W / STAGE_H;
async function frameSurface(page, fill = 0.78) {
  const r = await page.evaluate(() => {
    const el = document.getElementById("reel-target");
    el.style.position = "fixed";
    el.style.left = "0px";
    el.style.top = "0px";
    el.style.margin = "0";
    el.style.transform = "none";
    const b = el.getBoundingClientRect();
    return { w: b.width, h: b.height };
  });
  let fw = r.w / fill, fh = fw / STAGE_AR;
  if (fh < r.h / fill) { fh = r.h / fill; fw = fh * STAGE_AR; }
  const cx = r.w / 2, cy = r.h / 2;
  return page.evaluate(
    ([x, y, w, h]) => window.__setCam(x, y, w, h, 0.5, 0.5),
    [cx - fw / 2, cy - fh / 2, fw, fh]
  );
}

function dirFor(slide) {
  const d = path.join(FRAMES_DIR, slide);
  fs.mkdirSync(d, { recursive: true });
  return d;
}

async function shoot(page, dir, i) {
  if (PUSH.cam) {
    const factor = PUSH.nextFactor();
    await page.evaluate(
      ([cam, f]) => window.__applyCam(window.__pushCam(cam, f), 0, 1),
      [PUSH.cam, factor]
    );
  }
  await page.screenshot({
    path: path.join(dir, `f${String(i).padStart(4, "0")}.png`),
    clip: { x: 0, y: 0, width: STAGE_W, height: STAGE_H },
  });
}

async function renderSlide(
  page,
  slide,
  { initialState = {}, action, holdSec = 1.0, fill = 0.78, intro = false, pushSec = 5.0, pushAmount = 0.045, pushStart = 0 } = {}
) {
  const dir = dirFor(slide);
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });

  await openSlide(page, slide, initialState);
  const cam = await frameSurface(page, fill);
  let i = 0;

  PUSH.disarm();
  if (intro) {
    const introN = Math.round(0.55 * FPS);
    for (let k = 0; k <= introN; k++) {
      const p = k / introN;
      const yEase = easeOutBack(p);
      const oEase = easeOut(p);
      await page.evaluate(([c, y, o]) => window.__applyCam(c, y, o), [cam, (1 - yEase) * 44, oEase]);
      await shoot(page, dir, i++);
    }
  }
  await page.evaluate(([c]) => window.__applyCam(c, 0, 1), [cam]);
  PUSH.begin(cam, Math.round(pushSec * FPS), pushAmount, pushStart);
  if (action) i = await action(page, dir, i, cam);
  const holdN = Math.round(holdSec * FPS);
  for (let k = 0; k < holdN; k++) await shoot(page, dir, i++);
  PUSH.disarm();
  console.log(`  ${slide}: ${i} frames`);
  return i;
}

// React-safe native input setter so controlled inputs update cleanly.
async function setInputValue(page, selector, value) {
  await page.evaluate(([sel, val]) => {
    const el = document.querySelector(sel);
    if (!el) return;
    const proto = el.tagName === "TEXTAREA" ? window.HTMLTextAreaElement.prototype : window.HTMLInputElement.prototype;
    const setter = Object.getOwnPropertyDescriptor(proto, "value").set;
    setter.call(el, val);
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
  }, [selector, value]);
}

// Animate typing into a controlled input/textarea across `frames` frames.
async function typeAnimated(page, dir, i, selector, text, framesPerChunk = 1, charsPerFrame = 2) {
  for (let c = charsPerFrame; c <= text.length; c += charsPerFrame) {
    await setInputValue(page, selector, text.slice(0, c));
    for (let f = 0; f < framesPerChunk; f++) await shoot(page, dir, i++);
  }
  await setInputValue(page, selector, text);
  await shoot(page, dir, i++);
  return i;
}

// Open a Bolt Dropdown inside PostJobDrawer by its aria/label text and pick an option.
async function pickDropdown(page, dir, i, triggerLabel, optionText) {
  const clicked = await page.evaluate((lbl) => {
    const triggers = [...document.querySelectorAll("#reel-target button[aria-haspopup='listbox']")];
    const btn = triggers.find((b) => (b.getAttribute("aria-label") || "").toLowerCase().includes(lbl.toLowerCase()));
    if (!btn) return false;
    btn.click();
    return true;
  }, triggerLabel);
  if (!clicked) return i;
  for (let k = 0; k < 2; k++) await shoot(page, dir, i++);
  await page.evaluate((opt) => {
    const opts = [...document.querySelectorAll("[role='option'], [role='listbox'] button, [role='listbox'] li")];
    const target = opts.find((el) => (el.textContent || "").toLowerCase().includes(opt.toLowerCase()));
    if (target) target.click();
  }, optionText);
  for (let k = 0; k < 2; k++) await shoot(page, dir, i++);
  return i;
}

// Smoothly scroll the drawer body to a target Y in content px.
async function scrollDrawer(page, dir, i, targetY, durationSec = 0.55) {
  const startY = await page.evaluate(() => {
    const sc = document.querySelector("#reel-target [class*=drawerBody], #reel-target [class*=body]");
    return sc ? sc.scrollTop : 0;
  });
  const n = Math.max(1, Math.round(durationSec * FPS));
  for (let k = 0; k <= n; k++) {
    const y = lerp(startY, targetY, easeInOut(k / n));
    await page.evaluate((v) => {
      const sc = document.querySelector("#reel-target [class*=drawerBody], #reel-target [class*=body]");
      if (sc) sc.scrollTop = v;
    }, y);
    await shoot(page, dir, i++);
  }
  return i;
}

async function scrollElementToTop(page, dir, i, finderFn, offset = 24, durationSec = 0.55) {
  const targetY = await page.evaluate(([fnStr, off]) => {
    const sc = document.querySelector("#reel-target [class*=drawerBody], #reel-target [class*=body], #reel-target [class*=scroll]");
    const el = new Function("return " + fnStr)();
    if (!sc || !el) return 0;
    const s = (window.__cam && window.__cam.scale) || 1;
    return Math.max(0, sc.scrollTop + (el.getBoundingClientRect().top - sc.getBoundingClientRect().top) / s - off);
  }, [finderFn, offset]);
  return scrollDrawer(page, dir, i, targetY, durationSec);
}

// ============================================================ slide actions
async function run() {
  const browser = await chromium.launch({
    args: ["--force-device-scale-factor=" + SCALE, "--hide-scrollbars"],
  });
  const page = await browser.newPage({
    viewport: { width: STAGE_W, height: STAGE_H },
    deviceScaleFactor: SCALE,
  });

  if (!onlySlide) {
    fs.rmSync(FRAMES_DIR, { recursive: true, force: true });
    fs.mkdirSync(FRAMES_DIR, { recursive: true });
  }
  const want = (s) => !onlySlide || onlySlide === s;

  // --- 1 POST A ROLE CTA: lone primary button centered, cursor hovers + clicks
  if (want("post-cta")) {
    await renderSlide(page, "post-cta", {
      fill: 0.28,
      intro: true,
      holdSec: 0.45,
      pushSec: 2.8,
      action: async (page, dir, i) => {
        const r = await page.evaluate(() => window.__appCoords("#reel-target button"));
        const from = { x: r.x + 150, y: r.y + 110 };
        const glideN = Math.round(0.55 * FPS);
        for (let k = 0; k <= glideN; k++) {
          const t = easeOut(k / glideN);
          await page.evaluate(
            ([x, y]) => window.__cursor(x, y, true, false),
            [lerp(from.x, r.x, t), lerp(from.y, r.y, t)]
          );
          await shoot(page, dir, i++);
        }
        // Trigger real hover state on the button
        const hov = await page.evaluate(() => {
          const b = document.querySelector("#reel-target button").getBoundingClientRect();
          return { cx: b.x + b.width / 2, cy: b.y + b.height / 2 };
        });
        await page.mouse.move(hov.cx, hov.cy);
        for (let k = 0; k < Math.round(0.45 * FPS); k++) await shoot(page, dir, i++);
        // Press + ring
        const pn = Math.round(0.38 * FPS);
        for (let k = 0; k <= pn; k++) {
          const t = k / pn;
          await page.evaluate(([x, y, p]) => window.__cursor(x, y, true, p), [r.x, r.y, t < 0.5]);
          await page.evaluate(([x, y, t]) => window.__ring(x, y, Math.min(1, t * 1.4)), [r.x, r.y, t]);
          await shoot(page, dir, i++);
        }
        await page.evaluate(([x, y]) => {
          window.__ring(x, y, 0);
          window.__cursor(x, y, true, false);
        }, [r.x, r.y]);
        return i;
      },
    });
  }

  // --- 2 POST JOB DRAWER: brief settle delay, then fast full-form fill + Priority ON
  if (want("post-drawer")) {
    await renderSlide(page, "post-drawer", {
      fill: 0.84,
      intro: false,
      holdSec: 0.4,
      pushSec: 7.0,
      pushAmount: 0.035,
      action: async (page, dir, i) => {
        // Give a clear beat after clicking "Post a role" before typing starts.
        for (let k = 0; k < Math.round(0.85 * FPS); k++) await shoot(page, dir, i++);

        // Role title
        i = await typeAnimated(page, dir, i, "#job-role-title", "Senior Frontend Engineer", 1, 5);
        // Dropdowns: Employment type, Work mode, Experience, Notice period
        i = await pickDropdown(page, dir, i, "Employment type", "Full-time");
        i = await pickDropdown(page, dir, i, "Work mode", "On-site");
        i = await pickDropdown(page, dir, i, "Experience", "5–8 yrs");
        i = await pickDropdown(page, dir, i, "Notice period", "Immediate");
        // Locations, Openings, Min/Max CTC
        i = await typeAnimated(page, dir, i, "#job-locations", "Bengaluru", 1, 5);
        i = await typeAnimated(page, dir, i, "#job-openings", "3", 1, 1);
        i = await typeAnimated(page, dir, i, "#job-pkg-min", "32", 1, 2);
        i = await typeAnimated(page, dir, i, "#job-pkg-max", "48", 1, 2);

        // Ownership dropdowns (scroll slightly to reveal Hiring team / Team admin)
        i = await scrollElementToTop(
          page,
          dir,
          i,
          `[...document.querySelectorAll('#reel-target [class*=fieldLabel]')].find(el => /hiring team/i.test(el.textContent || ''))`,
          80,
          0.32
        );
        i = await pickDropdown(page, dir, i, "Hiring team", "Core Web & Frontend");
        i = await pickDropdown(page, dir, i, "Select team admin", "Meera Krishnan");

        // Commission model & Priority toggle
        i = await scrollElementToTop(
          page,
          dir,
          i,
          `[...document.querySelectorAll('#reel-target h3')].find(el => /commission model/i.test(el.textContent || ''))`,
          28,
          0.34
        );
        // Move cursor directly to the "Mark as Priority role" switch and flip it ON.
        const swCoords = await page.evaluate(() =>
          window.__appCoords("#reel-target button[role='switch'][aria-label='Mark as Priority role']")
        );
        if (swCoords) {
          const fromSw = { x: swCoords.x - 140, y: swCoords.y + 60 };
          const gn = Math.round(0.32 * FPS);
          for (let k = 0; k <= gn; k++) {
            const t = easeOut(k / gn);
            await page.evaluate(
              ([x, y]) => window.__cursor(x, y, true, false),
              [lerp(fromSw.x, swCoords.x, t), lerp(fromSw.y, swCoords.y, t)]
            );
            await shoot(page, dir, i++);
          }
          const pn = Math.round(0.26 * FPS);
          for (let k = 0; k <= pn; k++) {
            const t = k / pn;
            await page.evaluate(([x, y, p]) => window.__cursor(x, y, true, p), [swCoords.x, swCoords.y, t < 0.5]);
            await page.evaluate(([x, y, t]) => window.__ring(x, y, Math.min(1, t * 1.4)), [swCoords.x, swCoords.y, t]);
            if (k === Math.round(pn * 0.45)) {
              await page.evaluate(() => {
                const sw = document.querySelector("#reel-target button[role='switch'][aria-label='Mark as Priority role']");
                if (sw && sw.getAttribute("aria-checked") !== "true") sw.click();
              });
            }
            await shoot(page, dir, i++);
          }
          await page.evaluate(() => {
            window.__ring(0, 0, 0);
            window.__cursor(-100, -100, false, false);
          });
        }
        for (let k = 0; k < Math.round(0.32 * FPS); k++) await shoot(page, dir, i++);

        // Must-have requirements
        i = await scrollElementToTop(
          page,
          dir,
          i,
          `[...document.querySelectorAll('#reel-target h3')].find(el => /must have/i.test(el.textContent || ''))`,
          28,
          0.34
        );
        const mustHaves = [
          "5+ years of frontend engineering experience",
          "Production experience with React and TypeScript",
          "Notice period of 30 days or less",
        ];
        for (const mh of mustHaves) {
          i = await typeAnimated(page, dir, i, "#job-must-have-input", mh, 1, 10);
          await page.evaluate(() => {
            const el = document.querySelector("#job-must-have-input");
            if (el) el.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
          });
          for (let k = 0; k < 2; k++) await shoot(page, dir, i++);
        }

        // Job description & skills
        i = await scrollElementToTop(
          page,
          dir,
          i,
          `[...document.querySelectorAll('#reel-target h3')].find(el => /job description/i.test(el.textContent || ''))`,
          28,
          0.36
        );
        i = await typeAnimated(
          page,
          dir,
          i,
          "#job-about",
          "Own and ship high-craft web surfaces used at scale by billions of people.",
          1,
          12
        );
        i = await typeAnimated(
          page,
          dir,
          i,
          "#job-resp",
          "Architect reusable React & TypeScript modules\nPartner with design on interaction craft",
          1,
          14
        );
        // Scroll to bottom to show remaining JD fields & skills
        const maxY = await page.evaluate(() => {
          const sc = document.querySelector("#reel-target [class*=drawerBody], #reel-target [class*=body]");
          return sc ? sc.scrollHeight - sc.clientHeight : 0;
        });
        i = await scrollDrawer(page, dir, i, maxY, 0.36);
        i = await typeAnimated(page, dir, i, "#job-reqs", "5+ years React, TypeScript & modern CSS", 1, 10);
        i = await typeAnimated(page, dir, i, "#job-nice", "Design systems or Web Vitals tuning", 1, 10);
        i = await typeAnimated(page, dir, i, "#job-comp-benefits", "Health cover, equity & learning budget", 1, 10);

        for (const skill of ["React", "TypeScript", "System Design"]) {
          await setInputValue(page, "#job-skill-input", skill);
          await shoot(page, dir, i++);
          await page.evaluate(() => {
            const el = document.querySelector("#job-skill-input");
            if (el) el.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
          });
          for (let k = 0; k < 2; k++) await shoot(page, dir, i++);
        }

        // Move cursor to "Publish role" button and click
        const btn = await page.evaluate(() => {
          const btns = [...document.querySelectorAll("#reel-target button")].filter((b) =>
            /publish role/i.test(b.textContent || "")
          );
          return window.__appCoords(btns[btns.length - 1]);
        });
        const from = { x: btn.x - 170, y: btn.y - 100 };
        const gn = Math.round(0.36 * FPS);
        for (let k = 0; k <= gn; k++) {
          const t = easeOut(k / gn);
          await page.evaluate(
            ([x, y]) => window.__cursor(x, y, true, false),
            [lerp(from.x, btn.x, t), lerp(from.y, btn.y, t)]
          );
          await shoot(page, dir, i++);
        }
        const pn = Math.round(0.3 * FPS);
        for (let k = 0; k <= pn; k++) {
          const t = k / pn;
          await page.evaluate(([x, y, p]) => window.__cursor(x, y, true, p), [btn.x, btn.y, t < 0.5]);
          await page.evaluate(([x, y, t]) => window.__ring(x, y, Math.min(1, t * 1.4)), [btn.x, btn.y, t]);
          await shoot(page, dir, i++);
        }
        await page.evaluate(([x, y]) => {
          window.__ring(x, y, 0);
          window.__cursor(x, y, true, false);
        }, [btn.x, btn.y]);
        return i;
      },
    });
  }

  // --- 3 POSTED TOAST: real Bolt success toast pushing up from bottom -------
  if (want("posted-toast")) {
    const dir = dirFor("posted-toast");
    fs.rmSync(dir, { recursive: true, force: true });
    fs.mkdirSync(dir, { recursive: true });
    await openSlide(page, "posted-toast", {}, "#reel-toast-stage [data-sonner-toast]");
    await page.waitForTimeout(150);

    let i = 0;
    const total = Math.round(2.4 * FPS);
    for (let k = 0; k < total; k++) {
      const p = k / total;
      const enter = Math.min(1, k / Math.round(0.55 * FPS));
      // Push up from well below center into resting position with gentle overshoot.
      const yOff = (1 - easeOutBack(enter, 0.9)) * 260;
      const opacity = easeOut(Math.min(1, enter * 1.4));
      const scale = 1.55 * (1 + 0.045 * easeInOut(p));
      await page.evaluate(([y, o, sc]) => {
        const el = document.getElementById("reel-toast-stage");
        if (el) {
          el.style.setProperty("--reel-toast-y", `${y.toFixed(2)}px`);
          el.style.setProperty("--reel-toast-o", o.toFixed(3));
          el.style.setProperty("--reel-toast-scale", sc.toFixed(4));
        }
      }, [yOff, opacity, scale]);
      await shoot(page, dir, i++);
    }
    console.log(`  posted-toast: ${i} frames`);
  }

  // --- 4 JOB CARD: real EmployerJobCard, cursor glides -> hover -> click ----
  if (want("jobcard")) {
    await renderSlide(page, "jobcard", {
      fill: 0.56,
      intro: false,
      holdSec: 0.55,
      pushSec: 3.0,
      action: async (page, dir, i) => {
        const r = await page.evaluate(() => window.__appCoords("#reel-target"));
        const from = { x: r.x + 170, y: r.y + 130 };
        const n = Math.round(0.55 * FPS);
        for (let k = 0; k <= n; k++) {
          const t = easeOut(k / n);
          await page.evaluate(
            ([x, y]) => window.__cursor(x, y, true, false),
            [lerp(from.x, r.x, t), lerp(from.y, r.y, t)]
          );
          await shoot(page, dir, i++);
        }
        // Trigger real CSS :hover on the card
        const hov = await page.evaluate(() => {
          const b = document.getElementById("reel-target").getBoundingClientRect();
          return { cx: b.x + b.width / 2, cy: b.y + b.height / 2 };
        });
        await page.mouse.move(hov.cx, hov.cy);
        for (let k = 0; k < Math.round(0.65 * FPS); k++) await shoot(page, dir, i++);
        // Press + ring
        const pn = Math.round(0.38 * FPS);
        for (let k = 0; k <= pn; k++) {
          const t = k / pn;
          await page.evaluate(([x, y, p]) => window.__cursor(x, y, true, p), [r.x, r.y, t < 0.5]);
          await page.evaluate(([x, y, t]) => window.__ring(x, y, Math.min(1, t * 1.4)), [r.x, r.y, t]);
          await shoot(page, dir, i++);
        }
        await page.evaluate(([x, y]) => {
          window.__ring(x, y, 0);
          window.__cursor(x, y, true, false);
        }, [r.x, r.y]);
        return i;
      },
    });
  }

  // --- 5 JOB DETAIL: pipeline snapshot -> add Reviewer via "+ Add" -> scroll -> View candidates
  if (want("jobdetail")) {
    await renderSlide(page, "jobdetail", {
      fill: 0.84,
      intro: false,
      holdSec: 0.65,
      pushSec: 5.5,
      action: async (page, dir, i) => {
        for (let k = 0; k < Math.round(0.45 * FPS); k++) await shoot(page, dir, i++);

        // Locate the Reviewers "+ Add" chip button
        const addBtn = await page.evaluate(() => {
          const rows = [...document.querySelectorAll("#reel-target div")];
          const revRow = rows.find((el) => {
            const first = el.firstElementChild;
            return first && /^reviewers$/i.test((first.textContent || "").trim()) && el.querySelector("button[aria-haspopup='menu']");
          });
          const btn = revRow ? revRow.querySelector("button[aria-haspopup='menu']") : null;
          return btn ? window.__appCoords(btn) : null;
        });

        let lastPos = { x: 240, y: 200 };
        if (addBtn) {
          const from = { x: addBtn.x + 140, y: addBtn.y + 80 };
          const gn = Math.round(0.45 * FPS);
          for (let k = 0; k <= gn; k++) {
            const t = easeOut(k / gn);
            await page.evaluate(
              ([x, y]) => window.__cursor(x, y, true, false),
              [lerp(from.x, addBtn.x, t), lerp(from.y, addBtn.y, t)]
            );
            await shoot(page, dir, i++);
          }
          // Click "+ Add" to open the ActionMenu popover
          const pn = Math.round(0.28 * FPS);
          for (let k = 0; k <= pn; k++) {
            const t = k / pn;
            await page.evaluate(([x, y, p]) => window.__cursor(x, y, true, p), [addBtn.x, addBtn.y, t < 0.5]);
            await page.evaluate(([x, y, t]) => window.__ring(x, y, Math.min(1, t * 1.4)), [addBtn.x, addBtn.y, t]);
            if (k === Math.round(pn * 0.5)) {
              await page.evaluate(() => {
                const rows = [...document.querySelectorAll("#reel-target div")];
                const revRow = rows.find((el) => {
                  const first = el.firstElementChild;
                  return first && /^reviewers$/i.test((first.textContent || "").trim()) && el.querySelector("button[aria-haspopup='menu']");
                });
                const btn = revRow ? revRow.querySelector("button[aria-haspopup='menu']") : null;
                if (btn) btn.click();
              });
            }
            await shoot(page, dir, i++);
          }
          await page.evaluate(() => window.__ring(0, 0, 0));
          for (let k = 0; k < Math.round(0.32 * FPS); k++) await shoot(page, dir, i++);

          // Click "Kabir Sharma" inside the reviewer ActionMenu
          const optCoords = await page.evaluate(() => {
            const items = [...document.querySelectorAll("[role='menuitem'], [role='menu'] button")];
            const el = items.find((b) => /kabir/i.test(b.textContent || "")) || items[0];
            return el ? window.__appCoords(el) : null;
          });
          if (optCoords) {
            const mn = Math.round(0.35 * FPS);
            for (let k = 0; k <= mn; k++) {
              const t = easeOut(k / mn);
              await page.evaluate(
                ([x, y]) => window.__cursor(x, y, true, false),
                [lerp(addBtn.x, optCoords.x, t), lerp(addBtn.y, optCoords.y, t)]
              );
              await shoot(page, dir, i++);
            }
            const cn = Math.round(0.28 * FPS);
            for (let k = 0; k <= cn; k++) {
              const t = k / cn;
              await page.evaluate(([x, y, p]) => window.__cursor(x, y, true, p), [optCoords.x, optCoords.y, t < 0.5]);
              await page.evaluate(([x, y, t]) => window.__ring(x, y, Math.min(1, t * 1.4)), [optCoords.x, optCoords.y, t]);
              if (k === Math.round(cn * 0.5)) {
                await page.evaluate(() => {
                  const items = [...document.querySelectorAll("[role='menuitem'], [role='menu'] button")];
                  const el = items.find((b) => /kabir/i.test(b.textContent || "")) || items[0];
                  if (el) el.click();
                });
              }
              await shoot(page, dir, i++);
            }
            await page.evaluate(() => window.__ring(0, 0, 0));
            lastPos = optCoords;
          }
          // Hold so the newly added reviewer chip reads clearly
          for (let k = 0; k < Math.round(0.45 * FPS); k++) await shoot(page, dir, i++);
        }

        // Scroll through the must-haves & JD
        await page.evaluate(() => window.__cursor(-100, -100, false, false));
        const maxScroll = await page.evaluate(() => {
          const sc = document.querySelector("#reel-target [class*=body], #reel-target [class*=scroll]");
          return sc ? sc.scrollHeight - sc.clientHeight : 0;
        });
        i = await scrollDrawer(page, dir, i, Math.min(maxScroll, 380), 0.78);
        for (let k = 0; k < Math.round(0.25 * FPS); k++) await shoot(page, dir, i++);

        // Move cursor to "View candidates" button and click
        const r = await page.evaluate(() => {
          const btns = [...document.querySelectorAll("#reel-target button")].filter((b) =>
            /view candidates/i.test(b.textContent || "")
          );
          return window.__appCoords(btns[btns.length - 1]);
        });
        const from = { x: r.x - 190, y: r.y - 120 };
        const n = Math.round(0.48 * FPS);
        for (let k = 0; k <= n; k++) {
          const t = easeOut(k / n);
          await page.evaluate(
            ([x, y]) => window.__cursor(x, y, true, false),
            [lerp(from.x, r.x, t), lerp(from.y, r.y, t)]
          );
          await shoot(page, dir, i++);
        }
        const pn = Math.round(0.32 * FPS);
        for (let k = 0; k <= pn; k++) {
          const t = k / pn;
          await page.evaluate(([x, y, p]) => window.__cursor(x, y, true, p), [r.x, r.y, t < 0.5]);
          await page.evaluate(([x, y, t]) => window.__ring(x, y, Math.min(1, t * 1.4)), [r.x, r.y, t]);
          await shoot(page, dir, i++);
        }
        await page.evaluate(([x, y]) => {
          window.__ring(x, y, 0);
          window.__cursor(x, y, true, false);
        }, [r.x, r.y]);
        return i;
      },
    });
  }

  // --- 6 SCREENING: quick scroll of candidate profile -> click "Shortlist candidate"
  //     Continues smoothly into milestone: ends at exact 1.022x zoom.
  if (want("screening")) {
    await renderSlide(page, "screening", {
      fill: 0.84,
      intro: false,
      holdSec: 0.6,
      pushSec: 3.3,
      pushStart: 0,
      pushAmount: 0.022,
      action: async (page, dir, i) => {
        // Brief beat on the SuperHire vetting block
        for (let k = 0; k < Math.round(0.55 * FPS); k++) await shoot(page, dir, i++);
        // Quick smooth scroll down the candidate profile (vetting -> links -> resume -> experience)
        const scrollInfo = await page.evaluate(() => {
          const sc = document.querySelector("#reel-target [class*=tocScrollArea]") ||
            [...document.querySelectorAll("#reel-target div")].find((el) => el.scrollHeight > el.clientHeight + 20 && getComputedStyle(el).overflowY !== "visible");
          return sc ? { max: sc.scrollHeight - sc.clientHeight, cls: sc.className } : { max: 0, cls: "" };
        });
        console.log("  screening scrollInfo:", scrollInfo);
        if (scrollInfo.max > 40) {
          const targetY = Math.min(scrollInfo.max, 920);
          const sn = Math.round(1.1 * FPS);
          for (let k = 0; k <= sn; k++) {
            const y = easeInOut(k / sn) * targetY;
            await page.evaluate((v) => {
              const sc = document.querySelector("#reel-target [class*=tocScrollArea]") ||
                [...document.querySelectorAll("#reel-target div")].find((el) => el.scrollHeight > el.clientHeight + 20 && getComputedStyle(el).overflowY !== "visible");
              if (sc) sc.scrollTop = v;
            }, y);
            await shoot(page, dir, i++);
          }
        }
        for (let k = 0; k < Math.round(0.32 * FPS); k++) await shoot(page, dir, i++);
        // Move cursor to "Shortlist candidate" in StageCompactBar and click
        const r = await page.evaluate(() => {
          const btns = [...document.querySelectorAll("#reel-target button")].filter((b) =>
            /shortlist candidate/i.test(b.textContent || "")
          );
          return window.__appCoords(btns[btns.length - 1]);
        });
        const from = { x: r.x - 190, y: r.y - 120 };
        const n = Math.round(0.48 * FPS);
        for (let k = 0; k <= n; k++) {
          const t = easeOut(k / n);
          await page.evaluate(
            ([x, y]) => window.__cursor(x, y, true, false),
            [lerp(from.x, r.x, t), lerp(from.y, r.y, t)]
          );
          await shoot(page, dir, i++);
        }
        const pn = Math.round(0.34 * FPS);
        for (let k = 0; k <= pn; k++) {
          const t = k / pn;
          await page.evaluate(([x, y, p]) => window.__cursor(x, y, true, p), [r.x, r.y, t < 0.5]);
          await page.evaluate(([x, y, t]) => window.__ring(x, y, Math.min(1, t * 1.4)), [r.x, r.y, t]);
          if (k === Math.round(pn * 0.55)) {
            await page.evaluate(() => {
              const b = [...document.querySelectorAll("#reel-target button")].find((x) =>
                /shortlist candidate/i.test(x.textContent || "")
              );
              if (b) b.click();
            });
          }
          await shoot(page, dir, i++);
        }
        await page.evaluate(([x, y]) => {
          window.__ring(x, y, 0);
          window.__cursor(x, y, false, false);
        }, [r.x, r.y]);
        return i;
      },
    });
  }

  // --- 7 MILESTONE: Shortlisted -> Interviews -> Offered -> Joined + confetti
  //     Starts at exact 1.022x zoom to match screening's end (zero scale snap).
  if (want("milestone")) {
    await renderSlide(page, "milestone", {
      initialState: { confetti: 0 },
      fill: 0.84,
      intro: false,
      holdSec: 1.0,
      pushSec: 5.5,
      pushStart: 0.022,
      pushAmount: 0.025,
      action: async (page, dir, i) => {
        // Clear delay on Shortlisted before advancing to Interview
        for (let k = 0; k < Math.round(1.25 * FPS); k++) await shoot(page, dir, i++);
        // Walk real store transitions: interview -> offered -> joined
        const steps = [
          { to: "interview", hold: 0.55 },
          { to: "offered", hold: 0.55 },
          { to: "joined", hold: 0.4 },
        ];
        for (const st of steps) {
          await page.evaluate((to) => window.__advance && window.__advance(to), st.to);
          const hn = Math.round(st.hold * FPS);
          for (let k = 0; k < hn; k++) await shoot(page, dir, i++);
        }
        // Confetti burst across ~1.8s
        const cn = Math.round(1.8 * FPS);
        for (let k = 0; k <= cn; k++) {
          await page.evaluate((p) => window.__setState({ confetti: p }), k / cn);
          await shoot(page, dir, i++);
        }
        await page.evaluate(() => window.__setState({ confetti: 0 }));
        return i;
      },
    });
  }

  console.log("done.");
  await browser.close();
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
