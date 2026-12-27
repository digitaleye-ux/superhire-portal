# JobCard

> **Category:** Display / Domain Cards  
> **Source:** [`src/components/shared/JobCard/JobCard.tsx`](../../../src/components/shared/JobCard/JobCard.tsx)  
> **Import:** `import { JobCard } from "@/components/shared/JobCard";`  
> **Figma:** [Bolt \| Design System](https://www.figma.com/design/R4SLa0NOU3UHMfnEFJJmxp/Bolt-%7C-Design-System)

---

## 1. Component Overview

- **Purpose:** Displays a recruiter-facing job listing card with company logo/name, role title, metadata row, optional status badge, commission footer, and hover-revealed actions (`Claim role` / `Submit candidate`).
- **When to use:** Rendering Explore, Claimed, and Closed job grids in the recruiter portal.
- **When NOT to use (alternatives):** Employer-managed job cards (`EmployerJobCard`), generic content grouping (`Card`), or KPI tiles (`KpiCard`).
- **Key use cases:** Standardized UI across recruiter portal views in SuperHire Portal.
- **Component category:** Display / Domain Cards

---

## 2. Visual Examples

- **Default state:** Renders tokenized surface, border, and foreground values from `--card-*`, `--space-*`, and `--motion-*`.
- **Variants & sizes:** `explore` (default), `claimed`, and `closed`.
- **States:** `default`, `:hover`, `:focus-visible`, `isSelected`, `disabled`, and `revealActions`.
- **Light & dark mode:** Light mode is currently active in `src/tokens/`. Dark mode semantic overrides (`[data-theme="dark"]`) are planned for Phase 3+.
- **Exports:** `JobCard`, `JobStatusTag`, `CommissionInfoIcon`, `JobCardProps`, `JobCardVariant`, `EarningModel`.

---

## 3. Anatomy

- **Structure:** Header (company logo + name + optional `JobStatusTag` badge + kebab `ActionMenu` when claimed) + Body (role title + metadata row with package, experience, location, work mode) + Footer (`Divider` + commission + earning model + hover action `LinkButton`).
- **Sizing & spacing:** Driven by `--card-*`, `--space-*`, `--icon-button-size-sm`, `--line-height-*`, and `--border-width-thin`.
- **Required vs. optional:** Refer to the TypeScript interface in [Code Examples](#9-code-examples).

---

## 4. Usage Guidelines

### Do's
- Import `JobCard` from `@/components/shared/JobCard` or `@/components/shared`.
- Use only documented `JobCardVariant` (`"explore" | "claimed" | "closed"`) and `EarningModel` (`"shortlist" | "closure"`) unions.
- Use `locationFull` when `location` is rolled up (e.g. `"Bengaluru +3"`) so hover tooltips stay informative.

### Don'ts
- Do not hand-roll job card copies in feature folders.
- Do not hardcode raw colors, font sizes, or transitions.
- Do not import icons directly from `lucide-react` — always use `@/components/shared/Icon`.

---

## 5. Content Guidelines

- **Tone & voice:** Concise role titles and company names.
- **Capitalization:** Title or sentence case matching employer listings.
- **Punctuation:** No trailing periods on role titles, badges, or meta items.
- **Commission format:** Prefix with `₹` (e.g. `"₹2,000"`, `"₹50,000"`).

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
- **Keyboard & screen readers:** Clickable card and kebab menu support keyboard activation and Escape dismissal.

---

## 7. Variants and Options

- `variant`: `"explore" | "claimed" | "closed"`
- `earningModel`: `"shortlist" | "closure"`
- `badge`: `BadgeType` (e.g. `"priority"`, `"just-in"`, `"paused"`, `"closed"`)

---

## 8. Behavior and Interactions

- **Click / tap:** `onClick` opens the role detail panel; `onClaim` / `onAction` triggers the footer CTA.
- **Hover & focus:** Footer transitions to reveal the primary action using `--motion-hover-in` and `--motion-ease`.
- **Kebab menu:** Supports `onSubmitCandidate`, `onCopyLink`, `onDownloadJd`, and `onUnclaim`.

---

## 9. Code Examples

### Development — Basic Usage
```tsx
import { JobCard } from "@/components/shared/JobCard";

<JobCard
  variant="explore"
  company="Razorpay"
  roleTitle="Senior Frontend Engineer"
  packageLabel="₹32–45 LPA"
  experience="5–8 yrs"
  location="Bengaluru"
  mode="Hybrid"
  commission="₹50,000"
  earningModel="closure"
  onClaim={() => {}}
  onClick={() => {}}
/>
```

### Development — TypeScript Interface (`JobCard.types.ts`)
```ts
import type { BadgeType } from "@/components/shared/Badge";

export type EarningModel = "shortlist" | "closure";
export type JobCardVariant = "explore" | "claimed" | "closed";

export interface JobCardProps {
  variant?: JobCardVariant;
  isSelected?: boolean;
  disabled?: boolean;
  company: string;
  companyLogoUrl?: string;
  roleTitle: string;
  packageLabel?: string;
  experience?: string;
  location?: string;
  locationFull?: string;
  mode?: string;
  jobType?: string;
  commission?: string;
  earningModel?: EarningModel;
  badge?: BadgeType;
  showMetaIcons?: boolean;
  actionLabel?: string;
  revealActions?: boolean;
  onClaim?: () => void;
  onAction?: () => void;
  onClick?: () => void;
  isClaimed?: boolean;
  onUnclaim?: () => void;
  onSubmitCandidate?: () => void;
  onCopyLink?: () => void;
  onDownloadJd?: () => void;
  className?: string;
}
```

---

## 10. Responsive Behavior

- Designed for equal-height CSS Grid and Flex card layouts without horizontal overflow.
- Uses `tabular-nums` for aligned package, experience, and commission numbers.

---

## 11. Related Components

- **Works well with / related:** [`Card`](./Card.md), [`CandidateCard`](./CandidateCard.md), [`EmployerJobCard`](./EmployerJobCard.md), [`Badge`](./Badge.md), [`ActionMenu`](./ActionMenu.md), [`Tooltip`](./Tooltip.md)
- **Verification gate:** `npm run verify:ds && npm run build`

---

## 12. Best Practices

- Prefer `<JobCard />` over bespoke card markup in feature modules.
- Compose with `JobStatusTag` and `CommissionInfoIcon` where job status/commission metadata is reused (e.g. `JobDetail`, `SubmitCandidate`).

---

## 13. Change Log

- **2026-12-23 (v1.0.0):** Promoted from `src/components/recruiter/JobCard` to `src/components/shared/JobCard`, exported from the shared barrel, and documented (1,035 total design tokens verified via `npm run verify:ds`).
