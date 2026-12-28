# Design System Consolidation Audit

Scope: all 55 shared components in `src/components/shared/`. Goal: find components
that are really variants of one component and could merge, reducing surface area
without hurting clarity. Each recommendation is tiered by confidence and lists
the evidence, the merge shape, and the risk.

Usage numbers below are import references across `src/` (excluding the component's
own folder, stories, and mdx).

---

## Summary table

| Family | Components | Verdict | Confidence |
| :-- | :-- | :-- | :-- |
| Filter/Sort bars | `SortFilterBar`, `CandidateSortFilterBar` | **Merge** → one `FilterSortBar` driven by a config | High |
| Domain cards | `CandidateCard`, `JobCard`, `EmployerCandidateCard`, `EmployerJobCard` | **Do NOT merge into one**; extract a shared `Card` shell they compose | Medium |
| Buttons | `Button`, `IconButton`, `LinkButton` | **Keep separate** | High |
| Charts | `BarChart`, `DonutChart`, `PipelineFunnel` | **Keep separate** | High |
| Overlays | `Modal`, `Drawer`, `Popover`, `Tooltip`, `ConfirmDialog` | **Keep separate** (already share `useFocusTrap`/portal) | High |
| Selection nav | `Tab`, `SegmentedControl`, `PillNav` | **Keep separate** | Medium |
| Status indicators | `Badge`, `Tag` | **Keep separate** (deliberate semantic split) | High |

Net: one clear merge (the two bars), one refactor-not-merge (cards share a shell),
and everything else stays. This design system is already fairly well-factored;
the apparent duplication is mostly domain data shape, not visual/behavioral dup.

---

## Tier 1 — Merge now: the two filter/sort bars

**Components:** `SortFilterBar` (jobs, 106 LOC, imported by 2) and
`CandidateSortFilterBar` (candidates, 85 LOC, imported by 2).

**Evidence of near-duplication:**
- Identical render shape: a row of `Dropdown variant="filter"` controls built by
  `.map` over a config array, a "Clear all" `LinkButton` shown at ≥2 active
  filters, and a right-aligned sort `Dropdown`.
- Identical prop contract: `{ filters, onFiltersChange, sort, onSortChange,
  filterOptions?, className? }`.
- The only real differences are the config constants (`FILTER_OPTIONS` vs
  `CANDIDATE_FILTER_OPTIONS`), the filter-state key set, the `SORT_OPTIONS`, and
  one special-case (`commission` is single-select in the jobs bar).

**Merge shape:** one `FilterSortBar` component that takes a `filterConfig`
(array of `{ id, label, options, multiple? }`) and `sortOptions`. Ship the two
existing configs as named exports (`JOB_FILTERS`, `CANDIDATE_FILTERS`) so callers
stay declarative:

```tsx
<FilterSortBar config={JOB_FILTERS} sortOptions={JOB_SORT} filters={...} ... />
<FilterSortBar config={CANDIDATE_FILTERS} sortOptions={CANDIDATE_SORT} ... />
```

The single-select `commission` case becomes `multiple: false` on that config
entry, removing the hardcoded branch.

**Risk:** Low. 4 call sites total, both bars already have the same generic state
contract. Keep the two config constants and the two state types so callers are
unaffected beyond the import name.

**Payoff:** ~190 LOC → ~110, one component and one story/doc instead of two.

---

## Tier 2 — Refactor, do not merge: the domain cards

**Components:** `CandidateCard` (468 LOC, imported by 27), `JobCard` (495 LOC,
imported by 9), `EmployerCandidateCard` (301 LOC, 2), `EmployerJobCard` (312 LOC,
3). Plus the generic `Card` (113 LOC, 8) and `KpiCard` (186 LOC, 1).

**Why NOT one mega-card with a `type` prop:**
- The prop shapes barely overlap. `CandidateCard` takes ~30 flat domain props
  (name, ctc, notice, linkedin/github/resume handlers, status + rejected/dropped
  stage). `JobCard` takes a different ~25 (company, package, mode, earningModel,
  claim/unclaim/submit handlers). The employer cards take a single store object
  (`MarketplaceCandidate` / `MarketplaceJob`) plus count props and ~6 callbacks.
- A merged `Card type="candidate" | "job" | ...` would need a discriminated union
  of four unrelated prop sets. Callers gain nothing; the component becomes a
  switch statement wrapping four renderers. That is worse than four components.
- These are **feature components that happen to be shared**, not visual variants.
  Their differences are domain logic (status→badge mapping, earning model copy,
  claim workflow), not styling knobs.

**What IS duplicated and worth extracting:** the visual *shell*. None of the four
domain cards (nor `KpiCard`) use the base `Card`. They each re-implement the same
surface: `--card-*` background/border/radius, selected state
(`--card-border-selected`), hover elevation + `:active` `scale(0.99)`, focus ring,
and the clickable-container ARIA pattern (`role="button"` + `tabIndex` + key
handler, falling back to `role="group"`).

**Recommendation:** extract that shell into the existing `Card` (or a small
`CardShell`) and have the four domain cards compose it:

```tsx
<Card variant="interactive" selected={isSelected} onClick={onClick}>
  {/* domain-specific content stays in CandidateCard/JobCard/etc. */}
</Card>
```

This removes the copy-pasted surface CSS and the repeated keyboard/ARIA code from
~1,580 LOC of card components, centralizes the selected/hover/focus tokens, and
keeps each domain card's own API intact. It is a refactor behind the scenes, not
a merge of public components.

**Risk:** Medium. `CandidateCard` has 27 call sites, so the shell extraction must
be visually pixel-identical. Do it one card at a time with a screenshot check.

**KpiCard:** leave as its own component. It is a metric tile, not a record card;
merging it with the record cards has no benefit.

---

## Tier 3 — Keep separate (audited, no action)

**Buttons — `Button` / `IconButton` / `LinkButton`.** Different elements and
semantics, not variants: `Button` is a framed `<button>`; `IconButton` is a
square/circular icon-only control with its own size tokens; `LinkButton` renders
`<a>` or `<button>` with underline options and link coloring. A merged button
with a `kind` prop would fork internally on nearly everything. The DESIGN.md rule
("use `LinkButton` for text actions, `IconButton` for icon-only") depends on them
being distinct. 22 / 4 / 3 call sites.

**Charts — `BarChart` / `DonutChart` / `PipelineFunnel`.** Entirely different
geometry (SVG bars vs arcs vs funnel stages) and data shapes. No shared render.
Nothing to merge.

**Overlays — `Modal` / `Drawer` / `Popover` / `Tooltip` / `ConfirmDialog`.**
These already share the right primitives: `Modal`, `Drawer`, and `Popover` all use
`createPortal` + `useFocusTrap`; `ConfirmDialog` already composes `Modal` (the
correct pattern). Positioning and dismissal models differ enough (centered modal
vs edge drawer vs anchored popover vs hover tooltip) that merging would add
conditionals without removing real duplication. The shared logic is already
factored into `useFocusTrap`.

**Selection nav — `Tab` / `SegmentedControl` / `PillNav`.** Superficially similar
(pick one of N), but distinct roles and markup: `Tab`/`TabList` drives tabpanel
semantics (`role="tab"`), `SegmentedControl` is a generic typed single-select
toggle with a sliding indicator, `PillNav` is a navigation pill row. The a11y
roles differ (`tab` vs `radiogroup`-like vs `nav`). Merging would blur those
roles. Low duplication in practice.

**Status — `Badge` / `Tag`.** DESIGN.md mandates a strict split: `Badge` =
status/count (no border, no dot), `Tag` = skill/metadata (bordered, removable).
This separation is intentional and enforced; do not merge.

---

## Status — Completed

Both Tier 1 and Tier 2 have been implemented, and Storybook has been
consolidated from **56 top-level component entries → 50**:

- **FilterSortBar (`Components/FilterSortBar`)**: unified `SortFilterBar` and
  `CandidateSortFilterBar` into one config-driven `FilterSortBar` component
  with `Jobs` and `Candidates` stories (both empty and active-filter states).
  Removed the duplicate `SortFilterBar` and `CandidateSortFilterBar` Storybook
  entries while keeping the thin preset components intact for existing imports.
- **Card (`Components/Card`)**: extended `Card` with `variant="compact"`,
  `interactive`, `disabled`, `menuOpen`, and `overflow` props, and migrated all
  four domain cards (`CandidateCard`, `JobCard`, `EmployerCandidateCard`,
  `EmployerJobCard`) to compose `<Card variant="compact">` as their outer shell
  (removing ~210 LOC of duplicated shell CSS). Consolidated Storybook under
  `Components/Card` with dedicated stories: `Base`, `Job`, `Candidate`,
  `Employer Job`, and `Employer Candidate`. Removed the duplicate top-level
  record-card Storybook entries while keeping every domain card's typed export
  intact. `KpiCard` remains its own top-level Storybook entry since it is a
  metric tile with its own `--kpi-card-*` tokens and does not compose `Card`.

---

## Suggested order of work

1. **Merge the two filter/sort bars** into `FilterSortBar` (Tier 1). Small,
   isolated, 4 call sites, immediate win.
2. **Extract the card shell** into `Card` and migrate the four domain cards to
   compose it (Tier 2), one card at a time, starting with the lowest-usage
   (`EmployerCandidateCard`, 2 sites) to validate the shell before touching
   `CandidateCard` (27 sites).
3. Leave Tiers 3 as-is.

Nothing here should merge two public components that callers use differently; the
only public merge is the two bars, which already share an identical contract.
