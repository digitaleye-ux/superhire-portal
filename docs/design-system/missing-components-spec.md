# Bolt Design System — Missing & Undocumented Component Specifications

Developer-ready handoff specifications for the **8 missing shared components** identified in the design system audit (`Alert`, `Skeleton`, `Spinner`, `Breadcrumb`, `Pagination`, `Popover`, `ProgressBar`, `ConfirmDialog`) plus the **1 undocumented existing shared component** (`RollingNumber`).

All specs follow Bolt's 3-tier token architecture ([`src/tokens/tokens.css`](../../src/tokens/tokens.css)):
- **Never** use raw hex/rgba values, `--primitive-*` outside `global.css`, `transition: all`, CSS fallbacks, or off-scale font sizes.
- **Always** import icons from `@/components/shared/Icon`.
- **Always** verify implementations with `npm run verify:ds && npm run build`.

---

## Index

1. [Alert](#1-alert) *(Missing — inline status & callout feedback)*
2. [Skeleton](#2-skeleton) *(Missing — standalone loading placeholder)*
3. [Spinner](#3-spinner) *(Missing — standalone loading indicator)*
4. [Breadcrumb](#4-breadcrumb) *(Missing — hierarchical navigation trail)*
5. [Pagination](#5-pagination) *(Missing — table/list paging control)*
6. [Popover](#6-popover) *(Missing — anchored rich interactive overlay)*
7. [ProgressBar](#7-progressbar) *(Missing — linear completion indicator)*
8. [ConfirmDialog](#8-confirmdialog) *(Missing — confirmation preset built on `Modal`)*
9. [RollingNumber](#9-rollingnumber) *(Existing in `src/components/shared/RollingNumber` — missing doc spec)*

---

## 1. Alert

### 1.1 Component Overview
- **Purpose & use cases:** Inline, persistent contextual feedback banner inside forms, cards, drawers, or page headers (e.g., KYC pending review, plan limit warning, form submission error, informational payout notice).
- **When to use vs. when not to use:**
  - **Use `Alert`** when feedback must remain visible in document flow until resolved or dismissed.
  - **Do not use `Alert`** for transient action confirmations — use `Toast` instead.
  - **Do not use `Alert`** for compact inline statuses in tables/cards — use `Badge` instead.
- **Accessibility requirements:**
  - Use `role="alert"` (`aria-live="assertive"`) for `danger` and `warning` variants when dynamically inserted.
  - Use `role="status"` (`aria-live="polite"`) for `info`, `success`, and `neutral` variants.
  - Dismiss button must have `aria-label="Dismiss alert"` (customizable via prop).
  - Decorative leading icon must be `aria-hidden="true"`.
  - All foreground/background pairs must meet **WCAG 2.1 AA (≥ 4.5:1)**.

### 1.2 Visual Design
- **Dimensions & spacing:**
  - Container padding: `var(--space-3) var(--space-4)` (`12px` × `16px`); compact size: `var(--space-2) var(--space-3)`.
  - Gap between icon, content, and actions/dismiss: `var(--space-3)`.
  - Gap between title and description: `var(--space-1)`.
  - Corner radius: `var(--radius-md)`; border width: `var(--border-width-thin)`.
- **Color variants (new `--alert-*` Tier 3 tokens):**
  - `neutral`: bg `--color-bg-subtle`, border `--color-border-default`, fg `--color-fg-primary`, icon `--color-fg-tertiary`.
  - `info`: bg `--color-bg-info-subtle`, border `--color-border-info-subtle`, fg `--color-fg-info`, icon `--color-fg-info`.
  - `success`: bg `--color-bg-success-subtle`, border `--color-border-success-subtle`, fg `--color-fg-success`, icon `--color-fg-success`.
  - `warning`: bg `--color-bg-warning-subtle`, border `--color-border-warning-subtle`, fg `--color-fg-warning`, icon `--color-fg-warning`.
  - `danger`: bg `--color-bg-danger-subtle`, border `--color-border-danger-subtle`, fg `--color-fg-danger-hover`, icon `--color-fg-danger-hover` (**5.91:1** AA).
  - Hover/Active (dismiss button only): `--color-bg-hover` / `--color-bg-muted`.
  - Disabled (action slot): inherits disabled states of `Button` / `LinkButton`.
- **Typography:** Title `.text-style-label-2`; Description `.text-style-body-2` (or `.text-style-caption` in `compact` mode).
- **Iconography:** Default leading icon (`size="sm"`, `16px`): `InfoIcon` (`info`/`neutral`), `CheckCircle2Icon` (`success`), `AlertTriangleIcon` (`warning`), `AlertCircleIcon` (`danger`). Dismiss icon: `XIcon` (`size="sm"`).

### 1.3 States and Variants
- **Default:** Visible in flow with leading icon, title, optional description, optional `action` slot, optional dismiss button.
- **Interactive:** Dismiss `IconButton` and `action` controls define `default`, `:hover`, `:active`, and `:focus-visible` (`var(--focus-ring-width) solid var(--focus-ring-color)`).
- **Error:** `variant="danger"` renders inline error guidance; never shake or auto-dismiss.
- **Loading:** Optional `action` button uses `Button`'s `loading` prop.
- **Disabled:** Not applicable to the alert surface itself; pass `disabled` to any nested action control.

### 1.4 Interaction Patterns
- **User interactions:** Clicking dismiss invokes `onDismiss`; keyboard users activate dismiss or action via `Enter` / `Space`.
- **Animation & transitions:** Enter/exit uses `opacity` and `transform` (`var(--motion-overlay-enter)` / `var(--motion-overlay-exit)` with `var(--motion-ease)`). Respect `prefers-reduced-motion: reduce` (instant fade or zero transform).
- **Responsive behavior:** Action slot sits inline at the right on desktop; wraps below description on narrow containers (`< 480px`).

### 1.5 Technical Specifications
```ts
export type AlertVariant = "neutral" | "info" | "success" | "warning" | "danger";
export type AlertSize = "sm" | "md";

export interface AlertProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  variant?: AlertVariant; // default: "info"
  size?: AlertSize; // default: "md"
  title?: React.ReactNode;
  description?: React.ReactNode;
  icon?: React.ReactNode | false;
  action?: React.ReactNode;
  dismissible?: boolean;
  dismissLabel?: string; // default: "Dismiss alert"
  onDismiss?: () => void;
}
```
- **Events/callbacks:** `onDismiss?: () => void`.
- **Dependencies:** `@/components/shared/Icon`, `@/components/shared/IconButton`, `src/tokens/components.css` (`--alert-*`).

---

## 2. Skeleton

### 2.1 Component Overview
- **Purpose & use cases:** Low-motion shimmer placeholder mirroring the geometry of content while data loads (replaces duplicated inline skeletons in `KpiCard`, `Table`, and dashboards).
- **When to use vs. when not to use:**
  - **Use `Skeleton`** for initial page/card/table loads where the final layout shape is known.
  - **Do not use `Skeleton`** for short button actions or indeterminate modal submits — use `Spinner` or `Button loading`.
- **Accessibility requirements:**
  - Individual skeleton shapes carry `aria-hidden="true"`.
  - Wrap skeleton groups in a container with `aria-busy="true"` and an optional visually hidden status message (`role="status"`).

### 2.2 Visual Design
- **Dimensions & spacing:**
  - `variant="text"`: height `var(--space-4)` (matches `body-2` cap height), width `100%` (last line in multi-line group defaults to `65%`).
  - `variant="rect"`: consumer-provided `width` / `height` (defaults `100%` × `var(--space-12)`).
  - `variant="circle"`: square `width === height` (e.g., `--avatar-size-sm/md/lg`), radius `var(--radius-full)`.
  - Corner radius: `text` → `var(--radius-sm)`; `rect` → `var(--radius-md)`; `circle` → `var(--radius-full)`.
- **Color variants (new `--skeleton-*` tokens):**
  - Base fill: `--color-bg-muted`.
  - Shimmer highlight: linear gradient blending `--color-bg-muted` and `--color-bg-strong`.
  - Hover/active/disabled: N/A (non-interactive).
- **Typography:** N/A (no visible text).
- **Iconography:** N/A.

### 2.3 States and Variants
- **Default / Loading:** Animated subtle pulse/shimmer loop.
- **Interactive / Error / Disabled:** N/A. When loading finishes or errors, unmount `Skeleton` and render actual content or `EmptyState` / `Alert`.

### 2.4 Interaction Patterns
- **User interactions:** `pointer-events: none; user-select: none;`.
- **Animation & transitions:** Pulse/shimmer using `var(--duration-pulse)` and `var(--easing-standard)`. Under `@media (prefers-reduced-motion: reduce)`, disable animation and render a static `--color-bg-muted` fill.
- **Responsive behavior:** Fluid `width: 100%` by default so placeholders match responsive parent grids with zero CLS.

### 2.5 Technical Specifications
```ts
export type SkeletonVariant = "text" | "rect" | "circle";

export interface SkeletonProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: SkeletonVariant; // default: "text"
  width?: number | string;
  height?: number | string;
  lines?: number; // only when variant="text", default: 1
  animated?: boolean; // default: true
}
```
- **Events/callbacks:** None.
- **Dependencies:** `src/tokens/components.css` (`--skeleton-*`).

---

## 3. Spinner

### 3.1 Component Overview
- **Purpose & use cases:** Standalone circular indeterminate loading indicator for inline buttons, drawer content transitions, table refreshes, and async search states.
- **When to use vs. when not to use:**
  - **Use `Spinner`** for compact, indeterminate waits (< 5s) where layout shape is not yet known.
  - **Do not use `Spinner`** for full-page initial loads with known structure — use `Skeleton`.
  - **Do not use `Spinner`** when completion percentage is known — use `ProgressBar`.
- **Accessibility requirements:**
  - Renders `role="status"` and `aria-label={label}` (default `"Loading"`).
  - If placed inside an element that already has visible loading text (e.g., `"Saving..."`), pass `decorative` so `aria-hidden="true"` prevents duplicate announcements.

### 3.2 Visual Design
- **Dimensions & spacing:** Sizes map directly to icon tokens: `xs` (`--size-icon-xs`, `12px`), `sm` (`--size-icon-sm`, `16px`), `md` (`--size-icon-md`, `20px`, default), `lg` (`--size-icon-lg`, `24px`).
- **Color variants (new `--spinner-*` tokens):**
  - `brand` (default): arc `--color-fg-brand`, track `--color-border-default`.
  - `neutral`: arc `--color-fg-tertiary`, track `--color-border-default`.
  - `inverse`: arc `--color-fg-inverse`, track `--color-fg-on-brand-muted`.
  - `current`: arc `currentColor`, track translucent neutral border (ideal inside buttons).
- **Typography:** None (optional adjacent label uses `.text-style-body-2` or `.text-style-caption`).
- **Iconography:** CSS border/SVG ring; stroke width `var(--border-width-thick)` (`2px`).

### 3.3 States and Variants
- **Default / Loading:** Continuously rotating ring.
- **Interactive / Error / Disabled:** N/A (non-interactive).

### 3.4 Interaction Patterns
- **User interactions:** Non-interactive (`pointer-events: none`).
- **Animation & transitions:** Smooth rotation (`var(--duration-spin)` `var(--easing-linear) infinite`). Under `prefers-reduced-motion: reduce`, slow/stop rotation and gently pulse opacity.
- **Responsive behavior:** Inline-flex, scales strictly by `size` prop without distorting container alignment.

### 3.5 Technical Specifications
```ts
export type SpinnerSize = "xs" | "sm" | "md" | "lg";
export type SpinnerVariant = "brand" | "neutral" | "inverse" | "current";

export interface SpinnerProps extends React.HTMLAttributes<HTMLSpanElement> {
  size?: SpinnerSize; // default: "md"
  variant?: SpinnerVariant; // default: "brand"
  label?: string; // default: "Loading"
  decorative?: boolean; // default: false
}
```
- **Events/callbacks:** None.
- **Dependencies:** `src/tokens/components.css` (`--spinner-*`).

---

## 4. Breadcrumb

### 4.1 Component Overview
- **Purpose & use cases:** Secondary horizontal navigation trail showing hierarchy and allowing users to jump back to parent views (e.g., `Jobs / Senior Frontend Engineer / Candidates`).
- **When to use vs. when not to use:**
  - **Use `Breadcrumb`** for views nested ≥ 2 levels deep inside the portal.
  - **Do not use `Breadcrumb`** for primary app navigation (`SideNavbar`) or sibling view switching (`Tab`, `PillNav`, `SegmentedControl`).
- **Accessibility requirements:**
  - Wrapped in `<nav aria-label="Breadcrumb">` containing an `<ol>` list.
  - Last (current) item renders non-link text with `aria-current="page"`.
  - Separator icons carry `aria-hidden="true"`.

### 4.2 Visual Design
- **Dimensions & spacing:**
  - Gap between items and separators: `var(--space-1-5)` (`6px`).
  - Vertical alignment: `center`.
  - Item padding: `var(--space-0-5) var(--space-1)` for comfortable click/focus targets.
- **Color variants (new `--breadcrumb-*` tokens):**
  - Default link: `--color-fg-tertiary`.
  - Hover link: `--color-fg-primary`.
  - Active press: `--color-fg-link`.
  - Current page item: `--color-fg-primary` (medium weight).
  - Separator: `--color-border-strong` / `--color-fg-placeholder`.
  - Disabled item: `--color-fg-disabled`.
- **Typography:** `.text-style-label-3` (`12px` / `16px`) for dense headers, or `.text-style-body-2` (`14px`) for standalone page headers.
- **Iconography:** Default separator `ChevronRightIcon` (`size="xs"`, `12px`); optional leading home/section icon (`size="xs"`).

### 4.3 States and Variants
- **Default:** Parent links muted, current page primary, separated by chevrons.
- **Interactive:** Links define `hover` (underline + primary color), `active`, and `:focus-visible` (`var(--focus-ring-width) solid var(--focus-ring-color)`).
- **Error / Loading:** If parent label is loading, substitute inline `Skeleton` (`width="80px"`).
- **Disabled:** Non-clickable muted text (`aria-disabled="true"`).

### 4.4 Interaction Patterns
- **User interactions:** Clicking or pressing `Enter` navigates via `href` or `onClick`.
- **Animation & transitions:** Color transition `var(--motion-hover-in)` / `var(--motion-hover-out)` with `var(--motion-ease)`.
- **Responsive behavior:** Long labels truncate cleanly with `max-width` + `text-overflow: ellipsis`. On narrow viewports (`< 640px`), optionally collapse middle items behind an ellipsis menu (`maxItems`).

### 4.5 Technical Specifications
```ts
export interface BreadcrumbItem {
  id: string;
  label: React.ReactNode;
  href?: string;
  onClick?: (event: React.MouseEvent<HTMLElement>) => void;
  disabled?: boolean;
  icon?: React.ReactNode;
}

export interface BreadcrumbProps extends React.HTMLAttributes<HTMLElement> {
  items: BreadcrumbItem[];
  separator?: React.ReactNode;
  maxItems?: number; // collapses middle items when exceeded
  ariaLabel?: string; // default: "Breadcrumb"
}
```
- **Events/callbacks:** Per-item `onClick` handler.
- **Dependencies:** `@/components/shared/Icon`, `src/tokens/components.css` (`--breadcrumb-*`).

---

## 5. Pagination

### 5.1 Component Overview
- **Purpose & use cases:** Standardized page navigation bar beneath `Table` or card grids, displaying current range, page buttons, and optional page-size selector.
- **When to use vs. when not to use:**
  - **Use `Pagination`** for large datasets (> 20 rows) split across discrete pages.
  - **Do not use `Pagination`** for small lists that fit cleanly in a single viewport.
- **Accessibility requirements:**
  - Root `<nav aria-label="Pagination">`.
  - Current page button sets `aria-current="page"`.
  - Previous/Next buttons have clear `aria-label`s (`"Previous page"`, `"Next page"`).
  - Disabled boundary buttons use native `disabled`.
  - Summary text (e.g., `1–20 of 148`) uses `tabular-nums` and optional `aria-live="polite"`.

### 5.2 Visual Design
- **Dimensions & spacing:**
  - Control height: `var(--size-control-sm)` (`32px`, default) or `var(--size-control-xs)` (`28px`, compact).
  - Button min-width equals height (square for numeric pages).
  - Gap between page buttons: `var(--space-1)`.
  - Container padding-top: `var(--space-4)`, optional top border `var(--border-width-thin) solid var(--color-border-default)`.
- **Color variants (new `--pagination-*` tokens):**
  - Default button: bg transparent, fg `--color-fg-secondary`.
  - Hover: bg `--color-bg-muted`, fg `--color-fg-primary`.
  - Active/current page: bg `--color-bg-brand-subtle`, fg `--color-fg-link`, border `--color-border-brand-subtle`.
  - Disabled: fg `--color-fg-disabled`, bg transparent.
- **Typography:** Summary `.text-style-caption`; page buttons `.text-style-label-2` with `tabular-nums`.
- **Iconography:** `ChevronLeftIcon` / `ChevronRightIcon` (`size="sm"`).

### 5.3 States and Variants
- **Default:** Page buttons with ellipsis truncation for > 7 pages (`1 … 4 5 6 … 20`).
- **Interactive:** `hover`, `active`, `:focus-visible` ring (`var(--focus-ring-color)`).
- **Error:** N/A.
- **Loading:** Optional `disabled` state while next page fetches.
- **Disabled:** Previous disabled on page `1`; Next disabled on `totalPages`; entire bar disabled if `disabled={true}`.

### 5.4 Interaction Patterns
- **User interactions:** Clicking a page button or pressing `Enter`/`Space` fires `onPageChange(nextPage)`. Page-size `Dropdown` fires `onPageSizeChange(nextSize)`.
- **Animation & transitions:** Background/color transition `var(--motion-hover-in) var(--motion-ease)`.
- **Responsive behavior:** On mobile (`< 640px`), hide numbered page buttons and render compact `Prev | Page X of Y | Next` layout.

### 5.5 Technical Specifications
```ts
export interface PaginationProps extends React.HTMLAttributes<HTMLElement> {
  page: number; // 1-indexed
  pageSize: number;
  totalItems: number;
  pageSizeOptions?: number[];
  siblingCount?: number; // default: 1
  compact?: boolean; // default: false
  disabled?: boolean;
  onPageChange: (page: number) => void;
  onPageSizeChange?: (pageSize: number) => void;
}
```
- **Events/callbacks:** `onPageChange(page)`, `onPageSizeChange(pageSize)`.
- **Dependencies:** `@/components/shared/Icon`, `@/components/shared/Dropdown`, `src/tokens/components.css` (`--pagination-*`).

---

## 6. Popover

### 6.1 Component Overview
- **Purpose & use cases:** Non-modal anchored floating surface containing interactive controls (e.g., quick filters, date pickers, inline edit forms, column visibility toggles, rich previews).
- **When to use vs. when not to use:**
  - **Use `Popover`** for anchored, interactive content tied to a trigger button.
  - **Do not use `Popover`** for non-interactive hover labels — use `Tooltip`.
  - **Do not use `Popover`** for simple lists of commands — use `ActionMenu`.
  - **Do not use `Popover`** for blocking tasks — use `Modal` or `Drawer.Overlay`.
- **Accessibility requirements:**
  - Trigger carries `aria-haspopup="dialog"` (or `"true"`), `aria-expanded={open}`, and `aria-controls={popoverId}`.
  - Panel renders via `createPortal(..., document.body)` with `role="dialog"` and `aria-label` or `aria-labelledby`.
  - Pressing `Escape` closes the popover and returns focus to the trigger.
  - Clicking outside dismisses the popover cleanly.

### 6.2 Visual Design
- **Dimensions & spacing:**
  - Width: auto up to `var(--layout-popover-width)` (`400px`); max height `var(--layout-popover-max-height)` (`440px`) with internal scroll.
  - Padding: `var(--space-4)` (or `0` when using custom header/body/footer slots).
  - Offset from trigger: `var(--space-2)`.
  - Corner radius: `var(--radius-lg)`; border `var(--border-width-thin) solid var(--color-border-strong)`; shadow `var(--shadow-md)`; z-index `var(--z-popover)`.
- **Color variants (new `--popover-*` tokens):**
  - Surface: `--color-bg-surface`, fg `--color-fg-primary`.
  - Border: `--color-border-strong`.
- **Typography:** Inherits `.text-style-body-2` for body content and `.text-style-label-2` for section headings.
- **Iconography:** Optional close `IconButton` with `XIcon` (`size="sm"`).

### 6.3 States and Variants
- **Default:** Closed (unmounted or hidden from DOM/accessibility tree).
- **Open / Interactive:** Positioned relative to trigger; focus enters first focusable element inside when opened via keyboard.
- **Error / Loading:** Consumer supplies `Alert` / `Spinner` inside body slot as needed.
- **Disabled:** If trigger is disabled, popover will not open.

### 6.4 Interaction Patterns
- **User interactions:** Click trigger to toggle; `Escape` or outside click closes.
- **Animation & transitions:** Enter `opacity` + `translateY(var(--motion-distance-enter))` + `scale(var(--motion-scale-medium))` over `var(--motion-overlay-enter)`; exit `var(--motion-overlay-exit)` with `var(--motion-ease)`. Zero transform under `prefers-reduced-motion`.
- **Responsive behavior:** Flip placement (`top`/`bottom`, `start`/`end`) when near viewport edges so the panel never overflows `100vw` / `100dvh`.

### 6.5 Technical Specifications
```ts
export type PopoverPlacement = "bottom-start" | "bottom-end" | "top-start" | "top-end";

export interface PopoverProps {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  trigger: React.ReactElement;
  placement?: PopoverPlacement; // default: "bottom-start"
  ariaLabel?: string;
  closeOnEscape?: boolean; // default: true
  closeOnOutsideClick?: boolean; // default: true
  className?: string;
  children: React.ReactNode;
}
```
- **Events/callbacks:** `onOpenChange(open: boolean)`.
- **Dependencies:** `react-dom` (`createPortal`), `src/components/shared/useFocusTrap.ts` (optional trap/restore), `src/tokens/components.css` (`--popover-*`).

---

## 7. ProgressBar

### 7.1 Component Overview
- **Purpose & use cases:** Linear horizontal bar communicating completion percentage (e.g., profile/KYC completion, upload progress, plan quota usage, batch submission progress).
- **When to use vs. when not to use:**
  - **Use `ProgressBar`** when a numeric value between `min` and `max` (or indeterminate linear bar inside narrow headers) is available.
  - **Do not use `ProgressBar`** for inline button spinners — use `Spinner`.
  - **Do not use `ProgressBar`** for multi-stage recruitment funnels — use `PipelineFunnel`.
- **Accessibility requirements:**
  - Renders `role="progressbar"` with `aria-valuemin`, `aria-valuemax`, `aria-valuenow` (omitted when indeterminate), and `aria-label` or `aria-labelledby`.
  - Optional value readout uses `tabular-nums`.

### 7.2 Visual Design
- **Dimensions & spacing:**
  - Track height: `sm` (`var(--space-1)`, `4px`), `md` (`var(--space-2)`, `8px`, default), `lg` (`var(--space-3)`, `12px`).
  - Corner radius: `var(--radius-full)`.
  - Label/value row gap above track: `var(--space-1-5)`.
- **Color variants (new `--progress-*` tokens):**
  - Track bg: `--color-bg-muted`.
  - Fill `brand` (default): `--color-bg-brand`.
  - Fill `success`: `--color-bg-success`.
  - Fill `warning`: `--color-bg-warning`.
  - Fill `danger`: `--color-bg-danger`.
  - Fill `info`: `--color-bg-info`.
- **Typography:** Label `.text-style-label-3`; numeric percentage `.text-style-label-3` with `tabular-nums` in `--color-fg-secondary`.
- **Iconography:** None.

### 7.3 States and Variants
- **Default:** Determinate fill width scaled cleanly from `0%` to `100%` (clamped).
- **Loading (indeterminate):** Animated sliding segment when `indeterminate={true}`.
- **Error:** `variant="danger"` communicates threshold exceeded or failed quota/upload.
- **Disabled:** Reduced opacity (`--color-fg-disabled` label, `--color-border-strong` fill).

### 7.4 Interaction Patterns
- **User interactions:** Non-interactive display component.
- **Animation & transitions:** Smooth fill width/transform (`var(--motion-slide) var(--motion-ease)`). Under `prefers-reduced-motion: reduce`, remove indeterminate slide and snap width instantly.
- **Responsive behavior:** Track fills `100%` of parent container width.

### 7.5 Technical Specifications
```ts
export type ProgressBarVariant = "brand" | "success" | "warning" | "danger" | "info";
export type ProgressBarSize = "sm" | "md" | "lg";

export interface ProgressBarProps extends React.HTMLAttributes<HTMLDivElement> {
  value?: number; // clamped to [min, max]
  min?: number; // default: 0
  max?: number; // default: 100
  variant?: ProgressBarVariant; // default: "brand"
  size?: ProgressBarSize; // default: "md"
  label?: React.ReactNode;
  showValue?: boolean; // default: false
  indeterminate?: boolean; // default: false
  disabled?: boolean;
}
```
- **Events/callbacks:** None.
- **Dependencies:** `src/tokens/components.css` (`--progress-*`).

---

## 8. ConfirmDialog

### 8.1 Component Overview
- **Purpose & use cases:** Standardized confirmation preset built on top of `Modal` for destructive or irreversible actions (e.g., removing a team member, closing a job, discarding unsaved changes, cancelling a subscription).
- **When to use vs. when not to use:**
  - **Use `ConfirmDialog`** whenever an action requires explicit user confirmation before executing.
  - **Do not use `ConfirmDialog`** for complex multi-field forms — use `Modal` or `Drawer.Overlay`.
  - **Do not use `ConfirmDialog`** for non-critical undoable actions — prefer immediate execution + `Toast` with Undo.
- **Accessibility requirements:**
  - Inherits `Modal` semantics: `role="dialog"`, `aria-modal="true"`, focus trap, focus restoration, `Escape` dismissal, and `createPortal`.
  - Connects title via `aria-labelledby` and description via `aria-describedby`.
  - For destructive confirmations, consider initially focusing the **Cancel** button to prevent accidental `Enter` confirmation.

### 8.2 Visual Design
- **Dimensions & spacing:** Uses `Modal` `size="sm"` (`var(--modal-max-width-sm)` = `420px`). Footer right-aligned button pair with gap `var(--space-2)`.
- **Color variants:**
  - `variant="default"`: confirm button uses `Button variant="primary"`.
  - `variant="danger"`: confirm button uses `Button variant="danger"`; optional subtle danger icon chip (`--color-bg-danger-subtle` + `--color-fg-danger-hover`).
  - Cancel button always uses `Button variant="secondary"`.
- **Typography:** Title `.text-style-heading-4` (`--color-fg-primary`); Description `.text-style-body-2` (`--color-fg-secondary`).
- **Iconography:** Optional `AlertTriangleIcon` (`size="md"`) for `danger` variant.

### 8.3 States and Variants
- **Default:** Open with title, consequence description, Cancel + Confirm actions.
- **Interactive:** Inherits `Button` hover/active/focus-visible states.
- **Loading:** Setting `loading={true}` shows spinner on Confirm button, disables Cancel, and blocks backdrop/`Escape` dismissal while the async mutation runs.
- **Error:** Consumer can render inline `Alert variant="danger"` inside optional `children` slot.
- **Disabled:** `confirmDisabled` disables only the primary confirm button (e.g., while typing a confirmation name).

### 8.4 Interaction Patterns
- **User interactions:** Confirm executes `onConfirm`; Cancel / `Escape` / backdrop executes `onCancel` (unless `loading` is true).
- **Animation & transitions:** Inherits `Modal` enter/exit transitions and `prefers-reduced-motion` behavior.
- **Responsive behavior:** Uses `Modal`'s responsive viewport margins; buttons stack full-width on narrow screens (`< 420px`) if needed.

### 8.5 Technical Specifications
```ts
export type ConfirmDialogVariant = "default" | "danger";

export interface ConfirmDialogProps {
  open: boolean;
  title: React.ReactNode;
  description: React.ReactNode;
  variant?: ConfirmDialogVariant; // default: "default"
  confirmLabel?: string; // default: "Confirm"
  cancelLabel?: string; // default: "Cancel"
  loading?: boolean;
  confirmDisabled?: boolean;
  children?: React.ReactNode; // optional extra content (e.g. inline Alert or typed confirm Input)
  onConfirm: () => void | Promise<void>;
  onCancel: () => void;
}
```
- **Events/callbacks:** `onConfirm()`, `onCancel()`.
- **Dependencies:** `@/components/shared/Modal`, `@/components/shared/Button`, `@/components/shared/Icon`.

---

## 9. RollingNumber *(Existing — Undocumented Spec)*

*Source: [`src/components/shared/RollingNumber/RollingNumber.tsx`](../../src/components/shared/RollingNumber/RollingNumber.tsx)*

### 9.1 Component Overview
- **Purpose & use cases:** Animated odometer-style digit transition for KPI metrics, earnings totals, and counters where numeric deltas benefit from directional motion (up/down).
- **When to use vs. when not to use:**
  - **Use `RollingNumber`** for headline KPI figures inside `KpiCard` or earnings summaries.
  - **Do not use `RollingNumber`** inside dense table cells, form inputs, or rapidly ticking timers.
- **Accessibility requirements:**
  - Root `<span>` sets `aria-label={nextText}` so screen readers read the full formatted value once.
  - Individual animated character/digit slots carry `aria-hidden="true"`.

### 9.2 Visual Design
- **Dimensions & spacing:** Inline span; inherits parent typography and width via `tabular-nums`.
- **Color variants:** Inherits parent `color`.
- **Typography:** Inherits parent font-size, line-height, weight, and `font-variant-numeric: tabular-nums`.
- **Iconography:** None.

### 9.3 States and Variants
- **Default:** Displays static formatted `value` (or rolls from zero-mask on mount when `rollOnMount={true}`).
- **Transitioning / Interactive:** Automatically computes roll direction (`dir = 1` increasing, `-1` decreasing) and animates only changed digit slots with per-digit stagger (`--rolling-i`, capped at 10).
- **Error / Loading / Disabled:** N/A (render `Skeleton` while loading upstream data).

### 9.4 Interaction Patterns
- **User interactions:** Non-interactive display component.
- **Animation & transitions:** Consumes `--rolling-number-duration` (`560ms`), `--rolling-number-distance` (`0.72em`), `--rolling-number-blur` (`0.015em`), `--rolling-number-ease`, and `--rolling-number-stagger` (`40ms`). Respects `prefers-reduced-motion: reduce` (distance and blur collapse to `0` in `global.css`).
- **Responsive behavior:** Inline layout; never introduces horizontal reflow thanks to `tabular-nums`.

### 9.5 Technical Specifications
```ts
export interface RollingNumberProps {
  value: string | number;
  rollOnMount?: boolean; // default: true
  className?: string;
}
```
- **Events/callbacks:** None.
- **Dependencies:** `src/tokens/components.css` (`--rolling-number-*`).
