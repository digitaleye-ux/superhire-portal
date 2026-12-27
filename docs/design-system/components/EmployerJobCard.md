# EmployerJobCard

> **Category:** Display / Domain Cards  
> **Source:** [`src/components/shared/EmployerJobCard/EmployerJobCard.tsx`](../../../src/components/shared/EmployerJobCard/EmployerJobCard.tsx)  
> **Import:** `import { EmployerJobCard } from "@/components/shared/EmployerJobCard";`  
> **Figma:** [Bolt \| Design System](https://www.figma.com/design/R4SLa0NOU3UHMfnEFJJmxp/Bolt-%7C-Design-System)

---

## 1. Component Overview

- **Purpose:** Employer-facing job card displaying role summary, status/priority badges, team name, needs-review and active pipeline counts, and management actions (view candidates, edit, pause/resume, close/reopen).
- **When to use:** Rendering job lists in the employer portal.
- **When NOT to use (alternatives):** Recruiter-facing job cards (`JobCard`) or generic containers (`Card`).
- **Key use cases:** Employer jobs dashboard and pipeline management in SuperHire Portal.
- **Component category:** Display / Domain Cards

---

## 2. Visual Examples

- **Default state:** Renders tokenized surface, border, and foreground values from `--card-*`, `--space-*`, and `--motion-*`.
- **States:** `default`, `:hover`, `:focus-visible`, `isSelected`, and permission-gated actions (`canManageJob`).
- **Light & dark mode:** Light mode is currently active in `src/tokens/`. Dark mode semantic overrides (`[data-theme="dark"]`) are planned for Phase 3+.

---

## 3. Anatomy

- **Structure:** Header (role title + status/priority badges + kebab `ActionMenu`) + Body (metadata row + team/tag info) + Footer (`Divider` + pipeline counts + view candidates action).
- **Sizing & spacing:** Driven by `--card-*`, `--space-*`, `--icon-button-size-sm`, and `--line-height-*`.
- **Required vs. optional:** Refer to the TypeScript interface in [Code Examples](#9-code-examples).

---

## 4. Usage Guidelines

### Do's
- Import `EmployerJobCard` from `@/components/shared/EmployerJobCard` or `@/components/shared`.
- Gate destructive/edit actions cleanly with `canManageJob`.

### Don'ts
- Do not hand-roll employer job card markup in feature folders.
- Do not import icons directly from `lucide-react` — always use `@/components/shared/Icon`.

---

## 5. Content Guidelines

- **Tone & voice:** Concise operational copy for hiring teams.
- **Capitalization:** Sentence case on badges, tags, and action labels.
- **Punctuation:** Avoid trailing periods on counts, tags, and buttons.

---

## 6. Accessibility

- **WCAG target:** WCAG 2.1 AA (≥ 4.5:1 text contrast, ≥ 3:1 focus ring contrast).
- **Roles detected in source:** `role="button"`.
- **ARIA attributes detected:** `aria-label`, `aria-expanded`, `aria-hidden`.
- **Focus management:**
  - `:focus-visible` styles: **Yes**
  - Ref forwarding (`forwardRef`): **No**
  - Portal rendering (`createPortal`): **No**
  - Focus trap (`useFocusTrap`): **No**
- **Reduced motion:** Global token override via `prefers-reduced-motion`.

---

## 7. Variants and Options

Controlled via `job.status`, `canManageJob`, `isSelected`, and optional `onReopenRole`.

---

## 8. Behavior and Interactions

- **Click / tap:** `onSelect`, `onViewCandidates`, `onEdit`, `onTogglePause`, `onCloseRole`, `onReopenRole`.
- **Hover & focus:** Interactive border and elevation transitions use `--motion-hover-in` and `--motion-ease`.

---

## 9. Code Examples

### Development — Basic Usage
```tsx
import { EmployerJobCard } from "@/components/shared/EmployerJobCard";

<EmployerJobCard
  job={job}
  needsReviewCount={4}
  activePipelineCount={12}
  canManageJob
  onSelect={() => {}}
  onViewCandidates={() => {}}
  onEdit={() => {}}
  onTogglePause={() => {}}
  onCloseRole={() => {}}
/>
```

### Development — TypeScript Interface (`EmployerJobCard.types.ts`)
```ts
import type { MarketplaceJob } from "@/store";

export interface EmployerJobCardProps {
  job: MarketplaceJob;
  teamName?: string;
  canManageJob?: boolean;
  needsReviewCount: number;
  activePipelineCount: number;
  isSelected?: boolean;
  onSelect: () => void;
  onViewCandidates: () => void;
  onEdit: () => void;
  onTogglePause: () => void;
  onCloseRole: () => void;
  onReopenRole?: () => void;
  className?: string;
}
```

---

## 10. Responsive Behavior

- Designed for equal-height CSS Grid and Flex layouts with `tabular-nums` on pipeline counts.

---

## 11. Related Components

- **Works well with / related:** [`Card`](./Card.md), [`JobCard`](./JobCard.md), [`EmployerCandidateCard`](./EmployerCandidateCard.md), [`Tag`](./Tag.md), [`ActionMenu`](./ActionMenu.md)
- **Verification gate:** `npm run verify:ds && npm run build`

---

## 12. Best Practices

- Note: Currently references `MarketplaceJob` from `@/store`; consider extracting a standalone view-model interface if publishing outside this repository.

---

## 13. Change Log

- **2026-12-23 (v1.0.0):** Promoted from `src/components/employer/EmployerJobCard` to `src/components/shared/EmployerJobCard`, exported from the shared barrel, and documented (1,035 total design tokens verified via `npm run verify:ds`).
