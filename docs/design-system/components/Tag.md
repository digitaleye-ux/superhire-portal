# Tag

> **Category:** Display  
> **Source:** [`src/components/shared/Tag/Tag.tsx`](../../../src/components/shared/Tag/Tag.tsx)  
> **Import:** `import { Tag } from "@/components/shared/Tag";`  
> **Figma:** [Bolt \| Design System](https://www.figma.com/design/R4SLa0NOU3UHMfnEFJJmxp/Bolt-%7C-Design-System)

---

## 1. Component Overview

- **Purpose:** Outlined metadata, skill, or removable chip (`1px` border, transparent fill, `4px` radius).
- **When to use:** Skills, taxonomies, or editable/removable metadata (`React`, `10% TDS`).
- **When NOT to use (alternatives):** System statuses, priorities, or counts (`Badge`).
- **Key use cases:** Standardized UI across recruiter and employer portal views in SuperHire Portal.
- **Component category:** Display

---

## 2. Visual Examples

- **Default state:** Renders tokenized surface, border, and foreground values from `--tag-*`.
- **Variants & sizes:** See [Variants and Options](#7-variants-and-options) and TypeScript union types below.
- **States:** Supports applicable states among `default`, `:hover`, `:active`, `:focus-visible`, `:disabled`, `loading`, `error`, and `success`.
- **Light & dark mode:** Light mode is currently active in `src/tokens/`. Dark mode semantic overrides (`[data-theme="dark"]`) are planned for Phase 3+.
- **Before / after migration:** Replace ad-hoc HTML/CSS elements with `<Tag />` so styling, contrast, and behavior stay centrally governed by `npm run verify:ds`.

---

## 3. Anatomy

- **Structure:** Outlined container (required) + Leading icon (optional) + Label (required) + Remove button (optional)
- **Sizing & spacing:** Controlled via Tier 3 component tokens (`--tag-*`) aliased to Tier 2 `--space-*`, `--radius-*`, and `--size-*` tokens in [`src/tokens/components.css`](../../../src/tokens/components.css).
- **Required vs. optional:** Refer to the TypeScript interface in [Code Examples](#9-code-examples).

---

## 4. Usage Guidelines

### Do's
- Import `Tag` from `@/components/shared/Tag` or `@/components/shared`.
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

- **Tone & voice:** Short nouns/labels, no trailing punctuation.
- **Character limits & recommendations:** 1–3 words (≤ 24 chars).
- **Capitalization:** Sentence case unless matching proper nouns, acronyms, or uppercase `.text-style-overline` labels.
- **Punctuation:** Avoid trailing periods on labels, buttons, tags, and badges; use periods on full-sentence descriptions and errors.
- **Placeholders & errors:** Use realistic examples (not duplicate labels); make error messages specific and actionable.

---

## 6. Accessibility

- **WCAG target:** WCAG 2.1 AA (≥ 4.5:1 text contrast, ≥ 3:1 focus ring contrast).
- **Roles detected in source:** Semantic native HTML element / presentational.
- **ARIA attributes detected:** `aria-hidden`, `aria-label`.
- **Focus management:**
  - `:focus-visible` styles: **Yes**
  - Ref forwarding (`forwardRef`): **Yes**
  - Portal rendering (`createPortal`): **No**
  - Focus trap (`useFocusTrap`): **No**
- **Reduced motion:** Explicit `prefers-reduced-motion` block in CSS: **Global token override**
- **Keyboard & screen readers:** Verify full Tab reachability, Enter/Space activation on interactive elements, and meaningful reading order.

---

## 7. Variants and Options

Refer to the exact TypeScript unions extracted from `src/components/shared/Tag/Tag.types.ts` in [Section 9](#9-code-examples). Each documented variant maps 1:1 to a CSS Module class and Tier 3 token group under `--tag-*`.

---

## 8. Behavior and Interactions

- **Click / tap:** Supports callbacks: `onRemove`.
- **Hover & focus:** Interactive surfaces transition using `var(--motion-hover-in)` / `var(--motion-hover-out)` with `var(--motion-ease)`.
- **Animation & transitions:** Never uses `transition: all`; respects `@media (prefers-reduced-motion: reduce)`.
- **Loading / error / success:** Driven by explicit component props or composed with `Skeleton`, `Spinner`, `Alert`, and `Toast`.

---

## 9. Code Examples

### Design Tokens (`--tag-*`)
```css
--tag-radius: var(--radius-sm);
--tag-bg: transparent;
--tag-neutral-border: var(--color-border-default);
--tag-neutral-fg: var(--color-fg-secondary);
--tag-brand-border: var(--color-border-brand-subtle);
--tag-brand-fg: var(--color-fg-brand);
--tag-info-border: var(--color-border-info-subtle);
--tag-info-fg: var(--color-fg-info);
--tag-success-border: var(--color-border-success-subtle);
--tag-success-fg: var(--color-fg-success);
--tag-warning-border: var(--color-border-warning-subtle);
--tag-warning-fg: var(--color-fg-warning);
--tag-danger-border: var(--color-border-danger-subtle);
--tag-danger-fg: var(--color-fg-danger-hover);
--tag-remove-fg: var(--color-fg-tertiary);
--tag-remove-bg-hover: var(--color-bg-hover);
--tag-remove-fg-hover: var(--color-fg-primary);
--tag-fg-disabled: var(--color-fg-disabled);
```

### Development — Basic Usage

```tsx
import { Tag } from "@/components/shared/Tag";
```

Examples below are extracted verbatim from the component's Storybook stories.

#### Default
```tsx
<Tag variant="neutral">TypeScript</Tag>
```

#### All Variants
```tsx
<div style={{ display: "flex", gap: "var(--space-2)", flexWrap: "wrap" }}>
  <Tag variant="neutral">React</Tag>
  <Tag variant="brand">Full-time</Tag>
  <Tag variant="info">Remote</Tag>
  <Tag variant="success">10% TDS</Tag>
  <Tag variant="warning">Notice 30d</Tag>
  <Tag variant="danger" onRemove={() => {}} removeAriaLabel="Remove tag">Urgent</Tag>
</div>
```

### Development — TypeScript Interface (`Tag.types.ts`)
```ts
import type { ComponentType, HTMLAttributes, ReactNode } from "react";
import type { IconBaseProps } from "@/components/shared/Icon";

export type TagVariant =
  | "neutral"
  | "brand"
  | "success"
  | "warning"
  | "danger"
  | "info";

export type TagSize = "sm" | "md";

export interface TagProps extends HTMLAttributes<HTMLSpanElement> {
  /** Semantic color variant: "neutral" | "brand" | "success" | "warning" | "danger" | "info" */
  variant?: TagVariant;
  /** Size variant: "sm" (compact 20px) | "md" (default 24px) */
  size?: TagSize;
  /** Optional leading icon component */
  icon?: ComponentType<IconBaseProps>;
  /** Optional dismiss/remove handler for editable tags */
  onRemove?: () => void;
  /** Accessible label for the remove button when onRemove is provided */
  removeAriaLabel?: string;
  /** Tag content / label */
  children: ReactNode;
}

```

---

## 10. Responsive Behavior

- Adapts cleanly inside flex and CSS grid parents without horizontal overflow.
- Uses `tabular-nums` globally for stable numeric widths across viewport sizes.
- Interactive targets preserve comfortable hit areas for both mouse and touch input.

---

## 11. Related Components

- **Works well with / related:** [`Badge`](./Badge.md), [`Icon`](./Icon.md), [`Input`](./Input.md), [`Dropdown`](./Dropdown.md)
- **Verification gate:** `npm run verify:ds && npm run build`

---

## 12. Best Practices

- Prefer `<Tag />` over building bespoke component copies in feature modules.
- Compose with existing Bolt primitives (`Icon`, `Button`, `Alert`, `Skeleton`, `Spinner`, `EmptyState`).
- Keep visual state driven solely by semantic tokens so future theme overrides work automatically.

---

## 13. Change Log

- **2026-12-23 (v1.0.0):** Generated comprehensive 13-section developer & design documentation page synced with current source types and tokens (1,035 total design tokens verified via `npm run verify:ds`).
