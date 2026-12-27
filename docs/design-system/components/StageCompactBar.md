# StageCompactBar

> **Category:** Complex / Actions  
> **Source:** [`src/components/shared/StageCompactBar/StageCompactBar.tsx`](../../../src/components/shared/StageCompactBar/StageCompactBar.tsx)  
> **Import:** `import { StageCompactBar } from "@/components/shared/StageCompactBar";`  
> **Figma:** [Bolt \| Design System](https://www.figma.com/design/R4SLa0NOU3UHMfnEFJJmxp/Bolt-%7C-Design-System)

---

## 1. Component Overview

- **Purpose:** Compact employer decision and stage-transition bar supporting primary next-stage CTA, dropdown stage switcher, retention verification, quick-note chips, and rejection/on-hold feedback composers.
- **When to use:** Sticky footer inside `EmployerCandidateDetail` for advancing or pausing candidates.
- **When NOT to use (alternatives):** Simple button pairs (`Button`) or read-only status indicators (`Badge`).
- **Key use cases:** Employer candidate shortlist, interview, offer, joined, hold, drop, and reject workflows.
- **Component category:** Complex / Actions

---

## 2. Visual Examples

- **Default state:** Renders fully tokenized surface, border, typography, and motion styles (`--color-bg-surface`, `--color-border-subtle`, `--color-bg-brand-subtle`, `--color-fg-brand`, `--color-bg-warning-subtle`, `--color-border-warning-subtle`, `--color-fg-success`, `--radius-lg`, `--motion-ease`).
- **States:** Adapts per `CandidateStatus` (`employer-review`, `shortlisted`, `interview`, `offered`, `joined`, `on-hold`, `dropped`, `rejected`).
- **Light & dark mode:** Light mode is currently active in `src/tokens/`. Dark mode semantic overrides (`[data-theme="dark"]`) are planned for Phase 3+.

---

## 3. Anatomy

- **Structure:** Region bar with current stage context + primary CTA `Button` + stage selector `Dropdown` + expandable note/feedback composer (`Input`, `Textarea`).
- **Sizing & spacing:** Driven by `--space-*`, `--border-width-thin`, `--radius-lg`, `--font-size-14`, `--line-height-20`.
- **Required vs. optional:** Refer to `StagePrototypeProps` in `src/components/shared/StageCompactBar/types.ts`.

---

## 4. Usage Guidelines

### Do's
- Import `StageCompactBar` and `StagePrototypeProps` from `@/components/shared/StageCompactBar` or `@/components/shared`.
- Gate post-shortlist transitions with `canAdvancePostShortlist` and fee displays with `canViewFeeAmounts`.

### Don'ts
- Do not reintroduce undefined legacy token aliases (`--border-subtle`, `--color-brand-*`, `--ease-out`).

---

## 5. Content Guidelines

- **Tone & voice:** Action-oriented CTAs (`Move to Interview`, `Extend Offer`, `Mark as Joined`, `Reopen candidate`).
- **Capitalization:** Sentence case on stage options and quick notes.
- **Punctuation:** Avoid trailing periods on buttons and stage labels.

---

## 6. Accessibility

- **WCAG target:** WCAG 2.1 AA (≥ 4.5:1 text contrast, ≥ 3:1 focus ring contrast).
- **Roles detected in source:** `role="region"`.
- **ARIA attributes detected:** `aria-label`.
- **Focus management:**
  - `:focus-visible` styles: **Inherited from `Button`, `Dropdown`, `Input`, `Textarea`**
  - Ref forwarding (`forwardRef`): **No**
  - Portal rendering (`createPortal`): **No**
  - Focus trap (`useFocusTrap`): **No**
- **Reduced motion:** Global token override via `prefers-reduced-motion`.

---

## 7. Variants and Options

Supports all `CandidateStatus` values with automatic next-stage mapping via `NEXT_PRIMARY_STAGE` and suggested `QUICK_NOTES_BY_STAGE`.

---

## 8. Behavior and Interactions

- **Click / tap:** `onTransitionStage(nextStatus, note?, interviewRound?, finalCtcLpa?)` commits transitions.
- **Retention:** `onConfirmRetention` verifies closure retention milestones.
- **External triggers:** Supports controlled `updateRequest`, `rejectRequest`, and `noteRequest` triggers from parent detail views.

---

## 9. Code Examples

### Development — Basic Usage
```tsx
import { StageCompactBar } from "@/components/shared/StageCompactBar";

<StageCompactBar
  status={candidate.status}
  earningModel={candidate.earningModel}
  commissionLabel={candidate.commissionLabel}
  candidateName={candidate.name}
  canAdvancePostShortlist
  canViewFeeAmounts
  retentionVerified={false}
  onTransitionStage={handleTransition}
  onConfirmRetention={handleConfirmRetention}
/>
```

---

## 10. Responsive Behavior

- Designed as a sticky drawer footer that collapses cleanly onto multiple lines on narrower widths.

---

## 11. Related Components

- **Works well with / related:** [`Button`](./Button.md), [`Dropdown`](./Dropdown.md), [`Input`](./Input.md), [`Textarea`](./Textarea.md), [`HiringProgressTracker`](./HiringProgressTracker.md)
- **Verification gate:** `npm run verify:ds && npm run build`

---

## 12. Best Practices

- Keep primary stage transitions reversible where appropriate (`Reopen candidate`) and capture concise feedback on rejections.

---

## 13. Change Log

- **2026-12-23 (v1.0.0):** Promoted from `src/proto/shortlist-decision/` to `src/components/shared/StageCompactBar`, replaced 21 undefined legacy CSS token aliases with current `global.css` tokens, and documented (1,035 total design tokens verified via `npm run verify:ds`).
