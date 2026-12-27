# CandidateSortFilterBar

> **Category:** Forms / Filtering  
> **Source:** [`src/components/shared/CandidateSortFilterBar/CandidateSortFilterBar.tsx`](../../../src/components/shared/CandidateSortFilterBar/CandidateSortFilterBar.tsx)  
> **Import:** `import { CandidateSortFilterBar } from "@/components/shared/CandidateSortFilterBar";`  
> **Figma:** [Bolt \| Design System](https://www.figma.com/design/R4SLa0NOU3UHMfnEFJJmxp/Bolt-%7C-Design-System)

---

## 1. Component Overview

- **Purpose:** Horizontal filter and sort toolbar for candidate lists, sharing layout tokens and styles from `SortFilterBar.module.css`.
- **When to use:** Above candidate grids in the recruiter portal (Status + Company multi-select filters and Sort dropdown).
- **When NOT to use (alternatives):** Job grids (`SortFilterBar`).
- **Key use cases:** Standardized candidate filtering across SuperHire Portal.
- **Component category:** Forms / Filtering

---

## 2. Visual Examples

- **Default state:** Shares tokenized layout and spacing directly from `SortFilterBar.module.css`.
- **States:** Supports active multi-select filter counts, selected sort option, and conditional reset link.
- **Light & dark mode:** Light mode is currently active in `src/tokens/`. Dark mode semantic overrides (`[data-theme="dark"]`) are planned for Phase 3+.

---

## 3. Anatomy

- **Structure:** Left filter group (Status + Company multi-select `Dropdown` controls + optional Reset `LinkButton`) + Right sort control (`Dropdown`).
- **Sizing & spacing:** Reuses `SortFilterBar.module.css` (`--space-*`, `--dropdown-height-sm`, `--radius-md`).
- **Required vs. optional:** Refer to the TypeScript interface in [Code Examples](#9-code-examples).

---

## 4. Usage Guidelines

### Do's
- Import `CandidateSortFilterBar`, `CandidateFilterState`, `CANDIDATE_FILTER_OPTIONS`, and `CANDIDATE_SORT_OPTIONS` from `@/components/shared/CandidateSortFilterBar`.
- Override `filterOptions` to scope company options dynamically to loaded candidates.

### Don'ts
- Do not duplicate `SortFilterBar.module.css` in feature folders.

---

## 5. Content Guidelines

- **Tone & voice:** Concise filter labels (`Status`, `Company`) and clear sort labels (`Recently updated`, `Recently submitted`, `Highest commission`, `Best match`, `Name (A–Z)`).
- **Capitalization:** Sentence case for statuses and sort labels; proper nouns for company names.
- **Punctuation:** Avoid trailing periods on options.

---

## 6. Accessibility

- **WCAG target:** WCAG 2.1 AA (≥ 4.5:1 text contrast, ≥ 3:1 focus ring contrast).
- **Roles detected in source:** Delegates roles to child `Dropdown` and `LinkButton` components.
- **ARIA attributes detected:** `aria-hidden` (plus full ARIA support inside `Dropdown`).
- **Focus management:**
  - `:focus-visible` styles: **Inherited from `Dropdown` / `LinkButton`**
  - Ref forwarding (`forwardRef`): **No**
  - Portal rendering (`createPortal`): **No**
  - Focus trap (`useFocusTrap`): **No**
- **Reduced motion:** Global token override via `prefers-reduced-motion`.

---

## 7. Variants and Options

Default exports: `CANDIDATE_FILTER_OPTIONS` (Status, Company) and `CANDIDATE_SORT_OPTIONS`.

---

## 8. Behavior and Interactions

- **Click / tap:** `onFiltersChange` emits full next `CandidateFilterState`; `onSortChange` emits next sort key.
- **Reset:** Clears all active filter selections.

---

## 9. Code Examples

### Development — Basic Usage
```tsx
import { CandidateSortFilterBar } from "@/components/shared/CandidateSortFilterBar";

<CandidateSortFilterBar
  filters={filters}
  onFiltersChange={setFilters}
  sort={sort}
  onSortChange={setSort}
/>
```

### Development — TypeScript Interface (`CandidateSortFilterBar.types.ts`)
```ts
import type { DropdownOption } from "@/components/shared/Dropdown";

export interface CandidateFilterState {
  status: string[];
  company: string[];
}

export interface CandidateSortFilterBarProps {
  filters: CandidateFilterState;
  onFiltersChange: (next: CandidateFilterState) => void;
  sort: string;
  onSortChange: (value: string) => void;
  filterOptions?: typeof CANDIDATE_FILTER_OPTIONS;
  className?: string;
}
```

---

## 10. Responsive Behavior

- Wraps cleanly on narrower viewports without horizontal overflow.

---

## 11. Related Components

- **Works well with / related:** [`SortFilterBar`](./SortFilterBar.md), [`Dropdown`](./Dropdown.md), [`LinkButton`](./LinkButton.md), [`CandidateCard`](./CandidateCard.md)
- **Verification gate:** `npm run verify:ds && npm run build`

---

## 12. Best Practices

- Pair with `EmptyState` when active filters return zero candidates.

---

## 13. Change Log

- **2026-12-23 (v1.0.0):** Promoted from `src/components/recruiter/CandidateSortFilterBar` to `src/components/shared/CandidateSortFilterBar`, exported from the shared barrel, and documented (1,035 total design tokens verified via `npm run verify:ds`).
