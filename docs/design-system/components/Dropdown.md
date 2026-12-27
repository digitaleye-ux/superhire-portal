# Dropdown

> **Category:** Forms  
> **Source:** [`src/components/shared/Dropdown/Dropdown.tsx`](../../../src/components/shared/Dropdown/Dropdown.tsx)  
> **Import:** `import { Dropdown } from "@/components/shared/Dropdown";`  
> **Figma:** [Bolt \| Design System](https://www.figma.com/design/R4SLa0NOU3UHMfnEFJJmxp/Bolt-%7C-Design-System)

---

## 1. Component Overview

- **Purpose:** Single- or multi-select menu replacing native `<select>` across forms, toolbar filters, and table headers.
- **When to use:** 4+ options, multi-select filter chips, or form selects.
- **When NOT to use (alternatives):** 2–4 short single-select modes (`SegmentedControl`) or command menus (`ActionMenu`).
- **Key use cases:** Standardized UI across recruiter and employer portal views in SuperHire Portal.
- **Component category:** Forms

---

## 2. Visual Examples

- **Default state:** Renders tokenized surface, border, and foreground values from `--dropdown-*`.
- **Variants & sizes:** See [Variants and Options](#7-variants-and-options) and TypeScript union types below.
- **States:** Supports applicable states among `default`, `:hover`, `:active`, `:focus-visible`, `:disabled`, `loading`, `error`, and `success`.
- **Light & dark mode:** Light mode is currently active in `src/tokens/`. Dark mode semantic overrides (`[data-theme="dark"]`) are planned for Phase 3+.
- **Before / after migration:** Replace ad-hoc HTML/CSS elements with `<Dropdown />` so styling, contrast, and behavior stay centrally governed by `npm run verify:ds`.

---

## 3. Anatomy

- **Structure:** Label (optional) + Trigger button (required) + Counter pill/value (optional) + Chevron icon (required) + Floating menu (required when open) + Option rows[] (required)
- **Sizing & spacing:** Controlled via Tier 3 component tokens (`--dropdown-*`) aliased to Tier 2 `--space-*`, `--radius-*`, and `--size-*` tokens in [`src/tokens/components.css`](../../../src/tokens/components.css).
- **Required vs. optional:** Refer to the TypeScript interface in [Code Examples](#9-code-examples).

---

## 4. Usage Guidelines

### Do's
- Import `Dropdown` from `@/components/shared/Dropdown` or `@/components/shared`.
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

- **Tone & voice:** Clear placeholder (`Select role`); concise option labels; optional short descriptions.
- **Character limits & recommendations:** Option label ≤ 36 chars.
- **Capitalization:** Sentence case unless matching proper nouns, acronyms, or uppercase `.text-style-overline` labels.
- **Punctuation:** Avoid trailing periods on labels, buttons, tags, and badges; use periods on full-sentence descriptions and errors.
- **Placeholders & errors:** Use realistic examples (not duplicate labels); make error messages specific and actionable.

---

## 6. Accessibility

- **WCAG target:** WCAG 2.1 AA (≥ 4.5:1 text contrast, ≥ 3:1 focus ring contrast).
- **Roles detected in source:** `role="button"`, `role="listbox"`.
- **ARIA attributes detected:** `aria-disabled`, `aria-invalid`, `aria-haspopup`, `aria-expanded`, `aria-controls`, `aria-label`.
- **Focus management:**
  - `:focus-visible` styles: **Yes**
  - Ref forwarding (`forwardRef`): **Yes**
  - Portal rendering (`createPortal`): **No**
  - Focus trap (`useFocusTrap`): **No**
- **Reduced motion:** Explicit `prefers-reduced-motion` block in CSS: **Yes**
- **Keyboard & screen readers:** Verify full Tab reachability, Enter/Space activation on interactive elements, and meaningful reading order.

---

## 7. Variants and Options

Refer to the exact TypeScript unions extracted from `src/components/shared/Dropdown/Dropdown.types.ts` in [Section 9](#9-code-examples). Each documented variant maps 1:1 to a CSS Module class and Tier 3 token group under `--dropdown-*`.

---

## 8. Behavior and Interactions

- **Click / tap:** Supports callbacks: `onChange`.
- **Hover & focus:** Interactive surfaces transition using `var(--motion-hover-in)` / `var(--motion-hover-out)` with `var(--motion-ease)`.
- **Animation & transitions:** Never uses `transition: all`; respects `@media (prefers-reduced-motion: reduce)`.
- **Loading / error / success:** Driven by explicit component props or composed with `Skeleton`, `Spinner`, `Alert`, and `Toast`.

---

## 9. Code Examples

### Design Tokens (`--dropdown-*`)
```css
--dropdown-height-sm: var(--size-control-sm);
--dropdown-height-md: var(--size-control-md);
--dropdown-height-lg: var(--size-control-lg);
--dropdown-radius: var(--radius-md);
--dropdown-bg: var(--color-bg-surface);
--dropdown-bg-hover: var(--color-bg-subtle);
--dropdown-bg-active: var(--color-bg-muted);
--dropdown-bg-open: var(--color-bg-brand-subtle);
--dropdown-bg-disabled: var(--color-bg-disabled);
--dropdown-border: var(--color-border-strong);
--dropdown-border-hover: var(--color-border-hover);
--dropdown-border-open: var(--color-border-brand);
--dropdown-border-error: var(--color-border-danger);
--dropdown-border-disabled: var(--color-border-disabled);
--dropdown-fg: var(--color-fg-primary);
--dropdown-fg-placeholder: var(--color-fg-placeholder);
--dropdown-fg-disabled: var(--color-fg-disabled);
--dropdown-count-bg: var(--color-bg-brand);
--dropdown-count-fg: var(--color-fg-on-brand);
--dropdown-menu-bg: var(--color-bg-surface);
```

### Development — Basic Usage

```tsx
import { useState } from "react";
import { Dropdown } from "@/components/shared/Dropdown";
```

Examples below are extracted verbatim from the component's Storybook stories.

#### Filter And Form
```tsx
() => {
    const [multi, setMulti] = useState<string[]>(["eng"]);
    const [single, setSingle] = useState<string[]>(["design"]);
    return (
      <div style={{ display: "flex", gap: "var(--space-6)", minHeight: "220px", alignItems: "flex-start" }}>
        <Dropdown label="Department" variant="filter" options={OPTIONS} selected={multi} onChange={setMulti} />
        <Dropdown
          label="Primary function"
          variant="form"
          size="md"
          multiple={false}
          singleShowsValue
          options={OPTIONS}
          selected={single}
          onChange={setSingle}
        />
      </div>
    );
  }
```

### Development — TypeScript Interface (`Dropdown.types.ts`)
```ts
import type { ReactNode } from "react";

export type DropdownVariant = "filter" | "form" | "plain";
export type DropdownSize = "sm" | "md" | "lg";
export type DropdownAlign = "left" | "right";

export interface DropdownOption {
  /** Stable value stored in selection. */
  value: string;
  /** Visible label. */
  label: string;
  /** Optional secondary description or caption. */
  description?: string;
  /** Optional badge or counter text. */
  badge?: string;
  /** Whether this option is disabled. */
  disabled?: boolean;
}

export interface DropdownProps {
  /** Trigger label shown when nothing is selected. */
  label: string;
  /** Options to show in the menu. */
  options: DropdownOption[];
  /**
   * Selected values. Multi-select uses checkboxes; single-select uses radios or checkmarks.
   * Always an array for a consistent API (single-select holds 0 or 1 value).
   */
  selected: string[];
  /** Called with the next selection array when the user changes it. */
  onChange: (next: string[]) => void;
  /**
   * Visual variant:
   * - "filter" (default) — toolbar filter button with active brand tint, counter pill, and clear button
   * - "form" — standard input field selector with clean border, placeholder, and chevron
   * - "plain" — borderless compact dropdown for dense table headers and inline actions
   */
  variant?: DropdownVariant;
  /**
   * Size token:
   * - "sm" (32px, default) — compact toolbars, table filters
   * - "md" (36px) — standard dialogs, filters
   * - "lg" (40px) — primary form fields (matches Input size="lg")
   */
  size?: DropdownSize;
```

---

## 10. Responsive Behavior

- Adapts cleanly inside flex and CSS grid parents without horizontal overflow.
- Uses `tabular-nums` globally for stable numeric widths across viewport sizes.
- Interactive targets preserve comfortable hit areas for both mouse and touch input.

---

## 11. Related Components

- **Works well with / related:** [`Input`](./Input.md), [`Checkbox`](./Checkbox.md), [`Radio`](./Radio.md), [`SegmentedControl`](./SegmentedControl.md), [`Pagination`](./Pagination.md)
- **Verification gate:** `npm run verify:ds && npm run build`

---

## 12. Best Practices

- Prefer `<Dropdown />` over building bespoke component copies in feature modules.
- Compose with existing Bolt primitives (`Icon`, `Button`, `Alert`, `Skeleton`, `Spinner`, `EmptyState`).
- Keep visual state driven solely by semantic tokens so future theme overrides work automatically.

---

## 13. Change Log

- **2026-12-23 (v1.0.0):** Generated comprehensive 13-section developer & design documentation page synced with current source types and tokens (1,035 total design tokens verified via `npm run verify:ds`).
