# RollingNumber

> **Category:** Display  
> **Source:** [`src/components/shared/RollingNumber/RollingNumber.tsx`](../../../src/components/shared/RollingNumber/RollingNumber.tsx)  
> **Import:** `import { RollingNumber } from "@/components/shared/RollingNumber";`  
> **Figma:** [Bolt \| Design System](https://www.figma.com/design/R4SLa0NOU3UHMfnEFJJmxp/Bolt-%7C-Design-System)

---

## 1. Component Overview

- **Purpose:** Animated odometer-style digit transition for headline KPI figures and counters.
- **When to use:** Highlighting numeric deltas inside `KpiCard` or earnings summaries.
- **When NOT to use (alternatives):** Dense table cells, form inputs, or rapidly ticking timers.
- **Key use cases:** Standardized UI across recruiter and employer portal views in SuperHire Portal.
- **Component category:** Display

---

## 2. Visual Examples

- **Default state:** Renders tokenized surface, border, and foreground values from `--rolling-number-*`.
- **Variants & sizes:** See [Variants and Options](#7-variants-and-options) and TypeScript union types below.
- **States:** Supports applicable states among `default`, `:hover`, `:active`, `:focus-visible`, `:disabled`, `loading`, `error`, and `success`.
- **Light & dark mode:** Light mode is currently active in `src/tokens/`. Dark mode semantic overrides (`[data-theme="dark"]`) are planned for Phase 3+.
- **Before / after migration:** Replace ad-hoc HTML/CSS elements with `<RollingNumber />` so styling, contrast, and behavior stay centrally governed by `npm run verify:ds`.

---

## 3. Anatomy

- **Structure:** Root span with `aria-label` (required) + Per-character static/animated slots (aria-hidden)
- **Sizing & spacing:** Controlled via Tier 3 component tokens (`--rolling-number-*`) aliased to Tier 2 `--space-*`, `--radius-*`, and `--size-*` tokens in [`src/tokens/components.css`](../../../src/tokens/components.css).
- **Required vs. optional:** Refer to the TypeScript interface in [Code Examples](#9-code-examples).

---

## 4. Usage Guidelines

### Do's
- Import `RollingNumber` from `@/components/shared/RollingNumber` or `@/components/shared`.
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

- **Tone & voice:** Formatted numeric string (e.g., `₹2,50,000`, `64%`).
- **Character limits & recommendations:** Short metric strings (≤ 16 chars).
- **Capitalization:** Sentence case unless matching proper nouns, acronyms, or uppercase `.text-style-overline` labels.
- **Punctuation:** Avoid trailing periods on labels, buttons, tags, and badges; use periods on full-sentence descriptions and errors.
- **Placeholders & errors:** Use realistic examples (not duplicate labels); make error messages specific and actionable.

---

## 6. Accessibility

- **WCAG target:** WCAG 2.1 AA (≥ 4.5:1 text contrast, ≥ 3:1 focus ring contrast).
- **Roles detected in source:** Semantic native HTML element / presentational.
- **ARIA attributes detected:** `aria-label`, `aria-hidden`.
- **Focus management:**
  - `:focus-visible` styles: **Inherited / non-interactive**
  - Ref forwarding (`forwardRef`): **Not yet wired**
  - Portal rendering (`createPortal`): **No**
  - Focus trap (`useFocusTrap`): **No**
- **Reduced motion:** Explicit `prefers-reduced-motion` block in CSS: **Yes**
- **Keyboard & screen readers:** Verify full Tab reachability, Enter/Space activation on interactive elements, and meaningful reading order.

---

## 7. Variants and Options

Refer to the exact TypeScript unions extracted from `src/components/shared/RollingNumber/RollingNumber.tsx` in [Section 9](#9-code-examples). Each documented variant maps 1:1 to a CSS Module class and Tier 3 token group under `--rolling-number-*`.

---

## 8. Behavior and Interactions

- **Click / tap:** Non-interactive or delegates interaction to child controls.
- **Hover & focus:** Interactive surfaces transition using `var(--motion-hover-in)` / `var(--motion-hover-out)` with `var(--motion-ease)`.
- **Animation & transitions:** Never uses `transition: all`; respects `@media (prefers-reduced-motion: reduce)`.
- **Loading / error / success:** Driven by explicit component props or composed with `Skeleton`, `Spinner`, `Alert`, and `Toast`.

---

## 9. Code Examples

### Design Tokens (`--rolling-number-*`)
```css
--rolling-number-duration: var(--motion-rolling-dur);
--rolling-number-distance: var(--motion-rolling-distance);
--rolling-number-blur: var(--motion-rolling-blur);
--rolling-number-ease: var(--motion-ease);
--rolling-number-stagger: var(--motion-stagger);
```

### Development — Basic Usage

```tsx
import { useState } from "react";
import { Button } from "@/components/shared/Button";
import { RollingNumber } from "@/components/shared/RollingNumber";
```

Examples below are extracted verbatim from the component's Storybook stories.

#### Interactive
```tsx
() => {
    const [val, setVal] = useState(125000);
    return (
      <div style={{ display: "flex", alignItems: "center", gap: "var(--space-4)" }}>
        <span className="text-style-heading-1">
          <RollingNumber value={`₹${val.toLocaleString("en-IN")}`} />
        </span>
        <Button size="sm" variant="secondary" onClick={() => setVal((n) => n + 15000)}>
          +15,000
        </Button>
      </div>
    );
  }
```

### Development — TypeScript Interface (`RollingNumber.tsx`)
```ts
import { useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import s from "./RollingNumber.module.css";

export interface RollingNumberProps {
  value: string | number;
  rollOnMount?: boolean;
  className?: string;
}

function parseNumericValue(text: string): number {
  const cleaned = text.replace(/[^0-9.-]/g, "");
  const n = Number.parseFloat(cleaned);
  return Number.isFinite(n) ? n : 0;
}

function toZeroMask(text: string): string {
  return text.replace(/\d/g, "0");
}

export function RollingNumber({
  value,
  rollOnMount = true,
  className,
}: RollingNumberProps) {
  const nextText = String(value);
  const initialPrev = rollOnMount ? toZeroMask(nextText) : nextText;
  const prevRef = useRef<string>(nextText);
  const [transition, setTransition] = useState<{
    prev: string;
    next: string;
    dir: 1 | -1;
    seq: number;
  }>(() => ({
    prev: initialPrev,
    next: nextText,
    dir: 1,
    seq: rollOnMount && initialPrev !== nextText ? 1 : 0,
  }));

  useEffect(() => {
    const prevText = prevRef.current;
    if (prevText === nextText) return;
    const prevNum = parseNumericValue(prevText);
    const nextNum = parseNumericValue(nextText);
```

---

## 10. Responsive Behavior

- Adapts cleanly inside flex and CSS grid parents without horizontal overflow.
- Uses `tabular-nums` globally for stable numeric widths across viewport sizes.
- Interactive targets preserve comfortable hit areas for both mouse and touch input.

---

## 11. Related Components

- **Works well with / related:** [`KpiCard`](./KpiCard.md), [`Skeleton`](./Skeleton.md), [`Badge`](./Badge.md)
- **Verification gate:** `npm run verify:ds && npm run build`

---

## 12. Best Practices

- Prefer `<RollingNumber />` over building bespoke component copies in feature modules.
- Compose with existing Bolt primitives (`Icon`, `Button`, `Alert`, `Skeleton`, `Spinner`, `EmptyState`).
- Keep visual state driven solely by semantic tokens so future theme overrides work automatically.

---

## 13. Change Log

- **2026-12-23 (v1.0.0):** Generated comprehensive 13-section developer & design documentation page synced with current source types and tokens (1,035 total design tokens verified via `npm run verify:ds`).
