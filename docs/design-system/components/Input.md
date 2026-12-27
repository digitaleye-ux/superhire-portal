# Input

> **Category:** Forms / Basic  
> **Source:** [`src/components/shared/Input/Input.tsx`](../../../src/components/shared/Input/Input.tsx)  
> **Import:** `import { Input } from "@/components/shared/Input";`  
> **Figma:** [Bolt \| Design System](https://www.figma.com/design/R4SLa0NOU3UHMfnEFJJmxp/Bolt-%7C-Design-System)

---

## 1. Component Overview

- **Purpose:** Single-line text, number, email, tel, URL, and monospace input with label, hint, error, prefix/suffix, and icons.
- **When to use:** Any single-line user text or numeric entry.
- **When NOT to use (alternatives):** Search filter bars (`SearchInput`), multi-line notes (`Textarea`), or enumerated options (`Dropdown`).
- **Key use cases:** Standardized UI across recruiter and employer portal views in SuperHire Portal.
- **Component category:** Forms / Basic

---

## 2. Visual Examples

- **Default state:** Renders tokenized surface, border, and foreground values from `--input-*`.
- **Variants & sizes:** See [Variants and Options](#7-variants-and-options) and TypeScript union types below.
- **States:** Supports applicable states among `default`, `:hover`, `:active`, `:focus-visible`, `:disabled`, `loading`, `error`, and `success`.
- **Light & dark mode:** Light mode is currently active in `src/tokens/`. Dark mode semantic overrides (`[data-theme="dark"]`) are planned for Phase 3+.
- **Before / after migration:** Replace ad-hoc HTML/CSS elements with `<Input />` so styling, contrast, and behavior stay centrally governed by `npm run verify:ds`.

---

## 3. Anatomy

- **Structure:** Label row (optional) + Prefix addon (optional) + Leading icon (optional) + Native input (required) + Suffix/Trailing icon (optional) + Hint/Error message (optional)
- **Sizing & spacing:** Controlled via Tier 3 component tokens (`--input-*`) aliased to Tier 2 `--space-*`, `--radius-*`, and `--size-*` tokens in [`src/tokens/components.css`](../../../src/tokens/components.css).
- **Required vs. optional:** Refer to the TypeScript interface in [Code Examples](#9-code-examples).

---

## 4. Usage Guidelines

### Do's
- Import `Input` from `@/components/shared/Input` or `@/components/shared`.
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

- **Tone & voice:** Sentence-case labels; concise example placeholders; specific, actionable error messages.
- **Character limits & recommendations:** Label ≤ 40 chars; error message 1 short sentence.
- **Capitalization:** Sentence case unless matching proper nouns, acronyms, or uppercase `.text-style-overline` labels.
- **Punctuation:** Avoid trailing periods on labels, buttons, tags, and badges; use periods on full-sentence descriptions and errors.
- **Placeholders & errors:** Use realistic examples (not duplicate labels); make error messages specific and actionable.

---

## 6. Accessibility

- **WCAG target:** WCAG 2.1 AA (≥ 4.5:1 text contrast, ≥ 3:1 focus ring contrast).
- **Roles detected in source:** Semantic native HTML element / presentational.
- **ARIA attributes detected:** `aria-invalid`, `aria-describedby`, `aria-live`.
- **Focus management:**
  - `:focus-visible` styles: **Yes**
  - Ref forwarding (`forwardRef`): **Yes**
  - Portal rendering (`createPortal`): **No**
  - Focus trap (`useFocusTrap`): **No**
- **Reduced motion:** Explicit `prefers-reduced-motion` block in CSS: **Global token override**
- **Keyboard & screen readers:** Verify full Tab reachability, Enter/Space activation on interactive elements, and meaningful reading order.

---

## 7. Variants and Options

Refer to the exact TypeScript unions extracted from `src/components/shared/Input/Input.types.ts` in [Section 9](#9-code-examples). Each documented variant maps 1:1 to a CSS Module class and Tier 3 token group under `--input-*`.

---

## 8. Behavior and Interactions

- **Click / tap:** Non-interactive or delegates interaction to child controls.
- **Hover & focus:** Interactive surfaces transition using `var(--motion-hover-in)` / `var(--motion-hover-out)` with `var(--motion-ease)`.
- **Animation & transitions:** Never uses `transition: all`; respects `@media (prefers-reduced-motion: reduce)`.
- **Loading / error / success:** Driven by explicit component props or composed with `Skeleton`, `Spinner`, `Alert`, and `Toast`.

---

## 9. Code Examples

### Design Tokens (`--input-*`)
```css
--input-bg: var(--color-bg-surface);
--input-bg-hover: var(--color-bg-subtle);
--input-bg-disabled: var(--color-bg-disabled);
--input-fg: var(--color-fg-primary);
--input-fg-placeholder: var(--color-fg-placeholder);
--input-fg-disabled: var(--color-fg-disabled);
--input-border: var(--color-border-strong);
--input-border-hover: var(--color-border-hover);
--input-border-focus: var(--color-border-focus);
--input-border-error: var(--color-border-danger);
--input-border-disabled: var(--color-border-disabled);
--input-shadow-focus: var(--shadow-focus-brand);
--input-shadow-error: var(--shadow-focus-danger);
--input-radius: var(--radius-md);
--input-height-sm: var(--size-control-sm);
--input-height-md: var(--size-control-md);
--input-height-lg: var(--size-control-lg);
--input-padding-x: var(--space-3);
--input-label-fg: var(--color-fg-secondary);
--input-hint-fg: var(--color-fg-tertiary);
```

### Development — Basic Usage

```tsx
import { MailIcon } from "@/components/shared/Icon";
import { Input } from "@/components/shared/Input";
```

Examples below are extracted verbatim from the component's Storybook stories.

#### States
```tsx
<div style={{ display: "flex", flexDirection: "column", gap: "var(--space-4)", width: "360px" }}>
  <Input label="Work email" placeholder="name@company.com" leadingIcon={<MailIcon size="sm" />} hint="We never share your email." />
  <Input label="Phone" prefix="+91" placeholder="98765 43210" size="md" optional />
  <Input label="IFSC code" mono defaultValue="HDFC0001234" size="sm" />
  <Input label="CTC" suffix="LPA" defaultValue="42" error="Value must be between 1 and 200." />
  <Input label="Disabled field" defaultValue="Locked value" disabled />
</div>
```

### Development — TypeScript Interface (`Input.types.ts`)
```ts
import type { InputHTMLAttributes, ReactNode } from "react";

export type InputSize = "sm" | "md" | "lg";

export interface InputProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "prefix" | "size"> {
  /** Size variant: "sm" (32px), "md" (36px), or "lg" (40px, default). */
  size?: InputSize;
  /** Visible label text. */
  label?: string;
  /** Whether to render the label. Defaults to true if `label` is provided. */
  showLabel?: boolean;
  /** Appends subtle "· Optional" marker next to label. */
  optional?: boolean;
  /** Optional right-aligned label action (e.g., LinkButton). */
  labelAction?: ReactNode;
  /** Optional hint text displayed below the input. */
  hint?: string;
  /** Error message displayed below the input. Overrides hint and triggers error styles. */
  error?: string;
  /** Optional leading icon or element inside the input. */
  leadingIcon?: ReactNode;
  /** Optional trailing icon or element inside the input. */
  trailingIcon?: ReactNode;
  /** Optional joined prefix addon (e.g., "+91"). */
  prefix?: ReactNode;
  /** Optional text suffix (e.g., "Years", "LPA"). */
  suffix?: string;
  /** Renders input value in monospace font (e.g. IFSC, PAN, account numbers). */
  mono?: boolean;
  /** Extra class name for the wrapper element. */
  className?: string;
}

```

---

## 10. Responsive Behavior

- Adapts cleanly inside flex and CSS grid parents without horizontal overflow.
- Uses `tabular-nums` globally for stable numeric widths across viewport sizes.
- Interactive targets preserve comfortable hit areas for both mouse and touch input.

---

## 11. Related Components

- **Works well with / related:** [`Textarea`](./Textarea.md), [`SearchInput`](./SearchInput.md), [`Dropdown`](./Dropdown.md), [`Alert`](./Alert.md)
- **Verification gate:** `npm run verify:ds && npm run build`

---

## 12. Best Practices

- Prefer `<Input />` over building bespoke component copies in feature modules.
- Compose with existing Bolt primitives (`Icon`, `Button`, `Alert`, `Skeleton`, `Spinner`, `EmptyState`).
- Keep visual state driven solely by semantic tokens so future theme overrides work automatically.

---

## 13. Change Log

- **2026-12-23 (v1.0.0):** Generated comprehensive 13-section developer & design documentation page synced with current source types and tokens (1,035 total design tokens verified via `npm run verify:ds`).
