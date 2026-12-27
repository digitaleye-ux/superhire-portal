# PillNav

> **Category:** Navigation  
> **Source:** [`src/components/shared/PillNav/PillNav.tsx`](../../../src/components/shared/PillNav/PillNav.tsx)  
> **Import:** `import { PillNav } from "@/components/shared/PillNav";`  
> **Figma:** [Bolt \| Design System](https://www.figma.com/design/R4SLa0NOU3UHMfnEFJJmxp/Bolt-%7C-Design-System)

---

## 1. Component Overview

- **Purpose:** Horizontal scrollable pill jump-links inside dense detail panels.
- **When to use:** Section anchor navigation within a single scrollable panel.
- **When NOT to use (alternatives):** Swapping separate structural panes (`Tab`) or top-level nav (`SideNavbar`).
- **Key use cases:** Standardized UI across recruiter and employer portal views in SuperHire Portal.
- **Component category:** Navigation

---

## 2. Visual Examples

- **Default state:** Renders tokenized surface, border, and foreground values from `--pill-nav-*`.
- **Variants & sizes:** See [Variants and Options](#7-variants-and-options) and TypeScript union types below.
- **States:** Supports applicable states among `default`, `:hover`, `:active`, `:focus-visible`, `:disabled`, `loading`, `error`, and `success`.
- **Light & dark mode:** Light mode is currently active in `src/tokens/`. Dark mode semantic overrides (`[data-theme="dark"]`) are planned for Phase 3+.
- **Before / after migration:** Replace ad-hoc HTML/CSS elements with `<PillNav />` so styling, contrast, and behavior stay centrally governed by `npm run verify:ds`.

---

## 3. Anatomy

- **Structure:** Scrollable rail (required) + Pill buttons[] (required: optional Icon + Label + optional Badge count)
- **Sizing & spacing:** Controlled via Tier 3 component tokens (`--pill-nav-*`) aliased to Tier 2 `--space-*`, `--radius-*`, and `--size-*` tokens in [`src/tokens/components.css`](../../../src/tokens/components.css).
- **Required vs. optional:** Refer to the TypeScript interface in [Code Examples](#9-code-examples).

---

## 4. Usage Guidelines

### Do's
- Import `PillNav` from `@/components/shared/PillNav` or `@/components/shared`.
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

- **Tone & voice:** 1–2 word section labels.
- **Character limits & recommendations:** ≤ 18 chars per pill.
- **Capitalization:** Sentence case unless matching proper nouns, acronyms, or uppercase `.text-style-overline` labels.
- **Punctuation:** Avoid trailing periods on labels, buttons, tags, and badges; use periods on full-sentence descriptions and errors.
- **Placeholders & errors:** Use realistic examples (not duplicate labels); make error messages specific and actionable.

---

## 6. Accessibility

- **WCAG target:** WCAG 2.1 AA (≥ 4.5:1 text contrast, ≥ 3:1 focus ring contrast).
- **Roles detected in source:** Semantic native HTML element / presentational.
- **ARIA attributes detected:** `aria-label`, `aria-current`, `aria-hidden`.
- **Focus management:**
  - `:focus-visible` styles: **Yes**
  - Ref forwarding (`forwardRef`): **Not yet wired**
  - Portal rendering (`createPortal`): **No**
  - Focus trap (`useFocusTrap`): **No**
- **Reduced motion:** Explicit `prefers-reduced-motion` block in CSS: **Global token override**
- **Keyboard & screen readers:** Verify full Tab reachability, Enter/Space activation on interactive elements, and meaningful reading order.

---

## 7. Variants and Options

Refer to the exact TypeScript unions extracted from `src/components/shared/PillNav/PillNav.types.ts` in [Section 9](#9-code-examples). Each documented variant maps 1:1 to a CSS Module class and Tier 3 token group under `--pill-nav-*`.

---

## 8. Behavior and Interactions

- **Click / tap:** Supports callbacks: `onSelect`.
- **Hover & focus:** Interactive surfaces transition using `var(--motion-hover-in)` / `var(--motion-hover-out)` with `var(--motion-ease)`.
- **Animation & transitions:** Never uses `transition: all`; respects `@media (prefers-reduced-motion: reduce)`.
- **Loading / error / success:** Driven by explicit component props or composed with `Skeleton`, `Spinner`, `Alert`, and `Toast`.

---

## 9. Code Examples

### Design Tokens (`--pill-nav-*`)
```css
--pill-nav-bg: var(--color-bg-surface);
--pill-nav-border: var(--color-border-default);
--pill-nav-radius: var(--radius-md);
--pill-nav-fg: var(--color-fg-secondary);
--pill-nav-bg-hover: var(--color-bg-muted);
--pill-nav-fg-hover: var(--color-fg-primary);
--pill-nav-bg-active: var(--color-bg-brand-subtle);
--pill-nav-fg-active: var(--color-fg-link);
--pill-nav-border-active: transparent;
--pill-nav-fg-disabled: var(--color-fg-disabled);
--pill-nav-count-bg: var(--color-bg-muted);
--pill-nav-count-bg-hover: var(--color-bg-strong);
--pill-nav-count-fg: var(--color-fg-tertiary);
```

### Development — Basic Usage

```tsx
import { useState } from "react";
import { PillNav } from "@/components/shared/PillNav";
```

Examples below are extracted verbatim from the component's Storybook stories.

#### Interactive
```tsx
() => {
    const [activeId, setActiveId] = useState("summary");
    return (
      <PillNav
        activeId={activeId}
        onSelect={setActiveId}
        ariaLabel="Candidate sections"
        items={[
          { id: "summary", label: "Summary" },
          { id: "experience", label: "Experience", badge: 4 },
          { id: "skills", label: "Skills" },
          { id: "education", label: "Education" },
        ]}
      />
    );
  }
```

### Development — TypeScript Interface (`PillNav.types.ts`)
```ts
import type { ReactNode } from "react";

export type PillNavSize = "sm" | "md";

export interface PillNavItem {
  id: string;
  label: string;
  icon?: ReactNode;
  badge?: string | number;
  disabled?: boolean;
}

export interface PillNavProps {
  items: PillNavItem[];
  activeId: string;
  onSelect: (id: string) => void;
  size?: PillNavSize;
  /** Show bottom subtle divider border under the rail (default true). */
  bordered?: boolean;
  /** Automatically scroll the active pill into view when `activeId` changes (default true). */
  autoScrollActive?: boolean;
  ariaLabel?: string;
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

- **Works well with / related:** [`Tab`](./Tab.md), [`SegmentedControl`](./SegmentedControl.md), [`Card`](./Card.md), [`Badge`](./Badge.md)
- **Verification gate:** `npm run verify:ds && npm run build`

---

## 12. Best Practices

- Prefer `<PillNav />` over building bespoke component copies in feature modules.
- Compose with existing Bolt primitives (`Icon`, `Button`, `Alert`, `Skeleton`, `Spinner`, `EmptyState`).
- Keep visual state driven solely by semantic tokens so future theme overrides work automatically.

---

## 13. Change Log

- **2026-12-23 (v1.0.0):** Generated comprehensive 13-section developer & design documentation page synced with current source types and tokens (1,035 total design tokens verified via `npm run verify:ds`).
