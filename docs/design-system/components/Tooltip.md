# Tooltip

> **Category:** Feedback / Overlays  
> **Source:** [`src/components/shared/Tooltip/Tooltip.tsx`](../../../src/components/shared/Tooltip/Tooltip.tsx)  
> **Import:** `import { Tooltip } from "@/components/shared/Tooltip";`  
> **Figma:** [Bolt \| Design System](https://www.figma.com/design/R4SLa0NOU3UHMfnEFJJmxp/Bolt-%7C-Design-System)

---

## 1. Component Overview

- **Purpose:** Non-interactive floating hint revealed on hover/focus of a trigger element.
- **When to use:** Short clarifying labels on icon buttons or truncated values.
- **When NOT to use (alternatives):** Interactive links, buttons, or forms (`Popover`).
- **Key use cases:** Standardized UI across recruiter and employer portal views in SuperHire Portal.
- **Component category:** Feedback / Overlays

---

## 2. Visual Examples

- **Default state:** Renders tokenized surface, border, and foreground values from `--tooltip-*`.
- **Variants & sizes:** See [Variants and Options](#7-variants-and-options) and TypeScript union types below.
- **States:** Supports applicable states among `default`, `:hover`, `:active`, `:focus-visible`, `:disabled`, `loading`, `error`, and `success`.
- **Light & dark mode:** Light mode is currently active in `src/tokens/`. Dark mode semantic overrides (`[data-theme="dark"]`) are planned for Phase 3+.
- **Before / after migration:** Replace ad-hoc HTML/CSS elements with `<Tooltip />` so styling, contrast, and behavior stay centrally governed by `npm run verify:ds`.

---

## 3. Anatomy

- **Structure:** Trigger wrapper (required) + Floating bubble (visible on hover/focus/open) + Text/Node content (required)
- **Sizing & spacing:** Controlled via Tier 3 component tokens (`--tooltip-*`) aliased to Tier 2 `--space-*`, `--radius-*`, and `--size-*` tokens in [`src/tokens/components.css`](../../../src/tokens/components.css).
- **Required vs. optional:** Refer to the TypeScript interface in [Code Examples](#9-code-examples).

---

## 4. Usage Guidelines

### Do's
- Import `Tooltip` from `@/components/shared/Tooltip` or `@/components/shared`.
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

- **Tone & voice:** Concise explanatory phrase (sentence case).
- **Character limits & recommendations:** ≤ 100 chars (max width 220px).
- **Capitalization:** Sentence case unless matching proper nouns, acronyms, or uppercase `.text-style-overline` labels.
- **Punctuation:** Avoid trailing periods on labels, buttons, tags, and badges; use periods on full-sentence descriptions and errors.
- **Placeholders & errors:** Use realistic examples (not duplicate labels); make error messages specific and actionable.

---

## 6. Accessibility

- **WCAG target:** WCAG 2.1 AA (≥ 4.5:1 text contrast, ≥ 3:1 focus ring contrast).
- **Roles detected in source:** `role="tooltip"`.
- **ARIA attributes detected:** `aria-describedby`, `aria-hidden`.
- **Focus management:**
  - `:focus-visible` styles: **Inherited / non-interactive**
  - Ref forwarding (`forwardRef`): **Not yet wired**
  - Portal rendering (`createPortal`): **Yes**
  - Focus trap (`useFocusTrap`): **No**
- **Reduced motion:** Explicit `prefers-reduced-motion` block in CSS: **Yes**
- **Keyboard & screen readers:** Verify full Tab reachability, Enter/Space activation on interactive elements, and meaningful reading order.

---

## 7. Variants and Options

Refer to the exact TypeScript unions extracted from `src/components/shared/Tooltip/Tooltip.types.ts` in [Section 9](#9-code-examples). Each documented variant maps 1:1 to a CSS Module class and Tier 3 token group under `--tooltip-*`.

---

## 8. Behavior and Interactions

- **Click / tap:** Supports callbacks: `onMouseEnter`, `onMouseLeave`, `onFocus`, `onBlur`.
- **Hover & focus:** Interactive surfaces transition using `var(--motion-hover-in)` / `var(--motion-hover-out)` with `var(--motion-ease)`.
- **Animation & transitions:** Never uses `transition: all`; respects `@media (prefers-reduced-motion: reduce)`.
- **Loading / error / success:** Driven by explicit component props or composed with `Skeleton`, `Spinner`, `Alert`, and `Toast`.

---

## 9. Code Examples

### Design Tokens (`--tooltip-*`)
```css
--tooltip-dark-bg: var(--color-bg-inverse);
--tooltip-dark-fg: var(--color-fg-inverse);
--tooltip-dark-muted: var(--color-fg-on-inverse-muted);
--tooltip-light-bg: var(--color-bg-surface);
--tooltip-light-fg: var(--color-fg-primary);
--tooltip-light-border: var(--color-border-default);
--tooltip-radius: var(--radius-md);
--tooltip-shadow: var(--shadow-md);
--tooltip-max-width: var(--layout-tooltip-max-width);
--tooltip-z: var(--z-tooltip);
```

### Development — Basic Usage

```tsx
import { Button } from "@/components/shared/Button";
import { Tooltip } from "@/components/shared/Tooltip";
```

Examples below are extracted verbatim from the component's Storybook stories.

#### Variants
```tsx
<div style={{ display: "flex", gap: "var(--space-6)", padding: "var(--space-8)" }}>
  <Tooltip content="Dark informational tooltip" variant="dark" open>
    <Button variant="secondary" size="sm">Dark</Button>
  </Tooltip>
  <Tooltip content="Light tooltip variant" variant="light" placement="bottom" open>
    <Button variant="secondary" size="sm">Light</Button>
  </Tooltip>
</div>
```

### Development — TypeScript Interface (`Tooltip.types.ts`)
```ts
import type { CSSProperties, ReactNode } from "react";

export type TooltipPlacement = "top" | "bottom";
export type TooltipVariant = "dark" | "light";

export interface TooltipProps {
  /** Content displayed inside the floating tooltip */
  content: ReactNode;
  /** Controlled open state (if omitted, opens on trigger hover/focus) */
  open?: boolean;
  /** Preferred placement relative to the trigger (default: "top") */
  placement?: TooltipPlacement;
  /** Visual surface variant (default: "dark") */
  variant?: TooltipVariant;
  /** Trigger element */
  children: ReactNode;
  /** Optional extra className on the wrapper */
  className?: string;
  /** Optional inline styles on the wrapper */
  style?: CSSProperties;
}

```

---

## 10. Responsive Behavior

- Adapts cleanly inside flex and CSS grid parents without horizontal overflow.
- Uses `tabular-nums` globally for stable numeric widths across viewport sizes.
- Interactive targets preserve comfortable hit areas for both mouse and touch input.

---

## 11. Related Components

- **Works well with / related:** [`Popover`](./Popover.md), [`IconButton`](./IconButton.md), [`Badge`](./Badge.md), [`InfoIcon`](./InfoIcon.md)
- **Verification gate:** `npm run verify:ds && npm run build`

---

## 12. Best Practices

- Prefer `<Tooltip />` over building bespoke component copies in feature modules.
- Compose with existing Bolt primitives (`Icon`, `Button`, `Alert`, `Skeleton`, `Spinner`, `EmptyState`).
- Keep visual state driven solely by semantic tokens so future theme overrides work automatically.

---

## 13. Change Log

- **2026-12-23 (v1.0.0):** Generated comprehensive 13-section developer & design documentation page synced with current source types and tokens (1,035 total design tokens verified via `npm run verify:ds`).
