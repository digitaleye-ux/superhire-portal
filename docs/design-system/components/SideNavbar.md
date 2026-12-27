# SideNavbar

> **Category:** Navigation / Layout  
> **Source:** [`src/components/shared/SideNavbar/SideNavbar.tsx`](../../../src/components/shared/SideNavbar/SideNavbar.tsx)  
> **Import:** `import { SideNavbar } from "@/components/shared/SideNavbar";`  
> **Figma:** [Bolt \| Design System](https://www.figma.com/design/R4SLa0NOU3UHMfnEFJJmxp/Bolt-%7C-Design-System)

---

## 1. Component Overview

- **Purpose:** Fixed `80px` left portal rail with logo, primary items, footer items, notifications drawer, and user menu.
- **When to use:** Once per portal shell layout.
- **When NOT to use (alternatives):** In-page navigation (`Tab`, `PillNav`, `SegmentedControl`).
- **Key use cases:** Standardized UI across recruiter and employer portal views in SuperHire Portal.
- **Component category:** Navigation / Layout

---

## 2. Visual Examples

- **Default state:** Renders tokenized surface, border, and foreground values from `--side-navbar-*`.
- **Variants & sizes:** See [Variants and Options](#7-variants-and-options) and TypeScript union types below.
- **States:** Supports applicable states among `default`, `:hover`, `:active`, `:focus-visible`, `:disabled`, `loading`, `error`, and `success`.
- **Light & dark mode:** Light mode is currently active in `src/tokens/`. Dark mode semantic overrides (`[data-theme="dark"]`) are planned for Phase 3+.
- **Before / after migration:** Replace ad-hoc HTML/CSS elements with `<SideNavbar />` so styling, contrast, and behavior stay centrally governed by `npm run verify:ds`.

---

## 3. Anatomy

- **Structure:** Rail surface (required) + Brand logo (required) + Primary NavItems[] (required) + Footer NavItems[] (optional) + Updates popover (optional) + User menu (optional)
- **Sizing & spacing:** Controlled via Tier 3 component tokens (`--side-navbar-*`) aliased to Tier 2 `--space-*`, `--radius-*`, and `--size-*` tokens in [`src/tokens/components.css`](../../../src/tokens/components.css).
- **Required vs. optional:** Refer to the TypeScript interface in [Code Examples](#9-code-examples).

---

## 4. Usage Guidelines

### Do's
- Import `SideNavbar` from `@/components/shared/SideNavbar` or `@/components/shared`.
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

- **Tone & voice:** Single-word rail labels; concise notification titles.
- **Character limits & recommendations:** Rail labels ≤ 10 chars.
- **Capitalization:** Sentence case unless matching proper nouns, acronyms, or uppercase `.text-style-overline` labels.
- **Punctuation:** Avoid trailing periods on labels, buttons, tags, and badges; use periods on full-sentence descriptions and errors.
- **Placeholders & errors:** Use realistic examples (not duplicate labels); make error messages specific and actionable.

---

## 6. Accessibility

- **WCAG target:** WCAG 2.1 AA (≥ 4.5:1 text contrast, ≥ 3:1 focus ring contrast).
- **Roles detected in source:** `role="dialog"`, `role="menu"`, `role="menuitem"`.
- **ARIA attributes detected:** `aria-label`, `aria-hidden`, `aria-expanded`, `aria-haspopup`.
- **Focus management:**
  - `:focus-visible` styles: **Yes**
  - Ref forwarding (`forwardRef`): **Not yet wired**
  - Portal rendering (`createPortal`): **No**
  - Focus trap (`useFocusTrap`): **No**
- **Reduced motion:** Explicit `prefers-reduced-motion` block in CSS: **Yes**
- **Keyboard & screen readers:** Verify full Tab reachability, Enter/Space activation on interactive elements, and meaningful reading order.

---

## 7. Variants and Options

Refer to the exact TypeScript unions extracted from `src/components/shared/SideNavbar/SideNavbar.types.ts` in [Section 9](#9-code-examples). Each documented variant maps 1:1 to a CSS Module class and Tier 3 token group under `--side-navbar-*`.

---

## 8. Behavior and Interactions

- **Click / tap:** Supports callbacks: `onClick`, `onMarkAllRead`, `onLogoClick`, `onSelect`.
- **Hover & focus:** Interactive surfaces transition using `var(--motion-hover-in)` / `var(--motion-hover-out)` with `var(--motion-ease)`.
- **Animation & transitions:** Never uses `transition: all`; respects `@media (prefers-reduced-motion: reduce)`.
- **Loading / error / success:** Driven by explicit component props or composed with `Skeleton`, `Spinner`, `Alert`, and `Toast`.

---

## 9. Code Examples

### Design Tokens (`--side-navbar-*`)
```css
--side-navbar-width: var(--layout-rail-width);
--side-navbar-bg: var(--color-bg-surface);
--side-navbar-border: var(--color-border-default);
--side-navbar-z: var(--z-dropdown);
--side-navbar-drawer-width: var(--layout-drawer-width);
--side-navbar-drawer-z: var(--z-popover);
--side-navbar-bg-muted: var(--color-bg-muted);
--side-navbar-bg-subtle: var(--color-bg-subtle);
--side-navbar-border-strong: var(--color-border-strong);
--side-navbar-fg-primary: var(--color-fg-primary);
--side-navbar-fg-secondary: var(--color-fg-secondary);
--side-navbar-fg-tertiary: var(--color-fg-tertiary);
--side-navbar-badge-brand-bg: var(--color-bg-brand-subtle);
--side-navbar-badge-brand-fg: var(--color-fg-link);
--side-navbar-badge-success-bg: var(--color-bg-success-subtle);
--side-navbar-badge-success-fg: var(--color-fg-success);
--side-navbar-accent-bg: var(--color-bg-brand);
```

### Development — Basic Usage

```tsx
import { useState } from "react";
import { BriefcaseBusinessIcon, LayoutGridIcon, UsersRoundIcon } from "@/components/shared/Icon";
import { SideNavbar } from "@/components/shared/SideNavbar";
import logoAsset from "./assets/logo.svg";
```

Examples below are extracted verbatim from the component's Storybook stories.

#### Default
```tsx
() => {
    const [activeId, setActiveId] = useState("overview");
    return (
      <div style={{ height: "540px", display: "flex" }}>
        <SideNavbar
          logo={logoAsset}
          logoLabel="SuperHire"
          activeId={activeId}
          onSelect={setActiveId}
          items={[
            { id: "overview", label: "Overview", icon: LayoutGridIcon },
            { id: "jobs", label: "Jobs", icon: BriefcaseBusinessIcon },
            { id: "team", label: "Team", icon: UsersRoundIcon },
          ]}
        />
        <div style={{ flex: 1, padding: "var(--space-6)", color: "var(--color-fg-secondary)" }}>
          Active section: <strong style={{ color: "var(--color-fg-primary)" }}>{activeId}</strong>
        </div>
      </div>
    );
  }
```

### Development — TypeScript Interface (`SideNavbar.types.ts`)
```ts
import type { ComponentType, ReactNode } from "react";
import type { AvatarVariant } from "@/components/shared/Avatar";

export interface NavEntry {
  /** Unique key for the item. */
  id: string;
  /** Label shown under the icon. */
  label: string;
  /** Lucide icon component, icon name, ReactNode, or asset URL. */
  icon: string | ReactNode | ComponentType<any>;
  /** Optional href for the item. */
  href?: string;
}

export interface SideNavbarUserMenuItem {
  /** Unique key for the menu item. */
  id: string;
  /** Visible item label. */
  label: string;
  /** Optional leading icon component (rendered at 16px). */
  icon?: ComponentType<any>;
  /** Visual tone: "default" | "danger". */
  tone?: "default" | "danger";
  /** Click handler for the menu item. */
  onClick?: () => void;
}

export interface SideNavbarUser {
  /** Avatar image URL. */
  avatarUrl: string;
  /** Accessible name for the avatar (e.g. the user's name). */
  name: string;
  /** Optional email shown in the "Signed in as" header of the user menu. */
  email?: string;
  /** Optional menu items shown in a popover when the avatar is clicked. */
  menuItems?: SideNavbarUserMenuItem[];
  /** Optional click handler for the avatar tile. */
  onClick?: () => void;
}

export interface SideNavbarUpdateItem {
  /** Unique key for the update item. */
  id: string;
  /** Primary update summary. */
  title: string;
```

---

## 10. Responsive Behavior

- Adapts cleanly inside flex and CSS grid parents without horizontal overflow.
- Uses `tabular-nums` globally for stable numeric widths across viewport sizes.
- Interactive targets preserve comfortable hit areas for both mouse and touch input.

---

## 11. Related Components

- **Works well with / related:** [`NavItem`](./NavItem.md), [`Avatar`](./Avatar.md), [`PageHeader`](./PageHeader.md), [`Badge`](./Badge.md)
- **Verification gate:** `npm run verify:ds && npm run build`

---

## 12. Best Practices

- Prefer `<SideNavbar />` over building bespoke component copies in feature modules.
- Compose with existing Bolt primitives (`Icon`, `Button`, `Alert`, `Skeleton`, `Spinner`, `EmptyState`).
- Keep visual state driven solely by semantic tokens so future theme overrides work automatically.

---

## 13. Change Log

- **2026-12-23 (v1.0.0):** Generated comprehensive 13-section developer & design documentation page synced with current source types and tokens (1,035 total design tokens verified via `npm run verify:ds`).
