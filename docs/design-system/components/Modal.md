# Modal

> **Category:** Feedback / Overlays  
> **Source:** [`src/components/shared/Modal/Modal.tsx`](../../../src/components/shared/Modal/Modal.tsx)  
> **Import:** `import { Modal } from "@/components/shared/Modal";`  
> **Figma:** [Bolt \| Design System](https://www.figma.com/design/R4SLa0NOU3UHMfnEFJJmxp/Bolt-%7C-Design-System)

---

## 1. Component Overview

- **Purpose:** Centered blocking dialog (`Header`, `Body`, `Footer`) with focus trap, focus restoration, and portal rendering.
- **When to use:** Focused tasks requiring immediate user attention or decision.
- **When NOT to use (alternatives):** Multi-section detail panels (`Drawer`) or non-blocking feedback (`Alert`, `Toast`).
- **Key use cases:** Standardized UI across recruiter and employer portal views in SuperHire Portal.
- **Component category:** Feedback / Overlays

---

## 2. Visual Examples

- **Default state:** Renders tokenized surface, border, and foreground values from `--modal-*`.
- **Variants & sizes:** See [Variants and Options](#7-variants-and-options) and TypeScript union types below.
- **States:** Supports applicable states among `default`, `:hover`, `:active`, `:focus-visible`, `:disabled`, `loading`, `error`, and `success`.
- **Light & dark mode:** Light mode is currently active in `src/tokens/`. Dark mode semantic overrides (`[data-theme="dark"]`) are planned for Phase 3+.
- **Before / after migration:** Replace ad-hoc HTML/CSS elements with `<Modal />` so styling, contrast, and behavior stay centrally governed by `npm run verify:ds`.

---

## 3. Anatomy

- **Structure:** Portal backdrop (required) + Dialog surface (required) + Header (optional) + Scrollable Body (required) + Footer (optional)
- **Sizing & spacing:** Controlled via Tier 3 component tokens (`--modal-*`) aliased to Tier 2 `--space-*`, `--radius-*`, and `--size-*` tokens in [`src/tokens/components.css`](../../../src/tokens/components.css).
- **Required vs. optional:** Refer to the TypeScript interface in [Code Examples](#9-code-examples).

---

## 4. Usage Guidelines

### Do's
- Import `Modal` from `@/components/shared/Modal` or `@/components/shared`.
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

- **Tone & voice:** Clear task title; concise body; action buttons labeled with explicit verbs.
- **Character limits & recommendations:** Title ≤ 48 chars.
- **Capitalization:** Sentence case unless matching proper nouns, acronyms, or uppercase `.text-style-overline` labels.
- **Punctuation:** Avoid trailing periods on labels, buttons, tags, and badges; use periods on full-sentence descriptions and errors.
- **Placeholders & errors:** Use realistic examples (not duplicate labels); make error messages specific and actionable.

---

## 6. Accessibility

- **WCAG target:** WCAG 2.1 AA (≥ 4.5:1 text contrast, ≥ 3:1 focus ring contrast).
- **Roles detected in source:** `role="presentation"`, `role="dialog"`.
- **ARIA attributes detected:** `aria-modal`, `aria-label`, `aria-labelledby`.
- **Focus management:**
  - `:focus-visible` styles: **Inherited / non-interactive**
  - Ref forwarding (`forwardRef`): **Yes**
  - Portal rendering (`createPortal`): **Yes**
  - Focus trap (`useFocusTrap`): **Yes**
- **Reduced motion:** Explicit `prefers-reduced-motion` block in CSS: **Yes**
- **Keyboard & screen readers:** Verify full Tab reachability, Enter/Space activation on interactive elements, and meaningful reading order.

---

## 7. Variants and Options

Refer to the exact TypeScript unions extracted from `src/components/shared/Modal/Modal.types.ts` in [Section 9](#9-code-examples). Each documented variant maps 1:1 to a CSS Module class and Tier 3 token group under `--modal-*`.

---

## 8. Behavior and Interactions

- **Click / tap:** Supports callbacks: `onClose`.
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
import { Modal } from "@/components/shared/Modal";
```

Examples below are extracted verbatim from the component's Storybook stories.

#### Default
```tsx
() => {
    const [open, setOpen] = useState(false);
    return (
      <>
        <Button onClick={() => setOpen(true)}>Open modal</Button>
        <Modal open={open} onClose={() => setOpen(false)} ariaLabel="Invite member" size="sm">
          <Modal.Header><h2 className="text-style-heading-4" style={{ margin: 0 }}>Invite member</h2></Modal.Header>
          <Modal.Body><p className="text-style-body-2" style={{ margin: 0 }}>Accessible modal dialog with focus trap and portal.</p></Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setOpen(false)}>Cancel</Button>
            <Button onClick={() => setOpen(false)}>Send invite</Button>
          </Modal.Footer>
        </Modal>
      </>
    );
  }
```

### Development — TypeScript Interface (`Modal.types.ts`)
```ts
import type { HTMLAttributes, ReactNode } from "react";

export type ModalSize = "sm" | "md" | "lg";

export interface ModalProps extends Omit<HTMLAttributes<HTMLDivElement>, "title"> {
  open: boolean;
  onClose: () => void;
  size?: ModalSize;
  ariaLabel?: string;
  ariaLabelledBy?: string;
  closeOnBackdropClick?: boolean;
  closeOnEscape?: boolean;
  children: ReactNode;
}

export interface ModalSectionProps extends HTMLAttributes<HTMLDivElement> {}

```

---

## 10. Responsive Behavior

- Adapts cleanly inside flex and CSS grid parents without horizontal overflow.
- Uses `tabular-nums` globally for stable numeric widths across viewport sizes.
- Interactive targets preserve comfortable hit areas for both mouse and touch input.

---

## 11. Related Components

- **Works well with / related:** [`ConfirmDialog`](./ConfirmDialog.md), [`Drawer`](./Drawer.md), [`Button`](./Button.md), [`IconButton`](./IconButton.md), [`useFocusTrap`](./useFocusTrap.md)
- **Verification gate:** `npm run verify:ds && npm run build`

---

## 12. Best Practices

- Prefer `<Modal />` over building bespoke component copies in feature modules.
- Compose with existing Bolt primitives (`Icon`, `Button`, `Alert`, `Skeleton`, `Spinner`, `EmptyState`).
- Keep visual state driven solely by semantic tokens so future theme overrides work automatically.

---

## 13. Change Log

- **2026-12-23 (v1.0.0):** Generated comprehensive 13-section developer & design documentation page synced with current source types and tokens (1,035 total design tokens verified via `npm run verify:ds`).
