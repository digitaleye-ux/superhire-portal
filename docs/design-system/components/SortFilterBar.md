# SortFilterBar

> **Category:** Forms / Filtering  
> **Source:** [`src/components/shared/SortFilterBar/SortFilterBar.tsx`](../../../src/components/shared/SortFilterBar/SortFilterBar.tsx)  
> **Import:** `import { SortFilterBar } from "@/components/shared/SortFilterBar";`  
> **Figma:** [Bolt \| Design System](https://www.figma.com/design/R4SLa0NOU3UHMfnEFJJmxp/Bolt-%7C-Design-System)

---

## 1. Component Overview

- **Purpose:** Horizontal filter and sort toolbar composed of multi-select `Dropdown` filters (Commission, Experience, Location), a single-select Sort `Dropdown`, and a conditional `Reset filters` `LinkButton`.
- **When to use:** Above job listing grids (Explore / Claimed roles).
- **When NOT to use (alternatives):** Candidate lists (`CandidateSortFilterBar`) or simple binary switches (`SegmentedControl`).
- **Key use cases:** Standardized job filtering across recruiter portal views in SuperHire Portal.
- **Component category:** Forms / Filtering

---

## 2. Visual Examples

- **Default state:** Renders tokenized layout and surface values using `--space-*`, `--color-bg-surface`, `--color-border-default`, `--dropdown-height-sm`, and `--radius-md`.
- **States:** Supports active filter counts, selected sort option, and reset action visibility.
- **Light & dark mode:** Light mode is currently active in `src/tokens/`. Dark mode semantic overrides (`[data-theme="dark"]`) are planned for Phase 3+.

---

## 3. Anatomy

- **Structure:** Left filter group (multi-select `Dropdown` controls + optional Reset `LinkButton`) + Right sort control (`Dropdown`).
- **Sizing & spacing:** Driven by `--space-*`, `--dropdown-height-sm`, and `--radius-md`.
- **Required vs. optional:** Refer to the TypeScript interface in [Code Examples](#9-code-examples).

---

## 4. Usage Guidelines

### Do's
- Import `SortFilterBar`, `FilterState`, `FILTER_OPTIONS`, and `SORT_OPTIONS` from `@/components/shared/SortFilterBar`.
- Provide scoped `filterOptions` when filtering a subset of loaded jobs.

### Don'ts
- Do not build bespoke filter bars with inline `<select>` elements.

---

## 5. Content Guidelines

- **Tone & voice:** Short filter nouns (`Commission`, `Experience`, `Location`) and clear sort phrases (`Newest first`, `Highest commission`).
- **Capitalization:** Sentence case throughout.
- **Punctuation:** Avoid trailing periods on options or reset labels.

---

## 6. Accessibility

- **WCAG target:** WCAG 2.1 AA (≥ 4.5:1 text contrast, ≥ 3:1 focus ring contrast).
- **Roles detected in source:** Delegates roles to child `Dropdown` and `LinkButton` components.
- **ARIA attributes detected:** `aria-hidden` (plus full ARIA menus/listbox support inside `Dropdown`).
- **Focus management:**
  - `:focus-visible` styles: **Inherited from `Dropdown` / `LinkButton`**
  - Ref forwarding (`forwardRef`): **No**
  - Portal rendering (`createPortal`): **No**
  - Focus trap (`useFocusTrap`): **No**
- **Reduced motion:** Global token override via `prefers-reduced-motion`.

---

## 7. Variants and Options

Default option exports: `FILTER_OPTIONS` (Commission, Experience, Location) and `SORT_OPTIONS` (Recommended, Newest first, Oldest first, Highest commission, Highest salary).

---

## 8. Behavior and Interactions

- **Click / tap:** `onFiltersChange` emits full next `FilterState`; `onSortChange` emits next sort key.
- **Reset:** Resets all active filter arrays to `[]`.

---

## 9. Code Examples

### Development — Basic Usage
```tsx
import { SortFilterBar } from "@/components/shared/SortFilterBar";

<SortFilterBar
  filters={filters}
  onFiltersChange={setFilters}
  sort={sort}
  onSortChange={setSort}
/>
```

### Development — TypeScript Interface (`SortFilterBar.types.ts`)
```ts
import type { DropdownOption } from "@/components/shared/Dropdown";

export interface FilterState {
  commission: string[];
  experience: string[];
  location: string[];
}

export interface SortFilterBarProps {
  filters: FilterState;
  onFiltersChange: (next: FilterState) => void;
  sort: string;
  onSortChange: (value: string) => void;
  filterOptions?: typeof FILTER_OPTIONS;
  className?: string;
}
```

---

## 10. Responsive Behavior

- Wraps cleanly on narrower viewports without horizontal page overflow.

---

## 11. Related Components

- **Works well with / related:** [`CandidateSortFilterBar`](./CandidateSortFilterBar.md), [`Dropdown`](./Dropdown.md), [`LinkButton`](./LinkButton.md), [`JobCard`](./JobCard.md)
- **Verification gate:** `npm run verify:ds && npm run build`

---

## 12. Best Practices

- Keep filter and sort state synchronized with the grid's empty-state reset action.

---

## 13. Change Log

- **2026-12-23 (v1.0.0):** Promoted from `src/components/recruiter/SortFilterBar` to `src/components/shared/SortFilterBar`, exported from the shared barrel, and documented (1,035 total design tokens verified via `npm run verify:ds`).
