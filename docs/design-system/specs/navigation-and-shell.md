# Navigation & Shell — Component Specifications

Developer-handoff specifications for `SideNavbar`, `NavItem`, `PageHeader`, `Tab`, `SegmentedControl`, and `PillNav`. All tokens map to [`src/tokens/components.css`](../../../src/tokens/components.css).

---

## 1. SideNavbar

### 1.1 Component Overview
- **Purpose & use cases:** Fixed `80px` vertical left portal navigation rail containing the brand logo tile, primary `items`, `footerItems`, notifications/updates drawer popover, and user avatar menu.
- **When to use vs. when not to use:**
  - **Use `SideNavbar`** once per portal shell layout (`RecruiterShell`, `EmployerShell`).
  - **Do not use `SideNavbar`** for secondary in-page navigation (`Tab`, `PillNav`, `SegmentedControl`).
- **Accessibility requirements:**
  - Root `<nav>` with descriptive `aria-label`.
  - Updates popover and user menu expose `aria-haspopup`, `aria-expanded`, and dismiss on `Escape` / outside click.
  - Active item carries `aria-current="page"`.

### 1.2 Visual Design
- **Dimensions & spacing (`--side-navbar-*`):** Rail width `var(--side-navbar-width)` (`80px`); updates drawer width `var(--side-navbar-drawer-width)` (`420px`); z-index `var(--side-navbar-z)` / drawer `var(--side-navbar-drawer-z)`.
- **Color variants:** Surface `--side-navbar-bg`; border `--side-navbar-border`; fg `--side-navbar-fg-primary/secondary/tertiary`; badges `--side-navbar-badge-brand-bg/-fg`, `--side-navbar-badge-success-bg/-fg`; unread dot `--side-navbar-accent-bg`.
- **Typography:** Updates titles `.text-style-label-2` (clamped to 2 lines); timestamps & descriptions `.text-style-caption`.
- **Iconography:** Lucide/shared icons rendered via `NavItem` and menu items (`size="sm"`/`"md"`).

### 1.3 States and Variants
- **Default:** Collapsed `80px` rail with active indicator.
- **Interactive:** Item hover/active/focus-visible; updates popover open; user menu open.
- **Error / Loading / Disabled:** Individual entries inherit `NavItem` disabled state.

### 1.4 Interaction Patterns
- **User interactions:** Clicking rail entries navigates; clicking updates opens notification drawer popover; clicking avatar opens user menu.
- **Animation & transitions:** Popover slide/fade (`var(--motion-overlay-enter) var(--motion-ease)`).
- **Responsive behavior:** Full-height sticky rail (`100dvh`); updates panel overlays content cleanly without pushing rail width.

### 1.5 Technical Specifications
```ts
export interface NavEntry {
  id: string;
  label: string;
  icon: string | ReactNode | ComponentType<any>;
  href?: string;
}

export interface SideNavbarUserMenuItem {
  id: string;
  label: string;
  icon?: ComponentType<any>;
  tone?: "default" | "danger";
  onClick?: () => void;
}
```
- **Events/callbacks:** Item navigation callbacks, user menu `onClick`, update selection/dismiss handlers.
- **Dependencies:** `@/components/shared/NavItem`, `@/components/shared/Avatar`, `@/components/shared/Icon`, `src/tokens/components.css` (`--side-navbar-*`).

---

## 2. NavItem

### 2.1 Component Overview
- **Purpose & use cases:** `80px × 80px` vertical rail tile displaying an icon, short label, optional unread dot/count badge, and active indicator bar.
- **When to use vs. when not to use:** Only inside `SideNavbar`. Never use for in-page tabs.
- **Accessibility requirements:** Renders `<a>` when `href` is passed, otherwise `<button type="button">`; sets `aria-current="page"` when `active`; sets `aria-haspopup` / `aria-expanded` when `hasPopup` is provided.

### 2.2 Visual Design
- **Dimensions & spacing (`--nav-item-*`):** Square `var(--nav-item-size)` (`80px × 80px`).
- **Color variants:** Resting `--nav-item-fg`; hover `--nav-item-bg-hover` / `-fg-hover`; active `--nav-item-bg-active` / `-fg-active` + indicator bar `--nav-item-indicator`; active press `--nav-item-bg-active-press`; badge `--nav-item-badge-bg` / `-fg`; disabled `--nav-item-fg-disabled`.
- **Typography:** Label `.text-style-label-3` (`12px`, medium) or `.text-style-label-4` for dense counters.
- **Iconography:** Centered `20px` icon above label.

### 2.3 States and Variants
- **Default / Interactive / Active / Open / Disabled:** Full token coverage via `--nav-item-*`.

### 2.4 Interaction Patterns
- **User interactions:** Click, `Enter`, `Space` (button mode).
- **Animation & transitions:** Background/color transition `var(--motion-hover-in) var(--motion-ease)`.
- **Responsive behavior:** Fixed `80px` tile geometry matching `SideNavbar`.

### 2.5 Technical Specifications
```ts
export interface NavItemProps {
  label: string;
  icon: string | ReactNode | ComponentType<any>;
  active?: boolean;
  open?: boolean;
  badge?: boolean | number;
  hasPopup?: "dialog" | "menu";
  disabled?: boolean;
  onClick?: () => void;
  href?: string;
  className?: string;
}
```
- **Events/callbacks:** `onClick`.
- **Dependencies:** `src/tokens/components.css` (`--nav-item-*`).

---

## 3. PageHeader

### 3.1 Component Overview
- **Purpose & use cases:** Standardized top bar for collection/workspace pages (`Explore`, `Claimed`, `Track`, `Earnings`) combining page title, optional `SearchInput`, and trailing `actions`.
- **When to use vs. when not to use:** Top of full-width portal views; do not use inside modals/drawers.
- **Accessibility requirements:** Uses semantic `<header>` with single `<h1>` title.

### 3.2 Visual Design
- **Dimensions & spacing (`--page-header-*`):** Horizontal padding `var(--page-header-padding-x)` (`32px`); surface `--page-header-bg`.
- **Color variants:** Title `--page-header-title-fg`.
- **Typography:** Title `.text-style-heading-2` (`24px` / `32px`, semibold).
- **Iconography:** Delegated to `SearchInput` and `actions` buttons.

### 3.3 States and Variants
- **Default:** Title left, optional search + action buttons right.
- **Interactive / Loading / Error / Disabled:** Delegated to child controls.

### 3.4 Interaction Patterns
- **User interactions:** Search input `onChange` and action button callbacks.
- **Animation & transitions:** Static layout container.
- **Responsive behavior:** Wraps or tightens spacing on smaller viewports while keeping `title` prominent.

### 3.5 Technical Specifications
```ts
export interface PageHeaderSearch {
  placeholder?: string;
  value?: string;
  onChange?: (value: string) => void;
  size?: "sm" | "md" | "lg"; // default: "md"
}
```
- **Events/callbacks:** `search.onChange(value)`.
- **Dependencies:** `@/components/shared/SearchInput`, `src/tokens/components.css` (`--page-header-*`).

---

## 4. Tab

### 4.1 Component Overview
- **Purpose & use cases:** Structural underline tab rendered inside a `role="tablist"` container to switch distinct panes inside detail views, forms, or settings.
- **When to use vs. when not to use:**
  - **Use `Tab`** for structural content panes with a bottom border divider.
  - **Do not use `Tab`** inside toolbars next to inputs (`SegmentedControl`).
- **Accessibility requirements:** Renders `<button role="tab" aria-selected={active}>`; wrap siblings in `<div role="tablist" aria-label="...">`.

### 4.2 Visual Design
- **Dimensions & spacing (`--tab-*`):** Bottom indicator bar sits flush on parent `1px solid var(--color-border-default)` hairline.
- **Color variants:** Default `--tab-fg`; hover `--tab-fg-hover` + `--tab-indicator-hover`; active `--tab-fg-active` + `--tab-indicator-active`; active press `--tab-bg-active-press`; disabled `--tab-fg-disabled`; count pill `--tab-count-bg` (active `--tab-count-bg-active` / `-fg-active`, disabled `--tab-count-bg-disabled`).
- **Typography:** `.text-style-label-2`; count uses `tabular-nums` `.text-style-label-3`.
- **Iconography:** None (text + optional count).

### 4.3 States and Variants
- **Default / Interactive / Active / Disabled:** No `variant` or `size` props exist.

### 4.4 Interaction Patterns
- **User interactions:** Click, `Enter`, `Space`.
- **Animation & transitions:** Color and indicator transitions `var(--motion-indicator-in)` / `var(--motion-ease)`.
- **Responsive behavior:** Horizontal scrolling container recommended when tabs exceed narrow widths.

### 4.5 Technical Specifications
```ts
export interface TabProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children"> {
  label: ReactNode;
  active?: boolean;
  count?: number | string;
}
```
- **Events/callbacks:** Standard `onClick`.
- **Dependencies:** `src/tokens/components.css` (`--tab-*`).

---

## 5. SegmentedControl

### 5.1 Component Overview
- **Purpose & use cases:** Mutually exclusive 2–4 option pill switcher for view modes, time granularities, or compact toolbar filters (`Bank Transfer` / `UPI`, `All` / `Earned`).
- **When to use vs. when not to use:**
  - **Use `SegmentedControl`** for 2–4 short single-select options.
  - **Do not use `SegmentedControl`** for 5+ options or multi-select (`Dropdown`).
- **Accessibility requirements:** Uses `role="radiogroup"` / `role="tablist"` with `ariaLabel`, active `aria-pressed` / `aria-checked`, and keyboard focus states.

### 5.2 Visual Design
- **Dimensions & spacing (`--segmented-*`):** Heights `sm` (`32px`, default), `md` (`36px`), `lg` (`40px`); track radius `var(--segmented-track-radius)` (`8px`), item radius `var(--segmented-item-radius)` (`4px`).
- **Color variants:** Track `--segmented-track-bg` + `--segmented-track-border`; resting item `--segmented-item-fg` (hover `--segmented-item-fg-hover` / `-bg-hover`); active item `--segmented-item-bg-active` + `--segmented-item-fg-active` + `--segmented-item-shadow-active`; count `--segmented-count-fg` (active `--segmented-count-fg-active`); disabled `--segmented-item-fg-disabled` / `--segmented-track-bg-disabled`.
- **Typography:** `.text-style-label-2` (`md`/`lg`) / `.text-style-label-3` (`sm`) with `tabular-nums` counts.
- **Iconography:** Optional leading icon per option (`size="xs"`/`"sm"`).

### 5.3 States and Variants
- **Default / Interactive / Active / Disabled:** Supports both whole-control `disabled` and per-option `option.disabled`.

### 5.4 Interaction Patterns
- **User interactions:** Click or keyboard selection calls `onChange(value)`.
- **Animation & transitions:** Sliding active indicator (`var(--motion-slide) var(--motion-ease)`). Reduced motion removes sliding travel.
- **Responsive behavior:** `fullWidth` stretches options evenly across parent width.

### 5.5 Technical Specifications
```ts
export type SegmentedControlSize = "sm" | "md" | "lg";

export interface SegmentedControlOption<T = string> {
  value: T;
  label: string;
  count?: number | string;
  icon?: ReactNode;
  disabled?: boolean;
}

export interface SegmentedControlProps<T = string> {
  options: SegmentedControlOption<T>[];
  value: T;
  onChange: (value: T) => void;
  size?: SegmentedControlSize; // default: "sm"
  fullWidth?: boolean;
  ariaLabel?: string;
  className?: string;
  disabled?: boolean;
}
```
- **Events/callbacks:** `onChange(value: T)`.
- **Dependencies:** `src/tokens/components.css` (`--segmented-*`).

---

## 6. PillNav

### 6.1 Component Overview
- **Purpose & use cases:** Horizontal scrollable pill jump-links inside dense detail panels (e.g., jumping between candidate profile sections).
- **When to use vs. when not to use:** Secondary anchor/section navigation inside panels; use `Tab` for swapping separate content panes.
- **Accessibility requirements:** Wrapped in `<nav aria-label={ariaLabel}>`; active pill carries `aria-current="true"`.

### 6.2 Visual Design
- **Dimensions & spacing (`--pill-nav-*`):** Heights `sm` (`32px`, default), `md` (`36px`); radius `var(--pill-nav-radius)` (`8px`).
- **Color variants:** Surface `--pill-nav-bg`, border `--pill-nav-border`; item `--pill-nav-fg` (hover `--pill-nav-bg-hover` / `-fg-hover`); active `--pill-nav-bg-active` / `-fg-active`; count `--pill-nav-count-bg` / `-fg`; disabled `--pill-nav-fg-disabled`.
- **Typography:** `.text-style-label-3` (`sm`) / `.text-style-label-2` (`md`).
- **Iconography:** Optional leading icon per item (`size="xs"`/`"sm"`).

### 6.3 States and Variants
- **Default / Interactive / Active / Disabled:** Supports per-item `disabled`.

### 6.4 Interaction Patterns
- **User interactions:** Click or `Enter`/`Space` calls `onSelect(id)`. Active pill auto-scrolls into view when `autoScrollActive={true}` (default).
- **Animation & transitions:** Smooth scroll + background transition `var(--motion-hover-in) var(--motion-ease)`.
- **Responsive behavior:** Horizontal overflow scroll without wrapping pills onto multiple rows.

### 6.5 Technical Specifications
```ts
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
  size?: PillNavSize; // default: "sm"
  bordered?: boolean; // default: true
  autoScrollActive?: boolean; // default: true
  ariaLabel?: string;
  className?: string;
}
```
- **Events/callbacks:** `onSelect(id: string)`.
- **Dependencies:** `src/tokens/components.css` (`--pill-nav-*`).
