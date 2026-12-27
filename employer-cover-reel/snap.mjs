// Snapshot each employer-reel slide (static, natural size) for review.
import { chromium } from "playwright";
import path from "node:path";
import fs from "node:fs";
import { fileURLToPath } from "node:url";
const HERE = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(HERE, "stills");
fs.mkdirSync(OUT, { recursive: true });
const BASE = "http://localhost:4599";
const slides = (process.argv[2] ?? "post-cta,post-drawer,posted-toast,jobcard,jobdetail,screening,milestone").split(",");
const b = await chromium.launch();
for (const sl of slides) {
  const p = await b.newPage({ viewport: { width: 1080, height: 680 }, deviceScaleFactor: 1 });
  const errs = [];
  p.on("pageerror", (e) => errs.push(String(e)));
  p.on("console", (m) => { if (m.type() === "error") errs.push(m.text()); });
  await p.goto(`${BASE}/?ereel=${sl}`, { waitUntil: "domcontentloaded" });
  await p.waitForTimeout(1500);
  await p.screenshot({ path: path.join(OUT, `${sl}.png`) });
  console.log(sl, errs.length ? errs.slice(0, 3) : "ok");
  await p.close();
}
await b.close();
