# PipelineFunnel

> **Category:** Complex / Display  
> **Source:** [`src/components/shared/PipelineFunnel/PipelineFunnel.tsx`](../../../src/components/shared/PipelineFunnel/PipelineFunnel.tsx)  
> **Import:** `import { PipelineFunnel } from "@/components/shared/PipelineFunnel";`  
> **Figma:** [Bolt \| Design System](https://www.figma.com/design/R4SLa0NOU3UHMfnEFJJmxp/Bolt-%7C-Design-System)

---

## 1. Component Overview

- **Purpose:** Multi-stage recruitment conversion funnel supporting interactive `grid` cards and horizontal `chart` bar layouts.
- **When to use:** Visualizing candidate counts and drop-off across hiring stages.
- **When NOT to use (alternatives):** Time-series totals (`BarChart`) or single-entity step history (`Milestone`).
- **Key use cases:** Standardized UI across recruiter and employer portal views in SuperHire Portal.
- **Component category:** Complex / Display

---

## 2. Visual Examples

- **Default state:** Renders tokenized surface, border, and foreground values from `--pipeline-funnel-*`.
- **Variants & sizes:** See [Variants and Options](#7-variants-and-options) and TypeScript union types below.
- **States:** Supports applicable states among `default`, `:hover`, `:active`, `:focus-visible`, `:disabled`, `loading`, `error`, and `success`.
- **Light & dark mode:** Light mode is currently active in `src/tokens/`. Dark mode semantic overrides (`[data-theme="dark"]`) are planned for Phase 3+.
- **Before / after migration:** Replace ad-hoc HTML/CSS elements with `<PipelineFunnel />` so styling, contrast, and behavior stay centrally governed by `npm run verify:ds`.

---

## 3. Anatomy

- **Structure:** Card surface (required) + Stage cells/bars[] (required: Label + Count + optional Icon) + Connector chevrons (optional) + Footer shortcut row (optional)
- **Sizing & spacing:** Controlled via Tier 3 component tokens (`--pipeline-funnel-*`) aliased to Tier 2 `--space-*`, `--radius-*`, and `--size-*` tokens in [`src/tokens/components.css`](../../../src/tokens/components.css).
- **Required vs. optional:** Refer to the TypeScript interface in [Code Examples](#9-code-examples).

---

## 4. Usage Guidelines

### Do's
- Import `PipelineFunnel` from `@/components/shared/PipelineFunnel` or `@/components/shared`.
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

- **Tone & voice:** Uppercase stage labels; tabular counts.
- **Character limits & recommendations:** Stage label ≤ 16 chars.
- **Capitalization:** Sentence case unless matching proper nouns, acronyms, or uppercase `.text-style-overline` labels.
- **Punctuation:** Avoid trailing periods on labels, buttons, tags, and badges; use periods on full-sentence descriptions and errors.
- **Placeholders & errors:** Use realistic examples (not duplicate labels); make error messages specific and actionable.

---

## 6. Accessibility

- **WCAG target:** WCAG 2.1 AA (≥ 4.5:1 text contrast, ≥ 3:1 focus ring contrast).
- **Roles detected in source:** `role="region"`, `role="img"`.
- **ARIA attributes detected:** `aria-hidden`, `aria-label`, `aria-selected`.
- **Focus management:**
  - `:focus-visible` styles: **Yes**
  - Ref forwarding (`forwardRef`): **Not yet wired**
  - Portal rendering (`createPortal`): **No**
  - Focus trap (`useFocusTrap`): **No**
- **Reduced motion:** Explicit `prefers-reduced-motion` block in CSS: **Yes**
- **Keyboard & screen readers:** Verify full Tab reachability, Enter/Space activation on interactive elements, and meaningful reading order.

---

## 7. Variants and Options

Refer to the exact TypeScript unions extracted from `src/components/shared/PipelineFunnel/PipelineFunnel.types.ts` in [Section 9](#9-code-examples). Each documented variant maps 1:1 to a CSS Module class and Tier 3 token group under `--pipeline-funnel-*`.

---

## 8. Behavior and Interactions

- **Click / tap:** Supports callbacks: `onClick`, `onStageSelect`.
- **Hover & focus:** Interactive surfaces transition using `var(--motion-hover-in)` / `var(--motion-hover-out)` with `var(--motion-ease)`.
- **Animation & transitions:** Never uses `transition: all`; respects `@media (prefers-reduced-motion: reduce)`.
- **Loading / error / success:** Driven by explicit component props or composed with `Skeleton`, `Spinner`, `Alert`, and `Toast`.

---

## 9. Code Examples

### Design Tokens (`--pipeline-funnel-*`)
```css
--pipeline-funnel-bg: var(--color-bg-surface);
--pipeline-funnel-bg-subtle: var(--color-bg-subtle);
--pipeline-funnel-border: var(--color-border-default);
--pipeline-funnel-radius: var(--radius-lg);
--pipeline-funnel-bar-bg: var(--color-bg-muted);
--pipeline-funnel-bar-fill: var(--color-bg-brand);
--pipeline-funnel-stage-fg: var(--color-fg-secondary);
--pipeline-funnel-count-fg: var(--color-fg-primary);
--pipeline-funnel-fg-muted: var(--color-fg-tertiary);
--pipeline-funnel-fg-accent: var(--color-fg-link);
--pipeline-funnel-fg-disabled: var(--color-fg-disabled);
--pipeline-funnel-bg-active: var(--color-bg-brand-subtle);
--pipeline-funnel-bg-hover: var(--color-bg-hover);
--pipeline-funnel-bg-disabled: var(--color-bg-disabled);
--pipeline-funnel-border-focus: var(--color-border-brand);
--pipeline-funnel-connector-fg: var(--color-border-default);
```

### Development — Basic Usage

```tsx
import { PipelineFunnel } from "@/components/shared/PipelineFunnel";
```

Examples below are extracted verbatim from the component's Storybook stories.

#### Grid Layout
```tsx
<PipelineFunnel layout="grid" stages={[
      { id: "submitted", label: "Submitted", count: 48 },
      { id: "review", label: "In review", count: 24 },
      { id: "interview", label: "Interview", count: 11 },
      { id: "joined", label: "Joined", count: 4 },
    ]} footerItems={[
      { count: 11, label: "active in pipeline" },
      { count: 3, label: "on hold" },
    ]} />
```

### Development — TypeScript Interface (`PipelineFunnel.types.ts`)
```ts
/**
 * PipelineFunnel (Candidate & Role Pipeline Funnel Card)
 * Bolt Design System — strictly typed interfaces.
 */

import type { ReactNode } from "react";

export type PipelineFunnelVariant = "default" | "subtle";
export type PipelineFunnelSize = "sm" | "md" | "lg";
export type PipelineFunnelLayout = "grid" | "chart";

export interface PipelineFunnelStage {
  /** Unique stage identifier (e.g. 'submitted', 'interview', 'joined') */
  id: string;
  /** Primary label displayed in uppercase overline style */
  label: string;
  /** Quantitative value or count for the stage */
  count: number | string;
  /** Optional hover title or tooltip description */
  description?: string;
  /** Whether this stage is currently selected as an active filter */
  isSelected?: boolean;
  /** Whether this stage cell is disabled */
  disabled?: boolean;
  /** Optional link navigation URL */
  href?: string;
  /** Optional click handler for this specific stage */
  onClick?: () => void;
  /** Optional custom icon or indicator */
  icon?: ReactNode;
  /** Optional aria-label */
  ariaLabel?: string;
  /** Optional semantic color for chart mode */
  color?: string;
}

export interface PipelineFunnelFooterItem {
  /** Optional item identifier */
  id?: string;
  /** Number or count to emphasize (e.g. 11, 1, 13) */
  count?: number | string;
  /** Descriptive label text (e.g. 'active in pipeline', 'on hold', 'rejected') */
  label: string;
  /** Optional click handler if this item serves as a filter shortcut */
  onClick?: () => void;
```

---

## 10. Responsive Behavior

- Adapts cleanly inside flex and CSS grid parents without horizontal overflow.
- Uses `tabular-nums` globally for stable numeric widths across viewport sizes.
- Interactive targets preserve comfortable hit areas for both mouse and touch input.

---

## 11. Related Components

- **Works well with / related:** [`KpiCard`](./KpiCard.md), [`BarChart`](./BarChart.md), [`DonutChart`](./DonutChart.md), [`Card`](./Card.md)
- **Verification gate:** `npm run verify:ds && npm run build`

---

## 12. Best Practices

- Prefer `<PipelineFunnel />` over building bespoke component copies in feature modules.
- Compose with existing Bolt primitives (`Icon`, `Button`, `Alert`, `Skeleton`, `Spinner`, `EmptyState`).
- Keep visual state driven solely by semantic tokens so future theme overrides work automatically.

---

## 13. Change Log

- **2026-12-23 (v1.0.0):** Generated comprehensive 13-section developer & design documentation page synced with current source types and tokens (1,035 total design tokens verified via `npm run verify:ds`).
