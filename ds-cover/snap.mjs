import { chromium } from "playwright";
import path from "node:path";
import fs from "node:fs";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const PORT = process.env.PORT || 4598;
const BASE = `http://localhost:${PORT}`;
const BGS = ["mesh-indigo", "mesh-ocean-violet", "mesh-sunset", "mesh-dark", "mesh-grid"];

fs.mkdirSync(HERE, { recursive: true });

const browser = await chromium.launch();
const page = await browser.newPage({
  viewport: { width: 1080, height: 680 },
  deviceScaleFactor: 2,
});

for (const bg of BGS) {
  await page.goto(`${BASE}/?proto=ds-cover&bg=${bg}`, { waitUntil: "networkidle" });
  await page.evaluate(async () => {
    await document.fonts.ready;
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  });
  await page.waitForTimeout(250);
  const out = path.join(HERE, `frame-${bg}.png`);
  await page.screenshot({ path: out, fullPage: false });
  console.log("saved", out);
}

await browser.close();
