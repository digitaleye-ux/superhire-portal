# Table

> **Category:** Complex / Display  
> **Source:** [`src/components/shared/Table/Table.tsx`](../../../src/components/shared/Table/Table.tsx)  
> **Import:** `import { Table } from "@/components/shared/Table";`  
> **Figma:** [Bolt \| Design System](https://www.figma.com/design/R4SLa0NOU3UHMfnEFJJmxp/Bolt-%7C-Design-System)

---

## 1. Component Overview

- **Purpose:** Typed high-density data table with sorting, sticky header, selection, expandable rows, skeletons, and `EmptyState`.
- **When to use:** Structured multi-column tabular data.
- **When NOT to use (alternatives):** Visual card grids (`Card`) or simple key-value lists.
- **Key use cases:** Standardized UI across recruiter and employer portal views in SuperHire Portal.
- **Component category:** Complex / Display

---

## 2. Visual Examples

- **Default state:** Renders tokenized surface, border, and foreground values from `--table-*`.
- **Variants & sizes:** See [Variants and Options](#7-variants-and-options) and TypeScript union types below.
- **States:** Supports applicable states among `default`, `:hover`, `:active`, `:focus-visible`, `:disabled`, `loading`, `error`, and `success`.
- **Light & dark mode:** Light mode is currently active in `src/tokens/`. Dark mode semantic overrides (`[data-theme="dark"]`) are planned for Phase 3+.
- **Before / after migration:** Replace ad-hoc HTML/CSS elements with `<Table />` so styling, contrast, and behavior stay centrally governed by `npm run verify:ds`.

---

## 3. Anatomy

- **Structure:** Scroll wrapper (required) + Sticky `<thead>` (optional) + Sortable `<th>` headers + `<tbody>` rows + Expanded row slot (optional) + EmptyState/Skeleton states
- **Sizing & spacing:** Controlled via Tier 3 component tokens (`--table-*`) aliased to Tier 2 `--space-*`, `--radius-*`, and `--size-*` tokens in [`src/tokens/components.css`](../../../src/tokens/components.css).
- **Required vs. optional:** Refer to the TypeScript interface in [Code Examples](#9-code-examples).

---

## 4. Usage Guidelines

### Do's
- Import `Table` from `@/components/shared/Table` or `@/components/shared`.
- Use only documented variant and size unions (strictly closed in TypeScript).
- Rely on `--color-*`, `--space-*`, and `.text-style-*` tokens rather than local overrides.
- Provide clear accessible labels whenever visual text is absent.

### Don'ts
- Do not hand-roll custom HTML/CSS equivalents in feature folders.
- Do not pass raw hex/rgba values, `--primitive-*`, or CSS fallbacks (`var(--x, fallback)`).
- Do not import icons directly from `lucide-react` — always use `@/components/shared/Icon`.
- Do not strip `:focus-visible` outlines without an equivalent high-contrast indicator.

---

## 5. Content Guidelines

- **Tone & voice:** Short column headers; right-align numeric columns with `tabular-nums`.
- **Character limits & recommendations:** Headers ≤ 24 chars.
- **Capitalization:** Sentence case unless matching proper nouns, acronyms, or uppercase `.text-style-overline` labels.
- **Punctuation:** Avoid trailing periods on labels, buttons, tags, and badges; use periods on full-sentence descriptions and errors.
- **Placeholders & errors:** Use realistic examples (not duplicate labels); make error messages specific and actionable.

---

## 6. Accessibility

- **WCAG target:** WCAG 2.1 AA (≥ 4.5:1 text contrast, ≥ 3:1 focus ring contrast).
- **Roles detected in source:** Semantic native HTML element / presentational.
- **ARIA attributes detected:** `aria-label`, `aria-sort`, `aria-hidden`, `aria-selected`, `aria-expanded`.
- **Focus management:**
  - `:focus-visible` styles: **Yes**
  - Ref forwarding (`forwardRef`): **Not yet wired**
  - Portal rendering (`createPortal`): **No**
  - Focus trap (`useFocusTrap`): **No**
- **Reduced motion:** Explicit `prefers-reduced-motion` block in CSS: **Yes**
- **Keyboard & screen readers:** Verify full Tab reachability, Enter/Space activation on interactive elements, and meaningful reading order.

---

## 7. Variants and Options

Refer to the exact TypeScript unions extracted from `src/components/shared/Table/Table.types.ts` in [Section 9](#9-code-examples). Each documented variant maps 1:1 to a CSS Module class and Tier 3 token group under `--table-*`.

---

## 8. Behavior and Interactions

- **Click / tap:** Supports callbacks: `onSort`, `onRowClick`.
- **Hover & focus:** Interactive surfaces transition using `var(--motion-hover-in)` / `var(--motion-hover-out)` with `var(--motion-ease)`.
- **Animation & transitions:** Never uses `transition: all`; respects `@media (prefers-reduced-motion: reduce)`.
- **Loading / error / success:** Driven by explicit component props or composed with `Skeleton`, `Spinner`, `Alert`, and `Toast`.

---

## 9. Code Examples

### Design Tokens (`--table-*`)
```css
--table-bg: var(--color-bg-surface);
--table-bg-subtle: var(--color-bg-subtle);
--table-border: var(--color-border-default);
--table-row-border: var(--color-border-subtle);
--table-row-bg-hover: var(--color-bg-subtle);
--table-row-bg-active: var(--color-bg-muted);
--table-row-bg-selected: var(--color-bg-brand-subtle);
--table-header-bg: var(--color-bg-subtle);
--table-header-fg: var(--color-fg-tertiary);
--table-header-fg-hover: var(--color-fg-primary);
--table-header-fg-active: var(--color-fg-link);
--table-skeleton-bg: var(--color-bg-muted);
--table-cell-fg: var(--color-fg-secondary);
--table-cell-fg-strong: var(--color-fg-primary);
--table-radius: var(--radius-lg);
```

### Development — Basic Usage

```tsx
import { Badge } from "@/components/shared/Badge";
import { Table } from "@/components/shared/Table";
```

Examples below are extracted verbatim from the component's Storybook stories.

#### Default
```tsx
<div style={{ width: "680px", maxWidth: "100%" }}>
  <Table
    data={ROWS}
    getRowKey={(r) => r.id}
    columns={[
      { key: "name", header: "Candidate", render: (r) => r.name },
      { key: "role", header: "Role", render: (r) => r.role },
      { key: "status", header: "Status", render: (r) => <Badge variant="brand" size="sm">{r.status}</Badge> },
      { key: "ctc", header: "CTC", numeric: true, render: (r) => r.ctc },
    ]}
  />
</div>
```

### Development — TypeScript Interface (`Table.types.ts`)
```ts
import type { ReactNode } from "react";

export type TableAlign = "left" | "center" | "right";
export type TableDensity = "compact" | "default" | "comfortable";
export type TableVariant = "default" | "subtle" | "bordered";
export type TableSortDirection = "asc" | "desc";

export interface TableColumn<T> {
  /** Unique column identifier */
  key: string;
  /** Column header label or node */
  header: ReactNode;
  /** Cell horizontal alignment (defaults to "right" when numeric=true, otherwise "left") */
  align?: TableAlign;
  /** CSS width for fixed-layout columns (e.g. "36%", "140px") */
  width?: string;
  /** Enables tabular-nums and defaults alignment to right */
  numeric?: boolean;
  /** Marks column as sortable (triggers onSort when header is clicked) */
  sortable?: boolean;
  /** Cell renderer */
  render: (row: T, index: number) => ReactNode;
  /** Optional custom header class */
  headerClassName?: string;
  /** Optional custom cell class */
  cellClassName?: string;
}

export interface TableProps<T> {
  /** Column definitions */
  columns: TableColumn<T>[];
  /** Array of row data items */
  data: T[];
  /** Unique row key extractor */
  getRowKey: (row: T, index: number) => string | number;
  /** Optional click handler making rows interactive and keyboard-accessible */
  onRowClick?: (row: T) => void;
  /** Controlled selected row key */
  selectedRowKey?: string | number | null;
  /** Controlled expanded row key (accordion mode) */
  expandedRowKey?: string | number | null;
  /** Expanded content renderer spanning the full row width */
  renderExpandedRow?: (row: T, index: number) => ReactNode;
  /** Visual surface variant (default: "default") */
  variant?: TableVariant;
```

---

## 10. Responsive Behavior

- Adapts cleanly inside flex and CSS grid parents without horizontal overflow.
- Uses `tabular-nums` globally for stable numeric widths across viewport sizes.
- Interactive targets preserve comfortable hit areas for both mouse and touch input.

---

## 11. Related Components

- **Works well with / related:** [`Pagination`](./Pagination.md), [`Skeleton`](./Skeleton.md), [`EmptyState`](./EmptyState.md), [`Badge`](./Badge.md), [`Checkbox`](./Checkbox.md)
- **Verification gate:** `npm run verify:ds && npm run build`

---

## 12. Best Practices

- Prefer `<Table />` over building bespoke component copies in feature modules.
- Compose with existing Bolt primitives (`Icon`, `Button`, `Alert`, `Skeleton`, `Spinner`, `EmptyState`).
- Keep visual state driven solely by semantic tokens so future theme overrides work automatically.

---

## 13. Change Log

- **2026-12-23 (v1.0.0):** Generated comprehensive 13-section developer & design documentation page synced with current source types and tokens (1,035 total design tokens verified via `npm run verify:ds`).
