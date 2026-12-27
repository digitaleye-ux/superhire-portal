# IconButton

> **Category:** Basic / Actions  
> **Source:** [`src/components/shared/IconButton/IconButton.tsx`](../../../src/components/shared/IconButton/IconButton.tsx)  
> **Import:** `import { IconButton } from "@/components/shared/IconButton";`  
> **Figma:** [Bolt \| Design System](https://www.figma.com/design/R4SLa0NOU3UHMfnEFJJmxp/Bolt-%7C-Design-System)

---

## 1. Component Overview

- **Purpose:** Circular single-icon trigger for close, kebab, dismiss, copy, or external link actions.
- **When to use:** Space-constrained or universal icon-only actions with a required `ariaLabel`.
- **When NOT to use (alternatives):** Actions that need a visible text label (`Button` / `LinkButton`).
- **Key use cases:** Standardized UI across recruiter and employer portal views in SuperHire Portal.
- **Component category:** Basic / Actions

---

## 2. Visual Examples

- **Default state:** Renders tokenized surface, border, and foreground values from `--icon-button-*`.
- **Variants & sizes:** See [Variants and Options](#7-variants-and-options) and TypeScript union types below.
- **States:** Supports applicable states among `default`, `:hover`, `:active`, `:focus-visible`, `:disabled`, `loading`, `error`, and `success`.
- **Light & dark mode:** Light mode is currently active in `src/tokens/`. Dark mode semantic overrides (`[data-theme="dark"]`) are planned for Phase 3+.
- **Before / after migration:** Replace ad-hoc HTML/CSS elements with `<IconButton />` so styling, contrast, and behavior stay centrally governed by `npm run verify:ds`.

---

## 3. Anatomy

- **Structure:** Circular button frame (required) + Centered icon (required)
- **Sizing & spacing:** Controlled via Tier 3 component tokens (`--icon-button-*`) aliased to Tier 2 `--space-*`, `--radius-*`, and `--size-*` tokens in [`src/tokens/components.css`](../../../src/tokens/components.css).
- **Required vs. optional:** Refer to the TypeScript interface in [Code Examples](#9-code-examples).

---

## 4. Usage Guidelines

### Do's
- Import `IconButton` from `@/components/shared/IconButton` or `@/components/shared`.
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

- **Tone & voice:** `ariaLabel` must describe the exact action (`Close job details`, not `Close`).
- **Character limits & recommendations:** `ariaLabel` 2–5 words.
- **Capitalization:** Sentence case unless matching proper nouns, acronyms, or uppercase `.text-style-overline` labels.
- **Punctuation:** Avoid trailing periods on labels, buttons, tags, and badges; use periods on full-sentence descriptions and errors.
- **Placeholders & errors:** Use realistic examples (not duplicate labels); make error messages specific and actionable.

---

## 6. Accessibility

- **WCAG target:** WCAG 2.1 AA (≥ 4.5:1 text contrast, ≥ 3:1 focus ring contrast).
- **Roles detected in source:** Semantic native HTML element / presentational.
- **ARIA attributes detected:** `aria-label`.
- **Focus management:**
  - `:focus-visible` styles: **Yes**
  - Ref forwarding (`forwardRef`): **Yes**
  - Portal rendering (`createPortal`): **No**
  - Focus trap (`useFocusTrap`): **No**
- **Reduced motion:** Explicit `prefers-reduced-motion` block in CSS: **Global token override**
- **Keyboard & screen readers:** Verify full Tab reachability, Enter/Space activation on interactive elements, and meaningful reading order.

---

## 7. Variants and Options

Refer to the exact TypeScript unions extracted from `src/components/shared/IconButton/IconButton.types.ts` in [Section 9](#9-code-examples). Each documented variant maps 1:1 to a CSS Module class and Tier 3 token group under `--icon-button-*`.

---

## 8. Behavior and Interactions

- **Click / tap:** Non-interactive or delegates interaction to child controls.
- **Hover & focus:** Interactive surfaces transition using `var(--motion-hover-in)` / `var(--motion-hover-out)` with `var(--motion-ease)`.
- **Animation & transitions:** Never uses `transition: all`; respects `@media (prefers-reduced-motion: reduce)`.
- **Loading / error / success:** Driven by explicit component props or composed with `Skeleton`, `Spinner`, `Alert`, and `Toast`.

---

## 9. Code Examples

### Design Tokens (`--icon-button-*`)
```css
--icon-button-size-xs: var(--size-control-xs);
--icon-button-size-sm: var(--size-control-sm);
--icon-button-size-md: var(--size-control-md);
--icon-button-size-lg: var(--size-control-lg);
--icon-button-radius: var(--radius-full);
--icon-button-bg: var(--color-bg-surface);
--icon-button-bg-hover: var(--color-bg-subtle);
--icon-button-bg-active: var(--color-bg-muted);
--icon-button-bg-disabled: var(--color-bg-disabled);
--icon-button-fg: var(--color-fg-secondary);
--icon-button-fg-hover: var(--color-fg-primary);
--icon-button-fg-active: var(--color-fg-primary);
--icon-button-fg-disabled: var(--color-fg-disabled);
--icon-button-border-default: var(--color-border-default);
--icon-button-border-hover: var(--color-border-strong);
--icon-button-focus-ring: var(--focus-ring-color);
```

### Development — Basic Usage

```tsx
import { MoreVerticalIcon, PlusIcon, XIcon } from "@/components/shared/Icon";
import { IconButton } from "@/components/shared/IconButton";
```

Examples below are extracted verbatim from the component's Storybook stories.

#### Default
```tsx
<IconButton ariaLabel="More options" icon={<MoreVerticalIcon size="sm" />} variant="bordered" size="sm" />
```

#### All Variants And Sizes
```tsx
<div style={{ display: "flex", gap: "var(--space-3)", alignItems: "center" }}>
  <IconButton ariaLabel="Close" icon={<XIcon size="xs" />} size="xs" variant="default" />
  <IconButton ariaLabel="Add" icon={<PlusIcon size="sm" />} size="sm" variant="bordered" />
  <IconButton ariaLabel="More" icon={<MoreVerticalIcon size="md" />} size="md" variant="ghost" />
  <IconButton ariaLabel="Active" icon={<MoreVerticalIcon size="md" />} size="lg" variant="bordered" active />
  <IconButton ariaLabel="Disabled" icon={<XIcon size="sm" />} size="sm" disabled />
</div>
```

### Development — TypeScript Interface (`IconButton.types.ts`)
```ts
import type { ButtonHTMLAttributes, ReactNode } from "react";

export type IconButtonSize = "xs" | "sm" | "md" | "lg";
export type IconButtonVariant = "default" | "bordered" | "ghost";

export interface IconButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** The icon to display inside the circular frame. */
  icon?: ReactNode;
  /** Accessible label describing the button action (REQUIRED for screen readers). */
  ariaLabel: string;
  /**
   * Size variant:
   * - "xs" (28px, 12px icon) — compact card headers, table action columns
   * - "sm" (32px, 16px icon, default) — drawer headers, standard actions
   * - "md" (36px, 20px icon) — modal header close buttons
   * - "lg" (40px, 20px icon) — prominent action triggers
   */
  size?: IconButtonSize;
  /** Visual variant: "default" (bordered circular container) or "ghost" (borderless resting state). */
  variant?: IconButtonVariant;
  /** Whether the button represents an open menu / active toggle state. */
  active?: boolean;
  /** Optional custom class name. */
  className?: string;
  /** Child content if icon is passed as children instead of prop. */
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

- **Works well with / related:** [`Button`](./Button.md), [`ActionMenu`](./ActionMenu.md), [`Tooltip`](./Tooltip.md), [`Icon`](./Icon.md)
- **Verification gate:** `npm run verify:ds && npm run build`

---

## 12. Best Practices

- Prefer `<IconButton />` over building bespoke component copies in feature modules.
- Compose with existing Bolt primitives (`Icon`, `Button`, `Alert`, `Skeleton`, `Spinner`, `EmptyState`).
- Keep visual state driven solely by semantic tokens so future theme overrides work automatically.

---

## 13. Change Log

- **2026-12-23 (v1.0.0):** Generated comprehensive 13-section developer & design documentation page synced with current source types and tokens (1,035 total design tokens verified via `npm run verify:ds`).
