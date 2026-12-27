# ConfirmDialog

> **Category:** Feedback / Overlays  
> **Source:** [`src/components/shared/ConfirmDialog/ConfirmDialog.tsx`](../../../src/components/shared/ConfirmDialog/ConfirmDialog.tsx)  
> **Import:** `import { ConfirmDialog } from "@/components/shared/ConfirmDialog";`  
> **Figma:** [Bolt \| Design System](https://www.figma.com/design/R4SLa0NOU3UHMfnEFJJmxp/Bolt-%7C-Design-System)

---

## 1. Component Overview

- **Purpose:** Standardized confirmation modal preset built on `Modal` for destructive or irreversible actions.
- **When to use:** Requiring explicit user confirmation before executing a mutation.
- **When NOT to use (alternatives):** Complex multi-field forms (`Modal` / `Drawer.Overlay`) or undoable lightweight actions (`Toast` with Undo).
- **Key use cases:** Standardized UI across recruiter and employer portal views in SuperHire Portal.
- **Component category:** Feedback / Overlays

---

## 2. Visual Examples

- **Default state:** Renders tokenized surface, border, and foreground values from `--modal-*`.
- **Variants & sizes:** See [Variants and Options](#7-variants-and-options) and TypeScript union types below.
- **States:** Supports applicable states among `default`, `:hover`, `:active`, `:focus-visible`, `:disabled`, `loading`, `error`, and `success`.
- **Light & dark mode:** Light mode is currently active in `src/tokens/`. Dark mode semantic overrides (`[data-theme="dark"]`) are planned for Phase 3+.
- **Before / after migration:** Replace ad-hoc HTML/CSS elements with `<ConfirmDialog />` so styling, contrast, and behavior stay centrally governed by `npm run verify:ds`.

---

## 3. Anatomy

- **Structure:** Modal backdrop & frame (required) + Danger icon badge (optional) + Title (required) + Description (required) + Extra slot (optional) + Cancel button (required) + Confirm button (required)
- **Sizing & spacing:** Controlled via Tier 3 component tokens (`--modal-*`) aliased to Tier 2 `--space-*`, `--radius-*`, and `--size-*` tokens in [`src/tokens/components.css`](../../../src/tokens/components.css).
- **Required vs. optional:** Refer to the TypeScript interface in [Code Examples](#9-code-examples).

---

## 4. Usage Guidelines

### Do's
- Import `ConfirmDialog` from `@/components/shared/ConfirmDialog` or `@/components/shared`.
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

- **Tone & voice:** Direct question title (`Remove team member?`); explain consequences clearly; label confirm button with the specific verb (`Remove`, not `OK`).
- **Character limits & recommendations:** Title ≤ 50 chars; description 1–2 sentences.
- **Capitalization:** Sentence case unless matching proper nouns, acronyms, or uppercase `.text-style-overline` labels.
- **Punctuation:** Avoid trailing periods on labels, buttons, tags, and badges; use periods on full-sentence descriptions and errors.
- **Placeholders & errors:** Use realistic examples (not duplicate labels); make error messages specific and actionable.

---

## 6. Accessibility

- **WCAG target:** WCAG 2.1 AA (≥ 4.5:1 text contrast, ≥ 3:1 focus ring contrast).
- **Roles detected in source:** Semantic native HTML element / presentational.
- **ARIA attributes detected:** `aria-describedby`, `aria-hidden`.
- **Focus management:**
  - `:focus-visible` styles: **Inherited / non-interactive**
  - Ref forwarding (`forwardRef`): **Not yet wired**
  - Portal rendering (`createPortal`): **No**
  - Focus trap (`useFocusTrap`): **No**
- **Reduced motion:** Explicit `prefers-reduced-motion` block in CSS: **Global token override**
- **Keyboard & screen readers:** Verify full Tab reachability, Enter/Space activation on interactive elements, and meaningful reading order.

---

## 7. Variants and Options

Refer to the exact TypeScript unions extracted from `src/components/shared/ConfirmDialog/ConfirmDialog.types.ts` in [Section 9](#9-code-examples). Each documented variant maps 1:1 to a CSS Module class and Tier 3 token group under `--modal-*`.

---

## 8. Behavior and Interactions

- **Click / tap:** Supports callbacks: `onConfirm`, `onCancel`.
- **Hover & focus:** Interactive surfaces transition using `var(--motion-hover-in)` / `var(--motion-hover-out)` with `var(--motion-ease)`.
- **Animation & transitions:** Never uses `transition: all`; respects `@media (prefers-reduced-motion: reduce)`.
- **Loading / error / success:** Driven by explicit component props or composed with `Skeleton`, `Spinner`, `Alert`, and `Toast`.

---

## 9. Code Examples

### Design Tokens (`--modal-*`)
```css
--modal-backdrop-bg: var(--color-bg-overlay);
--modal-bg: var(--color-bg-surface);
--modal-border: var(--color-border-default);
--modal-radius: var(--radius-lg);
--modal-shadow: var(--shadow-lg);
--modal-header-padding-x: var(--space-6);
--modal-header-padding-y: var(--space-5);
--modal-body-padding: var(--space-6);
--modal-footer-padding-x: var(--space-6);
--modal-footer-padding-y: var(--space-4);
--modal-max-width-sm: var(--layout-drawer-width);
--modal-max-width-md: var(--layout-settings-max-width);
--modal-max-width-lg: var(--layout-page-max-width);
--modal-z: var(--z-modal);
```

### Development — Basic Usage

```tsx
import { useState } from "react";
import { Button } from "@/components/shared/Button";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
```

Examples below are extracted verbatim from the component's Storybook stories.

#### Danger Confirmation
```tsx
() => {
    const [open, setOpen] = useState(false);
    return (
      <>
        <Button variant="danger-secondary" onClick={() => setOpen(true)}>
          Remove team member
        </Button>
        <ConfirmDialog
          open={open}
          variant="danger"
          title="Remove team member?"
          description="They will immediately lose access to all roles and candidates."
          confirmLabel="Remove"
          onConfirm={() => setOpen(false)}
          onCancel={() => setOpen(false)}
        />
      </>
    );
  }
```

### Development — TypeScript Interface (`ConfirmDialog.types.ts`)
```ts
import type { ReactNode } from "react";

export type ConfirmDialogVariant = "default" | "danger";

export interface ConfirmDialogProps {
  open: boolean;
  title: ReactNode;
  description: ReactNode;
  variant?: ConfirmDialogVariant;
  confirmLabel?: string;
  cancelLabel?: string;
  loading?: boolean;
  confirmDisabled?: boolean;
  children?: ReactNode;
  onConfirm: () => void | Promise<void>;
  onCancel: () => void;
}

```

---

## 10. Responsive Behavior

- Adapts cleanly inside flex and CSS grid parents without horizontal overflow.
- Uses `tabular-nums` globally for stable numeric widths across viewport sizes.
- Interactive targets preserve comfortable hit areas for both mouse and touch input.

---

## 11. Related Components

- **Works well with / related:** [`Modal`](./Modal.md), [`Button`](./Button.md), [`Alert`](./Alert.md), [`Icon`](./Icon.md)
- **Verification gate:** `npm run verify:ds && npm run build`

---

## 12. Best Practices

- Prefer `<ConfirmDialog />` over building bespoke component copies in feature modules.
- Compose with existing Bolt primitives (`Icon`, `Button`, `Alert`, `Skeleton`, `Spinner`, `EmptyState`).
- Keep visual state driven solely by semantic tokens so future theme overrides work automatically.

---

## 13. Change Log

- **2026-12-23 (v1.0.0):** Generated comprehensive 13-section developer & design documentation page synced with current source types and tokens (1,035 total design tokens verified via `npm run verify:ds`).
