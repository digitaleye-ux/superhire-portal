# KpiCard

> **Category:** Display  
> **Source:** [`src/components/shared/KpiCard/KpiCard.tsx`](../../../src/components/shared/KpiCard/KpiCard.tsx)  
> **Import:** `import { KpiCard } from "@/components/shared/KpiCard";`  
> **Figma:** [Bolt \| Design System](https://www.figma.com/design/R4SLa0NOU3UHMfnEFJJmxp/Bolt-%7C-Design-System)

---

## 1. Component Overview

- **Purpose:** Metric summary tile showing an overline label, tabular primary figure, trend badge, subtext, and optional drill-down.
- **When to use:** Highlighting key metrics in dashboard headers or analytics rows.
- **When NOT to use (alternatives):** General non-metric grouping (`Card`).
- **Key use cases:** Standardized UI across recruiter and employer portal views in SuperHire Portal.
- **Component category:** Display

---

## 2. Visual Examples

- **Default state:** Renders tokenized surface, border, and foreground values from `--kpi-card-*`.
- **Variants & sizes:** See [Variants and Options](#7-variants-and-options) and TypeScript union types below.
- **States:** Supports applicable states among `default`, `:hover`, `:active`, `:focus-visible`, `:disabled`, `loading`, `error`, and `success`.
- **Light & dark mode:** Light mode is currently active in `src/tokens/`. Dark mode semantic overrides (`[data-theme="dark"]`) are planned for Phase 3+.
- **Before / after migration:** Replace ad-hoc HTML/CSS elements with `<KpiCard />` so styling, contrast, and behavior stay centrally governed by `npm run verify:ds`.

---

## 3. Anatomy

- **Structure:** Card surface (required) + Overline label (required) + Optional badge/arrow + Metric value (required) + Trend indicator (optional) + Subtext (optional)
- **Sizing & spacing:** Controlled via Tier 3 component tokens (`--kpi-card-*`) aliased to Tier 2 `--space-*`, `--radius-*`, and `--size-*` tokens in [`src/tokens/components.css`](../../../src/tokens/components.css).
- **Required vs. optional:** Refer to the TypeScript interface in [Code Examples](#9-code-examples).

---

## 4. Usage Guidelines

### Do's
- Import `KpiCard` from `@/components/shared/KpiCard` or `@/components/shared`.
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

- **Tone & voice:** 2–3 word uppercase overline label; formatted tabular value with units.
- **Character limits & recommendations:** Label ≤ 24 chars; subtext ≤ 48 chars.
- **Capitalization:** Sentence case unless matching proper nouns, acronyms, or uppercase `.text-style-overline` labels.
- **Punctuation:** Avoid trailing periods on labels, buttons, tags, and badges; use periods on full-sentence descriptions and errors.
- **Placeholders & errors:** Use realistic examples (not duplicate labels); make error messages specific and actionable.

---

## 6. Accessibility

- **WCAG target:** WCAG 2.1 AA (≥ 4.5:1 text contrast, ≥ 3:1 focus ring contrast).
- **Roles detected in source:** Semantic native HTML element / presentational.
- **ARIA attributes detected:** `aria-hidden`, `aria-selected`, `aria-disabled`.
- **Focus management:**
  - `:focus-visible` styles: **Yes**
  - Ref forwarding (`forwardRef`): **Yes**
  - Portal rendering (`createPortal`): **No**
  - Focus trap (`useFocusTrap`): **No**
- **Reduced motion:** Explicit `prefers-reduced-motion` block in CSS: **Global token override**
- **Keyboard & screen readers:** Verify full Tab reachability, Enter/Space activation on interactive elements, and meaningful reading order.

---

## 7. Variants and Options

Refer to the exact TypeScript unions extracted from `src/components/shared/KpiCard/KpiCard.types.ts` in [Section 9](#9-code-examples). Each documented variant maps 1:1 to a CSS Module class and Tier 3 token group under `--kpi-card-*`.

---

## 8. Behavior and Interactions

- **Click / tap:** Supports callbacks: `onClick`.
- **Hover & focus:** Interactive surfaces transition using `var(--motion-hover-in)` / `var(--motion-hover-out)` with `var(--motion-ease)`.
- **Animation & transitions:** Never uses `transition: all`; respects `@media (prefers-reduced-motion: reduce)`.
- **Loading / error / success:** Driven by explicit component props or composed with `Skeleton`, `Spinner`, `Alert`, and `Toast`.

---

## 9. Code Examples

### Design Tokens (`--kpi-card-*`)
```css
--kpi-card-bg: var(--color-bg-surface);
--kpi-card-bg-subtle: var(--color-bg-subtle);
--kpi-card-bg-brand: var(--color-bg-brand-subtle);
--kpi-card-border: var(--color-border-default);
--kpi-card-border-brand: var(--color-border-brand-subtle);
--kpi-card-border-hover: var(--color-border-brand);
--kpi-card-radius: var(--radius-lg);
--kpi-card-shadow-hover: var(--shadow-sm);
--kpi-card-label-fg: var(--color-fg-tertiary);
--kpi-card-value-fg: var(--color-fg-primary);
--kpi-card-subtext-fg: var(--color-fg-secondary);
--kpi-card-trend-up-fg: var(--color-fg-success);
--kpi-card-trend-down-fg: var(--color-fg-danger);
--kpi-card-trend-up-bg: var(--color-bg-success-subtle);
--kpi-card-trend-down-bg: var(--color-bg-danger-subtle);
--kpi-card-trend-neutral-bg: var(--color-bg-subtle);
--kpi-card-bg-disabled: var(--color-bg-disabled);
--kpi-card-fg-disabled: var(--color-fg-disabled);
--kpi-card-fg-accent: var(--color-fg-link);
--kpi-card-skeleton-bg: var(--color-bg-muted);
```

### Development — Basic Usage

```tsx
import { KpiCard } from "@/components/shared/KpiCard";
```

Examples below are extracted verbatim from the component's Storybook stories.

#### Variants
```tsx
<div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(200px, 1fr))", gap: "var(--space-4)" }}>
  <KpiCard label="Active roles" value="11" subtext="7 of 11 reviewed" trend={{ value: "+12%", direction: "up", label: "vs last month" }} />
  <KpiCard label="Shortlist rate" value="64%" variant="brand" subtext="Above average" trend={{ value: "-2%", direction: "down" }} />
  <KpiCard label="Loading metric" value="0" loading />
</div>
```

### Development — TypeScript Interface (`KpiCard.types.ts`)
```ts
import type { ComponentType, HTMLAttributes, ReactNode } from "react";
import type { IconBaseProps } from "@/components/shared/Icon";

export type KpiCardSize = "sm" | "md" | "lg";
export type KpiCardVariant = "default" | "brand" | "subtle";
export type KpiTrendDirection = "up" | "down" | "neutral";

export interface KpiTrend {
  /** Trend value label (e.g. "+12%", "3.4%") */
  value: string;
  /** Direction of trend: "up" | "down" | "neutral" */
  direction?: KpiTrendDirection;
  /** Context suffix (e.g. "vs last month") */
  label?: string;
}

export interface KpiCardProps extends Omit<HTMLAttributes<HTMLElement>, "title"> {
  /** Metric category label displayed in uppercase overline (e.g. "Active roles", "Shortlist rate") */
  label: ReactNode;
  /** Primary metric value (e.g. "11", "64%", "₹2,50,000") */
  value: ReactNode;
  /** Optional secondary context note (e.g. "7 of 11 reviewed", "Started at employer") */
  subtext?: ReactNode;
  /** Optional trend indicator (e.g. { value: "+12%", direction: "up" }) */
  trend?: KpiTrend;
  /** Card size: "sm" (compact), "md" (default 24px metric), "lg" (hero 32px metric) */
  size?: KpiCardSize;
  /** Surface style variant: "default" | "brand" | "subtle" */
  variant?: KpiCardVariant;
  /** Force interactive styling even if onClick is handled externally */
  interactive?: boolean;
  /** Whether to show the top-right arrow indicator. Defaults to true when onClick or href is present. */
  showArrow?: boolean;
  /** Custom icon component for the top-right indicator */
  icon?: ComponentType<IconBaseProps>;
  /** Optional trailing badge in the header */
  badge?: ReactNode;
  /** Click handler (renders as an accessible <button> unless href is provided) */
  onClick?: () => void;
  /** URL link (renders as an accessible <a> anchor) */
  href?: string;
  /** Whether the card is selected (active filter / view) */
  isSelected?: boolean;
  /** Whether the card is in a disabled state */
  disabled?: boolean;
```

---

## 10. Responsive Behavior

- Adapts cleanly inside flex and CSS grid parents without horizontal overflow.
- Uses `tabular-nums` globally for stable numeric widths across viewport sizes.
- Interactive targets preserve comfortable hit areas for both mouse and touch input.

---

## 11. Related Components

- **Works well with / related:** [`Card`](./Card.md), [`RollingNumber`](./RollingNumber.md), [`Skeleton`](./Skeleton.md), [`Badge`](./Badge.md)
- **Verification gate:** `npm run verify:ds && npm run build`

---

## 12. Best Practices

- Prefer `<KpiCard />` over building bespoke component copies in feature modules.
- Compose with existing Bolt primitives (`Icon`, `Button`, `Alert`, `Skeleton`, `Spinner`, `EmptyState`).
- Keep visual state driven solely by semantic tokens so future theme overrides work automatically.

---

## 13. Change Log

- **2026-12-23 (v1.0.0):** Generated comprehensive 13-section developer & design documentation page synced with current source types and tokens (1,035 total design tokens verified via `npm run verify:ds`).
