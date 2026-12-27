# Tab

> **Category:** Navigation  
> **Source:** [`src/components/shared/Tab/Tab.tsx`](../../../src/components/shared/Tab/Tab.tsx)  
> **Import:** `import { Tab } from "@/components/shared/Tab";`  
> **Figma:** [Bolt \| Design System](https://www.figma.com/design/R4SLa0NOU3UHMfnEFJJmxp/Bolt-%7C-Design-System)

---

## 1. Component Overview

- **Purpose:** Structural underline tab used inside `role="tablist"` to switch distinct content panes.
- **When to use:** Switching structural panes inside detail views, forms, or settings.
- **When NOT to use (alternatives):** Toolbar mode switches (`SegmentedControl`) or anchor jumps (`PillNav`).
- **Key use cases:** Standardized UI across recruiter and employer portal views in SuperHire Portal.
- **Component category:** Navigation

---

## 2. Visual Examples

- **Default state:** Renders tokenized surface, border, and foreground values from `--tab-*`.
- **Variants & sizes:** See [Variants and Options](#7-variants-and-options) and TypeScript union types below.
- **States:** Supports applicable states among `default`, `:hover`, `:active`, `:focus-visible`, `:disabled`, `loading`, `error`, and `success`.
- **Light & dark mode:** Light mode is currently active in `src/tokens/`. Dark mode semantic overrides (`[data-theme="dark"]`) are planned for Phase 3+.
- **Before / after migration:** Replace ad-hoc HTML/CSS elements with `<Tab />` so styling, contrast, and behavior stay centrally governed by `npm run verify:ds`.

---

## 3. Anatomy

- **Structure:** Tab button (required) + Label (required) + Count pill (optional) + Bottom active indicator (when active)
- **Sizing & spacing:** Controlled via Tier 3 component tokens (`--tab-*`) aliased to Tier 2 `--space-*`, `--radius-*`, and `--size-*` tokens in [`src/tokens/components.css`](../../../src/tokens/components.css).
- **Required vs. optional:** Refer to the TypeScript interface in [Code Examples](#9-code-examples).

---

## 4. Usage Guidelines

### Do's
- Import `Tab` from `@/components/shared/Tab` or `@/components/shared`.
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

- **Tone & voice:** 1–2 word noun phrases, sentence case.
- **Character limits & recommendations:** ≤ 20 chars.
- **Capitalization:** Sentence case unless matching proper nouns, acronyms, or uppercase `.text-style-overline` labels.
- **Punctuation:** Avoid trailing periods on labels, buttons, tags, and badges; use periods on full-sentence descriptions and errors.
- **Placeholders & errors:** Use realistic examples (not duplicate labels); make error messages specific and actionable.

---

## 6. Accessibility

- **WCAG target:** WCAG 2.1 AA (≥ 4.5:1 text contrast, ≥ 3:1 focus ring contrast).
- **Roles detected in source:** `role="tablist"`, `role="tab"`.
- **ARIA attributes detected:** `aria-label`, `aria-selected`.
- **Focus management:**
  - `:focus-visible` styles: **Yes**
  - Ref forwarding (`forwardRef`): **Yes**
  - Portal rendering (`createPortal`): **No**
  - Focus trap (`useFocusTrap`): **No**
- **Reduced motion:** Explicit `prefers-reduced-motion` block in CSS: **Yes**
- **Keyboard & screen readers:** Verify full Tab reachability, Enter/Space activation on interactive elements, and meaningful reading order.

---

## 7. Variants and Options

Refer to the exact TypeScript unions extracted from `src/components/shared/Tab/Tab.types.ts` in [Section 9](#9-code-examples). Each documented variant maps 1:1 to a CSS Module class and Tier 3 token group under `--tab-*`.

---

## 8. Behavior and Interactions

- **Click / tap:** Non-interactive or delegates interaction to child controls.
- **Hover & focus:** Interactive surfaces transition using `var(--motion-hover-in)` / `var(--motion-hover-out)` with `var(--motion-ease)`.
- **Animation & transitions:** Never uses `transition: all`; respects `@media (prefers-reduced-motion: reduce)`.
- **Loading / error / success:** Driven by explicit component props or composed with `Skeleton`, `Spinner`, `Alert`, and `Toast`.

---

## 9. Code Examples

### Design Tokens (`--tab-*`)
```css
--tab-fg: var(--color-fg-tertiary);
--tab-fg-hover: var(--color-fg-primary);
--tab-fg-active: var(--color-fg-link);
--tab-fg-disabled: var(--color-fg-disabled);
--tab-bg-active-press: var(--color-bg-hover);
--tab-indicator-hover: var(--color-border-strong);
--tab-indicator-active: var(--color-border-brand);
--tab-count-bg: var(--color-bg-muted);
--tab-count-bg-disabled: var(--color-bg-disabled);
--tab-count-bg-active: var(--color-bg-brand-subtle);
--tab-count-fg-active: var(--color-fg-link);
```

### Development — Basic Usage

```tsx
import { useState } from "react";
import { Tab, TabList } from "@/components/shared/Tab";
```

Examples below are extracted verbatim from the component's Storybook stories.

#### Interactive
```tsx
() => {
    const [tab, setTab] = useState("details");
    return (
      <TabList
        ariaLabel="Job sections"
        style={{
          display: "flex",
          gap: "var(--space-4)",
          borderBottom: "var(--border-width-thin) solid var(--color-border-default)",
        }}
      >
        <Tab label="Details" active={tab === "details"} onClick={() => setTab("details")} />
        <Tab label="Candidates" count={18} active={tab === "candidates"} onClick={() => setTab("candidates")} />
        <Tab label="Settings" disabled />
      </TabList>
    );
  }
```

### Development — TypeScript Interface (`Tab.types.ts`)
```ts
import type { ButtonHTMLAttributes, ReactNode } from "react";

export interface TabProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children"> {
  label: ReactNode;
  active?: boolean;
  count?: number | string;
}

```

---

## 10. Responsive Behavior

- Adapts cleanly inside flex and CSS grid parents without horizontal overflow.
- Uses `tabular-nums` globally for stable numeric widths across viewport sizes.
- Interactive targets preserve comfortable hit areas for both mouse and touch input.

---

## 11. Related Components

- **Works well with / related:** [`SegmentedControl`](./SegmentedControl.md), [`PillNav`](./PillNav.md), [`Divider`](./Divider.md), [`Badge`](./Badge.md)
- **Verification gate:** `npm run verify:ds && npm run build`

---

## 12. Best Practices

- Prefer `<Tab />` over building bespoke component copies in feature modules.
- Compose with existing Bolt primitives (`Icon`, `Button`, `Alert`, `Skeleton`, `Spinner`, `EmptyState`).
- Keep visual state driven solely by semantic tokens so future theme overrides work automatically.

---

## 13. Change Log

- **2026-12-23 (v1.0.0):** Generated comprehensive 13-section developer & design documentation page synced with current source types and tokens (1,035 total design tokens verified via `npm run verify:ds`).
