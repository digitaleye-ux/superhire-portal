# Milestone

> **Category:** Display  
> **Source:** [`src/components/shared/Milestone/Milestone.tsx`](../../../src/components/shared/Milestone/Milestone.tsx)  
> **Import:** `import { Milestone } from "@/components/shared/Milestone";`  
> **Figma:** [Bolt \| Design System](https://www.figma.com/design/R4SLa0NOU3UHMfnEFJJmxp/Bolt-%7C-Design-System)

---

## 1. Component Overview

- **Purpose:** Vertical ordered progression spine (`MilestoneTimeline` + `Milestone`) displaying hiring or payout stages.
- **When to use:** Showing chronological progress through discrete stages.
- **When NOT to use (alternatives):** Aggregate stage counts (`PipelineFunnel`).
- **Key use cases:** Standardized UI across recruiter and employer portal views in SuperHire Portal.
- **Component category:** Display

---

## 2. Visual Examples

- **Default state:** Renders tokenized surface, border, and foreground values from `--milestone-*`.
- **Variants & sizes:** See [Variants and Options](#7-variants-and-options) and TypeScript union types below.
- **States:** Supports applicable states among `default`, `:hover`, `:active`, `:focus-visible`, `:disabled`, `loading`, `error`, and `success`.
- **Light & dark mode:** Light mode is currently active in `src/tokens/`. Dark mode semantic overrides (`[data-theme="dark"]`) are planned for Phase 3+.
- **Before / after migration:** Replace ad-hoc HTML/CSS elements with `<Milestone />` so styling, contrast, and behavior stay centrally governed by `npm run verify:ds`.

---

## 3. Anatomy

- **Structure:** Ordered list (required) + Node circle (required) + Connector spine (except last) + Title (required) + Date/Badge (optional) + Description/Outcome (optional)
- **Sizing & spacing:** Controlled via Tier 3 component tokens (`--milestone-*`) aliased to Tier 2 `--space-*`, `--radius-*`, and `--size-*` tokens in [`src/tokens/components.css`](../../../src/tokens/components.css).
- **Required vs. optional:** Refer to the TypeScript interface in [Code Examples](#9-code-examples).

---

## 4. Usage Guidelines

### Do's
- Import `Milestone` from `@/components/shared/Milestone` or `@/components/shared`.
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

- **Tone & voice:** Past tense for completed, present participle for current, concise dates.
- **Character limits & recommendations:** Title ≤ 32 chars; description ≤ 120 chars.
- **Capitalization:** Sentence case unless matching proper nouns, acronyms, or uppercase `.text-style-overline` labels.
- **Punctuation:** Avoid trailing periods on labels, buttons, tags, and badges; use periods on full-sentence descriptions and errors.
- **Placeholders & errors:** Use realistic examples (not duplicate labels); make error messages specific and actionable.

---

## 6. Accessibility

- **WCAG target:** WCAG 2.1 AA (≥ 4.5:1 text contrast, ≥ 3:1 focus ring contrast).
- **Roles detected in source:** Semantic native HTML element / presentational.
- **ARIA attributes detected:** `aria-label`, `aria-current`, `aria-hidden`.
- **Focus management:**
  - `:focus-visible` styles: **Inherited / non-interactive**
  - Ref forwarding (`forwardRef`): **Yes**
  - Portal rendering (`createPortal`): **No**
  - Focus trap (`useFocusTrap`): **No**
- **Reduced motion:** Explicit `prefers-reduced-motion` block in CSS: **Global token override**
- **Keyboard & screen readers:** Verify full Tab reachability, Enter/Space activation on interactive elements, and meaningful reading order.

---

## 7. Variants and Options

Refer to the exact TypeScript unions extracted from `src/components/shared/Milestone/Milestone.types.ts` in [Section 9](#9-code-examples). Each documented variant maps 1:1 to a CSS Module class and Tier 3 token group under `--milestone-*`.

---

## 8. Behavior and Interactions

- **Click / tap:** Non-interactive or delegates interaction to child controls.
- **Hover & focus:** Interactive surfaces transition using `var(--motion-hover-in)` / `var(--motion-hover-out)` with `var(--motion-ease)`.
- **Animation & transitions:** Never uses `transition: all`; respects `@media (prefers-reduced-motion: reduce)`.
- **Loading / error / success:** Driven by explicit component props or composed with `Skeleton`, `Spinner`, `Alert`, and `Toast`.

---

## 9. Code Examples

### Design Tokens (`--milestone-*`)
```css
--milestone-line-bg: var(--color-border-default);
--milestone-line-completed-bg: var(--color-bg-brand);
--milestone-node-bg: var(--color-bg-surface);
--milestone-node-border: var(--color-border-default);
--milestone-completed-bg: var(--color-bg-brand);
--milestone-completed-fg: var(--color-fg-on-brand);
--milestone-current-border: var(--color-border-brand);
--milestone-current-halo: var(--shadow-focus-brand);
--milestone-warning-border: var(--color-border-warning);
--milestone-warning-bg: var(--color-bg-warning-subtle);
--milestone-danger-border: var(--color-border-danger);
--milestone-danger-bg: var(--color-bg-danger-subtle);
--milestone-title-fg: var(--color-fg-primary);
--milestone-title-muted-fg: var(--color-fg-tertiary);
--milestone-meta-fg: var(--color-fg-tertiary);
--milestone-detail-fg: var(--color-fg-secondary);
--milestone-warning-fg: var(--color-fg-warning);
--milestone-danger-fg: var(--color-fg-danger);
```

### Development — Basic Usage

```tsx
import { Milestone, MilestoneTimeline } from "@/components/shared/Milestone";
```

Examples below are extracted verbatim from the component's Storybook stories.

#### Timeline
```tsx
<div style={{ width: "360px" }}>
  <MilestoneTimeline>
    <Milestone title="Submitted" variant="completed" date="12 Dec" outcome="Reviewed by SuperHire" connectorDone />
    <Milestone title="Employer interview" variant="current" date="18 Dec" description="Round 2 scheduled." />
    <Milestone title="Offer extended" variant="upcoming" isLast />
  </MilestoneTimeline>
</div>
```

### Development — TypeScript Interface (`Milestone.types.ts`)
```ts
import type { HTMLAttributes, ReactNode } from "react";

/**
 * Semantic milestone status variants:
 * - "completed": Milestone successfully passed (solid brand purple circle + white checkmark)
 * - "current": In-progress active milestone (purple ring with bullseye dot + soft lavender halo)
 * - "upcoming": Future milestone not yet reached (neutral muted ring)
 * - "warning": Paused or on-hold milestone (amber ring + pause icon)
 * - "danger": Unsuccessful, closed, or rejected milestone (red ring + X icon)
 */
export type MilestoneVariant =
  | "completed"
  | "current"
  | "upcoming"
  | "warning"
  | "danger";

export interface MilestoneProps extends Omit<HTMLAttributes<HTMLLIElement>, "title"> {
  /** Numerical step indicator (e.g. 1, 2, 3) */
  step?: number | string;
  /** Milestone title / label */
  title: ReactNode;
  /** State variant: "completed" | "current" | "upcoming" | "warning" | "danger" */
  variant: MilestoneVariant;
  /** Date or timestamp string rendered in text-style-label-3 tertiary */
  date?: ReactNode;
  /** Main description or active update text */
  description?: ReactNode;
  /** Completed outcome text (rendered when milestone is completed) */
  outcome?: ReactNode;
  /** Optional badge or tag displayed in the milestone header */
  badge?: ReactNode;
  /** Whether the connector spine below this milestone should be filled (brand purple) */
  connectorDone?: boolean;
  /** Whether this is the last milestone in the sequence (hides trailing track) */
  isLast?: boolean;
  /** Optional custom node override */
  customNode?: ReactNode;
  /** Optional extra content or action button */
  children?: ReactNode;
}

export interface MilestoneTimelineProps extends HTMLAttributes<HTMLOListElement> {
  /** Ordered list of Milestone items */
  children: ReactNode;
```

---

## 10. Responsive Behavior

- Adapts cleanly inside flex and CSS grid parents without horizontal overflow.
- Uses `tabular-nums` globally for stable numeric widths across viewport sizes.
- Interactive targets preserve comfortable hit areas for both mouse and touch input.

---

## 11. Related Components

- **Works well with / related:** [`Badge`](./Badge.md), [`Card`](./Card.md), [`Icon`](./Icon.md), [`Divider`](./Divider.md)
- **Verification gate:** `npm run verify:ds && npm run build`

---

## 12. Best Practices

- Prefer `<Milestone />` over building bespoke component copies in feature modules.
- Compose with existing Bolt primitives (`Icon`, `Button`, `Alert`, `Skeleton`, `Spinner`, `EmptyState`).
- Keep visual state driven solely by semantic tokens so future theme overrides work automatically.

---

## 13. Change Log

- **2026-12-23 (v1.0.0):** Generated comprehensive 13-section developer & design documentation page synced with current source types and tokens (1,035 total design tokens verified via `npm run verify:ds`).
