# Data, Status & Icons — Component Specifications

Developer-handoff specifications for `Badge`, `Tag`, `Avatar`, `Table`, `KpiCard`, `Milestone`, `PipelineFunnel`, `DonutChart`, `BarChart`, and `Icon` (see [`missing-components-spec.md`](../missing-components-spec.md#9-rollingnumber) for `RollingNumber`). All tokens map to [`src/tokens/components.css`](../../../src/tokens/components.css).

---

## 1. Badge

### 1.1 Component Overview
- **Purpose & use cases:** Non-interactive pill for system statuses, priorities, or numeric counts (`Priority`, `Paid`, `Shortlisted`, `KYC Verified`).
- **When to use vs. when not to use:**
  - **Use `Badge`** for status/priority/count (soft tinted fill, no border, no dot).
  - **Do not use `Badge`** for skills/taxonomies/removable chips (`Tag`). Never attach `onClick` or `onRemove`.
- **Accessibility requirements:** Ensure status meaning is conveyed in text, not color alone. All semantic pairings meet **WCAG 2.1 AA (≥ 4.8:1)**.

### 1.2 Visual Design
- **Dimensions & spacing (`--badge-*`):** Heights `sm` (`20px`), `md` (`24px`, default); radius `var(--badge-radius)` (`full`).
- **Color variants:** `neutral`, `brand`, `info`, `success`, `warning`, `danger` using `--badge-{variant}-bg` / `--badge-{variant}-fg`. Priority preset uses `--badge-priority-surface`, `--badge-priority-accent`, `--badge-priority-border-accent/subtle`. Counter uses `--badge-counter-fg`.
- **Typography:** `.text-style-label-3` (`12px`, medium) with `tabular-nums` for `count`.
- **Iconography:** No leading status dots.

### 1.3 States and Variants
- **Default / Domain Presets:** Supports `variant` (`neutral` | `brand` | `info` | `success` | `warning` | `danger`) and legacy/domain `type` presets (`priority`, `just-in`, `paused`, `closed`, etc.).
- **Interactive / Error / Loading / Disabled:** Static non-interactive indicator.

### 1.4 Interaction Patterns
- Non-interactive. The `priority` preset may apply a subtle shimmer sweep (disabled under `prefers-reduced-motion`).

### 1.5 Technical Specifications
```ts
export type BadgeVariant = "neutral" | "brand" | "info" | "success" | "warning" | "danger";
export type BadgeSize = "sm" | "md";
export type BadgeType =
  | "priority" | "just-in" | "paused" | "closed"
  | "success" | "warning" | "error" | "info" | "neutral";

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant; // default: "neutral"
  type?: BadgeType;
  size?: BadgeSize; // default: "md"
  count?: number;
  children?: ReactNode;
}
```
- **Dependencies:** `src/tokens/components.css` (`--badge-*`).

---

## 2. Tag

### 2.1 Component Overview
- **Purpose & use cases:** Outlined metadata/taxonomy/skill chip (`React`, `10% TDS`, `TypeScript`) with optional removable (`×`) button.
- **When to use vs. when not to use:**
  - **Use `Tag`** for categories, skills, and removable form chips (`1px` border, transparent fill, `4px` radius).
  - **Do not use `Tag`** for system statuses or counts (`Badge`).
- **Accessibility requirements:** Remove button provides descriptive `aria-label` via `removeAriaLabel` (e.g., `"Remove TypeScript"`).

### 2.2 Visual Design
- **Dimensions & spacing (`--tag-*`):** Heights `sm` (`20px`), `md` (`24px`, default); radius `var(--tag-radius)` (`4px`); bg `var(--tag-bg)` (`transparent`).
- **Color variants:** `neutral`, `brand`, `info`, `success`, `warning`, `danger` via `--tag-{variant}-border` / `--tag-{variant}-fg` (`danger` uses `--color-fg-danger-hover`, **5.91:1**). Remove button: `--tag-remove-fg` / `-bg-hover` / `-fg-hover`.
- **Typography:** `.text-style-label-3` (`12px`, medium).
- **Iconography:** Optional leading `icon` component; remove uses `XIcon` (`size="xs"`).

### 2.3 States and Variants
- **Default:** No `:hover` style on tag body.
- **Interactive:** Only the remove button has hover/active/focus-visible states.
- **Disabled:** `--tag-fg-disabled`.

### 2.4 Interaction Patterns
- Click or press `Enter`/`Space` on remove button fires `onRemove()`. Long labels truncate gracefully inside flex containers.

### 2.5 Technical Specifications
```ts
export type TagVariant = "neutral" | "brand" | "success" | "warning" | "danger" | "info";
export type TagSize = "sm" | "md";

export interface TagProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: TagVariant; // default: "neutral"
  size?: TagSize; // default: "md"
  icon?: ComponentType<IconBaseProps>;
  onRemove?: () => void;
  removeAriaLabel?: string;
  children: ReactNode;
}
```
- **Events/callbacks:** `onRemove()`.
- **Dependencies:** `@/components/shared/Icon`, `src/tokens/components.css` (`--tag-*`).

---

## 3. Avatar

### 3.1 Component Overview
- **Purpose & use cases:** Compact 1–2 character initials avatar for candidates, recruiters, employers, and team members. Use `getAvatarVariant(name)` for deterministic semantic hashing.
- **Accessibility requirements:** Uses `role="img"` / `aria-label={name}` when informative, or `aria-hidden="true"` when adjacent to visible full name.

### 3.2 Visual Design
- **Dimensions & spacing (`--avatar-*`):** `sm` (`28px`), `md` (`32px`, default). Shapes: `circle` (`full`), `rounded` (`8px`).
- **Color variants:** `brand`, `neutral`, `success`, `warning`, `danger`, `info` in `subtle` (default) or `solid` tones (`success`/`warning` solid bgs use `700` shade for ≥ 5.0:1 AA contrast with white text).
- **Typography:** `.text-style-label-3` uppercase centered.
- **Iconography:** None (initials only).

### 3.3 States and Variants
- Static display component supporting `size`, `variant`, `tone`, and `shape`.

### 3.4 Interaction Patterns
- Non-interactive; zero animation.

### 3.5 Technical Specifications
```ts
export type AvatarSize = "sm" | "md";
export type AvatarVariant = "brand" | "neutral" | "success" | "warning" | "danger" | "info";
export type AvatarTone = "subtle" | "solid";
export type AvatarShape = "circle" | "rounded";

export interface AvatarProps extends HTMLAttributes<HTMLSpanElement> {
  initials?: string;
  name?: string;
  size?: AvatarSize; // default: "md"
  variant?: AvatarVariant; // default: "brand"
  tone?: AvatarTone; // default: "subtle"
  shape?: AvatarShape; // default: "circle"
}
```
- **Dependencies:** `src/tokens/components.css` (`--avatar-*`).

---

## 4. Table

### 4.1 Component Overview
- **Purpose & use cases:** Typed, high-density data table supporting sorting, sticky headers, row selection, expandable accordion rows, loading skeletons, and `EmptyState`.
- **Accessibility requirements:** Uses semantic `<table>`, `<thead>`, `<tbody>`, `<th scope="col">`, `aria-sort` on sortable columns, and keyboard-accessible row activation when `onRowClick` is supplied.

### 4.2 Visual Design
- **Dimensions & spacing (`--table-*`):** Radius `var(--table-radius)` (`12px`); densities `compact`, `default`, `comfortable`; `embedded` strips outer border/radius inside cards.
- **Color variants:** Surface `--table-bg` / `--table-bg-subtle`; borders `--table-border` / `--table-row-border`; header `--table-header-bg` / `-fg` / `-fg-hover` / `-fg-active`; row hover `--table-row-bg-hover`, active `--table-row-bg-active`, selected `--table-row-bg-selected`; skeleton `--table-skeleton-bg`.
- **Typography:** Header `.text-style-overline` / `.text-style-label-3`; cells `.text-style-body-2` with `tabular-nums` when `numeric={true}`.
- **Iconography:** Sort chevrons from `@/components/shared/Icon`.

### 4.3 States and Variants
- **Default / Interactive / Selected / Expanded:** Controlled via `selectedRowKey`, `expandedRowKey`, `onRowClick`.
- **Loading / Empty:** Built-in skeleton rows and `emptyState` slot.

### 4.4 Interaction Patterns
- Click sortable header to toggle `asc` / `desc` via `onSort`; click or press `Enter` on interactive rows. Horizontal scroll kicks in cleanly below `minWidth`.

### 4.5 Technical Specifications
```ts
export type TableAlign = "left" | "center" | "right";
export type TableDensity = "compact" | "default" | "comfortable";
export type TableVariant = "default" | "subtle" | "bordered";
export type TableSortDirection = "asc" | "desc";

export interface TableColumn<T> {
  key: string;
  header: ReactNode;
  align?: TableAlign;
  width?: string;
  numeric?: boolean;
  sortable?: boolean;
  render: (row: T, index: number) => ReactNode;
  headerClassName?: string;
  cellClassName?: string;
}
```
- **Events/callbacks:** `onRowClick(row)`, `onSort(key, dir)`.
- **Dependencies:** `@/components/shared/Icon`, `src/tokens/components.css` (`--table-*`).

---

## 5. KpiCard

### 5.1 Component Overview
- **Purpose & use cases:** Metric summary tile displaying an overline label, tabular primary value, optional trend badge, subtext, and optional interactive drill-down (`onClick` or `href`).
- **Accessibility requirements:** Renders semantic `<button>` when `onClick` is set, `<a>` when `href` is set, or static container otherwise.

### 5.2 Visual Design
- **Dimensions & spacing (`--kpi-card-*`):** Radius `var(--kpi-card-radius)` (`12px`); sizes `sm`, `md` (24px value), `lg` (32px hero value).
- **Color variants:** `default`, `brand`, `subtle`; trends `--kpi-card-trend-up-fg/-bg`, `--kpi-card-trend-down-fg/-bg`, `--kpi-card-trend-neutral-bg`; skeleton `--kpi-card-skeleton-bg`.
- **Typography:** Label `.text-style-overline`; value `.text-style-heading-2` (`md`) / `.text-style-heading-1` (`lg`) with `tabular-nums`; subtext `.text-style-caption`.
- **Iconography:** Optional top-right `icon` or directional arrow indicator.

### 5.3 States and Variants
- **Default / Interactive / Selected / Loading / Disabled:** Handled via `variant`, `interactive`, `isSelected`, `loading`, and `disabled`.

### 5.4 Interaction Patterns
- Interactive cards show border accent hover (`var(--motion-hover-in) var(--motion-ease)`). Fluid grid-compatible width.

### 5.5 Technical Specifications
```ts
export type KpiCardSize = "sm" | "md" | "lg";
export type KpiCardVariant = "default" | "brand" | "subtle";
export type KpiTrendDirection = "up" | "down" | "neutral";

export interface KpiCardProps extends Omit<HTMLAttributes<HTMLElement>, "title"> {
  label: ReactNode;
  value: ReactNode;
  subtext?: ReactNode;
  trend?: { value: string; direction?: KpiTrendDirection; label?: string };
  size?: KpiCardSize; // default: "md"
  variant?: KpiCardVariant; // default: "default"
  interactive?: boolean;
  showArrow?: boolean;
  icon?: ComponentType<IconBaseProps>;
  badge?: ReactNode;
  onClick?: () => void;
  href?: string;
  isSelected?: boolean;
  disabled?: boolean;
  loading?: boolean;
}
```
- **Events/callbacks:** `onClick()`.
- **Dependencies:** `@/components/shared/Icon`, `src/tokens/components.css` (`--kpi-card-*`).

---

## 6. Milestone & MilestoneTimeline

### 6.1 Component Overview
- **Purpose & use cases:** Vertical progression spine (`<ol>` + `<li>`) displaying candidate hiring stages, payouts, or onboarding steps.
- **Accessibility requirements:** Uses semantic ordered list (`MilestoneTimeline` → `<ol>`, `Milestone` → `<li>`) with clear status text alongside colored nodes.

### 6.2 Visual Design
- **Dimensions & spacing (`--milestone-*`):** Vertical connector line centered under node circles.
- **Color variants:** `completed` (solid brand + white check), `current` (brand ring + `--milestone-current-halo`), `upcoming` (neutral border), `warning` (amber ring + pause icon), `danger` (danger ring + X icon).
- **Typography:** Title `.text-style-label-2`; date `.text-style-label-3`; description/outcome `.text-style-body-2`.
- **Iconography:** Built-in status icons inside node circle or `customNode`.

### 6.3 States and Variants
- `completed`, `current`, `upcoming`, `warning`, `danger`.

### 6.4 Interaction Patterns
- Static timeline display; optional action children handle clicks.

### 6.5 Technical Specifications
```ts
export type MilestoneVariant = "completed" | "current" | "upcoming" | "warning" | "danger";

export interface MilestoneProps extends Omit<HTMLAttributes<HTMLLIElement>, "title"> {
  step?: number | string;
  title: ReactNode;
  variant: MilestoneVariant;
  date?: ReactNode;
  description?: ReactNode;
  outcome?: ReactNode;
  badge?: ReactNode;
  connectorDone?: boolean;
  isLast?: boolean;
  customNode?: ReactNode;
  children?: ReactNode;
}
```
- **Dependencies:** `@/components/shared/Icon`, `src/tokens/components.css` (`--milestone-*`).

---

## 7. PipelineFunnel

### 7.1 Component Overview
- **Purpose & use cases:** Multi-stage recruitment conversion funnel supporting both interactive `grid` cards and horizontal `chart` bar layouts with footer shortcut items.
- **Accessibility requirements:** Interactive stage buttons include `aria-pressed` / `ariaLabel` and keyboard focus rings (`--pipeline-funnel-border-focus`).

### 7.2 Visual Design
- **Dimensions & spacing (`--pipeline-funnel-*`):** Radius `var(--pipeline-funnel-radius)` (`12px`); sizes `sm`, `md`, `lg`; layouts `grid` | `chart`.
- **Color variants:** Surface `--pipeline-funnel-bg` / `-bg-subtle`; border `--pipeline-funnel-border`; bars `--pipeline-funnel-bar-bg` / `-bar-fill`; active `--pipeline-funnel-bg-active`; disabled `--pipeline-funnel-bg-disabled` / `-fg-disabled`.
- **Typography:** Stage label `.text-style-overline`; count `.text-style-heading-3` with `tabular-nums`.
- **Iconography:** Optional per-stage `icon` and directional connector chevrons.

### 7.3 States and Variants
- **Default / Selected / Hover / Disabled:** Per-stage and controlled `selectedStageId`.

### 7.4 Interaction Patterns
- Click stage cell to filter via `onStageSelect(stageId, stage)`. Animates bar fills gently respecting `prefers-reduced-motion`.

### 7.5 Technical Specifications
```ts
export type PipelineFunnelVariant = "default" | "subtle";
export type PipelineFunnelSize = "sm" | "md" | "lg";
export type PipelineFunnelLayout = "grid" | "chart";

export interface PipelineFunnelProps {
  stages: PipelineFunnelStage[];
  selectedStageId?: string | null;
  onStageSelect?: (stageId: string, stage: PipelineFunnelStage) => void;
  // plus variant, size, layout, footerItems
}
```
- **Events/callbacks:** `onStageSelect`, per-stage `onClick`, footer item `onClick`.
- **Dependencies:** `src/tokens/components.css` (`--pipeline-funnel-*`).

---

## 8. DonutChart

### 8.1 Component Overview
- **Purpose & use cases:** Interactive SVG proportional breakdown chart (≤ 5 slices) with optional center total readout, hover slice details, legend, and accessible fallback table.
- **Accessibility requirements:** Named via required `title` prop and includes a visually hidden accessible data table for screen readers.

### 8.2 Visual Design
- **Dimensions & spacing (`--donut-chart-*`):** Default diameter `160px`; default donut ring thickness `32%` of radius. Layouts: `stacked` (default) or `inline`.
- **Color variants:** Track `--donut-chart-track`; series colors default to design-system tokens in fixed order; legend hover `--donut-chart-legend-bg-hover`.
- **Typography:** Center overline `.text-style-overline`; total value `tabular-nums` (scaled larger with `hero={true}`); legend `.text-style-body-2` / `.text-style-caption`.
- **Iconography:** Color legend swatches.

### 8.3 States and Variants
- `variant`: `"donut"` (default) | `"pie"`. Interactive hover highlights slice and updates center readout.

### 8.4 Interaction Patterns
- Hovering a slice or legend row cross-highlights both. Clockwise reveal runs via `IntersectionObserver` (`var(--duration-chart)`), disabled under `prefers-reduced-motion`.

### 8.5 Technical Specifications
```ts
export interface DonutSlice {
  label: string;
  legendLabel?: string;
  value: number;
  detail?: string;
  subDetail?: string;
  color?: string;
}

export interface DonutChartProps {
  data: DonutSlice[];
  variant?: "donut" | "pie"; // default: "donut"
  size?: number; // default: 160
  thickness?: number;
  hero?: boolean;
  totalOverline?: string;
  totalLabel?: string;
  totalBadge?: string;
  totalSubtext?: string;
  legend?: boolean; // default: true
  legendDetail?: boolean;
  layout?: "stacked" | "inline"; // default: "stacked"
  formatValue?: (value: number) => string;
  title: string; // required
  className?: string;
}
```
- **Dependencies:** `src/tokens/components.css` (`--donut-chart-*`).

---

## 9. BarChart

### 9.1 Component Overview
- **Purpose & use cases:** Discrete vertical column chart for time-series earnings, submissions, or category totals with hover tooltips, zero-value ticks, and optional click drill-down.
- **Accessibility requirements:** Keyboard-focusable bars with `ariaLabel` and optional screen-reader data table (`srCaption`).

### 9.2 Visual Design
- **Dimensions & spacing (`--bar-chart-*`):** Bar corner radius `var(--bar-chart-bar-radius)` (`4px`); z-layer `var(--bar-chart-z-bars)`.
- **Color variants:** Grid `--bar-chart-grid-line` / `-grid-base`; axis `--bar-chart-axis-fg`; labels `--bar-chart-label-fg`; bars `--bar-chart-bar-bg` (hover `--bar-chart-bar-hover-bg`); zero tick `--bar-chart-zero-bg`; tooltip `--bar-chart-tooltip-title-fg` / `-value-fg`; focus `--bar-chart-focus-ring`.
- **Typography:** Axis/labels `.text-style-caption` with `tabular-nums`.
- **Iconography:** None.

### 9.3 States and Variants
- **Default / Hover / Focus / Zero-value:** Full token coverage.

### 9.4 Interaction Patterns
- Hover or focus bar reveals tooltip; click or `Enter` fires `onBarClick(item)`. Responsive flex/grid bar columns.

### 9.5 Technical Specifications
```ts
export interface BarChartItem {
  key: string;
  label: string;
  shortLabel: string;
  value: number;
  count?: number;
  ariaLabel?: string;
}

export interface BarChartProps {
  items: BarChartItem[];
  yAxisTicks: number[];
  maxValue: number;
  formatAxisTick?: (value: number) => string;
  formatTooltipValue?: (value: number) => string;
  onBarClick?: (item: BarChartItem) => void;
  srCaption?: string;
  className?: string;
}
```
- **Events/callbacks:** `onBarClick(item)`.
- **Dependencies:** `src/tokens/components.css` (`--bar-chart-*`).

---

## 10. Icon

### 10.1 Component Overview
- **Purpose & use cases:** Centralized wrapper over `lucide-react` and custom brand SVGs. Enforced by `npm run verify:ds` (direct `lucide-react` imports outside `Icon.tsx` / `Icon.types.ts` fail CI).
- **Accessibility requirements:** Decorative by default (`aria-hidden="true"`). Pass `label` only when the icon stands alone with no adjacent text or parent `aria-label`.

### 10.2 Visual Design
- **Dimensions & spacing (`--icon-*`):** `xs` (`12px`), `sm` (`16px`), `md` (`20px`, default), `lg` (`24px`), or numeric px size.
- **Color variants:** Inherits `currentColor` by default.
- **Typography / Iconography:** Stroke icons sourced from `lucide-react` plus local brand SVGs under `src/components/shared/Icon/assets/`.

### 10.3 States and Variants
- Static glyph rendered via `<Icon name="..." size="sm" />` or named export (`<CheckIcon size="sm" />`).

### 10.4 Interaction Patterns
- Non-interactive unless wrapped inside `Button`, `IconButton`, or `LinkButton`.

### 10.5 Technical Specifications
```ts
export type IconSizeToken = "xs" | "sm" | "md" | "lg";
export type IconSize = IconSizeToken | number;
// Named exports: <ArrowRightIcon />, <CheckIcon />, <XIcon />, <SearchIcon />, etc.
// Generic export: <Icon name={IconName} size={IconSize} label?: string />
```
- **Dependencies:** `lucide-react` (encapsulated exclusively inside `Icon.tsx`).
