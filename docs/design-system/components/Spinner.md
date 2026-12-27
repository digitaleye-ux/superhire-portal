# Spinner

> **Category:** Feedback  
> **Source:** [`src/components/shared/Spinner/Spinner.tsx`](../../../src/components/shared/Spinner/Spinner.tsx)  
> **Import:** `import { Spinner } from "@/components/shared/Spinner";`  
> **Figma:** [Bolt \| Design System](https://www.figma.com/design/R4SLa0NOU3UHMfnEFJJmxp/Bolt-%7C-Design-System)

---

## 1. Component Overview

- **Purpose:** Standalone circular indeterminate loading indicator.
- **When to use:** Compact indeterminate waits (< 5s) where final layout shape is unknown.
- **When NOT to use (alternatives):** Known-layout initial loads (`Skeleton`) or percentage progress (`ProgressBar`).
- **Key use cases:** Standardized UI across recruiter and employer portal views in SuperHire Portal.
- **Component category:** Feedback

---

## 2. Visual Examples

- **Default state:** Renders tokenized surface, border, and foreground values from `--spinner-*`.
- **Variants & sizes:** See [Variants and Options](#7-variants-and-options) and TypeScript union types below.
- **States:** Supports applicable states among `default`, `:hover`, `:active`, `:focus-visible`, `:disabled`, `loading`, `error`, and `success`.
- **Light & dark mode:** Light mode is currently active in `src/tokens/`. Dark mode semantic overrides (`[data-theme="dark"]`) are planned for Phase 3+.
- **Before / after migration:** Replace ad-hoc HTML/CSS elements with `<Spinner />` so styling, contrast, and behavior stay centrally governed by `npm run verify:ds`.

---

## 3. Anatomy

- **Structure:** Circular rotating border ring (required)
- **Sizing & spacing:** Controlled via Tier 3 component tokens (`--spinner-*`) aliased to Tier 2 `--space-*`, `--radius-*`, and `--size-*` tokens in [`src/tokens/components.css`](../../../src/tokens/components.css).
- **Required vs. optional:** Refer to the TypeScript interface in [Code Examples](#9-code-examples).

---

## 4. Usage Guidelines

### Do's
- Import `Spinner` from `@/components/shared/Spinner` or `@/components/shared`.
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

- **Tone & voice:** Concise SR `label` (default `Loading`).
- **Character limits & recommendations:** `label` 1–3 words.
- **Capitalization:** Sentence case unless matching proper nouns, acronyms, or uppercase `.text-style-overline` labels.
- **Punctuation:** Avoid trailing periods on labels, buttons, tags, and badges; use periods on full-sentence descriptions and errors.
- **Placeholders & errors:** Use realistic examples (not duplicate labels); make error messages specific and actionable.

---

## 6. Accessibility

- **WCAG target:** WCAG 2.1 AA (≥ 4.5:1 text contrast, ≥ 3:1 focus ring contrast).
- **Roles detected in source:** `role={decorative ? undefined : "status"}`.
- **ARIA attributes detected:** `aria-label`, `aria-hidden`.
- **Focus management:**
  - `:focus-visible` styles: **Inherited / non-interactive**
  - Ref forwarding (`forwardRef`): **Yes**
  - Portal rendering (`createPortal`): **No**
  - Focus trap (`useFocusTrap`): **No**
- **Reduced motion:** Explicit `prefers-reduced-motion` block in CSS: **Yes**
- **Keyboard & screen readers:** Verify full Tab reachability, Enter/Space activation on interactive elements, and meaningful reading order.

---

## 7. Variants and Options

Refer to the exact TypeScript unions extracted from `src/components/shared/Spinner/Spinner.types.ts` in [Section 9](#9-code-examples). Each documented variant maps 1:1 to a CSS Module class and Tier 3 token group under `--spinner-*`.

---

## 8. Behavior and Interactions

- **Click / tap:** Non-interactive or delegates interaction to child controls.
- **Hover & focus:** Interactive surfaces transition using `var(--motion-hover-in)` / `var(--motion-hover-out)` with `var(--motion-ease)`.
- **Animation & transitions:** Never uses `transition: all`; respects `@media (prefers-reduced-motion: reduce)`.
- **Loading / error / success:** Driven by explicit component props or composed with `Skeleton`, `Spinner`, `Alert`, and `Toast`.

---

## 9. Code Examples

### Design Tokens (`--spinner-*`)
```css
--spinner-size-xs: var(--size-icon-xs);
--spinner-size-sm: var(--size-icon-sm);
--spinner-size-md: var(--size-icon-md);
--spinner-size-lg: var(--size-icon-lg);
--spinner-border-width: var(--border-width-thick);
--spinner-duration: var(--duration-spin);
--spinner-ease: var(--easing-linear);
--spinner-track: var(--color-border-default);
--spinner-track-inverse: var(--color-fg-on-brand-muted);
--spinner-brand-fg: var(--color-fg-brand);
--spinner-neutral-fg: var(--color-fg-tertiary);
--spinner-inverse-fg: var(--color-fg-inverse);
```

### Development — Basic Usage

```tsx
import { Spinner } from "@/components/shared/Spinner";
```

Examples below are extracted verbatim from the component's Storybook stories.

#### All Sizes
```tsx
<div style={{ display: "flex", gap: "var(--space-4)", alignItems: "center" }}>
  <Spinner size="xs" />
  <Spinner size="sm" />
  <Spinner size="md" />
  <Spinner size="lg" />
  <Spinner size="md" variant="neutral" />
</div>
```

### Development — TypeScript Interface (`Spinner.types.ts`)
```ts
import type { HTMLAttributes } from "react";

export type SpinnerSize = "xs" | "sm" | "md" | "lg";
export type SpinnerVariant = "brand" | "neutral" | "inverse" | "current";

export interface SpinnerProps extends HTMLAttributes<HTMLSpanElement> {
  size?: SpinnerSize;
  variant?: SpinnerVariant;
  label?: string;
  decorative?: boolean;
}

```

---

## 10. Responsive Behavior

- Adapts cleanly inside flex and CSS grid parents without horizontal overflow.
- Uses `tabular-nums` globally for stable numeric widths across viewport sizes.
- Interactive targets preserve comfortable hit areas for both mouse and touch input.

---

## 11. Related Components

- **Works well with / related:** [`Skeleton`](./Skeleton.md), [`ProgressBar`](./ProgressBar.md), [`Button`](./Button.md), [`Alert`](./Alert.md)
- **Verification gate:** `npm run verify:ds && npm run build`

---

## 12. Best Practices

- Prefer `<Spinner />` over building bespoke component copies in feature modules.
- Compose with existing Bolt primitives (`Icon`, `Button`, `Alert`, `Skeleton`, `Spinner`, `EmptyState`).
- Keep visual state driven solely by semantic tokens so future theme overrides work automatically.

---

## 13. Change Log

- **2026-12-23 (v1.0.0):** Generated comprehensive 13-section developer & design documentation page synced with current source types and tokens (1,035 total design tokens verified via `npm run verify:ds`).
