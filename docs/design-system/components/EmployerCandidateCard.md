# EmployerCandidateCard

> **Category:** Display / Domain Cards  
> **Source:** [`src/components/shared/EmployerCandidateCard/EmployerCandidateCard.tsx`](../../../src/components/shared/EmployerCandidateCard/EmployerCandidateCard.tsx)  
> **Import:** `import { EmployerCandidateCard } from "@/components/shared/EmployerCandidateCard";`  
> **Figma:** [Bolt \| Design System](https://www.figma.com/design/R4SLa0NOU3UHMfnEFJJmxp/Bolt-%7C-Design-System)

---

## 1. Component Overview

- **Purpose:** Employer-facing candidate card displaying candidate name, avatar, status badge (using shared `formatCandidateStatusLabel` and `STATUS_TAG_VARIANT`), role metadata, CTC/experience/notice details, and selection action.
- **When to use:** Rendering candidate review and pipeline grids in the employer portal.
- **When NOT to use (alternatives):** Recruiter-facing candidate cards (`CandidateCard`) or generic containers (`Card`).
- **Key use cases:** Employer candidate list and split-view review workflows in SuperHire Portal.
- **Component category:** Display / Domain Cards

---

## 2. Visual Examples

- **Default state:** Renders tokenized surface, border, and foreground values from `--card-*`, `--space-*`, and `--motion-*`.
- **States:** `default`, `:hover`, `:focus-visible`, and `isSelected`.
- **Light & dark mode:** Light mode is currently active in `src/tokens/`. Dark mode semantic overrides (`[data-theme="dark"]`) are planned for Phase 3+.

---

## 3. Anatomy

- **Structure:** Header (`Avatar` + candidate name + status `Badge`) + Body (role title + metadata row) + Footer (`Divider` + commission/review cue + action link).
- **Sizing & spacing:** Driven by `--card-*`, `--space-*`, `--icon-button-size-sm`, and `--line-height-*`.
- **Required vs. optional:** Refer to the TypeScript interface in [Code Examples](#9-code-examples).

---

## 4. Usage Guidelines

### Do's
- Import `EmployerCandidateCard` from `@/components/shared/EmployerCandidateCard` or `@/components/shared`.
- Reuse `formatCandidateCtc`, `formatCandidateStatusLabel`, and `STATUS_TAG_VARIANT` from `@/components/shared/CandidateCard`.

### Don'ts
- Do not hand-roll employer candidate card markup in feature folders.
- Do not import status helpers from `src/proto/`.

---

## 5. Content Guidelines

- **Tone & voice:** Concise, scannable candidate snapshots for hiring managers.
- **Capitalization:** Sentence case on status badges and action links.
- **Punctuation:** Avoid trailing periods on labels and metadata items.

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

Visual status adapts automatically via `candidate.status` and `STATUS_TAG_VARIANT`.

---

## 8. Behavior and Interactions

- **Click / tap:** `onSelect` opens the employer candidate detail drawer.
- **Hover & focus:** Smooth border and action transitions using `--motion-hover-in` and `--motion-ease`.

---

## 9. Code Examples

### Development — Basic Usage
```tsx
import { EmployerCandidateCard } from "@/components/shared/EmployerCandidateCard";

<EmployerCandidateCard
  candidate={candidate}
  isSelected={selectedId === candidate.id}
  onSelect={() => setSelectedId(candidate.id)}
/>
```

### Development — TypeScript Interface (`EmployerCandidateCard.types.ts`)
```ts
import type { MarketplaceCandidate } from "@/store";

export interface EmployerCandidateCardProps {
  candidate: MarketplaceCandidate;
  isSelected?: boolean;
  onSelect: () => void;
  className?: string;
}
```

---

## 10. Responsive Behavior

- Adapts inside flex and CSS Grid layouts with consistent heights and `tabular-nums`.

---

## 11. Related Components

- **Works well with / related:** [`Card`](./Card.md), [`CandidateCard`](./CandidateCard.md), [`EmployerJobCard`](./EmployerJobCard.md), [`Avatar`](./Avatar.md), [`Badge`](./Badge.md)
- **Verification gate:** `npm run verify:ds && npm run build`

---

## 12. Best Practices

- Note: Currently references `MarketplaceCandidate` from `@/store`; consider extracting a standalone view-model interface if publishing outside this repository.

---

## 13. Change Log

- **2026-12-23 (v1.0.0):** Promoted from `src/components/employer/EmployerCandidateCard` to `src/components/shared/EmployerCandidateCard`, migrated status helpers to `@/components/shared/CandidateCard`, and documented (1,035 total design tokens verified via `npm run verify:ds`).
