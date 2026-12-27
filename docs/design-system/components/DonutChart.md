# DonutChart

> **Category:** Complex / Data Visualization  
> **Source:** [`src/components/shared/DonutChart/DonutChart.tsx`](../../../src/components/shared/DonutChart/DonutChart.tsx)  
> **Import:** `import { DonutChart } from "@/components/shared/DonutChart";`  
> **Figma:** [Bolt \| Design System](https://www.figma.com/design/R4SLa0NOU3UHMfnEFJJmxp/Bolt-%7C-Design-System)

---

## 1. Component Overview

- **Purpose:** Interactive SVG proportional breakdown chart with optional center total readout, legend, and accessible table.
- **When to use:** Showing parts of one whole (keep to ≤ 5 slices).
- **When NOT to use (alternatives):** Comparing discrete time-series quantities (`BarChart`) or multi-stage conversion funnels (`PipelineFunnel`).
- **Key use cases:** Standardized UI across recruiter and employer portal views in SuperHire Portal.
- **Component category:** Complex / Data Visualization

---

## 2. Visual Examples

- **Default state:** Renders tokenized surface, border, and foreground values from `--donut-chart-*`.
- **Variants & sizes:** See [Variants and Options](#7-variants-and-options) and TypeScript union types below.
- **States:** Supports applicable states among `default`, `:hover`, `:active`, `:focus-visible`, `:disabled`, `loading`, `error`, and `success`.
- **Light & dark mode:** Light mode is currently active in `src/tokens/`. Dark mode semantic overrides (`[data-theme="dark"]`) are planned for Phase 3+.
- **Before / after migration:** Replace ad-hoc HTML/CSS elements with `<DonutChart />` so styling, contrast, and behavior stay centrally governed by `npm run verify:ds`.

---

## 3. Anatomy

- **Structure:** SVG ring/pie slices (required) + Center readout (optional in donut mode) + Legend rows (optional) + Visually hidden data table (required)
- **Sizing & spacing:** Controlled via Tier 3 component tokens (`--donut-chart-*`) aliased to Tier 2 `--space-*`, `--radius-*`, and `--size-*` tokens in [`src/tokens/components.css`](../../../src/tokens/components.css).
- **Required vs. optional:** Refer to the TypeScript interface in [Code Examples](#9-code-examples).

---

## 4. Usage Guidelines

### Do's
- Import `DonutChart` from `@/components/shared/DonutChart` or `@/components/shared`.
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

- **Tone & voice:** Short slice labels; format values consistently across center readout and legend.
- **Character limits & recommendations:** Slice label ≤ 24 chars.
- **Capitalization:** Sentence case unless matching proper nouns, acronyms, or uppercase `.text-style-overline` labels.
- **Punctuation:** Avoid trailing periods on labels, buttons, tags, and badges; use periods on full-sentence descriptions and errors.
- **Placeholders & errors:** Use realistic examples (not duplicate labels); make error messages specific and actionable.

---

## 6. Accessibility

- **WCAG target:** WCAG 2.1 AA (≥ 4.5:1 text contrast, ≥ 3:1 focus ring contrast).
- **Roles detected in source:** `role="group"`.
- **ARIA attributes detected:** `aria-label`, `aria-hidden`.
- **Focus management:**
  - `:focus-visible` styles: **Yes**
  - Ref forwarding (`forwardRef`): **Not yet wired**
  - Portal rendering (`createPortal`): **No**
  - Focus trap (`useFocusTrap`): **No**
- **Reduced motion:** Explicit `prefers-reduced-motion` block in CSS: **Yes**
- **Keyboard & screen readers:** Verify full Tab reachability, Enter/Space activation on interactive elements, and meaningful reading order.

---

## 7. Variants and Options

Refer to the exact TypeScript unions extracted from `src/components/shared/DonutChart/DonutChart.types.ts` in [Section 9](#9-code-examples). Each documented variant maps 1:1 to a CSS Module class and Tier 3 token group under `--donut-chart-*`.

---

## 8. Behavior and Interactions

- **Click / tap:** Supports callbacks: `onKeyDown`, `onBlur`, `onPointerLeave`, `onPointerEnter`.
- **Hover & focus:** Interactive surfaces transition using `var(--motion-hover-in)` / `var(--motion-hover-out)` with `var(--motion-ease)`.
- **Animation & transitions:** Never uses `transition: all`; respects `@media (prefers-reduced-motion: reduce)`.
- **Loading / error / success:** Driven by explicit component props or composed with `Skeleton`, `Spinner`, `Alert`, and `Toast`.

---

## 9. Code Examples

### Design Tokens (`--donut-chart-*`)
```css
--donut-chart-track: var(--color-bg-muted);
--donut-chart-center-title-fg: var(--color-fg-tertiary);
--donut-chart-center-value-fg: var(--color-fg-primary);
--donut-chart-legend-fg: var(--color-fg-secondary);
--donut-chart-legend-muted-fg: var(--color-fg-tertiary);
--donut-chart-legend-bg-hover: var(--color-bg-subtle);
--donut-chart-legend-radius: var(--radius-md);
```

### Development — Basic Usage

```tsx
import { DonutChart } from "@/components/shared/DonutChart";
```

Examples below are extracted verbatim from the component's Storybook stories.

#### Default
```tsx
<DonutChart title="Submissions by status" totalLabel="Total" data={[
      { label: "Shortlisted", value: 18 },
      { label: "Interview", value: 11 },
      { label: "Joined", value: 5 },
      { label: "On hold", value: 4 },
    ]} />
```

### Development — TypeScript Interface (`DonutChart.types.ts`)
```ts
export interface DonutSlice {
  label: string;
  /** Optional expanded label for the legend row (defaults to `label`). */
  legendLabel?: string;
  value: number;
  /** Optional secondary detail shown in hover readout and legend (e.g. "3 submissions"). */
  detail?: string;
  /** Optional tertiary detail shown in hover readout (e.g. "Avg ₹2,000 / sub"). */
  subDetail?: string;
  /** Any CSS color. Defaults to design-system series tokens in fixed order. */
  color?: string;
}

export interface DonutChartProps {
  /** Parts of one whole. Keep to 5 or fewer slices. */
  data: DonutSlice[];
  /** "donut" (default) leaves room for the center readout; "pie" is solid. */
  variant?: "donut" | "pie";
  /** Diameter in px. Default 160. */
  size?: number;
  /** Ring thickness for the donut in px. Default 32% of the radius. */
  thickness?: number;
  /** Larger center typography for hero placement. */
  hero?: boolean;
  /** Optional overline above the total value in the center readout. */
  totalOverline?: string;
  /** Center caption under the total. Default "Total". */
  totalLabel?: string;
  /** Optional status pill inside the center readout (e.g. "₹57,000 paid (93%)"). */
  totalBadge?: string;
  /** Optional muted sub-caption inside the center readout. */
  totalSubtext?: string;
  /** Show the legend. Default true. */
  legend?: boolean;
  /** Show formatted value and slice detail inside legend items. */
  legendDetail?: boolean;
  /** "stacked" (below chart) or "inline" (beside chart). Default "stacked". */
  layout?: "stacked" | "inline";
  /** Formatter for numeric values in center readout and accessible table. */
  formatValue?: (value: number) => string;
  /** Names the chart for assistive tech and the accessible table. */
  title: string;
  className?: string;
  /** Optional rotation (degrees) applied to the ring art only; the center
   *  readout and legend stay upright. Used by the dev-only cover reel to spin
```

---

## 10. Responsive Behavior

- Adapts cleanly inside flex and CSS grid parents without horizontal overflow.
- Uses `tabular-nums` globally for stable numeric widths across viewport sizes.
- Interactive targets preserve comfortable hit areas for both mouse and touch input.

---

## 11. Related Components

- **Works well with / related:** [`BarChart`](./BarChart.md), [`PipelineFunnel`](./PipelineFunnel.md), [`KpiCard`](./KpiCard.md), [`Tooltip`](./Tooltip.md)
- **Verification gate:** `npm run verify:ds && npm run build`

---

## 12. Best Practices

- Prefer `<DonutChart />` over building bespoke component copies in feature modules.
- Compose with existing Bolt primitives (`Icon`, `Button`, `Alert`, `Skeleton`, `Spinner`, `EmptyState`).
- Keep visual state driven solely by semantic tokens so future theme overrides work automatically.

---

## 13. Change Log

- **2026-12-23 (v1.0.0):** Generated comprehensive 13-section developer & design documentation page synced with current source types and tokens (1,035 total design tokens verified via `npm run verify:ds`).
