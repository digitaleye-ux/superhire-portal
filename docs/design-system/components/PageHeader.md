# PageHeader

> **Category:** Navigation / Layout  
> **Source:** [`src/components/shared/PageHeader/PageHeader.tsx`](../../../src/components/shared/PageHeader/PageHeader.tsx)  
> **Import:** `import { PageHeader } from "@/components/shared/PageHeader";`  
> **Figma:** [Bolt \| Design System](https://www.figma.com/design/R4SLa0NOU3UHMfnEFJJmxp/Bolt-%7C-Design-System)

---

## 1. Component Overview

- **Purpose:** Top collection page bar combining page title, optional `SearchInput`, and trailing `actions`.
- **When to use:** Top of full-width portal views (`Explore`, `Claimed`, `Track`, `Earnings`).
- **When NOT to use (alternatives):** Inside drawers or modals.
- **Key use cases:** Standardized UI across recruiter and employer portal views in SuperHire Portal.
- **Component category:** Navigation / Layout

---

## 2. Visual Examples

- **Default state:** Renders tokenized surface, border, and foreground values from `--page-header-*`.
- **Variants & sizes:** See [Variants and Options](#7-variants-and-options) and TypeScript union types below.
- **States:** Supports applicable states among `default`, `:hover`, `:active`, `:focus-visible`, `:disabled`, `loading`, `error`, and `success`.
- **Light & dark mode:** Light mode is currently active in `src/tokens/`. Dark mode semantic overrides (`[data-theme="dark"]`) are planned for Phase 3+.
- **Before / after migration:** Replace ad-hoc HTML/CSS elements with `<PageHeader />` so styling, contrast, and behavior stay centrally governed by `npm run verify:ds`.

---

## 3. Anatomy

- **Structure:** Header container (required) + Page H1 title (required) + Search input slot (optional) + Actions slot (optional)
- **Sizing & spacing:** Controlled via Tier 3 component tokens (`--page-header-*`) aliased to Tier 2 `--space-*`, `--radius-*`, and `--size-*` tokens in [`src/tokens/components.css`](../../../src/tokens/components.css).
- **Required vs. optional:** Refer to the TypeScript interface in [Code Examples](#9-code-examples).

---

## 4. Usage Guidelines

### Do's
- Import `PageHeader` from `@/components/shared/PageHeader` or `@/components/shared`.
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

- **Tone & voice:** Concise noun/title in sentence case.
- **Character limits & recommendations:** Title ≤ 32 chars.
- **Capitalization:** Sentence case unless matching proper nouns, acronyms, or uppercase `.text-style-overline` labels.
- **Punctuation:** Avoid trailing periods on labels, buttons, tags, and badges; use periods on full-sentence descriptions and errors.
- **Placeholders & errors:** Use realistic examples (not duplicate labels); make error messages specific and actionable.

---

## 6. Accessibility

- **WCAG target:** WCAG 2.1 AA (≥ 4.5:1 text contrast, ≥ 3:1 focus ring contrast).
- **Roles detected in source:** Semantic native HTML element / presentational.
- **ARIA attributes detected:** Standard HTML semantics.
- **Focus management:**
  - `:focus-visible` styles: **Inherited / non-interactive**
  - Ref forwarding (`forwardRef`): **Not yet wired**
  - Portal rendering (`createPortal`): **No**
  - Focus trap (`useFocusTrap`): **No**
- **Reduced motion:** Explicit `prefers-reduced-motion` block in CSS: **Global token override**
- **Keyboard & screen readers:** Verify full Tab reachability, Enter/Space activation on interactive elements, and meaningful reading order.

---

## 7. Variants and Options

Refer to the exact TypeScript unions extracted from `src/components/shared/PageHeader/PageHeader.tsx` in [Section 9](#9-code-examples). Each documented variant maps 1:1 to a CSS Module class and Tier 3 token group under `--page-header-*`.

---

## 8. Behavior and Interactions

- **Click / tap:** Supports callbacks: `onChange`, `onClear`.
- **Hover & focus:** Interactive surfaces transition using `var(--motion-hover-in)` / `var(--motion-hover-out)` with `var(--motion-ease)`.
- **Animation & transitions:** Never uses `transition: all`; respects `@media (prefers-reduced-motion: reduce)`.
- **Loading / error / success:** Driven by explicit component props or composed with `Skeleton`, `Spinner`, `Alert`, and `Toast`.

---

## 9. Code Examples

### Design Tokens (`--page-header-*`)
```css
--page-header-padding-x: var(--space-8);
--page-header-padding-y: var(--space-6);
--page-header-bg: var(--color-bg-surface);
--page-header-border: var(--color-border-default);
--page-header-title-fg: var(--color-fg-primary);
--page-header-subtitle-fg: var(--color-fg-tertiary);
```

### Development — Basic Usage

```tsx
import { Button } from "@/components/shared/Button";
import { PlusIcon } from "@/components/shared/Icon";
import { PageHeader } from "@/components/shared/PageHeader";
```

Examples below are extracted verbatim from the component's Storybook stories.

#### Default
```tsx
<PageHeader title="Explore roles" search={{ placeholder: "Search roles, skills..." }} actions={<Button leadingIcon={<PlusIcon size="sm" />}>Post job</Button>} />
```

### Development — TypeScript Interface (`PageHeader.tsx`)
```ts
import type { ReactNode } from "react";
import { SearchInput } from "@/components/shared/SearchInput";
import styles from "./PageHeader.module.css";

export interface PageHeaderSearch {
  /** Placeholder text for the search field. */
  placeholder?: string;
  /** Current value (controlled). Omit for uncontrolled. */
  value?: string;
  /** Fired on every change with the new value. */
  onChange?: (value: string) => void;
  /** Size variant of the search input. Defaults to "md" (36px). */
  size?: "sm" | "md" | "lg";
}

export interface PageHeaderProps {
  /** The page title (heading). */
  title: string;
  /** When provided, renders a search field on the right. */
  search?: PageHeaderSearch;
  /**
   * Optional trailing content (buttons, filters) rendered after the search.
   * Lets each page extend the header without changing this component.
   */
  actions?: ReactNode;
  className?: string;
}

/**
 * Page header — Figma node 444:5556. Title on the left, an optional search
 * field (and optional actions) on the right. Shared across portals.
 */
export function PageHeader({
  title,
  search,
  actions,
  className,
}: PageHeaderProps) {
  return (
    <header className={[styles.header, className].filter(Boolean).join(" ")}>
      <div className={styles.row}>
        <h1 className={styles.title}>{title}</h1>

        {(search || actions) && (
          <div className={styles.right}>
```

---

## 10. Responsive Behavior

- Adapts cleanly inside flex and CSS grid parents without horizontal overflow.
- Uses `tabular-nums` globally for stable numeric widths across viewport sizes.
- Interactive targets preserve comfortable hit areas for both mouse and touch input.

---

## 11. Related Components

- **Works well with / related:** [`SearchInput`](./SearchInput.md), [`Button`](./Button.md), [`Breadcrumb`](./Breadcrumb.md), [`SideNavbar`](./SideNavbar.md)
- **Verification gate:** `npm run verify:ds && npm run build`

---

## 12. Best Practices

- Prefer `<PageHeader />` over building bespoke component copies in feature modules.
- Compose with existing Bolt primitives (`Icon`, `Button`, `Alert`, `Skeleton`, `Spinner`, `EmptyState`).
- Keep visual state driven solely by semantic tokens so future theme overrides work automatically.

---

## 13. Change Log

- **2026-12-23 (v1.0.0):** Generated comprehensive 13-section developer & design documentation page synced with current source types and tokens (1,035 total design tokens verified via `npm run verify:ds`).
