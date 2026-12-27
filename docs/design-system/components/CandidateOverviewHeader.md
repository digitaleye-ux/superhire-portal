# CandidateOverviewHeader

> **Category:** Navigation / Layout  
> **Source:** [`src/components/shared/CandidateOverviewHeader/CandidateOverviewHeader.tsx`](../../../src/components/shared/CandidateOverviewHeader/CandidateOverviewHeader.tsx)  
> **Import:** `import { CandidateOverviewHeader } from "@/components/shared/CandidateOverviewHeader";`  
> **Figma:** [Bolt \| Design System](https://www.figma.com/design/R4SLa0NOU3UHMfnEFJJmxp/Bolt-%7C-Design-System)

---

## 1. Component Overview

- **Purpose:** Standardized header for the candidate detail drawer displaying avatar, candidate name, qualified status badge, options kebab menu, close button, role/company subtitle, metadata row, and optional `Candidate status` / `Candidate profile` tab switcher.
- **When to use:** Top header inside `CandidateDetail` and candidate panel drawers.
- **When NOT to use (alternatives):** Top-level page headers (`PageHeader`) or generic drawer headers (`Drawer.Header`).
- **Key use cases:** Candidate detail drawers across recruiter workflows in SuperHire Portal.
- **Component category:** Navigation / Layout

---

## 2. Visual Examples

- **Default state:** Renders tokenized surface, border, typography, and spacing values (`--color-bg-surface`, `--color-border-default`, `--space-*`, `--radius-full`, `--color-bg-brand-subtle`, `--color-fg-brand`).
- **States:** `default`, menu open/closed, optional tabs (`"status" | "profile"`), `:focus-visible`.
- **Light & dark mode:** Light mode is currently active in `src/tokens/`. Dark mode semantic overrides (`[data-theme="dark"]`) are planned for Phase 3+.

---

## 3. Anatomy

- **Structure:** Top row (`Avatar` + candidate title + status `Badge` + kebab `IconButton`/menu + close `IconButton`) + subtitle (role/company + metadata row) + optional tab bar (`Tab`).
- **Sizing & spacing:** Driven by `--space-*`, `--line-height-24`, `--z-dropdown`, and `--motion-release`.
- **Required vs. optional:** Refer to the TypeScript interface in [Code Examples](#9-code-examples).

---

## 4. Usage Guidelines

### Do's
- Import `CandidateOverviewHeader` and `CandidatePanelTab` from `@/components/shared/CandidateOverviewHeader` or `@/components/shared`.
- Reuse `formatCandidateCtc`, `formatCandidateStatusLabel`, and `STATUS_TAG_VARIANT` from `@/components/shared/CandidateCard`.

### Don'ts
- Do not hand-roll a duplicate candidate drawer header in feature folders.

---

## 5. Content Guidelines

- **Tone & voice:** Clear entity titles and concise action menu items (`Edit candidate details`, `Add to another role`, `Withdraw candidate`).
- **Capitalization:** Title case for candidate/company names; sentence case for tabs and menu items.
- **Punctuation:** Avoid trailing periods.

---

## 6. Accessibility

- **WCAG target:** WCAG 2.1 AA (≥ 4.5:1 text contrast, ≥ 3:1 focus ring contrast).
- **Roles detected in source:** `role="menu"`, `role="menuitem"`, `role="tablist"`.
- **ARIA attributes detected:** `aria-expanded`, `aria-orientation`, `aria-hidden`, `aria-label`.
- **Focus management:**
  - `:focus-visible` styles: **Yes**
  - Ref forwarding (`forwardRef`): **No**
  - Portal rendering (`createPortal`): **No**
  - Focus trap (`useFocusTrap`): **No**
- **Reduced motion:** Global token override via `prefers-reduced-motion`.

---

## 7. Variants and Options

- `showJobInline?: boolean` — defaults to `true`.
- `activeTab?: CandidatePanelTab` (`"status" | "profile"`).

---

## 8. Behavior and Interactions

- **Click / tap:** Kebab menu opens on click, closes on outside `mousedown` or `Escape`.
- **Actions:** `onClose`, `onTabChange`, `onEditCandidate`, `onWithdraw`, `onAddAnotherRole`.

---

## 9. Code Examples

### Development — Basic Usage
```tsx
import { CandidateOverviewHeader } from "@/components/shared/CandidateOverviewHeader";

<CandidateOverviewHeader
  detail={detail}
  activeTab={activeTab}
  onTabChange={setActiveTab}
  onClose={onClose}
/>
```

### Development — TypeScript Interface (`CandidateOverviewHeader.tsx`)
```ts
export type CandidatePanelTab = "status" | "profile";

interface CandidateOverviewHeaderProps {
  detail: CandidateDetail;
  onClose: () => void;
  showJobInline?: boolean;
  activeTab?: CandidatePanelTab;
  onTabChange?: (tab: CandidatePanelTab) => void;
  onEditCandidate?: () => void;
  onWithdraw?: () => void;
  onAddAnotherRole?: () => void;
}
```

---

## 10. Responsive Behavior

- Designed for full-width placement at the top of side drawers (`Drawer.Header` / sticky panel header).

---

## 11. Related Components

- **Works well with / related:** [`Drawer`](./Drawer.md), [`CandidateCard`](./CandidateCard.md), [`Avatar`](./Avatar.md), [`Badge`](./Badge.md), [`Tab`](./Tab.md), [`IconButton`](./IconButton.md)
- **Verification gate:** `npm run verify:ds && npm run build`

---

## 12. Best Practices

- Keep the header sticky while `Drawer.Body` scrolls beneath it.

---

## 13. Change Log

- **2026-12-23 (v1.0.0):** Extracted from `src/proto/candidate-panel/shared.tsx` into `src/components/shared/CandidateOverviewHeader`, trimmed legacy CSS, replaced raw `z-index: 100` / `--line-height-22` / raw transition durations with semantic tokens, and documented (1,035 total design tokens verified via `npm run verify:ds`).
