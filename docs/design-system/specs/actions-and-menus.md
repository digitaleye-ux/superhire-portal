# Actions & Menus — Component Specifications

Developer-handoff specifications for [`Button`](../../../src/components/shared/Button/Button.tsx), [`LinkButton`](../../../src/components/shared/LinkButton/LinkButton.tsx), [`IconButton`](../../../src/components/shared/IconButton/IconButton.tsx), and [`ActionMenu`](../../../src/components/shared/ActionMenu/ActionMenu.tsx). All tokens map to [`src/tokens/components.css`](../../../src/tokens/components.css).

---

## 1. Button

### 1.1 Component Overview
- **Purpose & use cases:** Primary interactive button for mutating state, submitting forms, opening drawers/modals, confirming actions, or resetting filters.
- **When to use vs. when not to use:**
  - **Use `Button`** for framed actions (max 1 `primary` CTA per view/drawer).
  - **Do not use `Button`** for inline prose/footer text actions (`LinkButton`) or icon-only circular triggers (`IconButton`).
- **Accessibility requirements:**
  - Native `<button>` with default `type="button"` (pass `type="submit"` inside forms).
  - Sets `disabled={disabled || loading}` and `aria-busy={loading || undefined}`.
  - Leading/trailing decorative icons are `aria-hidden="true"`.
  - Focus ring meets **WCAG 2.1 AA** (`var(--focus-ring-width) solid var(--button-focus-ring-color)` — **6.15:1** on white).

### 1.2 Visual Design
- **Dimensions & spacing (`--button-*`):**
  - Heights: `xs` `var(--button-height-xs)` (`28px`), `sm` `var(--button-height-sm)` (`32px`), `md` `var(--button-height-md)` (`36px`, default), `lg` `var(--button-height-lg)` (`40px`).
  - Horizontal padding: `xs` `var(--button-padding-x-xs)` (`8px`), `sm`/`md` `var(--button-padding-x-sm)` (`12px`), `lg` `var(--button-padding-x-lg)` (`16px`).
  - Internal icon-to-label gap: `var(--button-gap)` (`8px`). Radius: `var(--button-radius)` (`8px`). Border: `var(--button-border-width)` (`1px`).
- **Color variants:**
  - `primary`: `--button-primary-bg` / `-hover` / `-active` / `-fg` (`#FFFFFF` on `brand-600`, **6.15:1**). Disabled: `--button-primary-bg-disabled` / `-fg-disabled`.
  - `secondary`: `--button-secondary-bg` / `-hover` / `-active` / `-border` / `-border-hover` / `-fg`. Disabled: `--button-secondary-*-disabled`.
  - `tertiary`: `--button-tertiary-bg` (transparent) / `-hover` / `-active` / `-fg`. Disabled: `--button-tertiary-*-disabled`.
  - `danger`: `--button-danger-bg` / `-hover` / `-active` / `-fg` (`#FFFFFF` on `danger-600`, **4.83:1**).
  - `danger-secondary`: `--button-danger-outline-bg` / `-fg` / `-border` / `-bg-hover` / `-border-hover`.
- **Typography:** `.text-style-label-2` (`14px`, `medium`) for `md`/`lg`; `.text-style-label-3` (`12px`, `medium`) for `xs`/`sm`.
- **Iconography:** Icons imported from `@/components/shared/Icon` (`xs` for `xs`/`sm`, `sm` for `md`/`lg`).

### 1.3 States and Variants
- **Default:** Resting variant fill/border/text.
- **Interactive:** `:hover:not(:disabled)`, `:active:not(:disabled)` (subtle press scale via `--motion-press-scale`), `:focus-visible` (2px offset focus ring).
- **Error:** No intrinsic error state — use `variant="danger"` or pair with form `Alert`/`Input error`.
- **Loading:** `loading={true}` disables interaction and dims/swaps label with loading feedback.
- **Disabled:** `disabled={true}` disables pointer events and applies `--color-bg-disabled` / `--color-fg-disabled-subtle`.

### 1.4 Interaction Patterns
- **User interactions:** Click, `Enter`, or `Space` fires `onClick`.
- **Animation & transitions:** Background/border/color over `var(--motion-hover-in)` / `var(--motion-hover-out)`; press scale `var(--motion-press)` (`var(--motion-ease)`). Reduced motion sets press scale to `1`.
- **Responsive behavior:** Content-sized width by default; shrinks gracefully without wrapping label text (`white-space: nowrap`).

### 1.5 Technical Specifications
```ts
export type ButtonVariant = "primary" | "secondary" | "tertiary" | "danger" | "danger-secondary";
export type ButtonSize = "xs" | "sm" | "md" | "lg";
export type ButtonState = "default" | "hover" | "focus" | "disabled";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant; // default: "primary"
  size?: ButtonSize; // default: "md"
  state?: ButtonState; // showcase override
  loading?: boolean;
  label?: string;
  leadingIcon?: ReactNode;
  trailingIcon?: ReactNode;
  showLeadingIcon?: boolean;
  showTrailingIcon?: boolean;
}
```
- **Events/callbacks:** Standard `ButtonHTMLAttributes` (`onClick`, `onFocus`, `onBlur`, etc.).
- **Dependencies:** `src/tokens/components.css` (`--button-*`).

---

## 2. LinkButton

### 2.1 Component Overview
- **Purpose & use cases:** Low-emphasis inline text action (`Claim role →`, `View all →`, `Edit`) rendered polymorphically as `<button>` or `<a>`.
- **When to use vs. when not to use:**
  - **Use `LinkButton`** inside card footers, label actions, table rows, or inline links.
  - **Do not use `LinkButton`** for primary CTAs (`Button`).
- **Accessibility requirements:**
  - Renders semantic `<button type="button">` when `as="button"` (default) or `<a href="...">` when `as="a"`.
  - Visible `:focus-visible` outline (`var(--link-button-focus-ring)`).

### 2.2 Visual Design
- **Dimensions & spacing (`--link-button-*`):** Inline-flex, icon gap `var(--link-button-gap)` (`4px`), radius `var(--link-button-radius)` (`2px`).
- **Color variants:**
  - `brand` (default): `--link-button-brand-fg` / `-hover` / `-active` (**7.71:1** on white).
  - `neutral`: `--link-button-neutral-fg` / `-hover`.
  - `danger`: `--link-button-danger-fg` / `-hover` / `-active`.
  - Disabled: `--link-button-fg-disabled`.
- **Typography:** `sm` `.text-style-label-3` (`12px`), `md` `.text-style-label-2` (`14px`, default), `lg` `.text-style-label-1` (`16px`).
- **Iconography:** `arrow={true}` appends `ArrowRightIcon` (`size="xs"`/`"sm"`) with directional hover glide; `leadingIcon`/`trailingIcon` accept custom icon nodes.

### 2.3 States and Variants
- **Default:** No underline (`underline="none"`, default), `hover`, or `always`.
- **Interactive:** `:hover`, `:active`, `:focus-visible` color shift and optional underline/arrow glide.
- **Error:** Use `variant="danger"`.
- **Loading:** Not intrinsic; disable and swap label/icon if async.
- **Disabled:** Uses native `disabled` on `<button>` or `aria-disabled="true"` / muted color on `<a>`.

### 2.4 Interaction Patterns
- **User interactions:** Click, `Enter` (and `Space` for `<button>`).
- **Animation & transitions:** Color transition `var(--motion-hover-in)` and `2px` trailing arrow transform on hover (`var(--motion-ease)`).
- **Responsive behavior:** Inline layout; wraps cleanly with surrounding text when needed.

### 2.5 Technical Specifications
```ts
export type LinkButtonVariant = "brand" | "neutral" | "danger";
export type LinkButtonSize = "sm" | "md" | "lg";
export type LinkButtonUnderline = "none" | "hover" | "always";

export type LinkButtonProps =
  | (LinkButtonBaseProps & ButtonHTMLAttributes<HTMLButtonElement> & { as?: "button"; href?: never })
  | (LinkButtonBaseProps & AnchorHTMLAttributes<HTMLAnchorElement> & { as: "a"; href: string });
```
- **Events/callbacks:** `onClick` and standard button/anchor attributes.
- **Dependencies:** `@/components/shared/Icon`, `src/tokens/components.css` (`--link-button-*`).

---

## 3. IconButton

### 3.1 Component Overview
- **Purpose & use cases:** Circular icon-only trigger for close (`×`), overflow kebab (`⋮`), dismiss, copy, or external link actions.
- **When to use vs. when not to use:**
  - **Use `IconButton`** whenever a button displays only an icon.
  - **Do not use `IconButton`** without a descriptive `ariaLabel`.
- **Accessibility requirements:**
  - `ariaLabel` prop is **required** and mapped to `aria-label`.
  - Sets `aria-pressed` / active styling when `active={true}` (e.g., menu trigger open).
  - Focus ring uses `--icon-button-focus-ring`.

### 3.2 Visual Design
- **Dimensions & spacing (`--icon-button-*`):** Square circular buttons (`border-radius: var(--icon-button-radius)`): `xs` `28px`, `sm` `32px` (default), `md` `36px`, `lg` `40px`.
- **Color variants:**
  - `default`: `--icon-button-bg`, hover `--icon-button-bg-hover`, active `--icon-button-bg-active`, fg `--icon-button-fg` / `-hover`.
  - `bordered`: adds `1px solid var(--icon-button-border-default)` (hover `--icon-button-border-hover`).
  - `ghost`: transparent resting surface, subtle fill on hover/active.
  - Disabled: `--icon-button-bg-disabled` / `--icon-button-fg-disabled`.
- **Typography:** N/A (icon only).
- **Iconography:** Centered icon matching size (`xs` `12px`, `sm` `16px`, `md`/`lg` `20px`).

### 3.3 States and Variants
- **Default:** Resting circular icon.
- **Interactive:** `:hover`, `:active` (scale `var(--motion-press-scale-icon)`), `:focus-visible`, and `active={true}` toggled appearance.
- **Error / Loading:** Not intrinsic.
- **Disabled:** Native `disabled`, muted colors, `pointer-events: none`.

### 3.4 Interaction Patterns
- **User interactions:** Click, `Enter`, `Space`.
- **Animation & transitions:** Surface/color/transform over `var(--motion-hover-in)` / `var(--motion-press)` (`var(--motion-ease)`).
- **Responsive behavior:** Fixed circular footprint; never shrinks below its size token.

### 3.5 Technical Specifications
```ts
export type IconButtonSize = "xs" | "sm" | "md" | "lg";
export type IconButtonVariant = "default" | "bordered" | "ghost";

export interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  icon?: ReactNode;
  ariaLabel: string; // required
  size?: IconButtonSize; // default: "sm"
  variant?: IconButtonVariant; // default: "default"
  active?: boolean;
  className?: string;
  children?: ReactNode;
}
```
- **Events/callbacks:** Standard `ButtonHTMLAttributes` (`onClick`, etc.).
- **Dependencies:** `src/tokens/components.css` (`--icon-button-*`).

---

## 4. ActionMenu

### 4.1 Component Overview
- **Purpose & use cases:** Anchored floating overflow menu triggered by an `IconButton` or button for secondary row/header commands (Edit, Copy link, Pause, Delete).
- **When to use vs. when not to use:**
  - **Use `ActionMenu`** for lists of executable commands.
  - **Do not use `ActionMenu`** for single/multi-value selection (`Dropdown`) or rich form content (`Popover`).
- **Accessibility requirements:**
  - Menu container uses `role="menu"` and `aria-label={ariaLabel}`; items use `role="menuitem"`.
  - Full keyboard navigation: `ArrowDown`/`ArrowUp` move focus across enabled items, `Home`/`End` jump to edges, `Enter`/`Space` activate, `Escape` closes and returns focus.
  - Outside click closes menu cleanly.

### 4.2 Visual Design
- **Dimensions & spacing (`--action-menu-*`):**
  - Min width: `var(--action-menu-min-width)` (`196px`). Padding: `var(--action-menu-padding)` (`6px`).
  - Item padding: `var(--action-menu-item-padding-y)` × `var(--action-menu-item-padding-x)` (`8px` × `8px`), gap `var(--action-menu-item-gap)` (`8px`), radius `var(--action-menu-item-radius)` (`4px`).
  - Container radius: `var(--action-menu-radius)` (`8px`), shadow `var(--action-menu-shadow)`, z-index `var(--action-menu-z)`.
- **Color variants:**
  - Surface `--action-menu-bg`, border `--action-menu-border`.
  - Default item: fg `--action-menu-item-fg`, subtitle `--action-menu-item-subtitle-fg`, hover `--action-menu-item-bg-hover`, active `--action-menu-item-bg-active`.
  - Danger item: fg `--action-menu-item-danger-fg`, hover `--action-menu-item-danger-bg-hover`.
  - Disabled item: fg `--action-menu-item-fg-disabled`.
  - Divider: `--action-menu-divider-color`.
- **Typography:** Label `.text-style-body-2`; optional subtitle `.text-style-caption`.
- **Iconography:** Optional leading icon (`size="sm"`, `16px`).

### 4.3 States and Variants
- **Default:** Hidden when `open={false}`; rendered anchored `left` or `right` when `open={true}`.
- **Interactive:** Item `:hover`, `:active`, `:focus-visible`.
- **Error / Loading:** Not intrinsic; disable items while pending mutations run.
- **Disabled:** Per-item `disabled={true}` skips item during keyboard traversal.

### 4.4 Interaction Patterns
- **User interactions:** Click or `Enter`/`Space` invokes `item.onSelect()` and closes menu.
- **Animation & transitions:** Subtle fade/scale enter using `var(--motion-overlay-enter)` (`var(--motion-ease)`).
- **Responsive behavior:** Alignment controlled via `align="left" | "right"` to stay within parent bounds.

### 4.5 Technical Specifications
```ts
export type ActionMenuAlign = "left" | "right";
export type ActionMenuItemVariant = "default" | "danger";

export interface ActionMenuItem {
  id: string;
  label: string;
  subtitle?: string;
  icon?: ReactNode;
  variant?: ActionMenuItemVariant;
  disabled?: boolean;
  dividerBefore?: boolean;
  onSelect: () => void;
}

export interface ActionMenuProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  items: ActionMenuItem[];
  align?: ActionMenuAlign; // default: "right"
  ariaLabel?: string;
}
```
- **Events/callbacks:** `onOpenChange(open)`, `item.onSelect()`.
- **Dependencies:** `src/tokens/components.css` (`--action-menu-*`).
