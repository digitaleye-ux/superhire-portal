#!/usr/bin/env node
/**
 * gen-color-palette.mjs
 *
 * Generates docs/design-system/color-palette.md — the complete, exhaustive
 * color reference for handoff:
 *   - Every primitive color (hex / rgba) with a visual swatch
 *   - Every semantic --color-* token, the primitive it aliases, and its resolved value
 *
 * Source of truth = src/tokens/primitives.css + src/tokens/global.css.
 * Re-run after any color token change: node scripts/gen-color-palette.mjs
 *
 *   node scripts/gen-color-palette.mjs          # write doc
 *   node scripts/gen-color-palette.mjs --check  # fail if doc is stale
 */
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const PRIMITIVES = join(ROOT, "src/tokens/primitives.css");
const GLOBAL = join(ROOT, "src/tokens/global.css");
const OUT = join(ROOT, "docs/design-system/color-palette.md");
const CHECK = process.argv.includes("--check");

/** Parse `--name: value;` declarations into an ordered [name, value][] list. */
function parseDecls(css, prefix) {
  const out = [];
  const re = /^\s*(--[\w-]+)\s*:\s*([^;]+);/gm;
  let m;
  while ((m = re.exec(css))) {
    const name = m[1].trim();
    if (prefix && !name.startsWith(prefix)) continue;
    out.push([name, m[2].trim()]);
  }
  return out;
}

const primitivesCss = readFileSync(PRIMITIVES, "utf8");
const globalCss = readFileSync(GLOBAL, "utf8");

// Primitive color literals: name -> raw value (#hex / rgba / keyword).
const primitives = new Map(
  parseDecls(primitivesCss, "--primitive-color-")
);

// Semantic --color-* tokens: name -> value (usually var(--primitive-...) or keyword).
const semantic = parseDecls(globalCss, "--color-");

/** Resolve a value to a concrete literal, following one level of var(). */
function resolve(value) {
  const m = value.match(/^var\((--[\w-]+)\)$/);
  if (m) {
    const ref = m[1];
    if (primitives.has(ref)) return primitives.get(ref);
    // Semantic token referencing another semantic token.
    const s = semantic.find(([n]) => n === ref);
    if (s) return resolve(s[1]);
    return value;
  }
  return value;
}

/**
 * Self-contained swatch: an inline SVG data-URI image, no external service.
 * Renders in any Markdown viewer and works offline. Handles #hex and rgba().
 * Returns "—" only for non-color keywords like `transparent`.
 */
function swatch(value) {
  const v = value.trim();
  const isHex = /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(v);
  const isRgba = /^rgba?\(/.test(v);
  if (!isHex && !isRgba) return "—";
  // Checkerboard behind the fill so alpha reads as transparency.
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="36" height="18">` +
    `<defs><pattern id="c" width="8" height="8" patternUnits="userSpaceOnUse">` +
    `<rect width="8" height="8" fill="#fff"/><rect width="4" height="4" fill="#e2e8f0"/>` +
    `<rect x="4" y="4" width="4" height="4" fill="#e2e8f0"/></pattern></defs>` +
    `<rect width="36" height="18" rx="4" fill="url(#c)"/>` +
    `<rect width="36" height="18" rx="4" fill="${v}"/>` +
    `<rect width="36" height="18" rx="4" fill="none" stroke="#cbd5e1" stroke-width="1"/></svg>`;
  const uri = "data:image/svg+xml;utf8," + encodeURIComponent(svg);
  return `![swatch](${uri})`;
}

/**
 * Group primitives by family. Headings use the conceptual role name developers
 * and designers ask for (Primary, Error, ...) with the real token prefix shown
 * in parentheses so the ramp stays traceable to `--primitive-color-<prefix>-*`.
 */
function familyOf(name) {
  const base = name.replace("--primitive-color-", "");
  if (base.includes("alpha")) return "Alpha & Scrims";
  if (base.startsWith("neutral")) return "Neutral (`neutral`)";
  if (base.startsWith("brand")) return "Primary — Electric Violet (`brand`)";
  if (base.startsWith("success")) return "Success (`success`)";
  if (base.startsWith("warning")) return "Warning (`warning`)";
  if (base.startsWith("danger")) return "Error (`danger`)";
  if (base.startsWith("info")) return "Info (`info`)";
  return "Base (`white` / `black`)";
}

/** Extract the ramp step (e.g. "600", "alpha-45") or a dash for base colors. */
function stepOf(name) {
  const base = name.replace("--primitive-color-", "");
  const m = base.match(/(?:^|-)(alpha-\d+|\d+)$/);
  return m ? `\`${m[1]}\`` : "—";
}

const FAMILY_ORDER = [
  "Primary — Electric Violet (`brand`)",
  "Neutral (`neutral`)",
  "Success (`success`)",
  "Warning (`warning`)",
  "Error (`danger`)",
  "Info (`info`)",
  "Base (`white` / `black`)",
  "Alpha & Scrims",
];

/** Group semantic tokens by their --color-<group>- segment. */
function groupOf(name) {
  const base = name.replace("--color-", "");
  if (base.startsWith("bg-")) return "Surfaces (`--color-bg-*`)";
  if (base.startsWith("fg-")) return "Foreground (`--color-fg-*`)";
  if (base.startsWith("border-")) return "Borders (`--color-border-*`)";
  if (base.startsWith("action-")) return "Actions (`--color-action-*`)";
  return "Other";
}

const SEMANTIC_ORDER = [
  "Surfaces (`--color-bg-*`)",
  "Foreground (`--color-fg-*`)",
  "Borders (`--color-border-*`)",
  "Actions (`--color-action-*`)",
  "Other",
];

function buildDoc() {
  const lines = [];
  lines.push("# Color Palette — Bolt Design System");
  lines.push("");
  lines.push(
    "> **Generated** from [`src/tokens/primitives.css`](../../src/tokens/primitives.css) and [`src/tokens/global.css`](../../src/tokens/global.css) by `scripts/gen-color-palette.mjs`. Do not hand-edit. Re-run `npm run docs:colors` after any color token change."
  );
  lines.push("");
  lines.push(
    "Bolt uses a 3-tier token architecture. Reference only **Tier 2 semantic** (`--color-*`) or **Tier 3 component** (`--{component}-*`) tokens in component/feature CSS. The Tier 1 primitives below are **private** — never reference `--primitive-*` directly."
  );
  lines.push("");
  lines.push(
    `Totals: **${primitives.size} primitive colors**, **${semantic.length} semantic color tokens**.`
  );
  lines.push("");
  lines.push("---");
  lines.push("");

  // --- Tier 1: Primitives ---
  lines.push("## Color Ramps (Tier 1 primitives)");
  lines.push("");
  lines.push(
    "The six core ramps — **Primary, Neutral, Success, Warning, Error, Info** — each run `50` (lightest) to `900` (darkest), plus base white/black and alpha scrims. These are the raw palette. They are **private**: reference them through the Tier 2 semantic tokens below, never with `--primitive-*` directly in component/feature CSS."
  );
  lines.push("");
  const byFamily = new Map();
  for (const [name, value] of primitives) {
    const fam = familyOf(name);
    if (!byFamily.has(fam)) byFamily.set(fam, []);
    byFamily.get(fam).push([name, value]);
  }
  for (const fam of FAMILY_ORDER) {
    const rows = byFamily.get(fam);
    if (!rows || !rows.length) continue;
    lines.push(`### ${fam}`);
    lines.push("");
    lines.push("| Swatch | Step | Token | Value |");
    lines.push("| :---: | :--- | :--- | :--- |");
    for (const [name, value] of rows) {
      const step = stepOf(name);
      lines.push(`| ${swatch(value)} | ${step} | \`${name}\` | \`${value}\` |`);
    }
    lines.push("");
  }

  lines.push("---");
  lines.push("");

  // --- Tier 2: Semantic ---
  lines.push("## Tier 2 — Semantic Color Tokens");
  lines.push("");
  lines.push(
    "Each semantic token aliases a primitive (or a keyword). Use these names in CSS; the resolved value is shown for reference only."
  );
  lines.push("");
  const byGroup = new Map();
  for (const [name, value] of semantic) {
    const g = groupOf(name);
    if (!byGroup.has(g)) byGroup.set(g, []);
    byGroup.get(g).push([name, value]);
  }
  for (const g of SEMANTIC_ORDER) {
    const rows = byGroup.get(g);
    if (!rows || !rows.length) continue;
    lines.push(`### ${g}`);
    lines.push("");
    lines.push("| Swatch | Token | Aliases | Resolved value |");
    lines.push("| :---: | :--- | :--- | :--- |");
    for (const [name, value] of rows) {
      const resolved = resolve(value);
      const alias = value.startsWith("var(") ? `\`${value.slice(4, -1)}\`` : `\`${value}\``;
      lines.push(`| ${swatch(resolved)} | \`${name}\` | ${alias} | \`${resolved}\` |`);
    }
    lines.push("");
  }

  lines.push("---");
  lines.push("");
  lines.push("## Accessibility Notes");
  lines.push("");
  lines.push("- Target **WCAG 2.1 AA**: `≥ 4.5:1` for body/caption text, `≥ 3:1` for focus rings and UI controls.");
  lines.push("- `--color-fg-placeholder` (`#94A3B8`) is for input placeholders **only** — it fails AA for readable text. Use `--color-fg-tertiary` (`#64748B`) for captions and hints.");
  lines.push("- Never hardcode `#hex` / `rgba()` or use CSS fallbacks (`var(--token, #hex)`) in component/feature CSS. `npm run verify:ds` enforces this.");
  lines.push("");

  return lines.join("\n");
}

const doc = buildDoc();

if (CHECK) {
  if (!existsSync(OUT) || readFileSync(OUT, "utf8") !== doc) {
    console.error("✗ color-palette.md is stale. Run: npm run docs:colors");
    process.exit(1);
  }
  console.log("✓ color-palette.md is in sync with token source.");
} else {
  writeFileSync(OUT, doc);
  console.log(`✓ Wrote ${OUT}`);
  console.log(`  ${primitives.size} primitives, ${semantic.length} semantic tokens.`);
}
