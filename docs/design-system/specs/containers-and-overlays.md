# Containers & Overlays — Component Specifications

Developer-handoff specifications for `Card`, `Drawer`, `Modal`, `Divider`, `EmptyState`, `Tooltip`, and `Toast`. All tokens map to [`src/tokens/components.css`](../../../src/tokens/components.css).

---

## 1. Card

### 1.1 Component Overview
- **Purpose & use cases:** Compound surface container (`Card`, `Card.Header`, `Card.Body`, `Card.Footer`) for settings panels, dashboard sections, grouped forms, and selectable list items.
- **When to use vs. when not to use:**
  - **Use `Card`** for general surface grouping.
  - **Do not use `Card`** for metric KPI tiles (`KpiCard`).
- **Accessibility requirements:** Choose semantic element via `as="div" | "section" | "article"`. Interactive cards with click handlers must use a focusable inner trigger or keyboard support.

### 1.2 Visual Design
- **Dimensions & spacing (`--card-*`):** Padding `none` (`0`), `sm` (`var(--card-padding-sm)`, `12px`), `md` (`var(--card-padding-md)`, `16px`, default), `lg` (`var(--card-padding-lg)`, `24px`); radius `var(--card-radius)` (`12px`) / compact `var(--card-radius-compact)` (`8px`).
- **Color variants:** `default` (`--card-bg`, `--card-border`), `subtle` (`--card-bg-subtle`), `interactive` (hover `--card-border-hover` + `--card-shadow-hover`); `selected` (`--card-bg-selected` + `--card-border-selected`).
- **Typography:** Inherits `.text-style-heading-4` for header titles and `.text-style-body-2` for body content.
- **Iconography:** Delegated to consumer slots.

### 1.3 States and Variants
- **Default / Interactive / Selected:** Handled via `variant` and `selected` props.
- **Error / Loading / Disabled:** Compose with `Alert`, `Skeleton`, or disabled child controls.

### 1.4 Interaction Patterns
- **User interactions:** Static container by default; `interactive` adds hover elevation/border feedback.
- **Animation & transitions:** Border and box-shadow over `var(--motion-hover-in) var(--motion-ease)`.
- **Responsive behavior:** Fluid `width: 100%`; adapts inside CSS grid/flex parents.

### 1.5 Technical Specifications
```ts
export type CardVariant = "default" | "subtle" | "interactive";
export type CardPadding = "none" | "sm" | "md" | "lg";

export interface CardProps extends HTMLAttributes<HTMLElement> {
  variant?: CardVariant; // default: "default"
  padding?: CardPadding; // default: "md"
  selected?: boolean;
  as?: "div" | "section" | "article"; // default: "div"
}

export interface CardSectionProps extends HTMLAttributes<HTMLDivElement> {}
```
- **Events/callbacks:** Standard `HTMLAttributes`.
- **Dependencies:** `src/tokens/components.css` (`--card-*`).

---

## 2. Drawer

### 2.1 Component Overview
- **Purpose & use cases:** Compound slide-over or split-view detail panel (`Drawer`, `Drawer.Header`, `Drawer.Body`, `Drawer.Footer`, `Drawer.Overlay`).
- **When to use vs. when not to use:**
  - **Use `Drawer`** for inline split-view side panels or multi-field workflows (`PostJobDrawer`, `InviteMemberDrawer`).
  - **Do not use `Drawer`** for short confirmations (`Modal` / `ConfirmDialog`).
- **Accessibility requirements:**
  - `Drawer.Overlay` renders via `createPortal(..., document.body)` with `role="dialog"`, `aria-modal="true"`, `tabIndex={-1}`, `ariaLabel` / `ariaLabelledBy`, `Escape` dismissal, and `useFocusTrap` (initial focus, Tab trap, focus restoration on close).

### 2.2 Visual Design
- **Dimensions & spacing (`--drawer-*`):** Width `var(--layout-drawer-width)` (`420px`); header padding `var(--drawer-header-padding-x)` × `var(--drawer-header-padding-y)` (`24px` × `20px`); body `var(--drawer-body-padding)` (`24px`); footer `var(--drawer-footer-padding-x)` × `var(--drawer-footer-padding-y)` (`24px` × `16px`); z-index `var(--drawer-z)`.
- **Color variants:** Surface `--drawer-bg`, border `--drawer-border`, overlay backdrop `--drawer-backdrop-bg`, elevated shadow `--drawer-shadow`.
- **Typography:** Header title `.text-style-heading-3` / `.text-style-heading-4`; body `.text-style-body-2`.
- **Iconography:** Close button uses `IconButton` + `XIcon`.

### 2.3 States and Variants
- **Default:** Inline `<aside>` or elevated overlay panel.
- **Interactive / Open:** `Drawer.Overlay` mounts when `open={true}`; body scrolls independently while header/footer stay pinned.
- **Error / Loading / Disabled:** Delegated to form content inside `Drawer.Body` and footer `Button`s.

### 2.4 Interaction Patterns
- **User interactions:** Backdrop click or `Escape` fires `onClose` on `Drawer.Overlay`.
- **Animation & transitions:** Slide/fade using `var(--motion-sheet-enter)` (`var(--motion-ease-drawer)`).
- **Responsive behavior:** Expands up to `100vw` on narrow viewports so content remains usable.

### 2.5 Technical Specifications
```ts
export interface DrawerProps extends HTMLAttributes<HTMLElement> {
  elevated?: boolean;
}

export interface DrawerSectionProps extends HTMLAttributes<HTMLDivElement> {}

export interface DrawerOverlayProps extends HTMLAttributes<HTMLDivElement> {
  open: boolean;
  onClose: () => void;
  ariaLabel?: string;
  ariaLabelledBy?: string;
  children: ReactNode;
}
```
- **Events/callbacks:** `onClose()` on `Drawer.Overlay`.
- **Dependencies:** `react-dom` (`createPortal`), `src/components/shared/useFocusTrap.ts`, `src/tokens/components.css` (`--drawer-*`).

---

## 3. Modal

### 3.1 Component Overview
- **Purpose & use cases:** Centered blocking dialog (`Modal`, `Modal.Header`, `Modal.Body`, `Modal.Footer`) for focused forms, previews, and confirmations.
- **When to use vs. when not to use:**
  - **Use `Modal`** for high-attention tasks requiring immediate user decision.
  - **Do not use `Modal`** for long detail panels (`Drawer`) or non-blocking notices (`Toast`, `Alert`).
- **Accessibility requirements:**
  - Renders via `createPortal(..., document.body)` with `role="dialog"`, `aria-modal="true"`, `tabIndex={-1}`, `ariaLabel` / `ariaLabelledBy`, `useFocusTrap` (initial focus, Tab trap, focus restoration), and `Escape` dismissal.

### 3.2 Visual Design
- **Dimensions & spacing (`--modal-*`):** Max widths: `sm` (`var(--modal-max-width-sm)`, `420px`, default), `md` (`var(--modal-max-width-md)`, `880px`), `lg` (`var(--modal-max-width-lg)`, `1200px`). Radius `var(--modal-radius)` (`12px`); shadow `var(--modal-shadow)`; z-index `var(--modal-z)`. Padding matches `Drawer`.
- **Color variants:** Surface `--modal-bg`, border `--modal-border`, backdrop `--modal-backdrop-bg`.
- **Typography:** Header `.text-style-heading-3` / `.text-style-heading-4`; body `.text-style-body-2`.
- **Iconography:** Close trigger uses `IconButton` + `XIcon`.

### 3.3 States and Variants
- **Default:** Unmounted when `open={false}`.
- **Open / Interactive:** Backdrop click (when `closeOnBackdropClick={true}`) and `Escape` (when `closeOnEscape={true}`) fire `onClose`.
- **Error / Loading / Disabled:** Delegated to inner form/footer controls.

### 3.4 Interaction Patterns
- **User interactions:** `Tab` / `Shift+Tab` cycle strictly inside dialog; `Escape` / backdrop close when enabled.
- **Animation & transitions:** Scale/fade using `var(--motion-overlay-enter)` (`var(--motion-ease)`).
- **Responsive behavior:** Fluid width constrained by viewport padding; `Modal.Body` scrolls vertically when content exceeds viewport height.

### 3.5 Technical Specifications
```ts
export type ModalSize = "sm" | "md" | "lg";

export interface ModalProps extends Omit<HTMLAttributes<HTMLDivElement>, "title"> {
  open: boolean;
  onClose: () => void;
  size?: ModalSize; // default: "sm"
  ariaLabel?: string;
  ariaLabelledBy?: string;
  closeOnBackdropClick?: boolean; // default: true
  closeOnEscape?: boolean; // default: true
  children: ReactNode;
}

export interface ModalSectionProps extends HTMLAttributes<HTMLDivElement> {}
```
- **Events/callbacks:** `onClose()`.
- **Dependencies:** `react-dom` (`createPortal`), `src/components/shared/useFocusTrap.ts`, `src/tokens/components.css` (`--modal-*`).

---

## 4. Divider

### 4.1 Component Overview
- **Purpose & use cases:** Structural hairline separator with optional centered label between sections, menu groups, or toolbar items.
- **When to use vs. when not to use:** Replace raw `<hr />` tags with `Divider`.
- **Accessibility requirements:** Uses `role="separator"` and `aria-orientation={orientation}`.

### 4.2 Visual Design
- **Dimensions & spacing (`--divider-*`):** `1px` line thickness (`--border-width-thin`); horizontal `width: 100%`, vertical stretches to flex/grid container height.
- **Color variants:** `subtle` (`--divider-subtle`), `default` (`--divider-default`), `strong` (`--divider-strong`); label `--divider-label-fg`.
- **Typography:** Optional label `.text-style-overline` / `.text-style-caption`.
- **Iconography:** None.

### 4.3 States and Variants
- **Default / Interactive / Error / Loading / Disabled:** Static presentational separator (`orientation`, `tone`, optional `label`).

### 4.4 Interaction Patterns
- Non-interactive; zero animation.

### 4.5 Technical Specifications
```ts
export type DividerOrientation = "horizontal" | "vertical";
export type DividerTone = "subtle" | "default" | "strong";

export interface DividerProps extends HTMLAttributes<HTMLDivElement> {
  orientation?: DividerOrientation; // default: "horizontal"
  tone?: DividerTone; // default: "default"
  label?: string;
}
```
- **Events/callbacks:** None.
- **Dependencies:** `src/tokens/components.css` (`--divider-*`).

---

## 5. EmptyState

### 5.1 Component Overview
- **Purpose & use cases:** Standardized empty view shown when a table, list, or search returns zero records, guiding users toward the next action.
- **When to use vs. when not to use:** Always use inside zero-data collections instead of ad-hoc `<p>No results</p>` markup.
- **Accessibility requirements:** Semantic heading for `title`; decorative icon is `aria-hidden="true"`.

### 5.2 Visual Design
- **Dimensions & spacing (`--empty-state-*`):** Vertical padding `sm` (`var(--empty-state-padding-sm)`, `24px`), `md` (`var(--empty-state-padding-md)`, `48px`, default).
- **Color variants:** Icon chip `--empty-state-icon-bg` / `-fg`; title `--empty-state-title-fg`; description `--empty-state-desc-fg`.
- **Typography:** Title `.text-style-heading-4`; description `.text-style-body-2` (max width readable prose).
- **Iconography:** Optional `icon` node centered inside rounded chip.

### 5.3 States and Variants
- **Default:** Icon + title + optional description + optional `action` button.
- **Interactive / Loading / Error / Disabled:** Delegated to `action` control.

### 5.4 Interaction Patterns
- Static container; `action` handles click/keyboard events. Centered flex column scales smoothly across mobile and desktop.

### 5.5 Technical Specifications
```ts
export type EmptyStateSize = "sm" | "md";

export interface EmptyStateProps extends HTMLAttributes<HTMLDivElement> {
  icon?: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
  size?: EmptyStateSize; // default: "md"
}
```
- **Events/callbacks:** None (handled by `action`).
- **Dependencies:** `src/tokens/components.css` (`--empty-state-*`).

---

## 6. Tooltip

### 6.1 Component Overview
- **Purpose & use cases:** Non-interactive informational hint revealed on hover/focus of a trigger element.
- **When to use vs. when not to use:**
  - **Use `Tooltip`** for short clarifying text or icon button labels.
  - **Do not use `Tooltip`** for clickable links, buttons, or forms (`Popover`).
- **Accessibility requirements:** Associates content via `role="tooltip"` and opens on keyboard focus as well as pointer hover; `Escape` dismisses.

### 6.2 Visual Design
- **Dimensions & spacing (`--tooltip-*`):** Max width `var(--tooltip-max-width)` (`220px`); radius `var(--tooltip-radius)` (`8px`); shadow `var(--tooltip-shadow)`; z-index `var(--tooltip-z)`.
- **Color variants:** `dark` (default: `--tooltip-dark-bg`, `--tooltip-dark-fg`), `light` (`--tooltip-light-bg`, `--tooltip-light-fg`, `--tooltip-light-border`).
- **Typography:** `.text-style-caption` (`12px` / `16px`).
- **Iconography:** None.

### 6.3 States and Variants
- **Default:** Hidden until hover/focus or controlled `open={true}`.
- **Interactive / Error / Loading / Disabled:** Non-interactive floating layer.

### 6.4 Interaction Patterns
- **User interactions:** Hover or focus trigger to show; blur/leave/`Escape` to hide.
- **Animation & transitions:** Opacity + subtle translate over `var(--motion-indicator-in)` / `var(--motion-ease)`.
- **Responsive behavior:** `placement="top" | "bottom"` keeps tooltip clear of surrounding controls.

### 6.5 Technical Specifications
```ts
export type TooltipPlacement = "top" | "bottom";
export type TooltipVariant = "dark" | "light";

export interface TooltipProps {
  content: ReactNode;
  open?: boolean;
  placement?: TooltipPlacement; // default: "top"
  variant?: TooltipVariant; // default: "dark"
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
}
```
- **Events/callbacks:** None.
- **Dependencies:** `src/tokens/components.css` (`--tooltip-*`).

---

## 7. Toast

### 7.1 Component Overview
- **Purpose & use cases:** Ephemeral floating notifications triggered imperatively via `toast.success(...)`, `toast.error(...)`, `toast.warning(...)`, `toast.info(...)`, and `toast.loading(...)` through `<Toaster />` (powered by `sonner`).
- **When to use vs. when not to use:**
  - **Use `Toast`** for brief action confirmations/feedback.
  - **Do not use `Toast`** for persistent errors requiring action (`Alert`).
- **Accessibility requirements:** Uses `sonner` live region announcements (`role="status"` / `role="alert"`). Action/close buttons are keyboard-focusable.

### 7.2 Visual Design
- **Dimensions & spacing (`--toast-*`):** Radius `var(--toast-radius)` (`12px`); shadow `var(--toast-shadow)`; icon size `var(--toast-icon-size)` (`20px`); default duration `var(--toast-duration)` (`5000ms`).
- **Color variants:** Surface `--toast-bg`, border `--toast-border`; fg `--toast-fg-primary/secondary/tertiary`; status accent bars `--toast-bar-default/success/error/warning/info`; icon colors `--toast-icon-success/danger/warning/info/loading`; action hover `--toast-action-bg-hover` / `-border-hover`.
- **Typography:** Title `.text-style-label-2`; description `.text-style-caption`.
- **Iconography:** Semantic status icons (`CheckCircle2`, `AlertCircle`, `AlertTriangle`, `Info`, loading spinner).

### 7.3 States and Variants
- **Default / Success / Error / Warning / Info / Loading:** Controlled via `sonner` imperative API.
- **Interactive:** Action button hover/focus; swipe/dismiss button.

### 7.4 Interaction Patterns
- **User interactions:** Auto-dismiss after `5000ms` (except `loading`), pause on hover, dismiss via close button or swipe.
- **Animation & transitions:** `sonner` slide/stack transitions respecting `prefers-reduced-motion`.
- **Responsive behavior:** Positioned cleanly within viewport margins on desktop and mobile.

### 7.5 Technical Specifications
```ts
import type { ToasterProps } from "sonner";
export type AppToasterProps = ToasterProps;
```
- **Events/callbacks:** Handled per-toast via `sonner` options (`action.onClick`, `onDismiss`, `onAutoClose`).
- **Dependencies:** `sonner`, `src/tokens/components.css` (`--toast-*`).
