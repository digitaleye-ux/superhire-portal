# Avatar

> **Category:** Display  
> **Source:** [`src/components/shared/Avatar/Avatar.tsx`](../../../src/components/shared/Avatar/Avatar.tsx)  
> **Import:** `import { Avatar } from "@/components/shared/Avatar";`  
> **Figma:** [Bolt \| Design System](https://www.figma.com/design/R4SLa0NOU3UHMfnEFJJmxp/Bolt-%7C-Design-System)

---

## 1. Component Overview

- **Purpose:** Compact 1–2 character initials badge identifying candidates, recruiters, employers, and team members.
- **When to use:** Showing user identity alongside names or inside dense lists/headers.
- **When NOT to use (alternatives):** Status pills (`Badge`) or skill metadata (`Tag`).
- **Key use cases:** Standardized UI across recruiter and employer portal views in SuperHire Portal.
- **Component category:** Display

---

## 2. Visual Examples

- **Default state:** Renders tokenized surface, border, and foreground values from `--avatar-*`.
- **Variants & sizes:** See [Variants and Options](#7-variants-and-options) and TypeScript union types below.
- **States:** Supports applicable states among `default`, `:hover`, `:active`, `:focus-visible`, `:disabled`, `loading`, `error`, and `success`.
- **Light & dark mode:** Light mode is currently active in `src/tokens/`. Dark mode semantic overrides (`[data-theme="dark"]`) are planned for Phase 3+.
- **Before / after migration:** Replace ad-hoc HTML/CSS elements with `<Avatar />` so styling, contrast, and behavior stay centrally governed by `npm run verify:ds`.

---

## 3. Anatomy

- **Structure:** Surface circle/rounded square (required) + Initials label (required)
- **Sizing & spacing:** Controlled via Tier 3 component tokens (`--avatar-*`) aliased to Tier 2 `--space-*`, `--radius-*`, and `--size-*` tokens in [`src/tokens/components.css`](../../../src/tokens/components.css).
- **Required vs. optional:** Refer to the TypeScript interface in [Code Examples](#9-code-examples).

---

## 4. Usage Guidelines

### Do's
- Import `Avatar` from `@/components/shared/Avatar` or `@/components/shared`.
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

- **Tone & voice:** Uppercase 1–2 letter initials derived deterministically from full name.
- **Character limits & recommendations:** 1–2 uppercase characters.
- **Capitalization:** Sentence case unless matching proper nouns, acronyms, or uppercase `.text-style-overline` labels.
- **Punctuation:** Avoid trailing periods on labels, buttons, tags, and badges; use periods on full-sentence descriptions and errors.
- **Placeholders & errors:** Use realistic examples (not duplicate labels); make error messages specific and actionable.

---

## 6. Accessibility

- **WCAG target:** WCAG 2.1 AA (≥ 4.5:1 text contrast, ≥ 3:1 focus ring contrast).
- **Roles detected in source:** Semantic native HTML element / presentational.
- **ARIA attributes detected:** `aria-hidden`, `aria-label`.
- **Focus management:**
  - `:focus-visible` styles: **Inherited / non-interactive**
  - Ref forwarding (`forwardRef`): **Yes**
  - Portal rendering (`createPortal`): **No**
  - Focus trap (`useFocusTrap`): **No**
- **Reduced motion:** Explicit `prefers-reduced-motion` block in CSS: **Global token override**
- **Keyboard & screen readers:** Verify full Tab reachability, Enter/Space activation on interactive elements, and meaningful reading order.

---

## 7. Variants and Options

Refer to the exact TypeScript unions extracted from `src/components/shared/Avatar/Avatar.types.ts` in [Section 9](#9-code-examples). Each documented variant maps 1:1 to a CSS Module class and Tier 3 token group under `--avatar-*`.

---

## 8. Behavior and Interactions

- **Click / tap:** Non-interactive or delegates interaction to child controls.
- **Hover & focus:** Interactive surfaces transition using `var(--motion-hover-in)` / `var(--motion-hover-out)` with `var(--motion-ease)`.
- **Animation & transitions:** Never uses `transition: all`; respects `@media (prefers-reduced-motion: reduce)`.
- **Loading / error / success:** Driven by explicit component props or composed with `Skeleton`, `Spinner`, `Alert`, and `Toast`.

---

## 9. Code Examples

### Design Tokens (`--avatar-*`)
```css
--avatar-size-sm: var(--space-7);
--avatar-size-md: var(--space-8);
--avatar-size-lg: var(--space-10);
--avatar-radius-circle: var(--radius-full);
--avatar-radius-rounded: var(--radius-md);
--avatar-brand-subtle-bg: var(--color-bg-brand-subtle-hover);
--avatar-brand-subtle-fg: var(--color-fg-link);
--avatar-brand-solid-bg: var(--color-bg-brand);
--avatar-brand-solid-fg: var(--color-fg-on-brand);
--avatar-neutral-subtle-bg: var(--color-bg-muted);
--avatar-neutral-subtle-fg: var(--color-fg-secondary);
--avatar-neutral-solid-bg: var(--color-fg-secondary);
--avatar-neutral-solid-fg: var(--color-fg-inverse);
--avatar-success-subtle-bg: var(--color-bg-success-subtle);
--avatar-success-subtle-fg: var(--color-fg-success);
--avatar-success-solid-bg: var(--color-fg-success);
--avatar-success-solid-fg: var(--color-fg-inverse);
--avatar-warning-subtle-bg: var(--color-bg-warning-subtle);
--avatar-warning-subtle-fg: var(--color-fg-warning);
--avatar-warning-solid-bg: var(--color-fg-warning);
```

### Development — Basic Usage

```tsx
import { Avatar } from "@/components/shared/Avatar";
```

Examples below are extracted verbatim from the component's Storybook stories.

#### All Variants
```tsx
<div style={{ display: "flex", gap: "var(--space-3)", flexWrap: "wrap", alignItems: "center" }}>
  <Avatar name="Asha Rao" variant="brand" tone="subtle" />
  <Avatar name="Vikram Sen" variant="success" tone="solid" />
  <Avatar name="Meera Nair" variant="warning" tone="solid" />
  <Avatar name="Rohan Das" variant="danger" tone="solid" shape="rounded" />
  <Avatar name="Priya Iyer" variant="info" tone="subtle" size="sm" />
  <Avatar name="Kiran Joshi" variant="neutral" tone="solid" />
</div>
```

### Development — TypeScript Interface (`Avatar.types.ts`)
```ts
import type { HTMLAttributes } from "react";

export type AvatarSize = "sm" | "md";

export type AvatarVariant =
  | "brand"
  | "neutral"
  | "success"
  | "warning"
  | "danger"
  | "info";

export type AvatarTone = "subtle" | "solid";

export type AvatarShape = "circle" | "rounded";

export interface AvatarProps extends HTMLAttributes<HTMLSpanElement> {
  /** Explicit 1–2 character initials (e.g. "RM"). If omitted, derived from `name`. */
  initials?: string;
  /** Full name used to derive initials when `initials` is omitted. */
  name?: string;
  /** Size token: "sm" (28px) | "md" (32px, default). */
  size?: AvatarSize;
  /** Semantic color variant. Defaults to "brand". */
  variant?: AvatarVariant;
  /** Surface intensity: "subtle" (default) | "solid". */
  tone?: AvatarTone;
  /** Corner geometry: "circle" (default, pill) | "rounded" (radius-md). */
  shape?: AvatarShape;
}

```

---

## 10. Responsive Behavior

- Adapts cleanly inside flex and CSS grid parents without horizontal overflow.
- Uses `tabular-nums` globally for stable numeric widths across viewport sizes.
- Interactive targets preserve comfortable hit areas for both mouse and touch input.

---

## 11. Related Components

- **Works well with / related:** [`Badge`](./Badge.md), [`SideNavbar`](./SideNavbar.md), [`Card`](./Card.md), [`Table`](./Table.md)
- **Verification gate:** `npm run verify:ds && npm run build`

---

## 12. Best Practices

- Prefer `<Avatar />` over building bespoke component copies in feature modules.
- Compose with existing Bolt primitives (`Icon`, `Button`, `Alert`, `Skeleton`, `Spinner`, `EmptyState`).
- Keep visual state driven solely by semantic tokens so future theme overrides work automatically.

---

## 13. Change Log

- **2026-12-23 (v1.0.0):** Generated comprehensive 13-section developer & design documentation page synced with current source types and tokens (1,035 total design tokens verified via `npm run verify:ds`).
