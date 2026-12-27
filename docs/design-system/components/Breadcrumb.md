# Breadcrumb

> **Category:** Navigation  
> **Source:** [`src/components/shared/Breadcrumb/Breadcrumb.tsx`](../../../src/components/shared/Breadcrumb/Breadcrumb.tsx)  
> **Import:** `import { Breadcrumb } from "@/components/shared/Breadcrumb";`  
> **Figma:** [Bolt \| Design System](https://www.figma.com/design/R4SLa0NOU3UHMfnEFJJmxp/Bolt-%7C-Design-System)

---

## 1. Component Overview

- **Purpose:** Secondary horizontal navigation trail showing hierarchy and parent routes.
- **When to use:** Views are nested ≥ 2 levels deep inside the portal.
- **When NOT to use (alternatives):** Primary app navigation (`SideNavbar`) or sibling view switching (`Tab`, `PillNav`, `SegmentedControl`).
- **Key use cases:** Standardized UI across recruiter and employer portal views in SuperHire Portal.
- **Component category:** Navigation

---

## 2. Visual Examples

- **Default state:** Renders tokenized surface, border, and foreground values from `--breadcrumb-*`.
- **Variants & sizes:** See [Variants and Options](#7-variants-and-options) and TypeScript union types below.
- **States:** Supports applicable states among `default`, `:hover`, `:active`, `:focus-visible`, `:disabled`, `loading`, `error`, and `success`.
- **Light & dark mode:** Light mode is currently active in `src/tokens/`. Dark mode semantic overrides (`[data-theme="dark"]`) are planned for Phase 3+.
- **Before / after migration:** Replace ad-hoc HTML/CSS elements with `<Breadcrumb />` so styling, contrast, and behavior stay centrally governed by `npm run verify:ds`.

---

## 3. Anatomy

- **Structure:** Nav landmark (required) + Ordered list (required) + Item[] (required: optional Icon + Label) + Separator (required between items) + Ellipsis (optional when collapsed)
- **Sizing & spacing:** Controlled via Tier 3 component tokens (`--breadcrumb-*`) aliased to Tier 2 `--space-*`, `--radius-*`, and `--size-*` tokens in [`src/tokens/components.css`](../../../src/tokens/components.css).
- **Required vs. optional:** Refer to the TypeScript interface in [Code Examples](#9-code-examples).

---

## 4. Usage Guidelines

### Do's
- Import `Breadcrumb` from `@/components/shared/Breadcrumb` or `@/components/shared`.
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

- **Tone & voice:** Match destination page titles verbatim. Sentence case, no trailing punctuation.
- **Character limits & recommendations:** Each label ≤ 24 chars (truncates with ellipsis beyond tooltip width).
- **Capitalization:** Sentence case unless matching proper nouns, acronyms, or uppercase `.text-style-overline` labels.
- **Punctuation:** Avoid trailing periods on labels, buttons, tags, and badges; use periods on full-sentence descriptions and errors.
- **Placeholders & errors:** Use realistic examples (not duplicate labels); make error messages specific and actionable.

---

## 6. Accessibility

- **WCAG target:** WCAG 2.1 AA (≥ 4.5:1 text contrast, ≥ 3:1 focus ring contrast).
- **Roles detected in source:** Semantic native HTML element / presentational.
- **ARIA attributes detected:** `aria-label`, `aria-hidden`, `aria-current`, `aria-disabled`.
- **Focus management:**
  - `:focus-visible` styles: **Yes**
  - Ref forwarding (`forwardRef`): **Yes**
  - Portal rendering (`createPortal`): **No**
  - Focus trap (`useFocusTrap`): **No**
- **Reduced motion:** Explicit `prefers-reduced-motion` block in CSS: **Yes**
- **Keyboard & screen readers:** Verify full Tab reachability, Enter/Space activation on interactive elements, and meaningful reading order.

---

## 7. Variants and Options

Refer to the exact TypeScript unions extracted from `src/components/shared/Breadcrumb/Breadcrumb.types.ts` in [Section 9](#9-code-examples). Each documented variant maps 1:1 to a CSS Module class and Tier 3 token group under `--breadcrumb-*`.

---

## 8. Behavior and Interactions

- **Click / tap:** Supports callbacks: `onClick`.
- **Hover & focus:** Interactive surfaces transition using `var(--motion-hover-in)` / `var(--motion-hover-out)` with `var(--motion-ease)`.
- **Animation & transitions:** Never uses `transition: all`; respects `@media (prefers-reduced-motion: reduce)`.
- **Loading / error / success:** Driven by explicit component props or composed with `Skeleton`, `Spinner`, `Alert`, and `Toast`.

---

## 9. Code Examples

### Design Tokens (`--breadcrumb-*`)
```css
--breadcrumb-gap: var(--space-1-5);
--breadcrumb-item-padding-y: var(--space-0-5);
--breadcrumb-item-padding-x: var(--space-1);
--breadcrumb-item-radius: var(--radius-sm);
--breadcrumb-fg: var(--color-fg-tertiary);
--breadcrumb-fg-hover: var(--color-fg-primary);
--breadcrumb-fg-active: var(--color-fg-link);
--breadcrumb-fg-current: var(--color-fg-primary);
--breadcrumb-fg-disabled: var(--color-fg-disabled);
--breadcrumb-separator-fg: var(--color-fg-placeholder);
--breadcrumb-focus-ring: var(--focus-ring-color);
```

### Development — Basic Usage

```tsx
import { Breadcrumb } from "@/components/shared/Breadcrumb";
```

Examples below are extracted verbatim from the component's Storybook stories.

#### Default
```tsx
<Breadcrumb items={[
      { id: "jobs", label: "Jobs", href: "#jobs" },
      { id: "fe", label: "Senior Frontend Engineer", href: "#fe" },
      { id: "candidates", label: "Candidates" },
    ]} />
```

#### Collapsed
```tsx
<Breadcrumb maxItems={4} items={[
      { id: "1", label: "Home", href: "#" },
      { id: "2", label: "Employer", href: "#" },
      { id: "3", label: "Engineering", href: "#" },
      { id: "4", label: "Frontend", href: "#" },
      { id: "5", label: "Candidates" },
    ]} />
```

### Development — TypeScript Interface (`Breadcrumb.types.ts`)
```ts
import type { HTMLAttributes, MouseEvent, ReactNode } from "react";

export interface BreadcrumbItem {
  id: string;
  label: ReactNode;
  href?: string;
  onClick?: (event: MouseEvent<HTMLElement>) => void;
  disabled?: boolean;
  icon?: ReactNode;
}

export interface BreadcrumbProps extends HTMLAttributes<HTMLElement> {
  items: BreadcrumbItem[];
  separator?: ReactNode;
  maxItems?: number;
  ariaLabel?: string;
}

```

---

## 10. Responsive Behavior

- Adapts cleanly inside flex and CSS grid parents without horizontal overflow.
- Uses `tabular-nums` globally for stable numeric widths across viewport sizes.
- Interactive targets preserve comfortable hit areas for both mouse and touch input.

---

## 11. Related Components

- **Works well with / related:** [`PageHeader`](./PageHeader.md), [`SideNavbar`](./SideNavbar.md), [`Tab`](./Tab.md), [`Icon`](./Icon.md)
- **Verification gate:** `npm run verify:ds && npm run build`

---

## 12. Best Practices

- Prefer `<Breadcrumb />` over building bespoke component copies in feature modules.
- Compose with existing Bolt primitives (`Icon`, `Button`, `Alert`, `Skeleton`, `Spinner`, `EmptyState`).
- Keep visual state driven solely by semantic tokens so future theme overrides work automatically.

---

## 13. Change Log

- **2026-12-23 (v1.0.0):** Generated comprehensive 13-section developer & design documentation page synced with current source types and tokens (1,035 total design tokens verified via `npm run verify:ds`).
