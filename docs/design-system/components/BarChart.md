# BarChart

> **Category:** Complex / Data Visualization  
> **Source:** [`src/components/shared/BarChart/BarChart.tsx`](../../../src/components/shared/BarChart/BarChart.tsx)  
> **Import:** `import { BarChart } from "@/components/shared/BarChart";`  
> **Figma:** [Bolt \| Design System](https://www.figma.com/design/R4SLa0NOU3UHMfnEFJJmxp/Bolt-%7C-Design-System)

---

## 1. Component Overview

- **Purpose:** Discrete vertical column chart for time-series earnings, submissions, or category totals.
- **When to use:** Comparing quantities across discrete periods or categories.
- **When NOT to use (alternatives):** Part-to-whole breakdowns (`DonutChart`) or conversion stages (`PipelineFunnel`).
- **Key use cases:** Standardized UI across recruiter and employer portal views in SuperHire Portal.
- **Component category:** Complex / Data Visualization

---

## 2. Visual Examples

- **Default state:** Renders tokenized surface, border, and foreground values from `--bar-chart-*`.
- **Variants & sizes:** See [Variants and Options](#7-variants-and-options) and TypeScript union types below.
- **States:** Supports applicable states among `default`, `:hover`, `:active`, `:focus-visible`, `:disabled`, `loading`, `error`, and `success`.
- **Light & dark mode:** Light mode is currently active in `src/tokens/`. Dark mode semantic overrides (`[data-theme="dark"]`) are planned for Phase 3+.
- **Before / after migration:** Replace ad-hoc HTML/CSS elements with `<BarChart />` so styling, contrast, and behavior stay centrally governed by `npm run verify:ds`.

---

## 3. Anatomy

- **Structure:** Gridlines (required) + Y-axis labels (required) + Bars[] (required) + X-axis labels (required) + Tooltip (optional on hover/focus) + SR data table (optional)
- **Sizing & spacing:** Controlled via Tier 3 component tokens (`--bar-chart-*`) aliased to Tier 2 `--space-*`, `--radius-*`, and `--size-*` tokens in [`src/tokens/components.css`](../../../src/tokens/components.css).
- **Required vs. optional:** Refer to the TypeScript interface in [Code Examples](#9-code-examples).

---

## 4. Usage Guidelines

### Do's
- Import `BarChart` from `@/components/shared/BarChart` or `@/components/shared`.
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

- **Tone & voice:** Short period labels (`Jan`, `Feb`, `W1`). Always format currency/units consistently.
- **Character limits & recommendations:** Short axis labels 2–6 chars.
- **Capitalization:** Sentence case unless matching proper nouns, acronyms, or uppercase `.text-style-overline` labels.
- **Punctuation:** Avoid trailing periods on labels, buttons, tags, and badges; use periods on full-sentence descriptions and errors.
- **Placeholders & errors:** Use realistic examples (not duplicate labels); make error messages specific and actionable.

---

## 6. Accessibility

- **WCAG target:** WCAG 2.1 AA (≥ 4.5:1 text contrast, ≥ 3:1 focus ring contrast).
- **Roles detected in source:** Semantic native HTML element / presentational.
- **ARIA attributes detected:** `aria-hidden`, `aria-label`.
- **Focus management:**
  - `:focus-visible` styles: **Yes**
  - Ref forwarding (`forwardRef`): **Not yet wired**
  - Portal rendering (`createPortal`): **No**
  - Focus trap (`useFocusTrap`): **No**
- **Reduced motion:** Explicit `prefers-reduced-motion` block in CSS: **Global token override**
- **Keyboard & screen readers:** Verify full Tab reachability, Enter/Space activation on interactive elements, and meaningful reading order.

---

## 7. Variants and Options

Refer to the exact TypeScript unions extracted from `src/components/shared/BarChart/BarChart.types.ts` in [Section 9](#9-code-examples). Each documented variant maps 1:1 to a CSS Module class and Tier 3 token group under `--bar-chart-*`.

---

## 8. Behavior and Interactions

- **Click / tap:** Supports callbacks: `onBarClick`.
- **Hover & focus:** Interactive surfaces transition using `var(--motion-hover-in)` / `var(--motion-hover-out)` with `var(--motion-ease)`.
- **Animation & transitions:** Never uses `transition: all`; respects `@media (prefers-reduced-motion: reduce)`.
- **Loading / error / success:** Driven by explicit component props or composed with `Skeleton`, `Spinner`, `Alert`, and `Toast`.

---

## 9. Code Examples

### Design Tokens (`--bar-chart-*`)
```css
--bar-chart-grid-line: var(--color-border-subtle);
--bar-chart-grid-base: var(--color-border-default);
--bar-chart-axis-fg: var(--color-fg-tertiary);
--bar-chart-label-fg: var(--color-fg-secondary);
--bar-chart-bar-bg: var(--color-bg-brand);
--bar-chart-bar-hover-bg: var(--color-action-primary-bg-hover);
--bar-chart-bar-radius: var(--radius-sm);
--bar-chart-zero-bg: var(--color-border-default);
--bar-chart-tooltip-title-fg: var(--color-fg-on-inverse-muted);
--bar-chart-tooltip-value-fg: var(--color-fg-inverse);
--bar-chart-focus-ring: var(--focus-ring-color);
--bar-chart-z-bars: var(--z-raised);
```

### Development — Basic Usage

```tsx
import { BarChart } from "@/components/shared/BarChart";
```

Examples below are extracted verbatim from the component's Storybook stories.

#### Default
```tsx
<BarChart maxValue={100} yAxisTicks={[0, 25, 50, 75, 100]} srCaption="Monthly submissions" items={[
      { key: "jan", label: "January", shortLabel: "Jan", value: 42 },
      { key: "feb", label: "February", shortLabel: "Feb", value: 68 },
      { key: "mar", label: "March", shortLabel: "Mar", value: 84 },
      { key: "apr", label: "April", shortLabel: "Apr", value: 55 },
    ]} />
```

### Development — TypeScript Interface (`BarChart.types.ts`)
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

---

## 10. Responsive Behavior

- Adapts cleanly inside flex and CSS grid parents without horizontal overflow.
- Uses `tabular-nums` globally for stable numeric widths across viewport sizes.
- Interactive targets preserve comfortable hit areas for both mouse and touch input.

---

## 11. Related Components

- **Works well with / related:** [`DonutChart`](./DonutChart.md), [`PipelineFunnel`](./PipelineFunnel.md), [`KpiCard`](./KpiCard.md), [`Tooltip`](./Tooltip.md)
- **Verification gate:** `npm run verify:ds && npm run build`

---

## 12. Best Practices

- Prefer `<BarChart />` over building bespoke component copies in feature modules.
- Compose with existing Bolt primitives (`Icon`, `Button`, `Alert`, `Skeleton`, `Spinner`, `EmptyState`).
- Keep visual state driven solely by semantic tokens so future theme overrides work automatically.

---

## 13. Change Log

- **2026-12-23 (v1.0.0):** Generated comprehensive 13-section developer & design documentation page synced with current source types and tokens (1,035 total design tokens verified via `npm run verify:ds`).
