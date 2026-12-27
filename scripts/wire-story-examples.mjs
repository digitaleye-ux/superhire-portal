#!/usr/bin/env node
/**
 * wire-story-examples.mjs
 *
 * Replaces the placeholder "Basic Usage" block in each
 * docs/design-system/components/<Name>.md with real, compilable usage
 * examples extracted from that component's Storybook .stories.tsx file.
 *
 * Source of truth = the stories. Re-run after editing stories to keep docs honest.
 *
 * Usage:
 *   node scripts/wire-story-examples.mjs          # write changes
 *   node scripts/wire-story-examples.mjs --check  # fail if any doc is stale
 */
import { readFileSync, writeFileSync, existsSync, readdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const SHARED = join(ROOT, "src/components/shared");
const DOCS = join(ROOT, "docs/design-system/components");
const CHECK = process.argv.includes("--check");

const START = "### Development — Basic Usage";
const END = "### Development — TypeScript Interface";

/** Grab the top-level `import ... from "..."` lines from a stories file. */
function extractImports(src) {
  const lines = [];
  for (const line of src.split("\n")) {
    const m = line.match(/^import\s+.*from\s+["'](.*)["'];?\s*$/);
    if (!m) continue;
    const spec = m[1];
    // Skip storybook meta types; keep component + icon imports developers need.
    if (spec.startsWith("@storybook")) continue;
    // Normalise the relative component import ("./Button") to the public path.
    lines.push(line.replace(/from\s+["']\.\/([A-Za-z0-9]+)["']/, 'from "@/components/shared/$1"'));
  }
  return lines;
}

/**
 * Extract each exported story as { name, body } where body is a JSX snippet.
 * Handles both `args: {...}` and `render: () => (...)` story shapes.
 */
function extractStories(src, component) {
  const stories = [];
  const exportRe = /export const (\w+):\s*Story\s*=\s*\{/g;
  let m;
  while ((m = exportRe.exec(src))) {
    const name = m[1];
    const objStart = src.indexOf("{", m.index + m[0].length - 1);
    const objEnd = matchBrace(src, objStart);
    if (objEnd === -1) continue;
    const obj = src.slice(objStart, objEnd + 1);

    const renderBody = extractRenderBody(obj);
    if (renderBody) {
      stories.push({ name, body: renderBody });
      continue;
    }
    const argsBody = extractArgsBody(obj, component);
    if (argsBody) stories.push({ name, body: argsBody });
  }
  return stories;
}

/** Return index of the brace matching the `{` at `open`. */
function matchBrace(src, open) {
  let depth = 0;
  for (let i = open; i < src.length; i++) {
    const c = src[i];
    if (c === "{") depth++;
    else if (c === "}") {
      depth--;
      if (depth === 0) return i;
    }
  }
  return -1;
}

/** Return index of the paren matching the `(` at `open`. */
function matchParen(src, open) {
  let depth = 0;
  for (let i = open; i < src.length; i++) {
    const c = src[i];
    if (c === "(") depth++;
    else if (c === ")") {
      depth--;
      if (depth === 0) return i;
    }
  }
  return -1;
}

/**
 * Pull the example from a `render` story. Handles two forms:
 *   render: () => ( <jsx/> )          -> the JSX expression
 *   render: () => { ...; return (…) } -> the whole arrow function (hooks + return)
 * Block-body renders carry interactive setup worth showing, so emit them whole.
 */
function extractRenderBody(obj) {
  const idx = obj.search(/render:\s*\([^)]*\)\s*=>/);
  if (idx === -1) return null;
  const arrow = obj.indexOf("=>", idx);

  // Find the first non-space char after `=>`.
  let p = arrow + 2;
  while (p < obj.length && /\s/.test(obj[p])) p++;

  if (obj[p] === "{") {
    // Block body: emit the full arrow function so hooks/handlers are visible.
    const braceClose = matchBrace(obj, p);
    if (braceClose === -1) return null;
    const fn = "() => " + obj.slice(p, braceClose + 1);
    return dedent(fn);
  }
  if (obj[p] === "(") {
    // Expression body: emit just the JSX inside the parens.
    const parenClose = matchParen(obj, p);
    if (parenClose === -1) return null;
    return dedent(obj.slice(p + 1, parenClose));
  }
  return null;
}

/** Turn `args: { variant: "primary", children: "X" }` into `<Component ... />`. */
function extractArgsBody(obj, component) {
  const idx = obj.search(/args:\s*\{/);
  if (idx === -1) return null;
  const braceOpen = obj.indexOf("{", idx);
  const braceClose = matchBrace(obj, braceOpen);
  if (braceClose === -1) return null;
  const argsSrc = obj.slice(braceOpen, braceClose + 1);

  const args = parseFlatObject(argsSrc);
  let children = null;
  const props = [];
  for (const [key, raw] of args) {
    if (key === "children") {
      children = raw;
      continue;
    }
    if (/^(true)$/.test(raw)) props.push(key);
    else if (raw.startsWith('"') || raw.startsWith("'")) props.push(`${key}=${raw}`);
    else props.push(`${key}={${raw}}`);
  }
  const attrs = props.length ? " " + props.join(" ") : "";
  if (children == null) return `<${component}${attrs} />`;
  const childText = children.startsWith('"') || children.startsWith("'")
    ? children.slice(1, -1)
    : `{${children}}`;
  return `<${component}${attrs}>${childText}</${component}>`;
}

/** Parse a single-level `{ a: x, b: y }` into [[key, rawValue]], ignoring nesting. */
function parseFlatObject(src) {
  const inner = src.slice(src.indexOf("{") + 1, src.lastIndexOf("}"));
  const pairs = [];
  let depth = 0, quote = null, buf = "";
  const flush = () => {
    const t = buf.trim();
    buf = "";
    if (!t) return;
    const c = t.indexOf(":");
    if (c === -1) return;
    pairs.push([t.slice(0, c).trim(), t.slice(c + 1).trim()]);
  };
  for (const ch of inner) {
    if (quote) {
      buf += ch;
      if (ch === quote) quote = null;
      continue;
    }
    if (ch === '"' || ch === "'") { quote = ch; buf += ch; continue; }
    if (ch === "{" || ch === "(" || ch === "[") depth++;
    if (ch === "}" || ch === ")" || ch === "]") depth--;
    if (ch === "," && depth === 0) { flush(); continue; }
    buf += ch;
  }
  flush();
  return pairs;
}

/** Remove common leading indentation from a JSX block. */
function dedent(s) {
  const lines = s.replace(/^\n/, "").replace(/\s+$/, "").split("\n");
  const indents = lines.filter((l) => l.trim()).map((l) => l.match(/^\s*/)[0].length);
  const min = indents.length ? Math.min(...indents) : 0;
  return lines.map((l) => l.slice(min)).join("\n");
}

function buildBlock(component, imports, stories) {
  const out = [START, ""];
  const uniqueImports = [...new Set(imports)];
  out.push("```tsx");
  out.push(...uniqueImports);
  out.push("```");
  out.push("");
  if (!stories.length) {
    out.push("> No Storybook examples found for this component yet.");
    out.push("");
    return out.join("\n");
  }
  out.push("Examples below are extracted verbatim from the component's Storybook stories.");
  out.push("");
  for (const { name, body } of stories) {
    out.push(`#### ${humanize(name)}`);
    out.push("```tsx");
    out.push(body);
    out.push("```");
    out.push("");
  }
  return out.join("\n");
}

function humanize(name) {
  return name.replace(/([a-z])([A-Z])/g, "$1 $2").replace(/([A-Z]+)([A-Z][a-z])/g, "$1 $2");
}

const results = { updated: [], skipped: [], stale: [] };

for (const dir of readdirSync(SHARED, { withFileTypes: true })) {
  if (!dir.isDirectory()) continue;
  const component = dir.name;
  const storyPath = join(SHARED, component, `${component}.stories.tsx`);
  const docPath = join(DOCS, `${component}.md`);
  if (!existsSync(storyPath) || !existsSync(docPath)) {
    results.skipped.push(component);
    continue;
  }
  const storySrc = readFileSync(storyPath, "utf8");
  const doc = readFileSync(docPath, "utf8");

  const startIdx = doc.indexOf(START);
  const endIdx = doc.indexOf(END);
  if (startIdx === -1 || endIdx === -1 || endIdx < startIdx) {
    results.skipped.push(`${component} (no markers)`);
    continue;
  }

  const imports = extractImports(storySrc);
  const stories = extractStories(storySrc, component);
  const newBlock = buildBlock(component, imports, stories) + "\n";

  const before = doc.slice(0, startIdx);
  const after = doc.slice(endIdx);
  const next = before + newBlock + after;

  if (next === doc) {
    results.skipped.push(`${component} (unchanged)`);
    continue;
  }
  if (CHECK) {
    results.stale.push(component);
    continue;
  }
  writeFileSync(docPath, next);
  results.updated.push(component);
}

if (CHECK) {
  if (results.stale.length) {
    console.error(`✗ ${results.stale.length} doc(s) out of sync with stories:`);
    results.stale.forEach((c) => console.error(`  - ${c}`));
    console.error("Run: node scripts/wire-story-examples.mjs");
    process.exit(1);
  }
  console.log("✓ All component docs are in sync with their Storybook stories.");
} else {
  console.log(`✓ Updated ${results.updated.length} component doc(s) with real Storybook examples.`);
  if (results.updated.length) console.log("  " + results.updated.join(", "));
}
