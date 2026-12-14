// Snapshot the cover of each slide (for approval before animating).
// Uses real components; drives the real form (real file upload -> real prefill).
import { chromium } from "playwright";
import fs from "node:fs";
import path from "node:path";
const BASE = "http://localhost:4599";
const b = await chromium.launch({ args: ["--force-device-scale-factor=2"] });

// a tiny fake "resume" file to drop on the real dropzone
const TMP = path.join("/tmp", "Rohan_Mehta_Resume.pdf");
fs.writeFileSync(TMP, "%PDF-1.4 reel sample resume\n");

async function page() {
  const p = await b.newPage({ viewport: { width: 1080, height: 680 }, deviceScaleFactor: 2 });
  return p;
}
async function shoot(p, name) {
  await p.waitForTimeout(400);
  await p.screenshot({ path: `cover-reel/slide-${name}.png`, clip: { x: 0, y: 0, width: 1080, height: 680 } });
  console.log("snapped", name);
}

// 1 job card (hover reveal captured by hovering the real card)
{
  const p = await page();
  await p.goto(`${BASE}/?reel=jobcard`, { waitUntil: "domcontentloaded" });
  await p.waitForSelector("#reel-target", { timeout: 15000 });
  await p.hover("#reel-target [class*=card]").catch(() => {});
  await shoot(p, "jobcard");
  await p.close();
}

// 2 job detail drawer (footer with Submit + Unclaim visible -> scroll to end)
{
  const p = await page();
  await p.goto(`${BASE}/?reel=panel`, { waitUntil: "domcontentloaded" });
  await p.waitForSelector("#reel-target", { timeout: 15000 });
  await shoot(p, "panel");
  await p.close();
}

// 3 submit form (fresh: dropzone visible at top)
{
  const p = await page();
  await p.goto(`${BASE}/?reel=form`, { waitUntil: "domcontentloaded" });
  await p.waitForSelector("#reel-target", { timeout: 15000 });
  await shoot(p, "form");
  await p.close();
}

// 4 autofill (drop a resume on the REAL dropzone -> real prefill fires)
{
  const p = await page();
  await p.goto(`${BASE}/?reel=autofill`, { waitUntil: "domcontentloaded" });
  await p.waitForSelector("#reel-target", { timeout: 15000 });
  const input = await p.$('#reel-target input[type=file]');
  if (input) { await input.setInputFiles(TMP); await p.waitForTimeout(1800); } // wait past the 1400ms parse
  await shoot(p, "autofill");
  await p.close();
}

// 5 requirements (drop resume, then scroll to the Must-have requirements section)
{
  const p = await page();
  await p.goto(`${BASE}/?reel=requirements`, { waitUntil: "domcontentloaded" });
  await p.waitForSelector("#reel-target", { timeout: 15000 });
  const input = await p.$('#reel-target input[type=file]');
  if (input) { await input.setInputFiles(TMP); await p.waitForTimeout(1800); }
  // scroll the real panel's scroll area to the bottom (requirements live there)
  await p.evaluate(() => {
    const sc = document.querySelector('#reel-target [class*=scroll]');
    if (sc) sc.scrollTop = sc.scrollHeight;
  });
  await shoot(p, "requirements");
  await p.close();
}

// 6 milestone (advanced to Offer)
{
  const p = await page();
  await p.goto(`${BASE}/?reel=milestone`, { waitUntil: "domcontentloaded" });
  await p.waitForSelector("#reel-target", { timeout: 15000 });
  await p.evaluate(() => { window.__reelState = { slide: "milestone", toStep: 5 }; window.__reelRender && window.__reelRender(); });
  await shoot(p, "milestone");
  await p.close();
}

// 7 donut (full)
{
  const p = await page();
  await p.goto(`${BASE}/?reel=donut`, { waitUntil: "domcontentloaded" });
  await p.waitForSelector("#reel-target", { timeout: 15000 });
  await shoot(p, "donut");
  await p.close();
}

await b.close();
