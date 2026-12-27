# Popover

> **Category:** Feedback / Overlays  
> **Source:** [`src/components/shared/Popover/Popover.tsx`](../../../src/components/shared/Popover/Popover.tsx)  
> **Import:** `import { Popover } from "@/components/shared/Popover";`  
> **Figma:** [Bolt \| Design System](https://www.figma.com/design/R4SLa0NOU3UHMfnEFJJmxp/Bolt-%7C-Design-System)

---

## 1. Component Overview

- **Purpose:** Non-modal anchored floating surface with portal rendering, collision flipping, focus trap, and Escape dismissal.
- **When to use:** Rich interactive overlays tied to a trigger (filters, inline editors, quick settings).
- **When NOT to use (alternatives):** Non-interactive labels (`Tooltip`), command lists (`ActionMenu`), or blocking dialogs (`Modal`).
- **Key use cases:** Standardized UI across recruiter and employer portal views in SuperHire Portal.
- **Component category:** Feedback / Overlays

---

## 2. Visual Examples

- **Default state:** Renders tokenized surface, border, and foreground values from `--popover-*`.
- **Variants & sizes:** See [Variants and Options](#7-variants-and-options) and TypeScript union types below.
- **States:** Supports applicable states among `default`, `:hover`, `:active`, `:focus-visible`, `:disabled`, `loading`, `error`, and `success`.
- **Light & dark mode:** Light mode is currently active in `src/tokens/`. Dark mode semantic overrides (`[data-theme="dark"]`) are planned for Phase 3+.
- **Before / after migration:** Replace ad-hoc HTML/CSS elements with `<Popover />` so styling, contrast, and behavior stay centrally governed by `npm run verify:ds`.

---

## 3. Anatomy

- **Structure:** Trigger element (required) + Portal floating surface (required) + Arbitrary interactive body (required)
- **Sizing & spacing:** Controlled via Tier 3 component tokens (`--popover-*`) aliased to Tier 2 `--space-*`, `--radius-*`, and `--size-*` tokens in [`src/tokens/components.css`](../../../src/tokens/components.css).
- **Required vs. optional:** Refer to the TypeScript interface in [Code Examples](#9-code-examples).

---

## 4. Usage Guidelines

### Do's
- Import `Popover` from `@/components/shared/Popover` or `@/components/shared`.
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

- **Tone & voice:** Keep body focused on a single quick task.
- **Character limits & recommendations:** Varies by content; keep concise.
- **Capitalization:** Sentence case unless matching proper nouns, acronyms, or uppercase `.text-style-overline` labels.
- **Punctuation:** Avoid trailing periods on labels, buttons, tags, and badges; use periods on full-sentence descriptions and errors.
- **Placeholders & errors:** Use realistic examples (not duplicate labels); make error messages specific and actionable.

---

## 6. Accessibility

- **WCAG target:** WCAG 2.1 AA (≥ 4.5:1 text contrast, ≥ 3:1 focus ring contrast).
- **Roles detected in source:** `role="dialog"`.
- **ARIA attributes detected:** `aria-haspopup`, `aria-expanded`, `aria-controls`, `aria-label`.
- **Focus management:**
  - `:focus-visible` styles: **Inherited / non-interactive**
  - Ref forwarding (`forwardRef`): **Not yet wired**
  - Portal rendering (`createPortal`): **Yes**
  - Focus trap (`useFocusTrap`): **Yes**
- **Reduced motion:** Explicit `prefers-reduced-motion` block in CSS: **Yes**
- **Keyboard & screen readers:** Verify full Tab reachability, Enter/Space activation on interactive elements, and meaningful reading order.

---

## 7. Variants and Options

Refer to the exact TypeScript unions extracted from `src/components/shared/Popover/Popover.types.ts` in [Section 9](#9-code-examples). Each documented variant maps 1:1 to a CSS Module class and Tier 3 token group under `--popover-*`.

---

## 8. Behavior and Interactions

- **Click / tap:** Supports callbacks: `onOpenChange`.
- **Hover & focus:** Interactive surfaces transition using `var(--motion-hover-in)` / `var(--motion-hover-out)` with `var(--motion-ease)`.
- **Animation & transitions:** Never uses `transition: all`; respects `@media (prefers-reduced-motion: reduce)`.
- **Loading / error / success:** Driven by explicit component props or composed with `Skeleton`, `Spinner`, `Alert`, and `Toast`.

---

## 9. Code Examples

### Design Tokens (`--popover-*`)
```css
--popover-bg: var(--color-bg-surface);
--popover-border: var(--color-border-strong);
--popover-fg: var(--color-fg-primary);
--popover-radius: var(--radius-lg);
--popover-shadow: var(--shadow-md);
--popover-padding: var(--space-4);
--popover-max-width: var(--layout-popover-width);
--popover-max-height: var(--layout-popover-max-height);
--popover-z: var(--z-popover);
```

### Development — Basic Usage

```tsx
import { Button } from "@/components/shared/Button";
import { Popover } from "@/components/shared/Popover";
```

Examples below are extracted verbatim from the component's Storybook stories.

#### Default
```tsx
<Popover
  ariaLabel="Quick filters"
  trigger={<Button variant="secondary">Open popover</Button>}
>
  <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-2)", minWidth: "220px" }}>
    <div className="text-style-label-2">Quick note</div>
    <p className="text-style-body-2" style={{ margin: 0, color: "var(--color-fg-secondary)" }}>
      Rendered via portal with focus trap, Escape dismissal, and viewport collision flipping.
    </p>
  </div>
</Popover>
```

### Development — TypeScript Interface (`Popover.types.ts`)
```ts
import type { ReactElement, ReactNode } from "react";

export type PopoverPlacement =
  | "bottom-start"
  | "bottom-end"
  | "top-start"
  | "top-end";

export interface PopoverProps {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  trigger: ReactElement;
  placement?: PopoverPlacement;
  ariaLabel?: string;
  closeOnEscape?: boolean;
  closeOnOutsideClick?: boolean;
  className?: string;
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

- **Works well with / related:** [`Tooltip`](./Tooltip.md), [`ActionMenu`](./ActionMenu.md), [`Modal`](./Modal.md), [`useFocusTrap`](./useFocusTrap.md)
- **Verification gate:** `npm run verify:ds && npm run build`

---

## 12. Best Practices

- Prefer `<Popover />` over building bespoke component copies in feature modules.
- Compose with existing Bolt primitives (`Icon`, `Button`, `Alert`, `Skeleton`, `Spinner`, `EmptyState`).
- Keep visual state driven solely by semantic tokens so future theme overrides work automatically.

---

## 13. Change Log

- **2026-12-23 (v1.0.0):** Generated comprehensive 13-section developer & design documentation page synced with current source types and tokens (1,035 total design tokens verified via `npm run verify:ds`).
