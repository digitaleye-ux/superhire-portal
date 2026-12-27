# Switch

> **Category:** Basic / Forms  
> **Source:** [`src/components/shared/Switch/Switch.tsx`](../../../src/components/shared/Switch/Switch.tsx)  
> **Import:** `import { Switch } from "@/components/shared/Switch";`  
> **Figma:** [Bolt \| Design System](https://www.figma.com/design/R4SLa0NOU3UHMfnEFJJmxp/Bolt-%7C-Design-System)

---

## 1. Component Overview

- **Purpose:** Immediate on/off boolean toggle for preferences and settings.
- **When to use:** Settings that take effect immediately without clicking Submit.
- **When NOT to use (alternatives):** Multi-field submit forms (`Checkbox`).
- **Key use cases:** Standardized UI across recruiter and employer portal views in SuperHire Portal.
- **Component category:** Basic / Forms

---

## 2. Visual Examples

- **Default state:** Renders tokenized surface, border, and foreground values from `--switch-*`.
- **Variants & sizes:** See [Variants and Options](#7-variants-and-options) and TypeScript union types below.
- **States:** Supports applicable states among `default`, `:hover`, `:active`, `:focus-visible`, `:disabled`, `loading`, `error`, and `success`.
- **Light & dark mode:** Light mode is currently active in `src/tokens/`. Dark mode semantic overrides (`[data-theme="dark"]`) are planned for Phase 3+.
- **Before / after migration:** Replace ad-hoc HTML/CSS elements with `<Switch />` so styling, contrast, and behavior stay centrally governed by `npm run verify:ds`.

---

## 3. Anatomy

- **Structure:** Track button `role="switch"` (required) + Sliding thumb (required) + Label (optional) + Description (optional)
- **Sizing & spacing:** Controlled via Tier 3 component tokens (`--switch-*`) aliased to Tier 2 `--space-*`, `--radius-*`, and `--size-*` tokens in [`src/tokens/components.css`](../../../src/tokens/components.css).
- **Required vs. optional:** Refer to the TypeScript interface in [Code Examples](#9-code-examples).

---

## 4. Usage Guidelines

### Do's
- Import `Switch` from `@/components/shared/Switch` or `@/components/shared`.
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

- **Tone & voice:** Describe the ON state clearly (`Email notifications`).
- **Character limits & recommendations:** Label ≤ 40 chars; description ≤ 90 chars.
- **Capitalization:** Sentence case unless matching proper nouns, acronyms, or uppercase `.text-style-overline` labels.
- **Punctuation:** Avoid trailing periods on labels, buttons, tags, and badges; use periods on full-sentence descriptions and errors.
- **Placeholders & errors:** Use realistic examples (not duplicate labels); make error messages specific and actionable.

---

## 6. Accessibility

- **WCAG target:** WCAG 2.1 AA (≥ 4.5:1 text contrast, ≥ 3:1 focus ring contrast).
- **Roles detected in source:** `role="switch"`.
- **ARIA attributes detected:** `aria-checked`, `aria-hidden`.
- **Focus management:**
  - `:focus-visible` styles: **Yes**
  - Ref forwarding (`forwardRef`): **Yes**
  - Portal rendering (`createPortal`): **No**
  - Focus trap (`useFocusTrap`): **No**
- **Reduced motion:** Explicit `prefers-reduced-motion` block in CSS: **Yes**
- **Keyboard & screen readers:** Verify full Tab reachability, Enter/Space activation on interactive elements, and meaningful reading order.

---

## 7. Variants and Options

Refer to the exact TypeScript unions extracted from `src/components/shared/Switch/Switch.types.ts` in [Section 9](#9-code-examples). Each documented variant maps 1:1 to a CSS Module class and Tier 3 token group under `--switch-*`.

---

## 8. Behavior and Interactions

- **Click / tap:** Supports callbacks: `onChange`, `onCheckedChange`.
- **Hover & focus:** Interactive surfaces transition using `var(--motion-hover-in)` / `var(--motion-hover-out)` with `var(--motion-ease)`.
- **Animation & transitions:** Never uses `transition: all`; respects `@media (prefers-reduced-motion: reduce)`.
- **Loading / error / success:** Driven by explicit component props or composed with `Skeleton`, `Spinner`, `Alert`, and `Toast`.

---

## 9. Code Examples

### Design Tokens (`--switch-*`)
```css
--switch-width-sm: var(--space-8);
--switch-height-sm: var(--space-4);
--switch-thumb-sm: var(--space-3);
--switch-width-md: var(--space-10);
--switch-height-md: var(--space-5);
--switch-thumb-md: var(--space-4);
--switch-track-bg: var(--color-bg-strong);
--switch-track-bg-hover: var(--color-border-hover);
--switch-track-bg-checked: var(--color-bg-brand);
--switch-track-bg-checked-hover: var(--color-action-primary-bg-hover);
--switch-track-bg-disabled: var(--color-bg-disabled);
--switch-thumb-bg: var(--color-bg-surface);
--switch-thumb-shadow: var(--shadow-xs);
--switch-label-fg: var(--color-fg-primary);
--switch-desc-fg: var(--color-fg-tertiary);
--switch-fg-disabled: var(--color-fg-disabled);
--switch-focus-ring: var(--focus-ring-color);
```

### Development — Basic Usage

```tsx
import { useState } from "react";
import { Switch } from "@/components/shared/Switch";
```

Examples below are extracted verbatim from the component's Storybook stories.

#### States
```tsx
() => {
    const [on, setOn] = useState(true);
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-4)", width: "320px" }}>
        <Switch checked={on} onCheckedChange={setOn} label="Email notifications" description="Receive updates on shortlisted candidates." />
        <Switch checked={!on} onCheckedChange={() => setOn((v) => !v)} size="sm" label="Compact toggle" />
        <Switch checked={false} onCheckedChange={() => {}} label="Disabled toggle" disabled />
      </div>
    );
  }
```

### Development — TypeScript Interface (`Switch.types.ts`)
```ts
import type { ButtonHTMLAttributes } from "react";

export type SwitchSize = "sm" | "md";

export interface SwitchProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "onChange" | "role"> {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  label?: string;
  description?: string;
  size?: SwitchSize;
}

```

---

## 10. Responsive Behavior

- Adapts cleanly inside flex and CSS grid parents without horizontal overflow.
- Uses `tabular-nums` globally for stable numeric widths across viewport sizes.
- Interactive targets preserve comfortable hit areas for both mouse and touch input.

---

## 11. Related Components

- **Works well with / related:** [`Checkbox`](./Checkbox.md), [`Radio`](./Radio.md), [`Card`](./Card.md), [`Alert`](./Alert.md)
- **Verification gate:** `npm run verify:ds && npm run build`

---

## 12. Best Practices

- Prefer `<Switch />` over building bespoke component copies in feature modules.
- Compose with existing Bolt primitives (`Icon`, `Button`, `Alert`, `Skeleton`, `Spinner`, `EmptyState`).
- Keep visual state driven solely by semantic tokens so future theme overrides work automatically.

---

## 13. Change Log

- **2026-12-23 (v1.0.0):** Generated comprehensive 13-section developer & design documentation page synced with current source types and tokens (1,035 total design tokens verified via `npm run verify:ds`).
