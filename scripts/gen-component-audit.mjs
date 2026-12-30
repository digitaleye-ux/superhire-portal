#!/usr/bin/env node
/**
 * gen-component-audit.mjs
 *
 * Generates case-study-assets/bolt-component-audit.csv — the Recruiter Portal
 * component usage audit across the 9 real views (6 pages + 3 drawer flows).
 *
 * Counts actual JSX usage of each shared component in the files that render
 * each view. Source of truth = the component source, so re-running keeps the
 * audit honest. Open the CSV in Excel / Numbers / Sheets for a screenshot.
 *
 *   node scripts/gen-component-audit.mjs
 */
import { readFileSync, existsSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const R = (p) => join(ROOT, p);
const OUT = R("case-study-assets/bolt-component-audit.csv");

// The 9 real Recruiter views -> source files whose rendered output defines them.
const VIEWS = {
  Dashboard: ["src/components/recruiter/RecruiterDashboard/RecruiterDashboard.tsx"],
  Explore: ["src/preview/RecruiterShellPreview.tsx", "src/components/shared/JobCard/JobCard.tsx"],
  Claimed: ["src/preview/RecruiterShellPreview.tsx", "src/components/shared/JobCard/JobCard.tsx"],
  Track: ["src/preview/RecruiterShellPreview.tsx", "src/components/shared/CandidateCard/CandidateCard.tsx"],
  Earnings: ["src/components/recruiter/RecruiterEarnings/RecruiterEarnings.tsx"],
  "Job drawer": ["src/components/recruiter/JobDetail/JobDetail.tsx"],
  "Submit drawer": [
    "src/components/recruiter/SubmitCandidate/SubmitCandidate.tsx",
    "src/components/recruiter/SubmitCandidate/fields.tsx",
  ],
  "Candidate drawer": ["src/components/recruiter/CandidateDetail/CandidateDetail.tsx"],
  Settings: ["src/components/recruiter/RecruiterSettings/RecruiterSettings.tsx"],
};
const VIEW_NAMES = Object.keys(VIEWS);

// Shared components to audit (core atoms).
const COMPS = [
  "Icon", "Button", "Badge", "IconButton", "Divider", "LinkButton", "PageHeader", "Tag",
  "ActionMenu", "Avatar", "Dropdown", "Input", "KpiCard", "SegmentedControl", "Tab", "Tooltip",
  "Card", "Checkbox", "DonutChart", "Drawer", "Modal", "PipelineFunnel", "SearchInput", "Switch",
  "Textarea", "Table", "Toast", "Radio", "EmptyState", "Milestone",
];

const cache = {};
const read = (p) => (p in cache ? cache[p] : (cache[p] = existsSync(R(p)) ? readFileSync(R(p), "utf8") : ""));

function used(comp, files) {
  const jsx = new RegExp(`<${comp}[\\s/>]`);
  for (const f of files) {
    const src = read(f);
    if (jsx.test(src)) return true;
    if (comp === "Icon") {
      if (/from ["']@\/components\/shared\/Icon["']/.test(src) && /<[A-Z][A-Za-z0-9]*Icon[\s/>]/.test(src)) return true;
    }
  }
  return false;
}

const total = VIEW_NAMES.length;
const rows = COMPS.map((comp) => {
  const marks = VIEW_NAMES.map((v) => (used(comp, VIEWS[v]) ? "Yes" : ""));
  const count = marks.filter(Boolean).length;
  return { comp, marks, count, pct: Math.round((count / total) * 100) };
});
rows.sort((a, b) => b.count - a.count || a.comp.localeCompare(b.comp));

const esc = (s) => (/[",\n]/.test(String(s)) ? `"${String(s).replace(/"/g, '""')}"` : String(s));
const header = ["Component", ...VIEW_NAMES, "Views used", "% of 9 views"];
const lines = [header.map(esc).join(",")];
for (const r of rows) {
  lines.push([r.comp, ...r.marks, `${r.count}/9`, `${r.pct}%`].map(esc).join(","));
}

mkdirSync(dirname(OUT), { recursive: true });
writeFileSync(OUT, lines.join("\n") + "\n");
console.log(`Wrote ${OUT}`);
console.log(`${rows.length} components x ${total} views.`);
