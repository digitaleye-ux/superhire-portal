# Alert

> **Category:** Feedback  
> **Source:** [`src/components/shared/Alert/Alert.tsx`](../../../src/components/shared/Alert/Alert.tsx)  
> **Import:** `import { Alert } from "@/components/shared/Alert";`  
> **Figma:** [Bolt \| Design System](https://www.figma.com/design/R4SLa0NOU3UHMfnEFJJmxp/Bolt-%7C-Design-System)

---

## 1. Component Overview

- **Purpose:** Inline, persistent contextual status and callout banner inside forms, cards, drawers, or page headers.
- **When to use:** Feedback must stay visible in document flow until resolved or dismissed.
- **When NOT to use (alternatives):** Transient action confirmations (`Toast`) or compact inline status pills (`Badge`).
- **Key use cases:** Standardized UI across recruiter and employer portal views in SuperHire Portal.
- **Component category:** Feedback

---

## 2. Visual Examples

- **Default state:** Renders tokenized surface, border, and foreground values from `--alert-*`.
- **Variants & sizes:** See [Variants and Options](#7-variants-and-options) and TypeScript union types below.
- **States:** Supports applicable states among `default`, `:hover`, `:active`, `:focus-visible`, `:disabled`, `loading`, `error`, and `success`.
- **Light & dark mode:** Light mode is currently active in `src/tokens/`. Dark mode semantic overrides (`[data-theme="dark"]`) are planned for Phase 3+.
- **Before / after migration:** Replace ad-hoc HTML/CSS elements with `<Alert />` so styling, contrast, and behavior stay centrally governed by `npm run verify:ds`.

---

## 3. Anatomy

- **Structure:** Surface container (required) + Leading icon (optional) + Title (optional) + Description (optional) + Action slot (optional) + Dismiss button (optional)
- **Sizing & spacing:** Controlled via Tier 3 component tokens (`--alert-*`) aliased to Tier 2 `--space-*`, `--radius-*`, and `--size-*` tokens in [`src/tokens/components.css`](../../../src/tokens/components.css).
- **Required vs. optional:** Refer to the TypeScript interface in [Code Examples](#9-code-examples).

---

## 4. Usage Guidelines

### Do's
- Import `Alert` from `@/components/shared/Alert` or `@/components/shared`.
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

- **Tone & voice:** Clear, calm, actionable. Explain what happened and how to proceed.
- **Character limits & recommendations:** Title ≤ 60 chars; description 1–2 short sentences (≤ 160 chars).
- **Capitalization:** Sentence case unless matching proper nouns, acronyms, or uppercase `.text-style-overline` labels.
- **Punctuation:** Avoid trailing periods on labels, buttons, tags, and badges; use periods on full-sentence descriptions and errors.
- **Placeholders & errors:** Use realistic examples (not duplicate labels); make error messages specific and actionable.

---

## 6. Accessibility

- **WCAG target:** WCAG 2.1 AA (≥ 4.5:1 text contrast, ≥ 3:1 focus ring contrast).
- **Roles detected in source:** `role={isAssertive ? "alert" : "status"}`.
- **ARIA attributes detected:** `aria-live`, `aria-hidden`.
- **Focus management:**
  - `:focus-visible` styles: **Inherited / non-interactive**
  - Ref forwarding (`forwardRef`): **Yes**
  - Portal rendering (`createPortal`): **No**
  - Focus trap (`useFocusTrap`): **No**
- **Reduced motion:** Explicit `prefers-reduced-motion` block in CSS: **Yes**
- **Keyboard & screen readers:** Verify full Tab reachability, Enter/Space activation on interactive elements, and meaningful reading order.

---

## 7. Variants and Options

Refer to the exact TypeScript unions extracted from `src/components/shared/Alert/Alert.types.ts` in [Section 9](#9-code-examples). Each documented variant maps 1:1 to a CSS Module class and Tier 3 token group under `--alert-*`.

---

## 8. Behavior and Interactions

- **Click / tap:** Supports callbacks: `onDismiss`.
- **Hover & focus:** Interactive surfaces transition using `var(--motion-hover-in)` / `var(--motion-hover-out)` with `var(--motion-ease)`.
- **Animation & transitions:** Never uses `transition: all`; respects `@media (prefers-reduced-motion: reduce)`.
- **Loading / error / success:** Driven by explicit component props or composed with `Skeleton`, `Spinner`, `Alert`, and `Toast`.

---

## 9. Code Examples

### Design Tokens (`--alert-*`)
```css
--alert-radius: var(--radius-md);
--alert-border-width: var(--border-width-thin);
--alert-padding-y: var(--space-3);
--alert-padding-x: var(--space-4);
--alert-padding-y-sm: var(--space-2);
--alert-padding-x-sm: var(--space-3);
--alert-gap: var(--space-3);
--alert-content-gap: var(--space-1);
--alert-neutral-bg: var(--color-bg-subtle);
--alert-neutral-border: var(--color-border-default);
--alert-neutral-fg: var(--color-fg-primary);
--alert-neutral-icon: var(--color-fg-tertiary);
--alert-info-bg: var(--color-bg-info-subtle);
--alert-info-border: var(--color-border-info-subtle);
--alert-info-fg: var(--color-fg-info);
--alert-info-icon: var(--color-fg-info);
--alert-success-bg: var(--color-bg-success-subtle);
--alert-success-border: var(--color-border-success-subtle);
--alert-success-fg: var(--color-fg-success);
--alert-success-icon: var(--color-fg-success);
```

### Development — Basic Usage

```tsx
import { Button } from "@/components/shared/Button";
import { Alert } from "@/components/shared/Alert";
```

Examples below are extracted verbatim from the component's Storybook stories.

#### All Variants
```tsx
<div style={{ display: "flex", flexDirection: "column", gap: "var(--space-3)", maxWidth: "560px" }}>
  <Alert variant="neutral" title="Note" description="Payout cycles close on the 25th of every month." />
  <Alert variant="info" title="KYC under review" description="Verification usually takes 1–2 business days." />
  <Alert variant="success" title="Bank account verified" description="You are ready to receive payouts." />
  <Alert variant="warning" title="Plan limit approaching" description="You have 1 job slot remaining on your current plan." dismissible onDismiss={() => {}} />
  <Alert
    variant="danger"
    title="Payment failed"
    description="Please update your billing method to avoid interruption."
    action={<Button size="xs" variant="secondary">Update card</Button>}
  />
</div>
```

### Development — TypeScript Interface (`Alert.types.ts`)
```ts
import type { HTMLAttributes, ReactNode } from "react";

export type AlertVariant = "neutral" | "info" | "success" | "warning" | "danger";
export type AlertSize = "sm" | "md";

export interface AlertProps extends Omit<HTMLAttributes<HTMLDivElement>, "title"> {
  variant?: AlertVariant;
  size?: AlertSize;
  title?: ReactNode;
  description?: ReactNode;
  icon?: ReactNode | false;
  action?: ReactNode;
  dismissible?: boolean;
  dismissLabel?: string;
  onDismiss?: () => void;
}

```

---

## 10. Responsive Behavior

- Adapts cleanly inside flex and CSS grid parents without horizontal overflow.
- Uses `tabular-nums` globally for stable numeric widths across viewport sizes.
- Interactive targets preserve comfortable hit areas for both mouse and touch input.

---

## 11. Related Components

- **Works well with / related:** [`Toast`](./Toast.md), [`Badge`](./Badge.md), [`IconButton`](./IconButton.md), [`Button`](./Button.md)
- **Verification gate:** `npm run verify:ds && npm run build`

---

## 12. Best Practices

- Prefer `<Alert />` over building bespoke component copies in feature modules.
- Compose with existing Bolt primitives (`Icon`, `Button`, `Alert`, `Skeleton`, `Spinner`, `EmptyState`).
- Keep visual state driven solely by semantic tokens so future theme overrides work automatically.

---

## 13. Change Log

- **2026-12-23 (v1.0.0):** Generated comprehensive 13-section developer & design documentation page synced with current source types and tokens (1,035 total design tokens verified via `npm run verify:ds`).
