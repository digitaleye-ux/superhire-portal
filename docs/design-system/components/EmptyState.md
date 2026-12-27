# EmptyState

> **Category:** Feedback / Display  
> **Source:** [`src/components/shared/EmptyState/EmptyState.tsx`](../../../src/components/shared/EmptyState/EmptyState.tsx)  
> **Import:** `import { EmptyState } from "@/components/shared/EmptyState";`  
> **Figma:** [Bolt \| Design System](https://www.figma.com/design/R4SLa0NOU3UHMfnEFJJmxp/Bolt-%7C-Design-System)

---

## 1. Component Overview

- **Purpose:** Standardized zero-data placeholder with icon, title, description, and next-step action.
- **When to use:** Tables, lists, or search results return zero items.
- **When NOT to use (alternatives):** Initial loading (`Skeleton`) or inline form errors (`Alert`).
- **Key use cases:** Standardized UI across recruiter and employer portal views in SuperHire Portal.
- **Component category:** Feedback / Display

---

## 2. Visual Examples

- **Default state:** Renders tokenized surface, border, and foreground values from `--empty-state-*`.
- **Variants & sizes:** See [Variants and Options](#7-variants-and-options) and TypeScript union types below.
- **States:** Supports applicable states among `default`, `:hover`, `:active`, `:focus-visible`, `:disabled`, `loading`, `error`, and `success`.
- **Light & dark mode:** Light mode is currently active in `src/tokens/`. Dark mode semantic overrides (`[data-theme="dark"]`) are planned for Phase 3+.
- **Before / after migration:** Replace ad-hoc HTML/CSS elements with `<EmptyState />` so styling, contrast, and behavior stay centrally governed by `npm run verify:ds`.

---

## 3. Anatomy

- **Structure:** Container (required) + Icon chip (optional) + Title (required) + Description (optional) + Action slot (optional)
- **Sizing & spacing:** Controlled via Tier 3 component tokens (`--empty-state-*`) aliased to Tier 2 `--space-*`, `--radius-*`, and `--size-*` tokens in [`src/tokens/components.css`](../../../src/tokens/components.css).
- **Required vs. optional:** Refer to the TypeScript interface in [Code Examples](#9-code-examples).

---

## 4. Usage Guidelines

### Do's
- Import `EmptyState` from `@/components/shared/EmptyState` or `@/components/shared`.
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

- **Tone & voice:** Helpful and encouraging. Explain why it's empty and offer a clear next action.
- **Character limits & recommendations:** Title ≤ 48 chars; description 1–2 short sentences.
- **Capitalization:** Sentence case unless matching proper nouns, acronyms, or uppercase `.text-style-overline` labels.
- **Punctuation:** Avoid trailing periods on labels, buttons, tags, and badges; use periods on full-sentence descriptions and errors.
- **Placeholders & errors:** Use realistic examples (not duplicate labels); make error messages specific and actionable.

---

## 6. Accessibility

- **WCAG target:** WCAG 2.1 AA (≥ 4.5:1 text contrast, ≥ 3:1 focus ring contrast).
- **Roles detected in source:** Semantic native HTML element / presentational.
- **ARIA attributes detected:** `aria-hidden`.
- **Focus management:**
  - `:focus-visible` styles: **Inherited / non-interactive**
  - Ref forwarding (`forwardRef`): **Yes**
  - Portal rendering (`createPortal`): **No**
  - Focus trap (`useFocusTrap`): **No**
- **Reduced motion:** Explicit `prefers-reduced-motion` block in CSS: **Global token override**
- **Keyboard & screen readers:** Verify full Tab reachability, Enter/Space activation on interactive elements, and meaningful reading order.

---

## 7. Variants and Options

Refer to the exact TypeScript unions extracted from `src/components/shared/EmptyState/EmptyState.types.ts` in [Section 9](#9-code-examples). Each documented variant maps 1:1 to a CSS Module class and Tier 3 token group under `--empty-state-*`.

---

## 8. Behavior and Interactions

- **Click / tap:** Non-interactive or delegates interaction to child controls.
- **Hover & focus:** Interactive surfaces transition using `var(--motion-hover-in)` / `var(--motion-hover-out)` with `var(--motion-ease)`.
- **Animation & transitions:** Never uses `transition: all`; respects `@media (prefers-reduced-motion: reduce)`.
- **Loading / error / success:** Driven by explicit component props or composed with `Skeleton`, `Spinner`, `Alert`, and `Toast`.

---

## 9. Code Examples

### Design Tokens (`--empty-state-*`)
```css
--empty-state-icon-bg: var(--color-bg-muted);
--empty-state-icon-fg: var(--color-fg-tertiary);
--empty-state-title-fg: var(--color-fg-primary);
--empty-state-desc-fg: var(--color-fg-tertiary);
--empty-state-padding-sm: var(--space-6);
--empty-state-padding-md: var(--space-12);
```

### Development — Basic Usage

```tsx
import { Button } from "@/components/shared/Button";
import { BriefcaseBusinessIcon } from "@/components/shared/Icon";
import { EmptyState } from "@/components/shared/EmptyState";
```

Examples below are extracted verbatim from the component's Storybook stories.

#### Default
```tsx
<EmptyState icon={<BriefcaseBusinessIcon size="md" />} title="No claimed roles yet" description="Claim roles from Explore to start submitting candidates." action={<Button size="sm">Explore open roles</Button>} />
```

### Development — TypeScript Interface (`EmptyState.types.ts`)
```ts
import type { HTMLAttributes, ReactNode } from "react";

export type EmptyStateSize = "sm" | "md";

export interface EmptyStateProps extends HTMLAttributes<HTMLDivElement> {
  icon?: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
  size?: EmptyStateSize;
}

```

---

## 10. Responsive Behavior

- Adapts cleanly inside flex and CSS grid parents without horizontal overflow.
- Uses `tabular-nums` globally for stable numeric widths across viewport sizes.
- Interactive targets preserve comfortable hit areas for both mouse and touch input.

---

## 11. Related Components

- **Works well with / related:** [`Button`](./Button.md), [`Table`](./Table.md), [`Card`](./Card.md), [`Icon`](./Icon.md)
- **Verification gate:** `npm run verify:ds && npm run build`

---

## 12. Best Practices

- Prefer `<EmptyState />` over building bespoke component copies in feature modules.
- Compose with existing Bolt primitives (`Icon`, `Button`, `Alert`, `Skeleton`, `Spinner`, `EmptyState`).
- Keep visual state driven solely by semantic tokens so future theme overrides work automatically.

---

## 13. Change Log

- **2026-12-23 (v1.0.0):** Generated comprehensive 13-section developer & design documentation page synced with current source types and tokens (1,035 total design tokens verified via `npm run verify:ds`).
