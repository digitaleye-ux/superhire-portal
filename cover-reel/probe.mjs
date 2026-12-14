import { chromium } from "playwright";

const BASE = "http://localhost:4599";

const run = async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });

  const views = ["dashboard", "track", "earnings"];
  for (const tab of views) {
    await page.goto(`${BASE}/?tab=${tab}`, { waitUntil: "domcontentloaded" });
    await page.waitForSelector("button", { timeout: 15000 });
    await page.waitForTimeout(1200);
    console.log(`\n==================== TAB: ${tab} ====================`);
    // Dump a compact outline of meaningful elements
    const outline = await page.evaluate(() => {
      const keep = (el) => {
        const r = el.getBoundingClientRect();
        if (r.width < 8 || r.height < 8) return false;
        return true;
      };
      const label = (el) => {
        const cls = (typeof el.className === "string" ? el.className : "").split(" ").slice(0, 2).join(".");
        const txt = (el.textContent || "").trim().replace(/\s+/g, " ").slice(0, 40);
        const r = el.getBoundingClientRect();
        return `${el.tagName.toLowerCase()}${cls ? "." + cls : ""} [${Math.round(r.x)},${Math.round(r.y)} ${Math.round(r.width)}x${Math.round(r.height)}] ${txt ? '"' + txt + '"' : ""}`;
      };
      const out = [];
      // buttons
      document.querySelectorAll("button").forEach((b) => { if (keep(b)) out.push("BTN  " + label(b)); });
      // nav items
      document.querySelectorAll("[class*=navItem], nav a, [role=navigation] *").forEach((b) => { if (keep(b) && b.textContent) out.push("NAV  " + label(b)); });
      // headings
      document.querySelectorAll("h1,h2,h3").forEach((b) => { if (keep(b)) out.push("HEAD " + label(b)); });
      // cards (first few)
      let cc = 0;
      document.querySelectorAll("[class*=card], [class*=Card]").forEach((b) => { if (keep(b) && cc < 6) { out.push("CARD " + label(b)); cc++; } });
      return out.slice(0, 60);
    });
    console.log(outline.join("\n"));
  }

  await browser.close();
};

run().catch((e) => { console.error(e); process.exit(1); });
