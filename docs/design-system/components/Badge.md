# Badge

> **Category:** Display / Status  
> **Source:** [`src/components/shared/Badge/Badge.tsx`](../../../src/components/shared/Badge/Badge.tsx)  
> **Import:** `import { Badge } from "@/components/shared/Badge";`  
> **Figma:** [Bolt \| Design System](https://www.figma.com/design/R4SLa0NOU3UHMfnEFJJmxp/Bolt-%7C-Design-System)

---

## 1. Component Overview

- **Purpose:** Non-interactive soft-tinted pill for system statuses, priorities, or numeric counts.
- **When to use:** Communicating status, priority, or count (`Paid`, `Shortlisted`, `Priority`, `KYC Verified`).
- **When NOT to use (alternatives):** Skills, taxonomies, or removable chips (`Tag`). Never attach `onClick` or `onRemove`.
- **Key use cases:** Standardized UI across recruiter and employer portal views in SuperHire Portal.
- **Component category:** Display / Status

---

## 2. Visual Examples

- **Default state:** Renders tokenized surface, border, and foreground values from `--badge-*`.
- **Variants & sizes:** See [Variants and Options](#7-variants-and-options) and TypeScript union types below.
- **States:** Supports applicable states among `default`, `:hover`, `:active`, `:focus-visible`, `:disabled`, `loading`, `error`, and `success`.
- **Light & dark mode:** Light mode is currently active in `src/tokens/`. Dark mode semantic overrides (`[data-theme="dark"]`) are planned for Phase 3+.
- **Before / after migration:** Replace ad-hoc HTML/CSS elements with `<Badge />` so styling, contrast, and behavior stay centrally governed by `npm run verify:ds`.

---

## 3. Anatomy

- **Structure:** Pill surface (required) + Label text or numeric Count (required)
- **Sizing & spacing:** Controlled via Tier 3 component tokens (`--badge-*`) aliased to Tier 2 `--space-*`, `--radius-*`, and `--size-*` tokens in [`src/tokens/components.css`](../../../src/tokens/components.css).
- **Required vs. optional:** Refer to the TypeScript interface in [Code Examples](#9-code-examples).

---

## 4. Usage Guidelines

### Do's
- Import `Badge` from `@/components/shared/Badge` or `@/components/shared`.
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

- **Tone & voice:** 1–2 words, concise noun/adjective, sentence case, no punctuation.
- **Character limits & recommendations:** 1–2 words (≤ 18 chars) or numeric count.
- **Capitalization:** Sentence case unless matching proper nouns, acronyms, or uppercase `.text-style-overline` labels.
- **Punctuation:** Avoid trailing periods on labels, buttons, tags, and badges; use periods on full-sentence descriptions and errors.
- **Placeholders & errors:** Use realistic examples (not duplicate labels); make error messages specific and actionable.

---

## 6. Accessibility

- **WCAG target:** WCAG 2.1 AA (≥ 4.5:1 text contrast, ≥ 3:1 focus ring contrast).
- **Roles detected in source:** Semantic native HTML element / presentational.
- **ARIA attributes detected:** Standard HTML semantics.
- **Focus management:**
  - `:focus-visible` styles: **Inherited / non-interactive**
  - Ref forwarding (`forwardRef`): **Yes**
  - Portal rendering (`createPortal`): **No**
  - Focus trap (`useFocusTrap`): **No**
- **Reduced motion:** Explicit `prefers-reduced-motion` block in CSS: **Yes**
- **Keyboard & screen readers:** Verify full Tab reachability, Enter/Space activation on interactive elements, and meaningful reading order.

---

## 7. Variants and Options

Refer to the exact TypeScript unions extracted from `src/components/shared/Badge/Badge.types.ts` in [Section 9](#9-code-examples). Each documented variant maps 1:1 to a CSS Module class and Tier 3 token group under `--badge-*`.

---

## 8. Behavior and Interactions

- **Click / tap:** Non-interactive or delegates interaction to child controls.
- **Hover & focus:** Interactive surfaces transition using `var(--motion-hover-in)` / `var(--motion-hover-out)` with `var(--motion-ease)`.
- **Animation & transitions:** Never uses `transition: all`; respects `@media (prefers-reduced-motion: reduce)`.
- **Loading / error / success:** Driven by explicit component props or composed with `Skeleton`, `Spinner`, `Alert`, and `Toast`.

---

## 9. Code Examples

### Design Tokens (`--badge-*`)
```css
--badge-radius: var(--radius-full);
--badge-neutral-bg: var(--color-bg-muted);
--badge-neutral-fg: var(--color-fg-secondary);
--badge-brand-bg: var(--color-bg-brand-subtle);
--badge-brand-fg: var(--color-fg-link);
--badge-info-bg: var(--color-bg-info-subtle);
--badge-info-fg: var(--color-fg-info);
--badge-success-bg: var(--color-bg-success-subtle);
--badge-success-fg: var(--color-fg-success);
--badge-warning-bg: var(--color-bg-warning-subtle);
--badge-warning-fg: var(--color-fg-warning);
--badge-danger-bg: var(--color-bg-danger-subtle);
--badge-danger-fg: var(--color-fg-danger-hover);
--badge-counter-fg: var(--color-fg-inverse);
--badge-priority-surface: var(--color-bg-surface);
--badge-priority-accent: var(--color-fg-brand);
--badge-priority-border-accent: var(--color-border-brand);
--badge-priority-border-subtle: var(--color-border-subtle);
```

### Development — Basic Usage

```tsx
import { Badge } from "@/components/shared/Badge";
```

Examples below are extracted verbatim from the component's Storybook stories.

#### Default
```tsx
<Badge variant="brand">Shortlisted</Badge>
```

#### All Variants
```tsx
<div style={{ display: "flex", gap: "var(--space-2)", flexWrap: "wrap" }}>
  <Badge variant="neutral">Neutral</Badge>
  <Badge variant="brand">Brand</Badge>
  <Badge variant="info">Info</Badge>
  <Badge variant="success">Verified</Badge>
  <Badge variant="warning">Pending</Badge>
  <Badge variant="danger">Rejected</Badge>
  <Badge variant="brand" count={12} />
</div>
```

### Development — TypeScript Interface (`Badge.types.ts`)
```ts
import type { HTMLAttributes, ReactNode } from "react";

export type BadgeVariant =
  | "neutral"
  | "brand"
  | "info"
  | "success"
  | "warning"
  | "danger";

export type BadgeSize = "sm" | "md";

export type BadgeType =
  | "priority"
  | "just-in"
  | "paused"
  | "closed"
  | "success"
  | "warning"
  | "error"
  | "info"
  | "neutral";

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  /** Semantic color variant. Defaults to "neutral" when neither variant nor type is set. */
  variant?: BadgeVariant;
  /** Legacy/domain status preset mapped to semantic variants. */
  type?: BadgeType;
  /** Size variant: "sm" (20px) or "md" (24px, default). */
  size?: BadgeSize;
  /** Numeric count — renders as a solid counter pill alongside children, or standalone when children is omitted. */
  count?: number;
  children?: ReactNode;
}

```

---

## 10. Responsive Behavior

- Adapts cleanly inside flex and CSS grid parents without horizontal overflow.
- Uses `tabular-nums` globally for stable numeric widths across viewport sizes.
- Interactive targets preserve comfortable hit areas for both mouse and touch input.

---

## 11. Related Components

- **Works well with / related:** [`Tag`](./Tag.md), [`KpiCard`](./KpiCard.md), [`Table`](./Table.md), [`Card`](./Card.md)
- **Verification gate:** `npm run verify:ds && npm run build`

---

## 12. Best Practices

- Prefer `<Badge />` over building bespoke component copies in feature modules.
- Compose with existing Bolt primitives (`Icon`, `Button`, `Alert`, `Skeleton`, `Spinner`, `EmptyState`).
- Keep visual state driven solely by semantic tokens so future theme overrides work automatically.

---

## 13. Change Log

- **2026-12-23 (v1.0.0):** Generated comprehensive 13-section developer & design documentation page synced with current source types and tokens (1,035 total design tokens verified via `npm run verify:ds`).
