# Radio

> **Category:** Basic / Forms  
> **Source:** [`src/components/shared/Radio/Radio.tsx`](../../../src/components/shared/Radio/Radio.tsx)  
> **Import:** `import { Radio } from "@/components/shared/Radio";`  
> **Figma:** [Bolt \| Design System](https://www.figma.com/design/R4SLa0NOU3UHMfnEFJJmxp/Bolt-%7C-Design-System)

---

## 1. Component Overview

- **Purpose:** Mutually exclusive single selection among 2–5 visible choices sharing a `name`.
- **When to use:** Users benefit from seeing all options simultaneously.
- **When NOT to use (alternatives):** 5+ options (`Dropdown`), multi-select (`Checkbox`), or on/off toggles (`Switch`).
- **Key use cases:** Standardized UI across recruiter and employer portal views in SuperHire Portal.
- **Component category:** Basic / Forms

---

## 2. Visual Examples

- **Default state:** Renders tokenized surface, border, and foreground values from `--radio-*`.
- **Variants & sizes:** See [Variants and Options](#7-variants-and-options) and TypeScript union types below.
- **States:** Supports applicable states among `default`, `:hover`, `:active`, `:focus-visible`, `:disabled`, `loading`, `error`, and `success`.
- **Light & dark mode:** Light mode is currently active in `src/tokens/`. Dark mode semantic overrides (`[data-theme="dark"]`) are planned for Phase 3+.
- **Before / after migration:** Replace ad-hoc HTML/CSS elements with `<Radio />` so styling, contrast, and behavior stay centrally governed by `npm run verify:ds`.

---

## 3. Anatomy

- **Structure:** Native radio input (required) + Visual outer circle (required) + Inner dot (when selected) + Label (optional)
- **Sizing & spacing:** Controlled via Tier 3 component tokens (`--radio-*`) aliased to Tier 2 `--space-*`, `--radius-*`, and `--size-*` tokens in [`src/tokens/components.css`](../../../src/tokens/components.css).
- **Required vs. optional:** Refer to the TypeScript interface in [Code Examples](#9-code-examples).

---

## 4. Usage Guidelines

### Do's
- Import `Radio` from `@/components/shared/Radio` or `@/components/shared`.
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

- **Tone & voice:** Concise, mutually exclusive option labels.
- **Character limits & recommendations:** ≤ 60 chars.
- **Capitalization:** Sentence case unless matching proper nouns, acronyms, or uppercase `.text-style-overline` labels.
- **Punctuation:** Avoid trailing periods on labels, buttons, tags, and badges; use periods on full-sentence descriptions and errors.
- **Placeholders & errors:** Use realistic examples (not duplicate labels); make error messages specific and actionable.

---

## 6. Accessibility

- **WCAG target:** WCAG 2.1 AA (≥ 4.5:1 text contrast, ≥ 3:1 focus ring contrast).
- **Roles detected in source:** Semantic native HTML element / presentational.
- **ARIA attributes detected:** `aria-hidden`.
- **Focus management:**
  - `:focus-visible` styles: **Yes**
  - Ref forwarding (`forwardRef`): **Yes**
  - Portal rendering (`createPortal`): **No**
  - Focus trap (`useFocusTrap`): **No**
- **Reduced motion:** Explicit `prefers-reduced-motion` block in CSS: **Yes**
- **Keyboard & screen readers:** Verify full Tab reachability, Enter/Space activation on interactive elements, and meaningful reading order.

---

## 7. Variants and Options

Refer to the exact TypeScript unions extracted from `src/components/shared/Radio/Radio.types.ts` in [Section 9](#9-code-examples). Each documented variant maps 1:1 to a CSS Module class and Tier 3 token group under `--radio-*`.

---

## 8. Behavior and Interactions

- **Click / tap:** Non-interactive or delegates interaction to child controls.
- **Hover & focus:** Interactive surfaces transition using `var(--motion-hover-in)` / `var(--motion-hover-out)` with `var(--motion-ease)`.
- **Animation & transitions:** Never uses `transition: all`; respects `@media (prefers-reduced-motion: reduce)`.
- **Loading / error / success:** Driven by explicit component props or composed with `Skeleton`, `Spinner`, `Alert`, and `Toast`.

---

## 9. Code Examples

### Design Tokens (`--radio-*`)
```css
--radio-size: var(--space-4);
--radio-dot-size: var(--space-2);
--radio-radius: var(--radius-full);
--radio-bg: var(--color-bg-surface);
--radio-bg-hover: var(--color-bg-subtle);
--radio-bg-disabled: var(--color-bg-disabled);
--radio-border: var(--color-border-strong);
--radio-border-hover: var(--color-border-hover);
--radio-border-checked: var(--color-border-brand);
--radio-border-checked-hover: var(--color-action-primary-bg-hover);
--radio-border-checked-active: var(--color-action-primary-bg-active);
--radio-border-error: var(--color-border-danger);
--radio-border-disabled: var(--color-border-disabled);
--radio-dot-bg: var(--color-bg-brand);
--radio-dot-bg-hover: var(--color-action-primary-bg-hover);
--radio-label-fg: var(--color-fg-secondary);
--radio-label-fg-disabled: var(--color-fg-disabled);
--radio-focus-ring: var(--focus-ring-color);
```

### Development — Basic Usage

```tsx
import { useState } from "react";
import { Radio } from "@/components/shared/Radio";
```

Examples below are extracted verbatim from the component's Storybook stories.

#### Group
```tsx
() => {
    const [method, setMethod] = useState("bank");
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-3)" }}>
        <Radio name="payout" label="Bank transfer" checked={method === "bank"} onChange={() => setMethod("bank")} />
        <Radio name="payout" label="UPI" checked={method === "upi"} onChange={() => setMethod("upi")} />
        <Radio name="payout" label="International wire (unavailable)" disabled />
      </div>
    );
  }
```

### Development — TypeScript Interface (`Radio.types.ts`)
```ts
import type { InputHTMLAttributes } from "react";

export interface RadioProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type"> {
  label?: string;
}

```

---

## 10. Responsive Behavior

- Adapts cleanly inside flex and CSS grid parents without horizontal overflow.
- Uses `tabular-nums` globally for stable numeric widths across viewport sizes.
- Interactive targets preserve comfortable hit areas for both mouse and touch input.

---

## 11. Related Components

- **Works well with / related:** [`Checkbox`](./Checkbox.md), [`Dropdown`](./Dropdown.md), [`SegmentedControl`](./SegmentedControl.md), [`Switch`](./Switch.md)
- **Verification gate:** `npm run verify:ds && npm run build`

---

## 12. Best Practices

- Prefer `<Radio />` over building bespoke component copies in feature modules.
- Compose with existing Bolt primitives (`Icon`, `Button`, `Alert`, `Skeleton`, `Spinner`, `EmptyState`).
- Keep visual state driven solely by semantic tokens so future theme overrides work automatically.

---

## 13. Change Log

- **2026-12-23 (v1.0.0):** Generated comprehensive 13-section developer & design documentation page synced with current source types and tokens (1,035 total design tokens verified via `npm run verify:ds`).
