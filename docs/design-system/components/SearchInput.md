# SearchInput

> **Category:** Forms  
> **Source:** [`src/components/shared/SearchInput/SearchInput.tsx`](../../../src/components/shared/SearchInput/SearchInput.tsx)  
> **Import:** `import { SearchInput } from "@/components/shared/SearchInput";`  
> **Figma:** [Bolt \| Design System](https://www.figma.com/design/R4SLa0NOU3UHMfnEFJJmxp/Bolt-%7C-Design-System)

---

## 1. Component Overview

- **Purpose:** Keyword filter input wrapping `Input` with leading `SearchIcon` and conditional clear (`×`) button.
- **When to use:** Live search inside `PageHeader` or toolbars.
- **When NOT to use (alternatives):** General form text entry (`Input`).
- **Key use cases:** Standardized UI across recruiter and employer portal views in SuperHire Portal.
- **Component category:** Forms

---

## 2. Visual Examples

- **Default state:** Renders tokenized surface, border, and foreground values from `--search-input-*`.
- **Variants & sizes:** See [Variants and Options](#7-variants-and-options) and TypeScript union types below.
- **States:** Supports applicable states among `default`, `:hover`, `:active`, `:focus-visible`, `:disabled`, `loading`, `error`, and `success`.
- **Light & dark mode:** Light mode is currently active in `src/tokens/`. Dark mode semantic overrides (`[data-theme="dark"]`) are planned for Phase 3+.
- **Before / after migration:** Replace ad-hoc HTML/CSS elements with `<SearchInput />` so styling, contrast, and behavior stay centrally governed by `npm run verify:ds`.

---

## 3. Anatomy

- **Structure:** Leading search icon (required) + Native input (required) + Clear button (visible when non-empty)
- **Sizing & spacing:** Controlled via Tier 3 component tokens (`--search-input-*`) aliased to Tier 2 `--space-*`, `--radius-*`, and `--size-*` tokens in [`src/tokens/components.css`](../../../src/tokens/components.css).
- **Required vs. optional:** Refer to the TypeScript interface in [Code Examples](#9-code-examples).

---

## 4. Usage Guidelines

### Do's
- Import `SearchInput` from `@/components/shared/SearchInput` or `@/components/shared`.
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

- **Tone & voice:** Actionable placeholder (`Search roles, companies...`).
- **Character limits & recommendations:** Placeholder ≤ 40 chars.
- **Capitalization:** Sentence case unless matching proper nouns, acronyms, or uppercase `.text-style-overline` labels.
- **Punctuation:** Avoid trailing periods on labels, buttons, tags, and badges; use periods on full-sentence descriptions and errors.
- **Placeholders & errors:** Use realistic examples (not duplicate labels); make error messages specific and actionable.

---

## 6. Accessibility

- **WCAG target:** WCAG 2.1 AA (≥ 4.5:1 text contrast, ≥ 3:1 focus ring contrast).
- **Roles detected in source:** Semantic native HTML element / presentational.
- **ARIA attributes detected:** `aria-label`.
- **Focus management:**
  - `:focus-visible` styles: **Yes**
  - Ref forwarding (`forwardRef`): **Yes**
  - Portal rendering (`createPortal`): **No**
  - Focus trap (`useFocusTrap`): **No**
- **Reduced motion:** Explicit `prefers-reduced-motion` block in CSS: **Global token override**
- **Keyboard & screen readers:** Verify full Tab reachability, Enter/Space activation on interactive elements, and meaningful reading order.

---

## 7. Variants and Options

Refer to the exact TypeScript unions extracted from `src/components/shared/SearchInput/SearchInput.types.ts` in [Section 9](#9-code-examples). Each documented variant maps 1:1 to a CSS Module class and Tier 3 token group under `--search-input-*`.

---

## 8. Behavior and Interactions

- **Click / tap:** Supports callbacks: `onClear`.
- **Hover & focus:** Interactive surfaces transition using `var(--motion-hover-in)` / `var(--motion-hover-out)` with `var(--motion-ease)`.
- **Animation & transitions:** Never uses `transition: all`; respects `@media (prefers-reduced-motion: reduce)`.
- **Loading / error / success:** Driven by explicit component props or composed with `Skeleton`, `Spinner`, `Alert`, and `Toast`.

---

## 9. Code Examples

### Design Tokens (`--search-input-*`)
```css
--search-input-width: var(--layout-search-width);
--search-input-icon-fg: var(--color-fg-placeholder);
--search-input-clear-fg: var(--color-fg-tertiary);
--search-input-clear-fg-hover: var(--color-fg-primary);
--search-input-clear-bg-hover: var(--color-bg-muted);
--search-input-clear-radius: var(--radius-full);
```

### Development — Basic Usage

```tsx
import { useState } from "react";
import { SearchInput } from "@/components/shared/SearchInput";
```

Examples below are extracted verbatim from the component's Storybook stories.

#### Interactive
```tsx
() => {
    const [query, setQuery] = useState("Frontend");
    return (
      <SearchInput
        value={query}
        placeholder="Search roles, skills, or companies..."
        onChange={(e) => setQuery(e.target.value)}
        onClear={() => setQuery("")}
      />
    );
  }
```

### Development — TypeScript Interface (`SearchInput.types.ts`)
```ts
import type { InputProps } from "@/components/shared/Input";

export interface SearchInputProps
  extends Omit<InputProps, "leadingIcon" | "trailingIcon" | "label" | "showLabel"> {
  /** Placeholder text. */
  placeholder?: string;
  /** Accessible label (defaults to "Search"). */
  ariaLabel?: string;
  /** Extra class for the wrapper. */
  className?: string;
  /** Callback fired when the clear (x) button is clicked. */
  onClear?: () => void;
}

```

---

## 10. Responsive Behavior

- Adapts cleanly inside flex and CSS grid parents without horizontal overflow.
- Uses `tabular-nums` globally for stable numeric widths across viewport sizes.
- Interactive targets preserve comfortable hit areas for both mouse and touch input.

---

## 11. Related Components

- **Works well with / related:** [`Input`](./Input.md), [`PageHeader`](./PageHeader.md), [`Dropdown`](./Dropdown.md), [`Icon`](./Icon.md)
- **Verification gate:** `npm run verify:ds && npm run build`

---

## 12. Best Practices

- Prefer `<SearchInput />` over building bespoke component copies in feature modules.
- Compose with existing Bolt primitives (`Icon`, `Button`, `Alert`, `Skeleton`, `Spinner`, `EmptyState`).
- Keep visual state driven solely by semantic tokens so future theme overrides work automatically.

---

## 13. Change Log

- **2026-12-23 (v1.0.0):** Generated comprehensive 13-section developer & design documentation page synced with current source types and tokens (1,035 total design tokens verified via `npm run verify:ds`).
