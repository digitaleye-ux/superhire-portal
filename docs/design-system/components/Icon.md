# Icon

> **Category:** Foundational  
> **Source:** [`src/components/shared/Icon/Icon.tsx`](../../../src/components/shared/Icon/Icon.tsx)  
> **Import:** `import { Icon } from "@/components/shared/Icon";`  
> **Figma:** [Bolt \| Design System](https://www.figma.com/design/R4SLa0NOU3UHMfnEFJJmxp/Bolt-%7C-Design-System)

---

## 1. Component Overview

- **Purpose:** Centralized icon wrapper over `lucide-react` and custom brand SVGs (enforced by `npm run verify:ds`).
- **When to use:** Rendering any UI icon across the application.
- **When NOT to use (alternatives):** Never import directly from `lucide-react` outside `Icon.tsx`.
- **Key use cases:** Standardized UI across recruiter and employer portal views in SuperHire Portal.
- **Component category:** Foundational

---

## 2. Visual Examples

- **Default state:** Renders tokenized surface, border, and foreground values from `--icon-*`.
- **Variants & sizes:** See [Variants and Options](#7-variants-and-options) and TypeScript union types below.
- **States:** Supports applicable states among `default`, `:hover`, `:active`, `:focus-visible`, `:disabled`, `loading`, `error`, and `success`.
- **Light & dark mode:** Light mode is currently active in `src/tokens/`. Dark mode semantic overrides (`[data-theme="dark"]`) are planned for Phase 3+.
- **Before / after migration:** Replace ad-hoc HTML/CSS elements with `<Icon />` so styling, contrast, and behavior stay centrally governed by `npm run verify:ds`.

---

## 3. Anatomy

- **Structure:** SVG glyph (required) + Optional accessible label (only when standalone)
- **Sizing & spacing:** Controlled via Tier 3 component tokens (`--icon-*`) aliased to Tier 2 `--space-*`, `--radius-*`, and `--size-*` tokens in [`src/tokens/components.css`](../../../src/tokens/components.css).
- **Required vs. optional:** Refer to the TypeScript interface in [Code Examples](#9-code-examples).

---

## 4. Usage Guidelines

### Do's
- Import `Icon` from `@/components/shared/Icon` or `@/components/shared`.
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

- **Tone & voice:** When standalone, `label` must describe the meaning or action concisely.
- **Character limits & recommendations:** Standalone label 1–4 words.
- **Capitalization:** Sentence case unless matching proper nouns, acronyms, or uppercase `.text-style-overline` labels.
- **Punctuation:** Avoid trailing periods on labels, buttons, tags, and badges; use periods on full-sentence descriptions and errors.
- **Placeholders & errors:** Use realistic examples (not duplicate labels); make error messages specific and actionable.

---

## 6. Accessibility

- **WCAG target:** WCAG 2.1 AA (≥ 4.5:1 text contrast, ≥ 3:1 focus ring contrast).
- **Roles detected in source:** `role={label ? "img" : undefined}`.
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

Refer to the exact TypeScript unions extracted from `src/components/shared/Icon/Icon.types.ts` in [Section 9](#9-code-examples). Each documented variant maps 1:1 to a CSS Module class and Tier 3 token group under `--icon-*`.

---

## 8. Behavior and Interactions

- **Click / tap:** Supports callbacks: `onClick`.
- **Hover & focus:** Interactive surfaces transition using `var(--motion-hover-in)` / `var(--motion-hover-out)` with `var(--motion-ease)`.
- **Animation & transitions:** Never uses `transition: all`; respects `@media (prefers-reduced-motion: reduce)`.
- **Loading / error / success:** Driven by explicit component props or composed with `Skeleton`, `Spinner`, `Alert`, and `Toast`.

---

## 9. Code Examples

### Design Tokens (`--icon-*`)
```css
--icon-button-size-xs: var(--size-control-xs);
--icon-button-size-sm: var(--size-control-sm);
--icon-button-size-md: var(--size-control-md);
--icon-button-size-lg: var(--size-control-lg);
--icon-button-radius: var(--radius-full);
--icon-button-bg: var(--color-bg-surface);
--icon-button-bg-hover: var(--color-bg-subtle);
--icon-button-bg-active: var(--color-bg-muted);
--icon-button-bg-disabled: var(--color-bg-disabled);
--icon-button-fg: var(--color-fg-secondary);
--icon-button-fg-hover: var(--color-fg-primary);
--icon-button-fg-active: var(--color-fg-primary);
--icon-button-fg-disabled: var(--color-fg-disabled);
--icon-button-border-default: var(--color-border-default);
--icon-button-border-hover: var(--color-border-strong);
--icon-button-focus-ring: var(--focus-ring-color);
--icon-size-xs: var(--size-icon-xs);
--icon-size-sm: var(--size-icon-sm);
--icon-size-md: var(--size-icon-md);
--icon-size-lg: var(--size-icon-lg);
```

### Development — Basic Usage
```tsx
import { Icon } from "@/components/shared/Icon";

// Example usage (supply required props per interface below)
<Icon />
```

### Development — TypeScript Interface (`Icon.types.ts`)
```ts
import type { ComponentType, CSSProperties, MouseEvent } from "react";
import type { LucideProps } from "lucide-react";

/** Standard design token icon sizes mapped to pixels */
export type IconSizeToken = "xs" | "sm" | "md" | "lg";
export type IconSize = IconSizeToken | number;

/** Recognized design system icon names (kebab-case with common semantic aliases) */
export type IconName =
  | "arrow-left"
  | "arrow-left-right"
  | "arrow-right"
  | "arrow-up-right"
  | "ban"
  | "book-open"
  | "bookmark-x"
  | "briefcase"
  | "briefcase-business"
  | "building-2"
  | "check"
  | "chevron-down"
  | "chevron-left"
  | "chevron-right"
  | "chevron-up"
  | "circle-check"
  | "circle-check-big"
  | "circle-help"
  | "close"
  | "commission"
  | "download"
  | "external-link"
  | "eye"
  | "file"
  | "file-text"
  | "github"
  | "hand-coins"
  | "help"
  | "indian-rupee"
  | "layout-grid"
  | "link"
  | "link-2"
  | "linkedin"
  | "location"
  | "mail"
  | "map-pin"
```

---

## 10. Responsive Behavior

- Adapts cleanly inside flex and CSS grid parents without horizontal overflow.
- Uses `tabular-nums` globally for stable numeric widths across viewport sizes.
- Interactive targets preserve comfortable hit areas for both mouse and touch input.

---

## 11. Related Components

- **Works well with / related:** [`IconButton`](./IconButton.md), [`Button`](./Button.md), [`LinkButton`](./LinkButton.md), [`Alert`](./Alert.md)
- **Verification gate:** `npm run verify:ds && npm run build`

---

## 12. Best Practices

- Prefer `<Icon />` over building bespoke component copies in feature modules.
- Compose with existing Bolt primitives (`Icon`, `Button`, `Alert`, `Skeleton`, `Spinner`, `EmptyState`).
- Keep visual state driven solely by semantic tokens so future theme overrides work automatically.

---

## 13. Change Log

- **2026-12-23 (v1.0.0):** Generated comprehensive 13-section developer & design documentation page synced with current source types and tokens (1,035 total design tokens verified via `npm run verify:ds`).
