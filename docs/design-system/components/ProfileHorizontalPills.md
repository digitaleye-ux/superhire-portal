# ProfileHorizontalPills

> **Category:** Complex / Navigation  
> **Source:** [`src/components/shared/ProfileHorizontalPills/ProfileHorizontalPills.tsx`](../../../src/components/shared/ProfileHorizontalPills/ProfileHorizontalPills.tsx)  
> **Import:** `import { ProfileHorizontalPills } from "@/components/shared/ProfileHorizontalPills";`  
> **Figma:** [Bolt \| Design System](https://www.figma.com/design/R4SLa0NOU3UHMfnEFJJmxp/Bolt-%7C-Design-System)

---

## 1. Component Overview

- **Purpose:** Sticky horizontal pill table-of-contents (`PillNav`) paired with scroll-spy navigation across structured candidate profile sections. Also exports `TocSectionIcon` for reuse in `SubmitCandidate`.
- **When to use:** Rendering full candidate dossiers inside `CandidateDetail` and `EmployerCandidateDetail` while preserving 100% panel width.
- **When NOT to use (alternatives):** Simple single-row navigation without scroll-spy (`PillNav`).
- **Key use cases:** Candidate profile tab across recruiter and employer portals.
- **Component category:** Complex / Navigation

---

## 2. Visual Examples

- **Default state:** Renders tokenized surface, divider, and typography values (`--color-bg-surface`, `--divider-subtle`, `--color-border-success-subtle`, `--font-size-16`, `--line-height-24`, `--space-*`).
- **States:** `default`, active scroll-spy pill, `:focus-visible`.
- **Light & dark mode:** Light mode is currently active in `src/tokens/`. Dark mode semantic overrides (`[data-theme="dark"]`) are planned for Phase 3+.

---

## 3. Anatomy

- **Structure:** Sticky `PillNav` bar + scrollable `CandidateProfileSections` dossier + optional `beforeSections` / `beforeSectionNav` / `afterSections` slots.
- **Sizing & spacing:** Driven by `--space-*`, `--border-width-thin`, `--divider-subtle`, and typography tokens.
- **Required vs. optional:** Refer to the TypeScript interface in [Code Examples](#9-code-examples).

---

## 4. Usage Guidelines

### Do's
- Import `ProfileHorizontalPills`, `ProfileSectionNavItem`, and `TocSectionIcon` from `@/components/shared/ProfileHorizontalPills` or `@/components/shared`.
- Pass `beforeSectionNav` when inserting a custom leading section (e.g. hiring progress or notes) so scroll-spy stays synchronized.

### Don'ts
- Do not import `TocSectionIcon` directly from `src/proto/`.

---

## 5. Content Guidelines

- **Tone & voice:** Concise 1–2 word pill labels for fast scanning.
- **Capitalization:** Sentence case throughout.
- **Punctuation:** Avoid trailing periods on pill labels and section headings.

---

## 6. Accessibility

- **WCAG target:** WCAG 2.1 AA (≥ 4.5:1 text contrast, ≥ 3:1 focus ring contrast).
- **Roles detected in source:** Delegates navigation roles to `PillNav`.
- **ARIA attributes detected:** `ariaLabel="Candidate profile sections"` passed to `PillNav`.
- **Focus management:**
  - `:focus-visible` styles: **Yes**
  - Ref forwarding (`forwardRef`): **No**
  - Portal rendering (`createPortal`): **No**
  - Focus trap (`useFocusTrap`): **No**
- **Reduced motion:** Global token override via `prefers-reduced-motion`.

---

## 7. Variants and Options

- `beforeSections?: ReactNode`
- `beforeSectionNav?: ProfileSectionNavItem`
- `afterSections?: ReactNode`

---

## 8. Behavior and Interactions

- **Click / tap:** Smoothly scrolls to the selected profile section and updates active pill state.
- **Scroll-spy:** Tracks visible section via `useProfileScrollSpy`.

---

## 9. Code Examples

### Development — Basic Usage
```tsx
import { ProfileHorizontalPills } from "@/components/shared/ProfileHorizontalPills";

<ProfileHorizontalPills detail={detail} />
```

### Development — TypeScript Interface (`ProfileHorizontalPills.tsx`)
```ts
export interface ProfileSectionNavItem {
  id: string;
  label: string;
  icon: ReactNode;
}

interface ProfileHorizontalPillsProps {
  detail: CandidateDetail;
  beforeSections?: ReactNode;
  beforeSectionNav?: ProfileSectionNavItem;
  afterSections?: ReactNode;
}
```

---

## 10. Responsive Behavior

- Horizontal `PillNav` bar adapts inside narrow side drawers while preserving full content width below.

---

## 11. Related Components

- **Works well with / related:** [`PillNav`](./PillNav.md), [`CandidateOverviewHeader`](./CandidateOverviewHeader.md), [`HiringProgressTracker`](./HiringProgressTracker.md), [`NotesPrivateScratchpad`](./NotesPrivateScratchpad.md)
- **Verification gate:** `npm run verify:ds && npm run build`

---

## 12. Best Practices

- Keep section icons consistent by importing `TocSectionIcon` from this package.

---

## 13. Change Log

- **2026-12-23 (v1.0.0):** Promoted from `src/proto/candidate-profile/` to `src/components/shared/ProfileHorizontalPills`, fixed `--badge-success-border` and raw transition durations, exported `TocSectionIcon`, and documented (1,035 total design tokens verified via `npm run verify:ds`).
