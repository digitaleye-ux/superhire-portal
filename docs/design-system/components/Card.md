# Card

> **Category:** Display / Layout  
> **Source:** [`src/components/shared/Card/Card.tsx`](../../../src/components/shared/Card/Card.tsx)  
> **Import:** `import { Card } from "@/components/shared/Card";`  
> **Figma:** [Bolt \| Design System](https://www.figma.com/design/R4SLa0NOU3UHMfnEFJJmxp/Bolt-%7C-Design-System)

---

## 1. Component Overview

- **Purpose:** Compound surface container (`Card`, `Card.Header`, `Card.Body`, `Card.Footer`) for grouping related content.
- **When to use:** Grouping settings panels, dashboard sections, forms, or selectable tiles.
- **When NOT to use (alternatives):** KPI metric tiles (`KpiCard`).
- **Key use cases:** Standardized UI across recruiter and employer portal views in SuperHire Portal.
- **Component category:** Display / Layout

---

## 2. Visual Examples

- **Default state:** Renders tokenized surface, border, and foreground values from `--card-*`.
- **Variants & sizes:** See [Variants and Options](#7-variants-and-options) and TypeScript union types below.
- **States:** Supports applicable states among `default`, `:hover`, `:active`, `:focus-visible`, `:disabled`, `loading`, `error`, and `success`.
- **Light & dark mode:** Light mode is currently active in `src/tokens/`. Dark mode semantic overrides (`[data-theme="dark"]`) are planned for Phase 3+.
- **Before / after migration:** Replace ad-hoc HTML/CSS elements with `<Card />` so styling, contrast, and behavior stay centrally governed by `npm run verify:ds`.

---

## 3. Anatomy

- **Structure:** Container surface (required) + Header (optional) + Body (required) + Footer (optional)
- **Sizing & spacing:** Controlled via Tier 3 component tokens (`--card-*`) aliased to Tier 2 `--space-*`, `--radius-*`, and `--size-*` tokens in [`src/tokens/components.css`](../../../src/tokens/components.css).
- **Required vs. optional:** Refer to the TypeScript interface in [Code Examples](#9-code-examples).

---

## 4. Usage Guidelines

### Do's
- Import `Card` from `@/components/shared/Card` or `@/components/shared`.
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

- **Tone & voice:** Concise section headings in sentence case.
- **Character limits & recommendations:** Headers ≤ 50 chars.
- **Capitalization:** Sentence case unless matching proper nouns, acronyms, or uppercase `.text-style-overline` labels.
- **Punctuation:** Avoid trailing periods on labels, buttons, tags, and badges; use periods on full-sentence descriptions and errors.
- **Placeholders & errors:** Use realistic examples (not duplicate labels); make error messages specific and actionable.

---

## 6. Accessibility

- **WCAG target:** WCAG 2.1 AA (≥ 4.5:1 text contrast, ≥ 3:1 focus ring contrast).
- **Roles detected in source:** Semantic native HTML element / presentational.
- **ARIA attributes detected:** Standard HTML semantics.
- **Focus management:**
  - `:focus-visible` styles: **Yes**
  - Ref forwarding (`forwardRef`): **Yes**
  - Portal rendering (`createPortal`): **No**
  - Focus trap (`useFocusTrap`): **No**
- **Reduced motion:** Explicit `prefers-reduced-motion` block in CSS: **Global token override**
- **Keyboard & screen readers:** Verify full Tab reachability, Enter/Space activation on interactive elements, and meaningful reading order.

---

## 7. Variants and Options

Refer to the exact TypeScript unions extracted from `src/components/shared/Card/Card.types.ts` in [Section 9](#9-code-examples). Each documented variant maps 1:1 to a CSS Module class and Tier 3 token group under `--card-*`.

---

## 8. Behavior and Interactions

- **Click / tap:** Non-interactive or delegates interaction to child controls.
- **Hover & focus:** Interactive surfaces transition using `var(--motion-hover-in)` / `var(--motion-hover-out)` with `var(--motion-ease)`.
- **Animation & transitions:** Never uses `transition: all`; respects `@media (prefers-reduced-motion: reduce)`.
- **Loading / error / success:** Driven by explicit component props or composed with `Skeleton`, `Spinner`, `Alert`, and `Toast`.

---

## 9. Code Examples

### Design Tokens (`--card-*`)
```css
--card-bg: var(--color-bg-surface);
--card-bg-subtle: var(--color-bg-subtle);
--card-bg-hover: var(--color-bg-surface);
--card-bg-selected: var(--color-bg-brand-subtle);
--card-border: var(--color-border-default);
--card-border-hover: var(--color-border-strong);
--card-border-selected: var(--color-border-brand);
--card-radius: var(--radius-lg);
--card-radius-compact: var(--radius-md);
--card-shadow-hover: var(--shadow-sm);
--card-padding-sm: var(--space-3);
--card-padding-md: var(--space-4);
--card-padding-lg: var(--space-6);
```

### Development — Basic Usage

```tsx
import { Card } from "@/components/shared/Card";
```

Examples below are extracted verbatim from the component's Storybook stories.

#### Variants
```tsx
<div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(180px, 1fr))", gap: "var(--space-4)" }}>
  <Card variant="default" padding="md">
    <Card.Header><div className="text-style-label-2">Default</div></Card.Header>
    <Card.Body><div className="text-style-body-2">Surface container</div></Card.Body>
  </Card>
  <Card variant="subtle" padding="md">
    <Card.Header><div className="text-style-label-2">Subtle</div></Card.Header>
    <Card.Body><div className="text-style-body-2">Inset surface</div></Card.Body>
  </Card>
  <Card variant="interactive" padding="md" selected>
    <Card.Header><div className="text-style-label-2">Interactive</div></Card.Header>
    <Card.Body><div className="text-style-body-2">Selected state</div></Card.Body>
  </Card>
</div>
```

### Development — TypeScript Interface (`Card.types.ts`)
```ts
import type { HTMLAttributes } from "react";

export type CardVariant = "default" | "subtle" | "interactive";
export type CardPadding = "none" | "sm" | "md" | "lg";

export interface CardProps extends HTMLAttributes<HTMLElement> {
  variant?: CardVariant;
  padding?: CardPadding;
  selected?: boolean;
  as?: "div" | "section" | "article";
}

export interface CardSectionProps extends HTMLAttributes<HTMLDivElement> {}

```

---

## 10. Responsive Behavior

- Adapts cleanly inside flex and CSS grid parents without horizontal overflow.
- Uses `tabular-nums` globally for stable numeric widths across viewport sizes.
- Interactive targets preserve comfortable hit areas for both mouse and touch input.

---

## 11. Related Components

- **Works well with / related:** [`KpiCard`](./KpiCard.md), [`Divider`](./Divider.md), [`Badge`](./Badge.md), [`Button`](./Button.md)
- **Verification gate:** `npm run verify:ds && npm run build`

---

## 12. Best Practices

- Prefer `<Card />` over building bespoke component copies in feature modules.
- Compose with existing Bolt primitives (`Icon`, `Button`, `Alert`, `Skeleton`, `Spinner`, `EmptyState`).
- Keep visual state driven solely by semantic tokens so future theme overrides work automatically.

---

## 13. Change Log

- **2026-12-23 (v1.0.0):** Generated comprehensive 13-section developer & design documentation page synced with current source types and tokens (1,035 total design tokens verified via `npm run verify:ds`).
