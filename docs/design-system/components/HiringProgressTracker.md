# HiringProgressTracker

> **Category:** Complex / Display  
> **Source:** [`src/components/shared/HiringProgressTracker/HiringProgressTracker.tsx`](../../../src/components/shared/HiringProgressTracker/HiringProgressTracker.tsx)  
> **Import:** `import { HiringProgressTracker } from "@/components/shared/HiringProgressTracker";`  
> **Figma:** [Bolt \| Design System](https://www.figma.com/design/R4SLa0NOU3UHMfnEFJJmxp/Bolt-%7C-Design-System)

---

## 1. Component Overview

- **Purpose:** Vertical 6-milestone hiring journey timeline built on top of `Milestone` and `MilestoneTimeline`, supporting multi-round interview updates and optional employer round-update actions.
- **When to use:** Inside candidate detail drawers (`CandidateDetail`, `EmployerCandidateDetail`) to show stage progression.
- **When NOT to use (alternatives):** Standalone single milestone indicators (`Milestone`) or aggregate funnels (`PipelineFunnel`).
- **Key use cases:** Candidate status tracking in both recruiter and employer portals.
- **Component category:** Complex / Display

---

## 2. Visual Examples

- **Default state:** Renders tokenized typography and spacing (`--space-*`, `--font-size-*`, `--line-height-*`, `--font-weight-*`, `--color-fg-primary`).
- **States:** Maps timeline stage states to `MilestoneVariant` (`completed`, `current`, `warning`, `danger`, `upcoming`).
- **Light & dark mode:** Light mode is currently active in `src/tokens/`. Dark mode semantic overrides (`[data-theme="dark"]`) are planned for Phase 3+.

---

## 3. Anatomy

- **Structure:** Header (`Hiring progress`) + `MilestoneTimeline` list of `Milestone` items + optional nested interview rounds list + optional `LinkButton` (`Update Round N`) for employers.
- **Sizing & spacing:** Driven by `--space-*` and typography tokens (`--font-size-16`, `--font-size-14`, `--line-height-24`, `--line-height-20`).
- **Required vs. optional:** Refer to the TypeScript interface in [Code Examples](#9-code-examples).

---

## 4. Usage Guidelines

### Do's
- Import `HiringProgressTracker` from `@/components/shared/HiringProgressTracker` or `@/components/shared`.
- Omit `onUpdateRound` in recruiter-facing views so private employer notes after `—` are automatically stripped.

### Don'ts
- Do not build bespoke timeline markup with inline borders/dots.

---

## 5. Content Guidelines

- **Tone & voice:** Concise stage titles and factual round updates.
- **Capitalization:** Sentence case throughout.
- **Punctuation:** Full sentences may end with periods; labels and dates should not.

---

## 6. Accessibility

- **WCAG target:** WCAG 2.1 AA (≥ 4.5:1 text contrast, ≥ 3:1 focus ring contrast).
- **Roles detected in source:** Semantic heading, ordered/unordered lists (`MilestoneTimeline`, `ul`).
- **ARIA attributes detected:** `aria-label`.
- **Focus management:**
  - `:focus-visible` styles: **Inherited from `LinkButton`**
  - Ref forwarding (`forwardRef`): **No**
  - Portal rendering (`createPortal`): **No**
  - Focus trap (`useFocusTrap`): **No**
- **Reduced motion:** Global token override via `prefers-reduced-motion`.

---

## 7. Variants and Options

- `alwaysExpanded?: boolean` — expands descriptions for every stage (useful for demos/reels).
- `currentInterviewRound?: number` — defaults to `1`.
- `onUpdateRound?: (round: number) => void` — enables employer-only round update action links.

---

## 8. Behavior and Interactions

- **Click / tap:** `onUpdateRound(round)` opens the employer round update composer.
- **Privacy guard:** When `onUpdateRound` is omitted (recruiter view), employer-only free-text suffixes after `—` are hidden.

---

## 9. Code Examples

### Development — Basic Usage
```tsx
import { HiringProgressTracker } from "@/components/shared/HiringProgressTracker";

<HiringProgressTracker detail={detail} />
```

### Development — TypeScript Interface (`HiringProgressTracker.tsx`)
```ts
interface HiringProgressTrackerProps {
  detail: CandidateDetail;
  alwaysExpanded?: boolean;
  currentInterviewRound?: number;
  onUpdateRound?: (round: number) => void;
}
```

---

## 10. Responsive Behavior

- Stacks vertically inside side drawers and scrollable detail panels with zero horizontal overflow.

---

## 11. Related Components

- **Works well with / related:** [`Milestone`](./Milestone.md), [`LinkButton`](./LinkButton.md), [`StageCompactBar`](./StageCompactBar.md), [`CandidateOverviewHeader`](./CandidateOverviewHeader.md)
- **Verification gate:** `npm run verify:ds && npm run build`

---

## 12. Best Practices

- Keep `CandidateDetail` stage arrays ordered chronologically so connectors reflect progress accurately.

---

## 13. Change Log

- **2026-12-23 (v1.0.0):** Promoted from `src/proto/hiring-progress/` to `src/components/shared/HiringProgressTracker`, exported from the shared barrel, and documented (1,035 total design tokens verified via `npm run verify:ds`).
