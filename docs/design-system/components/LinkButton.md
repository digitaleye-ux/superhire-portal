# LinkButton

> **Category:** Basic / Actions  
> **Source:** [`src/components/shared/LinkButton/LinkButton.tsx`](../../../src/components/shared/LinkButton/LinkButton.tsx)  
> **Import:** `import { LinkButton } from "@/components/shared/LinkButton";`  
> **Figma:** [Bolt \| Design System](https://www.figma.com/design/R4SLa0NOU3UHMfnEFJJmxp/Bolt-%7C-Design-System)

---

## 1. Component Overview

- **Purpose:** Polymorphic inline text action (`<button>` or `<a>`) with optional directional arrow glide.
- **When to use:** Low-emphasis actions inside card footers, label actions, table rows, or inline copy.
- **When NOT to use (alternatives):** Primary or bordered form CTAs (`Button`).
- **Key use cases:** Standardized UI across recruiter and employer portal views in SuperHire Portal.
- **Component category:** Basic / Actions

---

## 2. Visual Examples

- **Default state:** Renders tokenized surface, border, and foreground values from `--link-button-*`.
- **Variants & sizes:** See [Variants and Options](#7-variants-and-options) and TypeScript union types below.
- **States:** Supports applicable states among `default`, `:hover`, `:active`, `:focus-visible`, `:disabled`, `loading`, `error`, and `success`.
- **Light & dark mode:** Light mode is currently active in `src/tokens/`. Dark mode semantic overrides (`[data-theme="dark"]`) are planned for Phase 3+.
- **Before / after migration:** Replace ad-hoc HTML/CSS elements with `<LinkButton />` so styling, contrast, and behavior stay centrally governed by `npm run verify:ds`.

---

## 3. Anatomy

- **Structure:** Leading icon (optional) + Label (required) + Trailing icon / arrow (optional)
- **Sizing & spacing:** Controlled via Tier 3 component tokens (`--link-button-*`) aliased to Tier 2 `--space-*`, `--radius-*`, and `--size-*` tokens in [`src/tokens/components.css`](../../../src/tokens/components.css).
- **Required vs. optional:** Refer to the TypeScript interface in [Code Examples](#9-code-examples).

---

## 4. Usage Guidelines

### Do's
- Import `LinkButton` from `@/components/shared/LinkButton` or `@/components/shared`.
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

- **Tone & voice:** Concise action phrase (`Claim role`, `View all`).
- **Character limits & recommendations:** 1–4 words.
- **Capitalization:** Sentence case unless matching proper nouns, acronyms, or uppercase `.text-style-overline` labels.
- **Punctuation:** Avoid trailing periods on labels, buttons, tags, and badges; use periods on full-sentence descriptions and errors.
- **Placeholders & errors:** Use realistic examples (not duplicate labels); make error messages specific and actionable.

---

## 6. Accessibility

- **WCAG target:** WCAG 2.1 AA (≥ 4.5:1 text contrast, ≥ 3:1 focus ring contrast).
- **Roles detected in source:** Semantic native HTML element / presentational.
- **ARIA attributes detected:** `aria-disabled`.
- **Focus management:**
  - `:focus-visible` styles: **Yes**
  - Ref forwarding (`forwardRef`): **Yes**
  - Portal rendering (`createPortal`): **No**
  - Focus trap (`useFocusTrap`): **No**
- **Reduced motion:** Explicit `prefers-reduced-motion` block in CSS: **Global token override**
- **Keyboard & screen readers:** Verify full Tab reachability, Enter/Space activation on interactive elements, and meaningful reading order.

---

## 7. Variants and Options

Refer to the exact TypeScript unions extracted from `src/components/shared/LinkButton/LinkButton.types.ts` in [Section 9](#9-code-examples). Each documented variant maps 1:1 to a CSS Module class and Tier 3 token group under `--link-button-*`.

---

## 8. Behavior and Interactions

- **Click / tap:** Non-interactive or delegates interaction to child controls.
- **Hover & focus:** Interactive surfaces transition using `var(--motion-hover-in)` / `var(--motion-hover-out)` with `var(--motion-ease)`.
- **Animation & transitions:** Never uses `transition: all`; respects `@media (prefers-reduced-motion: reduce)`.
- **Loading / error / success:** Driven by explicit component props or composed with `Skeleton`, `Spinner`, `Alert`, and `Toast`.

---

## 9. Code Examples

### Design Tokens (`--link-button-*`)
```css
--link-button-gap: var(--space-1);
--link-button-radius: var(--radius-xs);
--link-button-focus-ring: var(--focus-ring-color);
--link-button-brand-fg: var(--color-fg-link);
--link-button-brand-fg-hover: var(--color-fg-link-hover);
--link-button-brand-fg-active: var(--color-fg-link-active);
--link-button-neutral-fg: var(--color-fg-secondary);
--link-button-neutral-fg-hover: var(--color-fg-primary);
--link-button-danger-fg: var(--color-fg-danger);
--link-button-danger-fg-hover: var(--color-fg-danger-hover);
--link-button-danger-fg-active: var(--color-fg-danger-active);
--link-button-fg-disabled: var(--color-fg-disabled);
```

### Development — Basic Usage

```tsx
import { LinkButton } from "@/components/shared/LinkButton";
```

Examples below are extracted verbatim from the component's Storybook stories.

#### Default
```tsx
<LinkButton variant="brand" size="md" arrow>Claim role</LinkButton>
```

#### All Variants
```tsx
<div style={{ display: "flex", gap: "var(--space-4)", alignItems: "center", flexWrap: "wrap" }}>
  <LinkButton variant="brand" arrow>Brand link</LinkButton>
  <LinkButton variant="neutral" underline="hover">Neutral link</LinkButton>
  <LinkButton variant="danger" underline="always">Remove role</LinkButton>
  <LinkButton as="a" href="#docs" variant="brand">Anchor link</LinkButton>
  <LinkButton variant="brand" disabled>Disabled</LinkButton>
</div>
```

### Development — TypeScript Interface (`LinkButton.types.ts`)
```ts
import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from "react";

export type LinkButtonVariant = "brand" | "neutral" | "danger";
export type LinkButtonSize = "sm" | "md" | "lg";
export type LinkButtonUnderline = "none" | "hover" | "always";

export interface LinkButtonBaseProps {
  /** Visual variant from design system tokens. Defaults to "brand". */
  variant?: LinkButtonVariant;
  /** Size token: sm (12px), md (14px, default), lg (16px). */
  size?: LinkButtonSize;
  /** Underline decoration behavior. Defaults to "none". */
  underline?: LinkButtonUnderline;
  /** Convenience shortcut: appends a trailing ArrowRightIcon with directional glide. */
  arrow?: boolean;
  /** Custom leading icon element. */
  leadingIcon?: ReactNode;
  /** Custom trailing icon element. Overrides `arrow` if both provided. */
  trailingIcon?: ReactNode;
  /** Content label or inline nodes. */
  children?: ReactNode;
  /** Custom additional class names. */
  className?: string;
  /** Disabled state. */
  disabled?: boolean;
}

export type LinkButtonAsButtonProps = LinkButtonBaseProps &
  ButtonHTMLAttributes<HTMLButtonElement> & {
    as?: "button";
    href?: never;
  };

export type LinkButtonAsAnchorProps = LinkButtonBaseProps &
  AnchorHTMLAttributes<HTMLAnchorElement> & {
    as: "a";
    href: string;
  };

export type LinkButtonProps = LinkButtonAsButtonProps | LinkButtonAsAnchorProps;

```

---

## 10. Responsive Behavior

- Adapts cleanly inside flex and CSS grid parents without horizontal overflow.
- Uses `tabular-nums` globally for stable numeric widths across viewport sizes.
- Interactive targets preserve comfortable hit areas for both mouse and touch input.

---

## 11. Related Components

- **Works well with / related:** [`Button`](./Button.md), [`Icon`](./Icon.md), [`Card`](./Card.md), [`Input`](./Input.md)
- **Verification gate:** `npm run verify:ds && npm run build`

---

## 12. Best Practices

- Prefer `<LinkButton />` over building bespoke component copies in feature modules.
- Compose with existing Bolt primitives (`Icon`, `Button`, `Alert`, `Skeleton`, `Spinner`, `EmptyState`).
- Keep visual state driven solely by semantic tokens so future theme overrides work automatically.

---

## 13. Change Log

- **2026-12-23 (v1.0.0):** Generated comprehensive 13-section developer & design documentation page synced with current source types and tokens (1,035 total design tokens verified via `npm run verify:ds`).
