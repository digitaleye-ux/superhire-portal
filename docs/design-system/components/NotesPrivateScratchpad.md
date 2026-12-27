# NotesPrivateScratchpad

> **Category:** Complex / Forms  
> **Source:** [`src/components/shared/NotesPrivateScratchpad/NotesPrivateScratchpad.tsx`](../../../src/components/shared/NotesPrivateScratchpad/NotesPrivateScratchpad.tsx)  
> **Import:** `import { NotesPrivateScratchpad } from "@/components/shared/NotesPrivateScratchpad";`  
> **Figma:** [Bolt \| Design System](https://www.figma.com/design/R4SLa0NOU3UHMfnEFJJmxp/Bolt-%7C-Design-System)

---

## 1. Component Overview

- **Purpose:** Private notes and activity scratchpad supporting composing, inline editing, deleting, and filtering notes via `SegmentedControl`.
- **When to use:** Inside candidate detail drawers (`CandidateDetail`, `EmployerCandidateDetail`) for internal recruiter or hiring-team notes.
- **When NOT to use (alternatives):** Simple single-line or static text inputs (`Input`, `Textarea`).
- **Key use cases:** Internal collaboration and interview scratchpads across SuperHire Portal.
- **Component category:** Complex / Forms

---

## 2. Visual Examples

- **Default state:** Renders fully tokenized surface, typography, shadow, and motion styles (`--space-*`, `--color-action-primary-bg`, `--color-bg-danger-subtle`, `--shadow-sm`, `--shadow-md`, `--z-dropdown`).
- **States:** `default`, editing, composing, filter active, kebab menu open, `:focus-visible`.
- **Light & dark mode:** Light mode is currently active in `src/tokens/`. Dark mode semantic overrides (`[data-theme="dark"]`) are planned for Phase 3+.

---

## 3. Anatomy

- **Structure:** Header + optional `SegmentedControl` filter + `Textarea` composer + notes list with inline edit/delete `ActionMenu` items.
- **Sizing & spacing:** Driven by `--space-*`, `--radius-sm`, `--radius-md`, `--font-size-12`, `--font-size-16`, `--line-height-20`, `--line-height-24`.
- **Required vs. optional:** Refer to `NotesPrivateScratchpadProps` in the source file.

---

## 4. Usage Guidelines

### Do's
- Import `NotesPrivateScratchpad` from `@/components/shared/NotesPrivateScratchpad` or `@/components/shared`.
- Clearly communicate note privacy to users (private vs shared).

### Don'ts
- Do not reintroduce raw hex colors, `rgba()` shadows, or CSS fallbacks in note styles.

---

## 5. Content Guidelines

- **Tone & voice:** Reassuring, concise helper text clarifying who can see notes.
- **Capitalization:** Sentence case throughout.
- **Punctuation:** Use periods on full-sentence descriptions; omit on buttons and badges.

---

## 6. Accessibility

- **WCAG target:** WCAG 2.1 AA (≥ 4.5:1 text contrast, ≥ 3:1 focus ring contrast).
- **Roles detected in source:** `role="menu"`, `role="menuitem"`.
- **ARIA attributes detected:** `aria-label`, `aria-haspopup`, `aria-expanded`.
- **Focus management:**
  - `:focus-visible` styles: **Yes**
  - Ref forwarding (`forwardRef`): **No**
  - Portal rendering (`createPortal`): **No**
  - Focus trap (`useFocusTrap`): **No**
- **Reduced motion:** Global token override via `prefers-reduced-motion`.

---

## 7. Variants and Options

Supports both uncontrolled local state (via bundled `useRecruiterNotes` hook) and controlled note callbacks.

---

## 8. Behavior and Interactions

- **Compose / Edit / Delete:** Inline `Textarea` with keyboard-friendly save/cancel actions and per-note kebab menu.
- **Transitions:** Uses `--motion-hover-in`, `--motion-release`, and `--motion-ease`.

---

## 9. Code Examples

### Development — Basic Usage
```tsx
import { NotesPrivateScratchpad } from "@/components/shared/NotesPrivateScratchpad";

<NotesPrivateScratchpad detail={detail} />
```

---

## 10. Responsive Behavior

- Adapts cleanly inside scrollable side panels and tabbed drawers without horizontal overflow.

---

## 11. Related Components

- **Works well with / related:** [`Textarea`](./Textarea.md), [`Button`](./Button.md), [`IconButton`](./IconButton.md), [`SegmentedControl`](./SegmentedControl.md), [`Badge`](./Badge.md)
- **Verification gate:** `npm run verify:ds && npm run build`

---

## 12. Best Practices

- Keep note actions concise and preserve unsaved draft text when toggling filters.

---

## 13. Change Log

- **2026-12-23 (v1.0.0):** Promoted from `src/proto/recruiter-notes/` to `src/components/shared/NotesPrivateScratchpad`, cleaned up 4 hex colors, 2 `rgba()` shadows, 22 CSS fallbacks, raw `font-size`/`line-height`/`z-index`, and raw transition durations, and documented (1,035 total design tokens verified via `npm run verify:ds`).
