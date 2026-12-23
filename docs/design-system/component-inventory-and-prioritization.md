# Bolt Design System — Component Inventory & Prioritization Plan

A data-driven inventory, scoring rubric, priority matrix, build order, dependency map, and resource plan grounded directly in the **SuperHire Portal** codebase (**27 feature TSX screens** across `recruiter/`, `employer/`, and `preview/`, **36 existing shared components**, and **8 planned missing components**).

---

## 1. Component Discovery (Codebase Audit)

### 1.1 Existing Shared Component Frequency (`src/components/shared/`)
Scanned across **27 feature TSX files** (`src/components/recruiter/`, `src/components/employer/`, `src/preview/`):

| Frequency Tier | Component | Files Using It | Adoption % | Notes |
| :--- | :--- | ---: | ---: | :--- |
| **Universal (50%+)** | `Icon` | 23 | 85% | Encapsulates `lucide-react` (enforced by `verify:ds`) |
| | `Badge` | 18 | 67% | Statuses, priorities, counts |
| | `IconButton` | 16 | 59% | Close, kebab, dismiss triggers |
| | `Button` | 15 | 56% | 5 variants (`danger-secondary` undocumented in old summary) |
| **High (30–49%)** | `Avatar` | 13 | 48% | Solid `success`/`warning` contrast fixed |
| | `Toast` | 13 | 48% | Imperative notifications via `sonner` |
| | `Dropdown` | 11 | 41% | Single/multi select, filter/form/plain |
| | `Tag` | 10 | 37% | Outlined metadata/skill chips (`danger` contrast fixed) |
| | `LinkButton` | 9 | 33% | Inline polymorphic `<button>` / `<a>` |
| | `ActionMenu` | 8 | 30% | Keyboard-navigable overflow menus |
| | `Input` | 8 | 30% | Default `size="lg"` (differs from `SearchInput`/`Dropdown`) |
| | `PageHeader` | 8 | 30% | Collection page headers |
| **Moderate (10–29%)** | `Drawer` | 7 | 26% | Focus trap + portal added |
| | `SearchInput` | 5 | 19% | Wraps `Input` (`size="sm"` default) |
| | `Tab` | 5 | 19% | Underline structural tabs |
| | `Table` | 5 | 19% | Sortable, sticky, embedded/card variants |
| | `KpiCard` | 4 | 15% | Metric summary tile |
| | `Divider` | 3 | 11% | Structural separator |
| | `SegmentedControl` | 3 | 11% | 2–4 option switcher |
| | `Switch` | 3 | 11% | Boolean settings toggle |
| | `Textarea` | 3 | 11% | Multi-line text input |
| **Low / Specialized (<10%)** | `BarChart`, `Card`, `Checkbox`, `DonutChart`, `EmptyState`, `Modal`, `PipelineFunnel`, `Radio`, `SideNavbar`, `Tooltip` | 2 each | 7% | Shell/overlay/chart components (`SideNavbar` = 1 per shell) |
| | `FileUpload` | 1 | 4% | Used in `SubmitCandidate` |
| | `NavItem`, `RollingNumber`, `Milestone`, `PillNav` | 0 direct | 0% | Internal to `SideNavbar` / `KpiCard` or low direct reuse |

### 1.2 Ad-Hoc / Inconsistent Implementations Found
| Raw Element | Hits | Files Affected | Target Replacement |
| :--- | ---: | ---: | :--- |
| Raw `<button>` | **34** | 8 | `Button`, `IconButton`, `LinkButton`, or interactive card/row primitive |
| Raw `<hr>` | **12** | 5 | `Divider` |
| Raw `<input>` | **5** | 2 | `Input`, `SearchInput`, `Checkbox`, or `Radio` |
| Raw `<textarea>`, `<select>`, `<table>`, `role="dialog"`, `role="menu"`, `role="progressbar"` | **0** | 0 | Clean — 100% migrated |

### 1.3 Missing Components Identified
1. **`Alert`** — Inline contextual status/callout banners (currently ad-hoc styled divs like `.bannerDanger` inside forms).
2. **`Skeleton`** — Standalone loading placeholder primitive (currently duplicated inside `KpiCard` and `Table`).
3. **`Spinner`** — Standalone circular loading indicator primitive.
4. **`ConfirmDialog`** — Standardized destructive/confirmation modal preset built on `Modal`.
5. **`Popover`** — Anchored rich interactive overlay (distinct from `Tooltip` and `ActionMenu`).
6. **`Pagination`** — Table/list paging bar.
7. **`Breadcrumb`** — Hierarchical navigation trail.
8. **`ProgressBar`** — Linear completion indicator.

*(Full 5-section handoff specs for all 8 live in [`missing-components-spec.md`](missing-components-spec.md).)*

---

## 2. Component Categories

| Category | Existing Components | Missing / Planned |
| :--- | :--- | :--- |
| **Foundational** | Tokens (`primitives.css`, `global.css`, `components.css`), Typography (`.text-style-*`), `Icon` | Responsive breakpoint tokens, dark-mode semantic tokens, hairline/inset shadow tokens |
| **Basic** | `Button`, `LinkButton`, `IconButton`, `Checkbox`, `Radio`, `Switch` | — |
| **Forms** | `Input`, `Textarea`, `SearchInput`, `Dropdown`, `FileUpload` | `DatePicker` (future), inline validation helper |
| **Navigation** | `SideNavbar`, `NavItem`, `PageHeader`, `Tab`, `SegmentedControl`, `PillNav` | `Breadcrumb`, `Pagination` |
| **Feedback** | `Toast`, `Modal`, `Drawer`, `Tooltip`, `EmptyState` | `Alert`, `Skeleton`, `Spinner`, `ProgressBar`, `ConfirmDialog` |
| **Display** | `Card`, `Badge`, `Tag`, `Avatar`, `KpiCard`, `Milestone`, `RollingNumber` | `ListItem` (if repeated across screens) |
| **Layout** | `Divider` | Shared `Stack` / `Grid` layout primitives (optional) |
| **Complex** | `Table`, `PipelineFunnel`, `DonutChart`, `BarChart`, `ActionMenu` | `Popover`, `RichTextEditor` (future), `Calendar` (future) |

---

## 3. Prioritization Criteria & Scoring

Scale: **1** (lowest) to **5** (highest) across **Usage Frequency**, **Impact**, and **Complexity**.

| Component | Status | Usage (1–5) | Impact (1–5) | Complexity (1–5) | Current State / Risks | Key Dependencies |
| :--- | :--- | :---: | :---: | :---: | :--- | :--- |
| **Tokens & `verify:ds`** | Built | 5 | 5 | 3 | Passing; raw spacing fixed, 62 unused tokens, no dark mode | None (root) |
| **`Icon`** | Built | 5 | 5 | 2 | Clean; 85% adoption; large static bundle map | `lucide-react` |
| **`Button` / `IconButton` / `LinkButton`** | Built | 5 | 5 | 2 | 34 raw `<button>` leaks remain in feature files | Tokens, `Icon` |
| **`Input` / `Textarea` / `SearchInput`** | Built | 4 | 4 | 3 | 5 raw `<input>` leaks; default `size` diverges (`lg` vs `sm`) | Tokens, `Icon` |
| **`Alert`** | **Missing** | 4 | 5 | 2 | Ad-hoc `.bannerDanger` patterns; needs AA contrast + `aria-live` | Tokens, `Icon`, `IconButton` |
| **`Skeleton` & `Spinner`** | **Missing** | 4 | 4 | 1 | Duplicated loading states in `KpiCard` & `Table` | Tokens |
| **`ConfirmDialog`** | **Missing** | 3 | 4 | 2 | Destructive confirmations repeated per feature | `Modal`, `Button`, `Icon` |
| **`Divider`** | Built | 3 | 4 | 1 | 12 raw `<hr>` leaks across 5 files | Tokens |
| **`Badge` / `Tag` / `Avatar`** | Built | 5 | 4 | 2 | Contrast issues fixed; strict semantic split enforced | Tokens, `Icon` |
| **`Dropdown`** | Built | 4 | 4 | 4 | Complex (446L); verify keyboard arrow/focus edge cases | Tokens, `Icon`, `Checkbox`/`Radio` |
| **`Modal` & `Drawer`** | Built | 3 | 5 | 4 | Focus trap & portal fixed; add automated a11y tests | Tokens, `IconButton`, `useFocusTrap` |
| **`Toast`** | Built | 4 | 3 | 2 | Solid via `sonner` | `sonner`, Tokens |
| **`ActionMenu`** | Built | 4 | 3 | 3 | Solid keyboard nav; consider portal option | Tokens, `Icon` |
| **`Tab` / `SegmentedControl` / `PillNav`** | Built | 3 | 3 | 2 | Clean; add `forwardRef` & arrow-key tests | Tokens, `Icon` |
| **`Popover`** | **Missing** | 3 | 3 | 4 | Needed for rich anchored filters/inline editors | Tokens, `createPortal`, `useFocusTrap` |
| **`Pagination`** | **Missing** | 3 | 3 | 2 | Needed as tables grow beyond single viewport | Tokens, `Icon`, `Dropdown` |
| **`ProgressBar`** | **Missing** | 2 | 3 | 2 | Useful for KYC/upload/quota completion | Tokens |
| **`Breadcrumb`** | **Missing** | 2 | 2 | 2 | Helpful for nested portal views | Tokens, `Icon` |
| **`Table`** | Built | 3 | 5 | 5 | High value; add tests + pair with `Pagination` | Tokens, `Icon`, `Skeleton`, `EmptyState` |
| **`DonutChart` / `BarChart` / `PipelineFunnel`** | Built | 2 | 3 | 5 | Complex SVG/motion; already tokenized | Tokens, `RollingNumber` |
| **`DatePicker` / `RichTextEditor` / `Calendar`** | **Future** | 1–2 | 2–3 | 5 | Build only when product roadmap requires | `Popover`, `Input`, `Button` |

---

## 4. Priority Matrix (2×2)

```text
                       LOW IMPACT (1–3)                     HIGH IMPACT (4–5)
              ┌──────────────────────────────────┬──────────────────────────────────┐
              │ P1 — Standardize / Build Second  │ P0 — Must Standardize/Build 1st  │
  HIGH USAGE  │ • Toast (hardening)              │ • Tokens + expanded verify:ds    │
    (4–5)     │ • ActionMenu (portal option)     │ • Button / IconButton / LinkBtn  │
              │                                  │ • Input / Textarea / SearchInput │
              │                                  │ • Alert (NEW)                    │
              │                                  │ • Skeleton & Spinner (NEW)       │
              │                                  │ • Badge / Tag / Avatar           │
              │                                  │ • Dropdown (test & align size)   │
              ├──────────────────────────────────┼──────────────────────────────────┤
              │ P3 — Build Later / As Needed     │ P2 — Build Third (High Leverage) │
  LOW USAGE   │ • Breadcrumb (NEW)               │ • ConfirmDialog (NEW)            │
    (1–3)     │ • ProgressBar (NEW)              │ • Modal & Drawer (a11y tests)    │
              │ • DatePicker (Future)            │ • Divider (migrate 12 raw <hr>)  │
              │ • RichTextEditor (Future)        │ • Table + Pagination (NEW)       │
              │ • Calendar (Future)              │ • Popover (NEW)                  │
              │                                  │ • Tab / SegmentedControl tests   │
              └──────────────────────────────────┴──────────────────────────────────┘
```

---

## 5. Build Order Recommendation

| Tier | Component / Work Item | Why This Tier | Effort | Dependencies First | Suggested Timeline |
| :--- | :--- | :--- | :---: | :--- | :--- |
| **P0** | Migrate 34 raw `<button>`, 5 raw `<input>`, 12 raw `<hr>` | Eliminates ad-hoc styling drift immediately | S–M | Existing `Button`, `Input`, `Divider` | Week 1 |
| **P0** | **`Alert`** (new) | Replaces ad-hoc inline error/info banners with AA-compliant primitive | S | Tokens, `Icon`, `IconButton` | Week 1 |
| **P0** | **`Skeleton` & `Spinner`** (new) | Unifies loading states across `KpiCard`, `Table`, and async views | S | Tokens | Week 1 |
| **P0** | Expand `verify:ds` rules (spacing, shadows, `!important`) | Prevents regressions automatically | S | None | Week 1 |
| **P1** | Form & API alignment (`size` defaults, missing `.types.ts`, `forwardRef`) | Reduces developer friction & subtle alignment bugs | M | P0 tokens | Week 2 |
| **P1** | A11y test suite (Vitest + Testing Library + `axe-core` / Playwright) | Verifies `Modal`, `Drawer`, `Dropdown`, `ActionMenu`, `Tab`, `Input` | M | P0/P1 APIs stable | Week 2–3 |
| **P2** | **`ConfirmDialog`** (new) | Standardizes destructive actions across team/job/billing flows | S | `Modal`, `Button`, `Icon` | Week 3 |
| **P2** | **`Pagination`** (new) | Completes `Table` for larger datasets | S | `Icon`, `Dropdown` | Week 3 |
| **P2** | **`Popover`** (new) | Unlocks rich anchored filters & future `DatePicker` | M | `createPortal`, `useFocusTrap` | Week 4 |
| **P2** | Token cleanup (prune 62 unused tokens) | Tightens token surface before dark mode | S | `verify:ds` | Week 4 |
| **P3** | **`ProgressBar`** (new) | Clean completion bar for KYC/upload/quota UI | S | Tokens | Week 5 |
| **P3** | **`Breadcrumb`** (new) | Supports deeper multi-level navigation paths | S | `Icon` | Week 5 |
| **P3** | `DatePicker`, `RichTextEditor`, `Calendar`, Dark Mode | High complexity — build only on roadmap trigger | L | `Popover`, `Input`, semantic dark tokens | Backlog |

---

## 6. Phase 1 — Must Build / Harden First (Weeks 1–2)
- **Foundations:** Finalize 3-tier tokens (`src/tokens/`), expand `scripts/verify-design-system.mjs` (raw spacing, non-token shadows, `!important`), and prune stray unused tokens.
- **Core primitives:** Migrate the remaining **34 raw `<button>`**, **5 raw `<input>`**, and **12 raw `<hr>`** elements to `Button` / `IconButton` / `LinkButton`, `Input`, and `Divider`.
- **New must-haves:** Build `Alert`, `Skeleton`, and `Spinner` per [`missing-components-spec.md`](missing-components-spec.md).
- **Rationale:** These components touch **56–85%** of screens and every higher-level component depends on them.

## 7. Phase 2 — Standardize & Stabilize Second (Weeks 2–4)
- **Form & navigation consistency:** Align default `size` across `Input` / `SearchInput` / `Dropdown`, add missing `.types.ts` files (`NavItem`, `PageHeader`, `RollingNumber`), and add `forwardRef` to the remaining 11 shared components.
- **Overlays & workflows:** Build `ConfirmDialog` (built on `Modal`), `Pagination` (paired with `Table`), and `Popover`.
- **Quality gate:** Add unit + accessibility tests for interactive primitives (`Modal`, `Drawer`, `Dropdown`, `ActionMenu`, `Tab`, `Input`).
- **Rationale:** High leverage for workflow velocity and regression safety once Phase 1 foundations are locked.

## 8. Phase 3+ — Build Later / As Needed (Week 5+)
- **Secondary display/nav:** `ProgressBar`, `Breadcrumb`, and standalone `ListItem` (only if repetition warrants it).
- **Complex / roadmap-driven:** `DatePicker`, `RichTextEditor`, `Calendar`, and dark-mode `[data-theme="dark"]` token overrides.
- **Rationale:** Lower current frequency or high engineering cost; building before concrete product requirements creates maintenance overhead.

---

## 9. Component Relationships Map

```mermaid
flowchart LR
  Tokens["Tokens (primitives -> global -> components)"]
  Icon["Icon"]
  Button["Button / IconButton / LinkButton"]
  Input["Input / Textarea"]
  SearchInput["SearchInput"]
  Dropdown["Dropdown"]
  Checkbox["Checkbox / Radio"]
  Modal["Modal / Drawer"]
  ConfirmDialog["ConfirmDialog"]
  Popover["Popover"]
  Skeleton["Skeleton / Spinner"]
  EmptyState["EmptyState"]
  Table["Table"]
  Pagination["Pagination"]
  KpiCard["KpiCard"]
  SideNavbar["SideNavbar"]
  NavItem["NavItem"]
  Avatar["Avatar"]
  PageHeader["PageHeader"]

  Tokens --> Icon
  Tokens --> Button
  Tokens --> Input
  Tokens --> Skeleton
  Tokens --> Avatar
  Input --> SearchInput
  Icon --> SearchInput
  Icon --> Dropdown
  Checkbox --> Dropdown
  Icon --> Button
  Button --> Modal
  Icon --> Modal
  Modal --> ConfirmDialog
  Button --> ConfirmDialog
  Icon --> ConfirmDialog
  Popover --> DatePicker["DatePicker (Future)"]
  Input --> DatePicker
  Button --> DatePicker
  Button --> Table
  Checkbox --> Table
  Icon --> Table
  Skeleton --> Table
  EmptyState --> Table
  Pagination --> Table
  Icon --> Pagination
  Dropdown --> Pagination
  Skeleton --> KpiCard
  NavItem --> SideNavbar
  Avatar --> SideNavbar
  Icon --> SideNavbar
  SearchInput --> PageHeader
  Button --> PageHeader
```

---

## 10. Resource Planning

| Phase | Duration | Design Effort | Frontend Dev Effort | Team Needed | Key Tools & Resources |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Phase 1 (P0)** | 1–2 weeks | ~1–2 days (audit `Alert`, `Skeleton`, `Spinner` in Figma) | ~4–5 days | 1 Design Systems Engineer, 1 Product Designer (part-time) | Figma (`Bolt \| Design System`), Vite, `npm run verify:ds`, `tsc` |
| **Phase 2 (P1–P2)** | 2–3 weeks | ~2–3 days (`ConfirmDialog`, `Pagination`, `Popover` specs & states) | ~7–10 days | 1–2 Frontend Engineers, 1 Product Designer, 1 QA/A11y reviewer | Vitest, Testing Library, `axe-core` / Playwright, Storybook (optional) |
| **Phase 3+ (P3)** | Ongoing / backlog | ~1 day per component (`ProgressBar`, `Breadcrumb`) + 1–2 wks if dark mode / `DatePicker` | ~2–3 days (small) / 1–2 wks (complex/dark mode) | Scoped per feature squad | Figma Variables (dark mode), `docs/design-system/specs/` |

### Recommended Immediate Next Step
Kick off **Phase 1 (Week 1)** by building `Alert`, `Skeleton`, and `Spinner` from [`missing-components-spec.md`](missing-components-spec.md) and migrating the 12 raw `<hr>` tags to `Divider` and 5 raw `<input>` tags to `Input`.
