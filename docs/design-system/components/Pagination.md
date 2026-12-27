# Pagination

> **Category:** Navigation  
> **Source:** [`src/components/shared/Pagination/Pagination.tsx`](../../../src/components/shared/Pagination/Pagination.tsx)  
> **Import:** `import { Pagination } from "@/components/shared/Pagination";`  
> **Figma:** [Bolt \| Design System](https://www.figma.com/design/R4SLa0NOU3UHMfnEFJJmxp/Bolt-%7C-Design-System)

---

## 1. Component Overview

- **Purpose:** Table and list paging bar with range summary, optional page-size `Dropdown`, ellipsis windowing, and mobile layout.
- **When to use:** Large datasets (> 20 items) split across pages.
- **When NOT to use (alternatives):** Small single-viewport lists.
- **Key use cases:** Standardized UI across recruiter and employer portal views in SuperHire Portal.
- **Component category:** Navigation

---

## 2. Visual Examples

- **Default state:** Renders tokenized surface, border, and foreground values from `--pagination-*`.
- **Variants & sizes:** See [Variants and Options](#7-variants-and-options) and TypeScript union types below.
- **States:** Supports applicable states among `default`, `:hover`, `:active`, `:focus-visible`, `:disabled`, `loading`, `error`, and `success`.
- **Light & dark mode:** Light mode is currently active in `src/tokens/`. Dark mode semantic overrides (`[data-theme="dark"]`) are planned for Phase 3+.
- **Before / after migration:** Replace ad-hoc HTML/CSS elements with `<Pagination />` so styling, contrast, and behavior stay centrally governed by `npm run verify:ds`.

---

## 3. Anatomy

- **Structure:** Nav landmark (required) + Range summary (required) + Page-size dropdown (optional) + Prev button (required) + Page buttons/ellipsis (required) + Next button (required)
- **Sizing & spacing:** Controlled via Tier 3 component tokens (`--pagination-*`) aliased to Tier 2 `--space-*`, `--radius-*`, and `--size-*` tokens in [`src/tokens/components.css`](../../../src/tokens/components.css).
- **Required vs. optional:** Refer to the TypeScript interface in [Code Examples](#9-code-examples).

---

## 4. Usage Guidelines

### Do's
- Import `Pagination` from `@/components/shared/Pagination` or `@/components/shared`.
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

- **Tone & voice:** Numeric range summary (`1–20 of 148`) in tabular numerals.
- **Character limits & recommendations:** Short numeric controls.
- **Capitalization:** Sentence case unless matching proper nouns, acronyms, or uppercase `.text-style-overline` labels.
- **Punctuation:** Avoid trailing periods on labels, buttons, tags, and badges; use periods on full-sentence descriptions and errors.
- **Placeholders & errors:** Use realistic examples (not duplicate labels); make error messages specific and actionable.

---

## 6. Accessibility

- **WCAG target:** WCAG 2.1 AA (≥ 4.5:1 text contrast, ≥ 3:1 focus ring contrast).
- **Roles detected in source:** Semantic native HTML element / presentational.
- **ARIA attributes detected:** `aria-label`, `aria-live`, `aria-hidden`, `aria-current`.
- **Focus management:**
  - `:focus-visible` styles: **Yes**
  - Ref forwarding (`forwardRef`): **Yes**
  - Portal rendering (`createPortal`): **No**
  - Focus trap (`useFocusTrap`): **No**
- **Reduced motion:** Explicit `prefers-reduced-motion` block in CSS: **Yes**
- **Keyboard & screen readers:** Verify full Tab reachability, Enter/Space activation on interactive elements, and meaningful reading order.

---

## 7. Variants and Options

Refer to the exact TypeScript unions extracted from `src/components/shared/Pagination/Pagination.types.ts` in [Section 9](#9-code-examples). Each documented variant maps 1:1 to a CSS Module class and Tier 3 token group under `--pagination-*`.

---

## 8. Behavior and Interactions

- **Click / tap:** Supports callbacks: `onPageChange`, `onPageSizeChange`.
- **Hover & focus:** Interactive surfaces transition using `var(--motion-hover-in)` / `var(--motion-hover-out)` with `var(--motion-ease)`.
- **Animation & transitions:** Never uses `transition: all`; respects `@media (prefers-reduced-motion: reduce)`.
- **Loading / error / success:** Driven by explicit component props or composed with `Skeleton`, `Spinner`, `Alert`, and `Toast`.

---

## 9. Code Examples

### Design Tokens (`--pagination-*`)
```css
--pagination-border: var(--color-border-default);
--pagination-gap: var(--space-1);
--pagination-padding-top: var(--space-4);
--pagination-height: var(--size-control-sm);
--pagination-height-sm: var(--size-control-xs);
--pagination-radius: var(--radius-md);
--pagination-item-fg: var(--color-fg-secondary);
--pagination-item-bg-hover: var(--color-bg-muted);
--pagination-item-fg-hover: var(--color-fg-primary);
--pagination-item-bg-active: var(--color-bg-brand-subtle);
--pagination-item-fg-active: var(--color-fg-link);
--pagination-item-border-active: var(--color-border-brand-subtle);
--pagination-item-fg-disabled: var(--color-fg-disabled);
--pagination-summary-fg: var(--color-fg-tertiary);
--pagination-focus-ring: var(--focus-ring-color);
```

### Development — Basic Usage

```tsx
import { useState } from "react";
import { Pagination } from "@/components/shared/Pagination";
```

Examples below are extracted verbatim from the component's Storybook stories.

#### Interactive
```tsx
() => {
    const [page, setPage] = useState(1);
    const [pageSize, setPageSize] = useState(20);
    return (
      <div style={{ width: "640px", maxWidth: "100%" }}>
        <Pagination
          page={page}
          pageSize={pageSize}
          totalItems={148}
          pageSizeOptions={[10, 20, 50]}
          onPageChange={setPage}
          onPageSizeChange={(n) => {
            setPageSize(n);
            setPage(1);
          }}
        />
      </div>
    );
  }
```

### Development — TypeScript Interface (`Pagination.types.ts`)
```ts
import type { HTMLAttributes } from "react";

export interface PaginationProps extends HTMLAttributes<HTMLElement> {
  page: number;
  pageSize: number;
  totalItems: number;
  pageSizeOptions?: number[];
  siblingCount?: number;
  compact?: boolean;
  disabled?: boolean;
  onPageChange: (page: number) => void;
  onPageSizeChange?: (pageSize: number) => void;
}

```

---

## 10. Responsive Behavior

- Adapts cleanly inside flex and CSS grid parents without horizontal overflow.
- Uses `tabular-nums` globally for stable numeric widths across viewport sizes.
- Interactive targets preserve comfortable hit areas for both mouse and touch input.

---

## 11. Related Components

- **Works well with / related:** [`Table`](./Table.md), [`Dropdown`](./Dropdown.md), [`Icon`](./Icon.md), [`Button`](./Button.md)
- **Verification gate:** `npm run verify:ds && npm run build`

---

## 12. Best Practices

- Prefer `<Pagination />` over building bespoke component copies in feature modules.
- Compose with existing Bolt primitives (`Icon`, `Button`, `Alert`, `Skeleton`, `Spinner`, `EmptyState`).
- Keep visual state driven solely by semantic tokens so future theme overrides work automatically.

---

## 13. Change Log

- **2026-12-23 (v1.0.0):** Generated comprehensive 13-section developer & design documentation page synced with current source types and tokens (1,035 total design tokens verified via `npm run verify:ds`).
