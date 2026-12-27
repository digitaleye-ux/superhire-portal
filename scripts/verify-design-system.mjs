import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const TOKEN_FILES = [
  "src/tokens/primitives.css",
  "src/tokens/global.css",
  "src/tokens/components.css",
];

function walk(dir, exts) {
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walk(full, exts));
    } else if (exts.some((ext) => entry.name.endsWith(ext))) {
      results.push(full);
    }
  }
  return results;
}

const definedTokens = new Map();
for (const rel of TOKEN_FILES) {
  const abs = path.join(ROOT, rel);
  const lines = fs.readFileSync(abs, "utf8").split("\n");
  lines.forEach((line, idx) => {
    const m = line.match(/^\s*(--[a-zA-Z0-9_-]+)\s*:/);
    if (m) {
      definedTokens.set(m[1], { file: rel, line: idx + 1 });
    }
  });
}

const prodCssFiles = [
  ...walk(path.join(ROOT, "src/components"), [".css"]),
  ...walk(path.join(ROOT, "src/preview"), [".css"]),
  path.join(ROOT, "src/index.css"),
];

const prodTsFiles = [
  ...walk(path.join(ROOT, "src/components"), [".ts", ".tsx"]),
  ...walk(path.join(ROOT, "src/preview"), [".ts", ".tsx"]),
  ...walk(path.join(ROOT, "src/store"), [".ts", ".tsx"]),
];

const varRe = /var\(\s*(--[a-zA-Z0-9_-]+)(?:\s*,\s*([^)]+))?\)/g;
const hexRe = /#[0-9a-fA-F]{3,8}\b/g;
const colorFnRe = /\b(?:rgba?|hsla?|oklch)\s*\(/g;

let errors = 0;

function report(file, line, kind, detail) {
  const rel = path.relative(ROOT, file);
  console.error(`[FAIL] ${rel}:${line} [${kind}] ${detail}`);
  errors++;
}

// 1. Check CSS files in shared/, recruiter/, preview/, index.css
for (const file of prodCssFiles) {
  const lines = fs.readFileSync(file, "utf8").split("\n");
  const localDefs = new Set();
  for (const l of lines) {
    const dm = l.match(/^\s*(--[a-zA-Z0-9_-]+)\s*:/);
    if (dm) localDefs.add(dm[1]);
  }

  let inComment = false;
  let inTransition = false;
  lines.forEach((raw, idx) => {
    const lineNo = idx + 1;
    let line = raw.replace(/\/\*.*?\*\//g, "");
    if (line.includes("/*")) {
      inComment = true;
      line = line.slice(0, line.indexOf("/*"));
    }
    if (inComment) {
      if (raw.includes("*/")) inComment = false;
      return;
    }

    let m;
    varRe.lastIndex = 0;
    while ((m = varRe.exec(line)) !== null) {
      const tok = m[1];
      const fallback = m[2];
      if (!definedTokens.has(tok) && !localDefs.has(tok)) {
        report(file, lineNo, "UNDEFINED_TOKEN", `${tok} is not defined in src/tokens/`);
      }
      if (tok.startsWith("--primitive-")) {
        report(file, lineNo, "PRIMITIVE_LEAK", `${tok} must never be referenced outside src/tokens/global.css`);
      }
      if (fallback !== undefined) {
        report(file, lineNo, "CSS_FALLBACK", `var(${tok}, ${fallback}) — CSS fallbacks are banned`);
      }
    }

    hexRe.lastIndex = 0;
    while ((m = hexRe.exec(line)) !== null) {
      report(file, lineNo, "RAW_HEX", `Hardcoded hex ${m[0]}`);
    }

    colorFnRe.lastIndex = 0;
    while ((m = colorFnRe.exec(line)) !== null) {
      report(file, lineNo, "RAW_COLOR_FN", `Hardcoded ${m[0]}...)`);
    }

    if (/\btransition\s*:[^;]*\ball\b/.test(line)) {
      report(file, lineNo, "TRANSITION_ALL", "transition: all is banned");
    }

    if (/\bfont-size\s*:\s*[^;]*\b\d+(?:\.\d+)?(?:px|rem|em)\b/.test(line)) {
      report(file, lineNo, "RAW_FONT_SIZE", line.trim());
    }

    if (/\bline-height\s*:\s*[^;]*\b\d+(?:\.\d+)?(?:px|rem|em)\b/.test(line)) {
      report(file, lineNo, "RAW_LINE_HEIGHT", line.trim());
    }

    if (/\bfont-weight\s*:\s*[1-9]\d\d\b/.test(line)) {
      report(file, lineNo, "RAW_FONT_WEIGHT", line.trim());
    }

    if (/\bz-index\s*:\s*-?\d+\b/.test(line)) {
      report(file, lineNo, "RAW_Z_INDEX", line.trim());
    }

    if (/\btransition\s*:/.test(line)) {
      inTransition = !line.includes(";");
    }
    if (inTransition || /\btransition(?:-duration)?\s*:/.test(line)) {
      if (/\b\d+(?:\.\d+)?m?s\b/.test(line)) {
        report(file, lineNo, "RAW_TRANSITION_DURATION", line.trim());
      }
      if (line.includes(";")) {
        inTransition = false;
      }
    }
  });
}

// 2. Check TS/TSX files for direct lucide-react imports (outside Icon.tsx / Icon.types.ts) and primitive leaks
for (const file of prodTsFiles) {
  const rel = path.relative(ROOT, file);
  const content = fs.readFileSync(file, "utf8");
  const lines = content.split("\n");
  lines.forEach((line, idx) => {
    const lineNo = idx + 1;
    if (
      line.includes("lucide-react") &&
      rel !== "src/components/shared/Icon/Icon.tsx" &&
      rel !== "src/components/shared/Icon/Icon.types.ts"
    ) {
      report(file, lineNo, "LUCIDE_LEAK", "Import icons from @/components/shared/Icon instead of lucide-react");
    }
    if (/--primitives?-|--semantics-/.test(line)) {
      report(file, lineNo, "LEGACY_TOKEN_IN_TS", line.trim());
    }
  });
}

// 3. Check src/tokens/components.css does not reference --primitive-*
const compTokensPath = path.join(ROOT, "src/tokens/components.css");
fs.readFileSync(compTokensPath, "utf8")
  .split("\n")
  .forEach((line, idx) => {
    if (line.includes("--primitive-")) {
      report(compTokensPath, idx + 1, "TIER_VIOLATION", "components.css must reference global.css tokens, not --primitive-*");
    }
  });

if (errors === 0) {
  console.log(`✓ Design system verification passed (${prodCssFiles.length} CSS files, ${prodTsFiles.length} TS/TSX files, ${definedTokens.size} tokens).`);
} else {
  console.error(`\n✗ Design system verification failed with ${errors} error(s).`);
  process.exit(1);
}
