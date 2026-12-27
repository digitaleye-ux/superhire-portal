# Drawer

> **Category:** Feedback / Overlays  
> **Source:** [`src/components/shared/Drawer/Drawer.tsx`](../../../src/components/shared/Drawer/Drawer.tsx)  
> **Import:** `import { Drawer } from "@/components/shared/Drawer";`  
> **Figma:** [Bolt \| Design System](https://www.figma.com/design/R4SLa0NOU3UHMfnEFJJmxp/Bolt-%7C-Design-System)

---

## 1. Component Overview

- **Purpose:** Compound split-view or slide-over overlay panel (`Header`, `Body`, `Footer`, `Overlay`) for detailed workflows.
- **When to use:** Editing multi-field entities or viewing detail panels while preserving list context.
- **When NOT to use (alternatives):** Short blocking confirmations (`ConfirmDialog` / `Modal`).
- **Key use cases:** Standardized UI across recruiter and employer portal views in SuperHire Portal.
- **Component category:** Feedback / Overlays

---

## 2. Visual Examples

- **Default state:** Renders tokenized surface, border, and foreground values from `--drawer-*`.
- **Variants & sizes:** See [Variants and Options](#7-variants-and-options) and TypeScript union types below.
- **States:** Supports applicable states among `default`, `:hover`, `:active`, `:focus-visible`, `:disabled`, `loading`, `error`, and `success`.
- **Light & dark mode:** Light mode is currently active in `src/tokens/`. Dark mode semantic overrides (`[data-theme="dark"]`) are planned for Phase 3+.
- **Before / after migration:** Replace ad-hoc HTML/CSS elements with `<Drawer />` so styling, contrast, and behavior stay centrally governed by `npm run verify:ds`.

---

## 3. Anatomy

- **Structure:** Backdrop (overlay mode) + Panel surface (required) + Header (optional) + Scrollable Body (required) + Footer (optional)
- **Sizing & spacing:** Controlled via Tier 3 component tokens (`--drawer-*`) aliased to Tier 2 `--space-*`, `--radius-*`, and `--size-*` tokens in [`src/tokens/components.css`](../../../src/tokens/components.css).
- **Required vs. optional:** Refer to the TypeScript interface in [Code Examples](#9-code-examples).

---

## 4. Usage Guidelines

### Do's
- Import `Drawer` from `@/components/shared/Drawer` or `@/components/shared`.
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

- **Tone & voice:** Title reflects entity or task (`Post a new job`, `Invite member`).
- **Character limits & recommendations:** Header title ≤ 48 chars.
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

Refer to the exact TypeScript unions extracted from `src/components/shared/Drawer/Drawer.types.ts` in [Section 9](#9-code-examples). Each documented variant maps 1:1 to a CSS Module class and Tier 3 token group under `--drawer-*`.

---

## 8. Behavior and Interactions

- **Click / tap:** Supports callbacks: `onClose`.
- **Hover & focus:** Interactive surfaces transition using `var(--motion-hover-in)` / `var(--motion-hover-out)` with `var(--motion-ease)`.
- **Animation & transitions:** Never uses `transition: all`; respects `@media (prefers-reduced-motion: reduce)`.
- **Loading / error / success:** Driven by explicit component props or composed with `Skeleton`, `Spinner`, `Alert`, and `Toast`.

---

## 9. Code Examples

### Design Tokens (`--drawer-*`)
```css
--drawer-backdrop-bg: var(--color-bg-overlay);
--drawer-bg: var(--color-bg-surface);
--drawer-border: var(--color-border-default);
--drawer-shadow: var(--shadow-drawer);
--drawer-header-padding-x: var(--space-6);
--drawer-header-padding-y: var(--space-5);
--drawer-body-padding: var(--space-6);
--drawer-footer-padding-x: var(--space-6);
--drawer-footer-padding-y: var(--space-4);
--drawer-z: var(--z-drawer);
```

### Development — Basic Usage

```tsx
import { useState } from "react";
import { Button } from "@/components/shared/Button";
import { Drawer } from "@/components/shared/Drawer";
```

Examples below are extracted verbatim from the component's Storybook stories.

#### Overlay Drawer
```tsx
() => {
    const [open, setOpen] = useState(false);
    return (
      <>
        <Button onClick={() => setOpen(true)}>Open drawer</Button>
        <Drawer.Overlay open={open} onClose={() => setOpen(false)} ariaLabel="Job details">
          <Drawer.Header><h2 className="text-style-heading-4" style={{ margin: 0 }}>Job details</h2></Drawer.Header>
          <Drawer.Body><p className="text-style-body-2" style={{ margin: 0 }}>Slide-over panel with portal and focus trap.</p></Drawer.Body>
          <Drawer.Footer><Button variant="secondary" onClick={() => setOpen(false)}>Close</Button></Drawer.Footer>
        </Drawer.Overlay>
      </>
    );
  }
```

### Development — TypeScript Interface (`Drawer.types.ts`)
```ts
import type { HTMLAttributes, ReactNode } from "react";

export interface DrawerProps extends HTMLAttributes<HTMLElement> {
  elevated?: boolean;
}

export interface DrawerSectionProps extends HTMLAttributes<HTMLDivElement> {}

export interface DrawerOverlayProps extends HTMLAttributes<HTMLDivElement> {
  open: boolean;
  onClose: () => void;
  ariaLabel?: string;
  ariaLabelledBy?: string;
  children: ReactNode;
}

```

---

## 10. Responsive Behavior

- Adapts cleanly inside flex and CSS grid parents without horizontal overflow.
- Uses `tabular-nums` globally for stable numeric widths across viewport sizes.
- Interactive targets preserve comfortable hit areas for both mouse and touch input.

---

## 11. Related Components

- **Works well with / related:** [`Modal`](./Modal.md), [`IconButton`](./IconButton.md), [`Button`](./Button.md), [`useFocusTrap`](./useFocusTrap.md)
- **Verification gate:** `npm run verify:ds && npm run build`

---

## 12. Best Practices

- Prefer `<Drawer />` over building bespoke component copies in feature modules.
- Compose with existing Bolt primitives (`Icon`, `Button`, `Alert`, `Skeleton`, `Spinner`, `EmptyState`).
- Keep visual state driven solely by semantic tokens so future theme overrides work automatically.

---

## 13. Change Log

- **2026-12-23 (v1.0.0):** Generated comprehensive 13-section developer & design documentation page synced with current source types and tokens (1,035 total design tokens verified via `npm run verify:ds`).
