# NavItem

> **Category:** Navigation  
> **Source:** [`src/components/shared/NavItem/NavItem.tsx`](../../../src/components/shared/NavItem/NavItem.tsx)  
> **Import:** `import { NavItem } from "@/components/shared/NavItem";`  
> **Figma:** [Bolt \| Design System](https://www.figma.com/design/R4SLa0NOU3UHMfnEFJJmxp/Bolt-%7C-Design-System)

---

## 1. Component Overview

- **Purpose:** Fixed `80px × 80px` vertical rail tile consumed by `SideNavbar`.
- **When to use:** Inside `SideNavbar` only.
- **When NOT to use (alternatives):** Never use for in-page tabs (`Tab`, `PillNav`, `SegmentedControl`).
- **Key use cases:** Standardized UI across recruiter and employer portal views in SuperHire Portal.
- **Component category:** Navigation

---

## 2. Visual Examples

- **Default state:** Renders tokenized surface, border, and foreground values from `--nav-item-*`.
- **Variants & sizes:** See [Variants and Options](#7-variants-and-options) and TypeScript union types below.
- **States:** Supports applicable states among `default`, `:hover`, `:active`, `:focus-visible`, `:disabled`, `loading`, `error`, and `success`.
- **Light & dark mode:** Light mode is currently active in `src/tokens/`. Dark mode semantic overrides (`[data-theme="dark"]`) are planned for Phase 3+.
- **Before / after migration:** Replace ad-hoc HTML/CSS elements with `<NavItem />` so styling, contrast, and behavior stay centrally governed by `npm run verify:ds`.

---

## 3. Anatomy

- **Structure:** Rail tile button/link (required) + Active indicator bar (when active) + Icon (required) + Label (required) + Unread dot/badge (optional)
- **Sizing & spacing:** Controlled via Tier 3 component tokens (`--nav-item-*`) aliased to Tier 2 `--space-*`, `--radius-*`, and `--size-*` tokens in [`src/tokens/components.css`](../../../src/tokens/components.css).
- **Required vs. optional:** Refer to the TypeScript interface in [Code Examples](#9-code-examples).

---

## 4. Usage Guidelines

### Do's
- Import `NavItem` from `@/components/shared/NavItem` or `@/components/shared`.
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

- **Tone & voice:** Single short word (`Overview`, `Explore`, `Track`).
- **Character limits & recommendations:** 1 word, ≤ 10 chars.
- **Capitalization:** Sentence case unless matching proper nouns, acronyms, or uppercase `.text-style-overline` labels.
- **Punctuation:** Avoid trailing periods on labels, buttons, tags, and badges; use periods on full-sentence descriptions and errors.
- **Placeholders & errors:** Use realistic examples (not duplicate labels); make error messages specific and actionable.

---

## 6. Accessibility

- **WCAG target:** WCAG 2.1 AA (≥ 4.5:1 text contrast, ≥ 3:1 focus ring contrast).
- **Roles detected in source:** Semantic native HTML element / presentational.
- **ARIA attributes detected:** `aria-hidden`, `aria-current`, `aria-haspopup`, `aria-expanded`.
- **Focus management:**
  - `:focus-visible` styles: **Yes**
  - Ref forwarding (`forwardRef`): **Not yet wired**
  - Portal rendering (`createPortal`): **No**
  - Focus trap (`useFocusTrap`): **No**
- **Reduced motion:** Explicit `prefers-reduced-motion` block in CSS: **Yes**
- **Keyboard & screen readers:** Verify full Tab reachability, Enter/Space activation on interactive elements, and meaningful reading order.

---

## 7. Variants and Options

Refer to the exact TypeScript unions extracted from `src/components/shared/NavItem/NavItem.tsx` in [Section 9](#9-code-examples). Each documented variant maps 1:1 to a CSS Module class and Tier 3 token group under `--nav-item-*`.

---

## 8. Behavior and Interactions

- **Click / tap:** Supports callbacks: `onClick`.
- **Hover & focus:** Interactive surfaces transition using `var(--motion-hover-in)` / `var(--motion-hover-out)` with `var(--motion-ease)`.
- **Animation & transitions:** Never uses `transition: all`; respects `@media (prefers-reduced-motion: reduce)`.
- **Loading / error / success:** Driven by explicit component props or composed with `Skeleton`, `Spinner`, `Alert`, and `Toast`.

---

## 9. Code Examples

### Design Tokens (`--nav-item-*`)
```css
--nav-item-size: var(--layout-rail-width);
--nav-item-fg: var(--color-fg-tertiary);
--nav-item-bg-hover: var(--color-bg-subtle);
--nav-item-fg-hover: var(--color-fg-primary);
--nav-item-bg-active: var(--color-bg-brand-subtle);
--nav-item-fg-active: var(--color-fg-link);
--nav-item-indicator: var(--color-border-brand);
--nav-item-fg-disabled: var(--color-fg-disabled);
--nav-item-dot-bg: var(--color-bg-danger);
--nav-item-bg-active-press: var(--color-bg-muted);
--nav-item-badge-bg: var(--color-bg-brand);
--nav-item-badge-fg: var(--color-fg-on-brand);
```

### Development — Basic Usage

```tsx
import { BriefcaseBusinessIcon, LayoutGridIcon } from "@/components/shared/Icon";
import { NavItem } from "@/components/shared/NavItem";
```

Examples below are extracted verbatim from the component's Storybook stories.

#### States
```tsx
<div style={{ display: "flex", gap: "var(--space-2)" }}>
  <NavItem label="Overview" icon={LayoutGridIcon} active />
  <NavItem label="Jobs" icon={BriefcaseBusinessIcon} badge={4} />
  <NavItem label="Disabled" icon={BriefcaseBusinessIcon} disabled />
</div>
```

### Development — TypeScript Interface (`NavItem.tsx`)
```ts
import { isValidElement } from "react";
import type { ComponentType, ReactNode } from "react";
import { Icon } from "@/components/shared/Icon";
import type { IconName } from "@/components/shared/Icon";
import styles from "./NavItem.module.css";

export interface NavItemProps {
  /** Label shown under the icon. */
  label: string;
  /** Imported SVG asset URL, Lucide icon component, ReactNode, or icon name. */
  icon: string | ReactNode | ComponentType<any>;
  /** Whether this item is the active/selected one. */
  active?: boolean;
  /** Whether an attached popover/menu is currently open. */
  open?: boolean;
  /** Show an unread dot (true) or count badge on the icon. */
  badge?: boolean | number;
  /** Accessible popup type when used as a popover trigger. */
  hasPopup?: "dialog" | "menu";
  /** Disable navigation interaction. */
  disabled?: boolean;
  /** Click handler. */
  onClick?: () => void;
  /** Optional href — renders an anchor instead of a button when provided. */
  href?: string;
  className?: string;
}

function renderNavIcon(icon: NavItemProps["icon"]) {
  if (!icon) return null;

  if (typeof icon === "string") {
    if (icon.includes("/") || icon.endsWith(".svg")) {
      return <Icon src={icon} size="md" className={styles.icon} />;
    }
    return <Icon name={icon as IconName} size="md" className={styles.icon} />;
  }

  if (isValidElement(icon)) {
    return icon;
  }

  if (
    typeof icon === "function" ||
    (typeof icon === "object" && icon !== null && "$$typeof" in icon)
```

---

## 10. Responsive Behavior

- Adapts cleanly inside flex and CSS grid parents without horizontal overflow.
- Uses `tabular-nums` globally for stable numeric widths across viewport sizes.
- Interactive targets preserve comfortable hit areas for both mouse and touch input.

---

## 11. Related Components

- **Works well with / related:** [`SideNavbar`](./SideNavbar.md), [`Icon`](./Icon.md), [`Badge`](./Badge.md)
- **Verification gate:** `npm run verify:ds && npm run build`

---

## 12. Best Practices

- Prefer `<NavItem />` over building bespoke component copies in feature modules.
- Compose with existing Bolt primitives (`Icon`, `Button`, `Alert`, `Skeleton`, `Spinner`, `EmptyState`).
- Keep visual state driven solely by semantic tokens so future theme overrides work automatically.

---

## 13. Change Log

- **2026-12-23 (v1.0.0):** Generated comprehensive 13-section developer & design documentation page synced with current source types and tokens (1,035 total design tokens verified via `npm run verify:ds`).
