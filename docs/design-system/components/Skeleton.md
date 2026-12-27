# Skeleton

> **Category:** Feedback  
> **Source:** [`src/components/shared/Skeleton/Skeleton.tsx`](../../../src/components/shared/Skeleton/Skeleton.tsx)  
> **Import:** `import { Skeleton } from "@/components/shared/Skeleton";`  
> **Figma:** [Bolt \| Design System](https://www.figma.com/design/R4SLa0NOU3UHMfnEFJJmxp/Bolt-%7C-Design-System)

---

## 1. Component Overview

- **Purpose:** Low-motion shimmer placeholder mirroring content layout during initial data fetches.
- **When to use:** Initial card/page/table loads where final layout geometry is known.
- **When NOT to use (alternatives):** Short button waits (`Spinner` / `Button loading`).
- **Key use cases:** Standardized UI across recruiter and employer portal views in SuperHire Portal.
- **Component category:** Feedback

---

## 2. Visual Examples

- **Default state:** Renders tokenized surface, border, and foreground values from `--skeleton-*`.
- **Variants & sizes:** See [Variants and Options](#7-variants-and-options) and TypeScript union types below.
- **States:** Supports applicable states among `default`, `:hover`, `:active`, `:focus-visible`, `:disabled`, `loading`, `error`, and `success`.
- **Light & dark mode:** Light mode is currently active in `src/tokens/`. Dark mode semantic overrides (`[data-theme="dark"]`) are planned for Phase 3+.
- **Before / after migration:** Replace ad-hoc HTML/CSS elements with `<Skeleton />` so styling, contrast, and behavior stay centrally governed by `npm run verify:ds`.

---

## 3. Anatomy

- **Structure:** Placeholder shape (`text` / `rect` / `circle`) or stacked line group
- **Sizing & spacing:** Controlled via Tier 3 component tokens (`--skeleton-*`) aliased to Tier 2 `--space-*`, `--radius-*`, and `--size-*` tokens in [`src/tokens/components.css`](../../../src/tokens/components.css).
- **Required vs. optional:** Refer to the TypeScript interface in [Code Examples](#9-code-examples).

---

## 4. Usage Guidelines

### Do's
- Import `Skeleton` from `@/components/shared/Skeleton` or `@/components/shared`.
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

- **Tone & voice:** Non-textual; pair container with `aria-busy="true"`.
- **Character limits & recommendations:** N/A.
- **Capitalization:** Sentence case unless matching proper nouns, acronyms, or uppercase `.text-style-overline` labels.
- **Punctuation:** Avoid trailing periods on labels, buttons, tags, and badges; use periods on full-sentence descriptions and errors.
- **Placeholders & errors:** Use realistic examples (not duplicate labels); make error messages specific and actionable.

---

## 6. Accessibility

- **WCAG target:** WCAG 2.1 AA (≥ 4.5:1 text contrast, ≥ 3:1 focus ring contrast).
- **Roles detected in source:** Semantic native HTML element / presentational.
- **ARIA attributes detected:** `aria-hidden`.
- **Focus management:**
  - `:focus-visible` styles: **Inherited / non-interactive**
  - Ref forwarding (`forwardRef`): **Yes**
  - Portal rendering (`createPortal`): **No**
  - Focus trap (`useFocusTrap`): **No**
- **Reduced motion:** Explicit `prefers-reduced-motion` block in CSS: **Yes**
- **Keyboard & screen readers:** Verify full Tab reachability, Enter/Space activation on interactive elements, and meaningful reading order.

---

## 7. Variants and Options

Refer to the exact TypeScript unions extracted from `src/components/shared/Skeleton/Skeleton.types.ts` in [Section 9](#9-code-examples). Each documented variant maps 1:1 to a CSS Module class and Tier 3 token group under `--skeleton-*`.

---

## 8. Behavior and Interactions

- **Click / tap:** Non-interactive or delegates interaction to child controls.
- **Hover & focus:** Interactive surfaces transition using `var(--motion-hover-in)` / `var(--motion-hover-out)` with `var(--motion-ease)`.
- **Animation & transitions:** Never uses `transition: all`; respects `@media (prefers-reduced-motion: reduce)`.
- **Loading / error / success:** Driven by explicit component props or composed with `Skeleton`, `Spinner`, `Alert`, and `Toast`.

---

## 9. Code Examples

### Design Tokens (`--skeleton-*`)
```css
--skeleton-bg: var(--color-bg-muted);
--skeleton-highlight: var(--color-bg-strong);
--skeleton-radius-text: var(--radius-sm);
--skeleton-radius-rect: var(--radius-md);
--skeleton-radius-circle: var(--radius-full);
--skeleton-height-text: var(--space-4);
--skeleton-height-rect: var(--space-12);
--skeleton-duration: var(--duration-pulse);
--skeleton-ease: var(--easing-standard);
```

### Development — Basic Usage

```tsx
import { Skeleton } from "@/components/shared/Skeleton";
```

Examples below are extracted verbatim from the component's Storybook stories.

#### Card Placeholder
```tsx
<div
  aria-busy="true"
  style={{
    display: "flex",
    flexDirection: "column",
    gap: "var(--space-3)",
    width: "320px",
    padding: "var(--space-4)",
    border: "var(--border-width-thin) solid var(--color-border-default)",
    borderRadius: "var(--radius-lg)",
  }}
>
  <div style={{ display: "flex", alignItems: "center", gap: "var(--space-3)" }}>
    <Skeleton variant="circle" width={40} height={40} />
    <Skeleton variant="text" width="60%" />
  </div>
  <Skeleton variant="text" lines={3} />
  <Skeleton variant="rect" height={80} />
</div>
```

### Development — TypeScript Interface (`Skeleton.types.ts`)
```ts
import type { HTMLAttributes } from "react";

export type SkeletonVariant = "text" | "rect" | "circle";

export interface SkeletonProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: SkeletonVariant;
  width?: number | string;
  height?: number | string;
  lines?: number;
  animated?: boolean;
}

```

---

## 10. Responsive Behavior

- Adapts cleanly inside flex and CSS grid parents without horizontal overflow.
- Uses `tabular-nums` globally for stable numeric widths across viewport sizes.
- Interactive targets preserve comfortable hit areas for both mouse and touch input.

---

## 11. Related Components

- **Works well with / related:** [`Spinner`](./Spinner.md), [`KpiCard`](./KpiCard.md), [`Table`](./Table.md), [`Card`](./Card.md)
- **Verification gate:** `npm run verify:ds && npm run build`

---

## 12. Best Practices

- Prefer `<Skeleton />` over building bespoke component copies in feature modules.
- Compose with existing Bolt primitives (`Icon`, `Button`, `Alert`, `Skeleton`, `Spinner`, `EmptyState`).
- Keep visual state driven solely by semantic tokens so future theme overrides work automatically.

---

## 13. Change Log

- **2026-12-23 (v1.0.0):** Generated comprehensive 13-section developer & design documentation page synced with current source types and tokens (1,035 total design tokens verified via `npm run verify:ds`).
