# SegmentedControl

> **Category:** Navigation / Forms  
> **Source:** [`src/components/shared/SegmentedControl/SegmentedControl.tsx`](../../../src/components/shared/SegmentedControl/SegmentedControl.tsx)  
> **Import:** `import { SegmentedControl } from "@/components/shared/SegmentedControl";`  
> **Figma:** [Bolt \| Design System](https://www.figma.com/design/R4SLa0NOU3UHMfnEFJJmxp/Bolt-%7C-Design-System)

---

## 1. Component Overview

- **Purpose:** Mutually exclusive 2–4 option pill switcher for modes, granularities, or toolbar slices.
- **When to use:** 2–4 short single-select options inside a toolbar or form.
- **When NOT to use (alternatives):** 5+ options or multi-select (`Dropdown`), or structural page panes (`Tab`).
- **Key use cases:** Standardized UI across recruiter and employer portal views in SuperHire Portal.
- **Component category:** Navigation / Forms

---

## 2. Visual Examples

- **Default state:** Renders tokenized surface, border, and foreground values from `--segmented-*`.
- **Variants & sizes:** See [Variants and Options](#7-variants-and-options) and TypeScript union types below.
- **States:** Supports applicable states among `default`, `:hover`, `:active`, `:focus-visible`, `:disabled`, `loading`, `error`, and `success`.
- **Light & dark mode:** Light mode is currently active in `src/tokens/`. Dark mode semantic overrides (`[data-theme="dark"]`) are planned for Phase 3+.
- **Before / after migration:** Replace ad-hoc HTML/CSS elements with `<SegmentedControl />` so styling, contrast, and behavior stay centrally governed by `npm run verify:ds`.

---

## 3. Anatomy

- **Structure:** Track surface (required) + Sliding active indicator (required) + Option buttons[] (required: optional Icon + Label + optional Count)
- **Sizing & spacing:** Controlled via Tier 3 component tokens (`--segmented-*`) aliased to Tier 2 `--space-*`, `--radius-*`, and `--size-*` tokens in [`src/tokens/components.css`](../../../src/tokens/components.css).
- **Required vs. optional:** Refer to the TypeScript interface in [Code Examples](#9-code-examples).

---

## 4. Usage Guidelines

### Do's
- Import `SegmentedControl` from `@/components/shared/SegmentedControl` or `@/components/shared`.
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

- **Tone & voice:** 1–2 word parallel labels.
- **Character limits & recommendations:** ≤ 16 chars per segment.
- **Capitalization:** Sentence case unless matching proper nouns, acronyms, or uppercase `.text-style-overline` labels.
- **Punctuation:** Avoid trailing periods on labels, buttons, tags, and badges; use periods on full-sentence descriptions and errors.
- **Placeholders & errors:** Use realistic examples (not duplicate labels); make error messages specific and actionable.

---

## 6. Accessibility

- **WCAG target:** WCAG 2.1 AA (≥ 4.5:1 text contrast, ≥ 3:1 focus ring contrast).
- **Roles detected in source:** `role="radiogroup"`, `role="radio"`.
- **ARIA attributes detected:** `aria-label`, `aria-disabled`, `aria-hidden`, `aria-checked`.
- **Focus management:**
  - `:focus-visible` styles: **Yes**
  - Ref forwarding (`forwardRef`): **Yes**
  - Portal rendering (`createPortal`): **No**
  - Focus trap (`useFocusTrap`): **No**
- **Reduced motion:** Explicit `prefers-reduced-motion` block in CSS: **Yes**
- **Keyboard & screen readers:** Verify full Tab reachability, Enter/Space activation on interactive elements, and meaningful reading order.

---

## 7. Variants and Options

Refer to the exact TypeScript unions extracted from `src/components/shared/SegmentedControl/SegmentedControl.types.ts` in [Section 9](#9-code-examples). Each documented variant maps 1:1 to a CSS Module class and Tier 3 token group under `--segmented-*`.

---

## 8. Behavior and Interactions

- **Click / tap:** Supports callbacks: `onChange`.
- **Hover & focus:** Interactive surfaces transition using `var(--motion-hover-in)` / `var(--motion-hover-out)` with `var(--motion-ease)`.
- **Animation & transitions:** Never uses `transition: all`; respects `@media (prefers-reduced-motion: reduce)`.
- **Loading / error / success:** Driven by explicit component props or composed with `Skeleton`, `Spinner`, `Alert`, and `Toast`.

---

## 9. Code Examples

### Design Tokens (`--segmented-*`)
```css
--segmented-track-bg: var(--color-bg-subtle);
--segmented-track-border: var(--color-border-default);
--segmented-track-radius: var(--radius-md);
--segmented-item-radius: var(--radius-sm);
--segmented-item-fg: var(--color-fg-secondary);
--segmented-item-fg-hover: var(--color-fg-primary);
--segmented-item-bg-hover: var(--color-bg-hover);
--segmented-item-bg-active: var(--color-bg-surface);
--segmented-item-fg-active: var(--color-fg-primary);
--segmented-item-shadow-active: var(--shadow-xs);
--segmented-item-fg-disabled: var(--color-fg-disabled);
--segmented-count-fg: var(--color-fg-tertiary);
--segmented-count-fg-active: var(--color-fg-link);
--segmented-track-bg-disabled: var(--color-bg-disabled);
--segmented-track-bg-muted: var(--color-bg-muted);
--segmented-item-bg-brand-subtle: var(--color-bg-brand-subtle);
--segmented-item-bg-subtle: var(--color-bg-subtle);
```

### Development — Basic Usage

```tsx
import { useState } from "react";
import { SegmentedControl } from "@/components/shared/SegmentedControl";
```

Examples below are extracted verbatim from the component's Storybook stories.

#### Interactive
```tsx
() => {
    const [value, setValue] = useState("all");
    return (
      <SegmentedControl
        ariaLabel="Filter status"
        value={value}
        onChange={setValue}
        options={[
          { value: "all", label: "All", count: 42 },
          { value: "active", label: "Active", count: 18 },
          { value: "earned", label: "Earned", count: 11 },
        ]}
      />
    );
  }
```

### Development — TypeScript Interface (`SegmentedControl.types.ts`)
```ts
import type { ReactNode } from "react";

export type SegmentedControlSize = "sm" | "md" | "lg";

export interface SegmentedControlOption<T = string> {
  /** Value representing this segment */
  value: T;
  /** Visible label text */
  label: string;
  /** Optional badge/count displayed next to the label */
  count?: number | string;
  /** Optional leading icon */
  icon?: ReactNode;
  /** Whether this individual option is disabled */
  disabled?: boolean;
}

export interface SegmentedControlProps<T = string> {
  /** Available options/segments */
  options: SegmentedControlOption<T>[];
  /** Currently selected value */
  value: T;
  /** Callback fired when selection changes */
  onChange: (value: T) => void;
  /** Size token variant. Defaults to "sm". */
  size?: SegmentedControlSize;
  /** Whether the control should span the full width of its parent */
  fullWidth?: boolean;
  /** Accessible label for the control group */
  ariaLabel?: string;
  /** Extra class name for the wrapper track */
  className?: string;
  /** Whether the whole control is disabled */
  disabled?: boolean;
}

```

---

## 10. Responsive Behavior

- Adapts cleanly inside flex and CSS grid parents without horizontal overflow.
- Uses `tabular-nums` globally for stable numeric widths across viewport sizes.
- Interactive targets preserve comfortable hit areas for both mouse and touch input.

---

## 11. Related Components

- **Works well with / related:** [`Tab`](./Tab.md), [`Dropdown`](./Dropdown.md), [`PillNav`](./PillNav.md), [`Radio`](./Radio.md)
- **Verification gate:** `npm run verify:ds && npm run build`

---

## 12. Best Practices

- Prefer `<SegmentedControl />` over building bespoke component copies in feature modules.
- Compose with existing Bolt primitives (`Icon`, `Button`, `Alert`, `Skeleton`, `Spinner`, `EmptyState`).
- Keep visual state driven solely by semantic tokens so future theme overrides work automatically.

---

## 13. Change Log

- **2026-12-23 (v1.0.0):** Generated comprehensive 13-section developer & design documentation page synced with current source types and tokens (1,035 total design tokens verified via `npm run verify:ds`).
