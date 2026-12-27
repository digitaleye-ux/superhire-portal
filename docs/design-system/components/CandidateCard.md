# CandidateCard

> **Category:** Display / Domain Cards  
> **Source:** [`src/components/shared/CandidateCard/CandidateCard.tsx`](../../../src/components/shared/CandidateCard/CandidateCard.tsx)  
> **Import:** `import { CandidateCard } from "@/components/shared/CandidateCard";`  
> **Figma:** [Bolt \| Design System](https://www.figma.com/design/R4SLa0NOU3UHMfnEFJJmxp/Bolt-%7C-Design-System)

---

## 1. Component Overview

- **Purpose:** Displays a recruiter-facing candidate card with avatar initials, name, status badge, target role/company, CTC/experience/notice/location metadata, profile links, commission footer, and hover-revealed action.
- **When to use:** Rendering submitted and tracked candidate grids in the recruiter portal.
- **When NOT to use (alternatives):** Employer-facing candidate cards (`EmployerCandidateCard`) or generic containers (`Card`).
- **Key use cases:** Standardized UI across recruiter portal views in SuperHire Portal. Also exports shared candidate status helpers (`STATUS_LABEL`, `STATUS_TAG_VARIANT`, `formatCandidateCtc`, `formatCandidateStatusLabel`).
- **Component category:** Display / Domain Cards

---

## 2. Visual Examples

- **Default state:** Renders tokenized surface, border, and foreground values from `--card-*`, `--space-*`, and `--motion-*`.
- **Statuses:** Covers all 11 `CandidateStatus` values mapped via `STATUS_TAG_VARIANT`.
- **States:** `default`, `:hover`, `:focus-visible`, `isSelected`, and `disabled`.
- **Light & dark mode:** Light mode is currently active in `src/tokens/`. Dark mode semantic overrides (`[data-theme="dark"]`) are planned for Phase 3+.

---

## 3. Anatomy

- **Structure:** Header (`Avatar` + candidate name + status `Badge` + kebab `ActionMenu`) + Body (role/company subtitle + metadata row) + Footer (`Divider` + profile icon links + commission + hover `LinkButton`).
- **Sizing & spacing:** Driven by `--card-*`, `--space-*`, `--icon-button-size-sm`, and `--line-height-*`.
- **Required vs. optional:** Refer to the TypeScript interface in [Code Examples](#9-code-examples).

---

## 4. Usage Guidelines

### Do's
- Import `CandidateCard`, `CandidateStatus`, `STATUS_TAG_VARIANT`, `formatCandidateCtc`, and `formatCandidateStatusLabel` from `@/components/shared/CandidateCard`.
- Provide `rejectedAtStage` / `droppedAtStage` when `status` is `"rejected"` or `"dropped"` so labels qualify accurately.

### Don'ts
- Do not duplicate `STATUS_TAG_VARIANT` or `formatCandidateStatusLabel` in feature folders.
- Do not import icons directly from `lucide-react` — always use `@/components/shared/Icon`.

---

## 5. Content Guidelines

- **Tone & voice:** Clear, factual candidate metadata.
- **Capitalization:** Title case for names/companies; sentence case for status badges.
- **Punctuation:** Avoid trailing periods on badges and metadata items.

---

## 6. Accessibility

- **WCAG target:** WCAG 2.1 AA (≥ 4.5:1 text contrast, ≥ 3:1 focus ring contrast).
- **Roles detected in source:** Native interactive controls.
- **ARIA attributes detected:** `aria-label`, `aria-expanded`, `aria-hidden`.
- **Focus management:**
  - `:focus-visible` styles: **Yes**
  - Ref forwarding (`forwardRef`): **No**
  - Portal rendering (`createPortal`): **No**
  - Focus trap (`useFocusTrap`): **No**
- **Reduced motion:** Global token override via `prefers-reduced-motion`.

---

## 7. Variants and Options

`CandidateStatus`: `"submitted" | "superhire-review" | "employer-review" | "under-review" | "shortlisted" | "interview" | "offered" | "joined" | "on-hold" | "dropped" | "rejected"`.

---

## 8. Behavior and Interactions

- **Click / tap:** `onClick` opens the candidate detail drawer; `onAction` triggers `"Add another role"` (or custom `actionLabel`).
- **Profile links:** Optional `onViewLinkedin`, `onViewGithub`, `onViewResume`.
- **Kebab menu:** Optional `onEditCandidate`, `onWithdraw`.

---

## 9. Code Examples

### Development — Basic Usage
```tsx
import { CandidateCard } from "@/components/shared/CandidateCard";

<CandidateCard
  candidateName="Aarav Mehta"
  roleTitle="Staff Backend Engineer"
  company="Stripe"
  experience="7 yrs"
  expectedCtc="₹48 LPA"
  noticePeriod="30 days"
  location="Bengaluru"
  status="interview"
  commission="₹50,000"
  earningModel="closure"
  onClick={() => {}}
/>
```

### Development — TypeScript Interface (`CandidateCard.types.ts`)
```ts
import type { MouseEvent } from "react";

export type CandidateStatus =
  | "submitted"
  | "superhire-review"
  | "employer-review"
  | "under-review"
  | "shortlisted"
  | "interview"
  | "offered"
  | "joined"
  | "on-hold"
  | "dropped"
  | "rejected";

export interface CandidateCardProps {
  candidateName: string;
  roleTitle: string;
  company: string;
  initials?: string;
  location?: string;
  experience?: string;
  currentCtc?: string;
  expectedCtc?: string;
  ctcRange?: string;
  noticePeriod?: string;
  status: CandidateStatus;
  rejectedAtStage?: CandidateStatus;
  rejectedAtRound?: number;
  droppedAtStage?: CandidateStatus;
  droppedAtRound?: number;
  commission?: string;
  earningModel?: "shortlist" | "closure";
  linkedinUrl?: string;
  onViewLinkedin?: () => void;
  githubUrl?: string;
  onViewGithub?: () => void;
  resumeUrl?: string;
  onViewResume?: () => void;
  isSelected?: boolean;
  disabled?: boolean;
  actionLabel?: string;
  onAction?: (event?: MouseEvent<HTMLButtonElement>) => void;
  onClick?: () => void;
  onEditCandidate?: () => void;
  onCopyLink?: () => void;
  onWithdraw?: () => void;
  className?: string;
}
```

---

## 10. Responsive Behavior

- Adapts inside flex and CSS Grid layouts with consistent heights and truncation.
- Uses `tabular-nums` for CTC, notice period, and commission alignment.

---

## 11. Related Components

- **Works well with / related:** [`Card`](./Card.md), [`EmployerCandidateCard`](./EmployerCandidateCard.md), [`CandidateOverviewHeader`](./CandidateOverviewHeader.md), [`Avatar`](./Avatar.md), [`Badge`](./Badge.md)
- **Verification gate:** `npm run verify:ds && npm run build`

---

## 12. Best Practices

- Use `formatCandidateCtc` and `formatCandidateStatusLabel` from this package everywhere candidate CTC or status text is displayed.

---

## 13. Change Log

- **2026-12-23 (v1.0.0):** Promoted from `src/components/recruiter/CandidateCard` to `src/components/shared/CandidateCard`, consolidated `formatCandidateStatusLabel` from `src/proto/candidate-panel/shared.tsx`, and documented (1,035 total design tokens verified via `npm run verify:ds`).
