# ProgressBar

> **Category:** Feedback / Display  
> **Source:** [`src/components/shared/ProgressBar/ProgressBar.tsx`](../../../src/components/shared/ProgressBar/ProgressBar.tsx)  
> **Import:** `import { ProgressBar } from "@/components/shared/ProgressBar";`  
> **Figma:** [Bolt \| Design System](https://www.figma.com/design/R4SLa0NOU3UHMfnEFJJmxp/Bolt-%7C-Design-System)

---

## 1. Component Overview

- **Purpose:** Linear horizontal bar showing determinate percentage or indeterminate progress.
- **When to use:** Known completion percentage (KYC, uploads, quotas) or slim linear loading.
- **When NOT to use (alternatives):** Compact button/inline waits (`Spinner`) or multi-stage funnels (`PipelineFunnel`).
- **Key use cases:** Standardized UI across recruiter and employer portal views in SuperHire Portal.
- **Component category:** Feedback / Display

---

## 2. Visual Examples

- **Default state:** Renders tokenized surface, border, and foreground values from `--progress-*`.
- **Variants & sizes:** See [Variants and Options](#7-variants-and-options) and TypeScript union types below.
- **States:** Supports applicable states among `default`, `:hover`, `:active`, `:focus-visible`, `:disabled`, `loading`, `error`, and `success`.
- **Light & dark mode:** Light mode is currently active in `src/tokens/`. Dark mode semantic overrides (`[data-theme="dark"]`) are planned for Phase 3+.
- **Before / after migration:** Replace ad-hoc HTML/CSS elements with `<ProgressBar />` so styling, contrast, and behavior stay centrally governed by `npm run verify:ds`.

---

## 3. Anatomy

- **Structure:** Label row (optional: Label + Percentage value) + Track (required) + Fill bar (required)
- **Sizing & spacing:** Controlled via Tier 3 component tokens (`--progress-*`) aliased to Tier 2 `--space-*`, `--radius-*`, and `--size-*` tokens in [`src/tokens/components.css`](../../../src/tokens/components.css).
- **Required vs. optional:** Refer to the TypeScript interface in [Code Examples](#9-code-examples).

---

## 4. Usage Guidelines

### Do's
- Import `ProgressBar` from `@/components/shared/ProgressBar` or `@/components/shared`.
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

- **Tone & voice:** Short descriptive label (`Profile completion`).
- **Character limits & recommendations:** Label ≤ 36 chars.
- **Capitalization:** Sentence case unless matching proper nouns, acronyms, or uppercase `.text-style-overline` labels.
- **Punctuation:** Avoid trailing periods on labels, buttons, tags, and badges; use periods on full-sentence descriptions and errors.
- **Placeholders & errors:** Use realistic examples (not duplicate labels); make error messages specific and actionable.

---

## 6. Accessibility

- **WCAG target:** WCAG 2.1 AA (≥ 4.5:1 text contrast, ≥ 3:1 focus ring contrast).
- **Roles detected in source:** `role="progressbar"`.
- **ARIA attributes detected:** `aria-valuemin`, `aria-valuemax`, `aria-valuenow`, `aria-label`.
- **Focus management:**
  - `:focus-visible` styles: **Inherited / non-interactive**
  - Ref forwarding (`forwardRef`): **Yes**
  - Portal rendering (`createPortal`): **No**
  - Focus trap (`useFocusTrap`): **No**
- **Reduced motion:** Explicit `prefers-reduced-motion` block in CSS: **Yes**
- **Keyboard & screen readers:** Verify full Tab reachability, Enter/Space activation on interactive elements, and meaningful reading order.

---

## 7. Variants and Options

Refer to the exact TypeScript unions extracted from `src/components/shared/ProgressBar/ProgressBar.types.ts` in [Section 9](#9-code-examples). Each documented variant maps 1:1 to a CSS Module class and Tier 3 token group under `--progress-*`.

---

## 8. Behavior and Interactions

- **Click / tap:** Non-interactive or delegates interaction to child controls.
- **Hover & focus:** Interactive surfaces transition using `var(--motion-hover-in)` / `var(--motion-hover-out)` with `var(--motion-ease)`.
- **Animation & transitions:** Never uses `transition: all`; respects `@media (prefers-reduced-motion: reduce)`.
- **Loading / error / success:** Driven by explicit component props or composed with `Skeleton`, `Spinner`, `Alert`, and `Toast`.

---

## 9. Code Examples

### Design Tokens (`--progress-*`)
```css
--progress-track-bg: var(--color-bg-muted);
--progress-radius: var(--radius-full);
--progress-height-sm: var(--space-1);
--progress-height-md: var(--space-2);
--progress-height-lg: var(--space-3);
--progress-header-gap: var(--space-1-5);
--progress-label-fg: var(--color-fg-secondary);
--progress-value-fg: var(--color-fg-secondary);
--progress-disabled-fg: var(--color-fg-disabled);
--progress-disabled-fill: var(--color-border-strong);
--progress-brand-fill: var(--color-bg-brand);
--progress-success-fill: var(--color-bg-success);
--progress-warning-fill: var(--color-bg-warning);
--progress-danger-fill: var(--color-bg-danger);
--progress-info-fill: var(--color-bg-info);
```

### Development — Basic Usage

```tsx
import { ProgressBar } from "@/components/shared/ProgressBar";
```

Examples below are extracted verbatim from the component's Storybook stories.

#### Variants
```tsx
<div style={{ display: "flex", flexDirection: "column", gap: "var(--space-4)", width: "360px" }}>
  <ProgressBar label="Profile completion" value={72} showValue variant="brand" />
  <ProgressBar label="KYC verified" value={100} showValue variant="success" />
  <ProgressBar label="Job slots used" value={80} showValue variant="warning" />
  <ProgressBar label="Quota exceeded" value={96} showValue variant="danger" />
  <ProgressBar label="Uploading resume..." indeterminate variant="info" />
</div>
```

### Development — TypeScript Interface (`ProgressBar.types.ts`)
```ts
import type { HTMLAttributes, ReactNode } from "react";

export type ProgressBarVariant = "brand" | "success" | "warning" | "danger" | "info";
export type ProgressBarSize = "sm" | "md" | "lg";

export interface ProgressBarProps extends HTMLAttributes<HTMLDivElement> {
  value?: number;
  min?: number;
  max?: number;
  variant?: ProgressBarVariant;
  size?: ProgressBarSize;
  label?: ReactNode;
  showValue?: boolean;
  indeterminate?: boolean;
  disabled?: boolean;
}

```

---

## 10. Responsive Behavior

- Adapts cleanly inside flex and CSS grid parents without horizontal overflow.
- Uses `tabular-nums` globally for stable numeric widths across viewport sizes.
- Interactive targets preserve comfortable hit areas for both mouse and touch input.

---

## 11. Related Components

- **Works well with / related:** [`Spinner`](./Spinner.md), [`Skeleton`](./Skeleton.md), [`KpiCard`](./KpiCard.md), [`Alert`](./Alert.md)
- **Verification gate:** `npm run verify:ds && npm run build`

---

## 12. Best Practices

- Prefer `<ProgressBar />` over building bespoke component copies in feature modules.
- Compose with existing Bolt primitives (`Icon`, `Button`, `Alert`, `Skeleton`, `Spinner`, `EmptyState`).
- Keep visual state driven solely by semantic tokens so future theme overrides work automatically.

---

## 13. Change Log

- **2026-12-23 (v1.0.0):** Generated comprehensive 13-section developer & design documentation page synced with current source types and tokens (1,035 total design tokens verified via `npm run verify:ds`).
