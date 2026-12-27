# Button

> **Category:** Basic / Actions  
> **Source:** [`src/components/shared/Button/Button.tsx`](../../../src/components/shared/Button/Button.tsx)  
> **Import:** `import { Button } from "@/components/shared/Button";`  
> **Figma:** [Bolt \| Design System](https://www.figma.com/design/R4SLa0NOU3UHMfnEFJJmxp/Bolt-%7C-Design-System)

---

## 1. Component Overview

- **Purpose:** Primary framed button for mutating state, submitting forms, opening overlays, or confirming actions.
- **When to use:** Triggering explicit user actions (max 1 `primary` CTA per view/drawer).
- **When NOT to use (alternatives):** Inline prose/footer text actions (`LinkButton`) or icon-only circular triggers (`IconButton`).
- **Key use cases:** Standardized UI across recruiter and employer portal views in SuperHire Portal.
- **Component category:** Basic / Actions

---

## 2. Visual Examples

- **Default state:** Renders tokenized surface, border, and foreground values from `--button-*`.
- **Variants & sizes:** See [Variants and Options](#7-variants-and-options) and TypeScript union types below.
- **States:** Supports applicable states among `default`, `:hover`, `:active`, `:focus-visible`, `:disabled`, `loading`, `error`, and `success`.
- **Light & dark mode:** Light mode is currently active in `src/tokens/`. Dark mode semantic overrides (`[data-theme="dark"]`) are planned for Phase 3+.
- **Before / after migration:** Replace ad-hoc HTML/CSS elements with `<Button />` so styling, contrast, and behavior stay centrally governed by `npm run verify:ds`.

---

## 3. Anatomy

- **Structure:** Surface frame (required) + Leading icon (optional) + Label (required) + Trailing icon (optional) + Loading indicator (optional)
- **Sizing & spacing:** Controlled via Tier 3 component tokens (`--button-*`) aliased to Tier 2 `--space-*`, `--radius-*`, and `--size-*` tokens in [`src/tokens/components.css`](../../../src/tokens/components.css).
- **Required vs. optional:** Refer to the TypeScript interface in [Code Examples](#9-code-examples).

---

## 4. Usage Guidelines

### Do's
- Import `Button` from `@/components/shared/Button` or `@/components/shared`.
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

- **Tone & voice:** Action-oriented verb + noun (`Save changes`, `Post job`, `Submit candidate`).
- **Character limits & recommendations:** 1–3 words (≤ 24 chars), never wrap across lines.
- **Capitalization:** Sentence case unless matching proper nouns, acronyms, or uppercase `.text-style-overline` labels.
- **Punctuation:** Avoid trailing periods on labels, buttons, tags, and badges; use periods on full-sentence descriptions and errors.
- **Placeholders & errors:** Use realistic examples (not duplicate labels); make error messages specific and actionable.

---

## 6. Accessibility

- **WCAG target:** WCAG 2.1 AA (≥ 4.5:1 text contrast, ≥ 3:1 focus ring contrast).
- **Roles detected in source:** Semantic native HTML element / presentational.
- **ARIA attributes detected:** `aria-busy`, `aria-hidden`.
- **Focus management:**
  - `:focus-visible` styles: **Yes**
  - Ref forwarding (`forwardRef`): **Yes**
  - Portal rendering (`createPortal`): **No**
  - Focus trap (`useFocusTrap`): **No**
- **Reduced motion:** Explicit `prefers-reduced-motion` block in CSS: **Global token override**
- **Keyboard & screen readers:** Verify full Tab reachability, Enter/Space activation on interactive elements, and meaningful reading order.

---

## 7. Variants and Options

Refer to the exact TypeScript unions extracted from `src/components/shared/Button/Button.types.ts` in [Section 9](#9-code-examples). Each documented variant maps 1:1 to a CSS Module class and Tier 3 token group under `--button-*`.

---

## 8. Behavior and Interactions

- **Click / tap:** Non-interactive or delegates interaction to child controls.
- **Hover & focus:** Interactive surfaces transition using `var(--motion-hover-in)` / `var(--motion-hover-out)` with `var(--motion-ease)`.
- **Animation & transitions:** Never uses `transition: all`; respects `@media (prefers-reduced-motion: reduce)`.
- **Loading / error / success:** Driven by explicit component props or composed with `Skeleton`, `Spinner`, `Alert`, and `Toast`.

---

## 9. Code Examples

### Design Tokens (`--button-*`)
```css
--button-primary-bg: var(--color-action-primary-bg);
--button-primary-bg-hover: var(--color-action-primary-bg-hover);
--button-primary-bg-active: var(--color-action-primary-bg-active);
--button-primary-fg: var(--color-action-primary-fg);
--button-primary-bg-disabled: var(--color-bg-disabled);
--button-primary-fg-disabled: var(--color-fg-disabled-subtle);
--button-secondary-bg: var(--color-action-secondary-bg);
--button-secondary-bg-hover: var(--color-action-secondary-bg-hover);
--button-secondary-bg-active: var(--color-action-secondary-bg-active);
--button-secondary-border: var(--color-action-secondary-border);
--button-secondary-border-hover: var(--color-action-secondary-border-hover);
--button-secondary-fg: var(--color-action-secondary-fg);
--button-secondary-bg-disabled: var(--color-bg-disabled);
--button-secondary-border-disabled: var(--color-border-disabled);
--button-secondary-fg-disabled: var(--color-fg-disabled-subtle);
--button-tertiary-bg: var(--color-action-tertiary-bg);
--button-tertiary-bg-hover: var(--color-action-tertiary-bg-hover);
--button-tertiary-bg-active: var(--color-action-tertiary-bg-active);
--button-tertiary-fg: var(--color-action-tertiary-fg);
--button-tertiary-bg-disabled: var(--color-bg-disabled);
```

### Development — Basic Usage

```tsx
import { PlusIcon, ArrowRightIcon } from "@/components/shared/Icon";
import { Button } from "@/components/shared/Button";
```

Examples below are extracted verbatim from the component's Storybook stories.

#### Primary
```tsx
<Button variant="primary" size="md">Post new job</Button>
```

#### All Variants
```tsx
<div style={{ display: "flex", gap: "var(--space-3)", flexWrap: "wrap", alignItems: "center" }}>
  <Button variant="primary">Primary</Button>
  <Button variant="secondary">Secondary</Button>
  <Button variant="tertiary">Tertiary</Button>
  <Button variant="danger">Danger</Button>
  <Button variant="danger-secondary">Danger Secondary</Button>
</div>
```

#### All Sizes
```tsx
<div style={{ display: "flex", gap: "var(--space-3)", alignItems: "center" }}>
  <Button size="xs">Extra Small</Button>
  <Button size="sm">Small</Button>
  <Button size="md">Medium</Button>
  <Button size="lg">Large</Button>
</div>
```

#### With Icons
```tsx
<div style={{ display: "flex", gap: "var(--space-3)" }}>
  <Button leadingIcon={<PlusIcon size="sm" />}>Invite member</Button>
  <Button variant="secondary" trailingIcon={<ArrowRightIcon size="sm" />}>Continue</Button>
  <Button loading>Saving...</Button>
  <Button disabled>Disabled</Button>
</div>
```

### Development — TypeScript Interface (`Button.types.ts`)
```ts
import type { ButtonHTMLAttributes, ReactNode } from "react";

export type ButtonVariant =
  | "primary"
  | "secondary"
  | "tertiary"
  | "danger"
  | "danger-secondary";
export type ButtonSize = "xs" | "sm" | "md" | "lg";
export type ButtonState = "default" | "hover" | "focus" | "disabled";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** Visual variant. Defaults to "primary". */
  variant?: ButtonVariant;
  /** Size token: xs (28px), sm (32px), md (36px), lg (40px). Defaults to "md". */
  size?: ButtonSize;
  /** Optional static state override for design system showcases. */
  state?: ButtonState;
  /** Loading state — disables interaction and dims label. */
  loading?: boolean;
  /** Text label (used if `children` is not provided). */
  label?: string;
  /** Custom leading icon element. */
  leadingIcon?: ReactNode;
  /** Custom trailing icon element. */
  trailingIcon?: ReactNode;
  showLeadingIcon?: boolean;
  showTrailingIcon?: boolean;
}

```

---

## 10. Responsive Behavior

- Adapts cleanly inside flex and CSS grid parents without horizontal overflow.
- Uses `tabular-nums` globally for stable numeric widths across viewport sizes.
- Interactive targets preserve comfortable hit areas for both mouse and touch input.

---

## 11. Related Components

- **Works well with / related:** [`IconButton`](./IconButton.md), [`LinkButton`](./LinkButton.md), [`ConfirmDialog`](./ConfirmDialog.md), [`Spinner`](./Spinner.md)
- **Verification gate:** `npm run verify:ds && npm run build`

---

## 12. Best Practices

- Prefer `<Button />` over building bespoke component copies in feature modules.
- Compose with existing Bolt primitives (`Icon`, `Button`, `Alert`, `Skeleton`, `Spinner`, `EmptyState`).
- Keep visual state driven solely by semantic tokens so future theme overrides work automatically.

---

## 13. Change Log

- **2026-12-23 (v1.0.0):** Generated comprehensive 13-section developer & design documentation page synced with current source types and tokens (1,035 total design tokens verified via `npm run verify:ds`).
