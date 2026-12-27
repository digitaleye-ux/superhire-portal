# ActionMenu

> **Category:** Complex / Actions  
> **Source:** [`src/components/shared/ActionMenu/ActionMenu.tsx`](../../../src/components/shared/ActionMenu/ActionMenu.tsx)  
> **Import:** `import { ActionMenu } from "@/components/shared/ActionMenu";`  
> **Figma:** [Bolt \| Design System](https://www.figma.com/design/R4SLa0NOU3UHMfnEFJJmxp/Bolt-%7C-Design-System)

---

## 1. Component Overview

- **Purpose:** Anchored floating overflow menu for secondary row and header commands.
- **When to use:** Presenting 2–10 executable commands from a trigger button or kebab icon.
- **When NOT to use (alternatives):** Single/multi-value selection (`Dropdown`) or rich interactive forms (`Popover`).
- **Key use cases:** Standardized UI across recruiter and employer portal views in SuperHire Portal.
- **Component category:** Complex / Actions

---

## 2. Visual Examples

- **Default state:** Renders tokenized surface, border, and foreground values from `--action-menu-*`.
- **Variants & sizes:** See [Variants and Options](#7-variants-and-options) and TypeScript union types below.
- **States:** Supports applicable states among `default`, `:hover`, `:active`, `:focus-visible`, `:disabled`, `loading`, `error`, and `success`.
- **Light & dark mode:** Light mode is currently active in `src/tokens/`. Dark mode semantic overrides (`[data-theme="dark"]`) are planned for Phase 3+.
- **Before / after migration:** Replace ad-hoc HTML/CSS elements with `<ActionMenu />` so styling, contrast, and behavior stay centrally governed by `npm run verify:ds`.

---

## 3. Anatomy

- **Structure:** Container (required) + MenuItem[] (required: optional Icon + Label + optional Subtitle) + Divider (optional)
- **Sizing & spacing:** Controlled via Tier 3 component tokens (`--action-menu-*`) aliased to Tier 2 `--space-*`, `--radius-*`, and `--size-*` tokens in [`src/tokens/components.css`](../../../src/tokens/components.css).
- **Required vs. optional:** Refer to the TypeScript interface in [Code Examples](#9-code-examples).

---

## 4. Usage Guidelines

### Do's
- Import `ActionMenu` from `@/components/shared/ActionMenu` or `@/components/shared`.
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

- **Tone & voice:** Concise verb-first command labels (1–3 words, sentence case, no trailing period).
- **Character limits & recommendations:** 1–3 words per item (max ~24 chars); optional subtitle under 40 chars.
- **Capitalization:** Sentence case unless matching proper nouns, acronyms, or uppercase `.text-style-overline` labels.
- **Punctuation:** Avoid trailing periods on labels, buttons, tags, and badges; use periods on full-sentence descriptions and errors.
- **Placeholders & errors:** Use realistic examples (not duplicate labels); make error messages specific and actionable.

---

## 6. Accessibility

- **WCAG target:** WCAG 2.1 AA (≥ 4.5:1 text contrast, ≥ 3:1 focus ring contrast).
- **Roles detected in source:** `role="menuitem"`, `role="menu"`, `role="separator"`.
- **ARIA attributes detected:** `aria-label`, `aria-hidden`.
- **Focus management:**
  - `:focus-visible` styles: **Yes**
  - Ref forwarding (`forwardRef`): **Yes**
  - Portal rendering (`createPortal`): **No**
  - Focus trap (`useFocusTrap`): **No**
- **Reduced motion:** Explicit `prefers-reduced-motion` block in CSS: **Yes**
- **Keyboard & screen readers:** Verify full Tab reachability, Enter/Space activation on interactive elements, and meaningful reading order.

---

## 7. Variants and Options

Refer to the exact TypeScript unions extracted from `src/components/shared/ActionMenu/ActionMenu.types.ts` in [Section 9](#9-code-examples). Each documented variant maps 1:1 to a CSS Module class and Tier 3 token group under `--action-menu-*`.

---

## 8. Behavior and Interactions

- **Click / tap:** Supports callbacks: `onSelect`, `onOpenChange`.
- **Hover & focus:** Interactive surfaces transition using `var(--motion-hover-in)` / `var(--motion-hover-out)` with `var(--motion-ease)`.
- **Animation & transitions:** Never uses `transition: all`; respects `@media (prefers-reduced-motion: reduce)`.
- **Loading / error / success:** Driven by explicit component props or composed with `Skeleton`, `Spinner`, `Alert`, and `Toast`.

---

## 9. Code Examples

### Design Tokens (`--action-menu-*`)
```css
--action-menu-bg: var(--color-bg-surface);
--action-menu-border: var(--color-border-strong);
--action-menu-radius: var(--radius-md);
--action-menu-shadow: var(--shadow-md);
--action-menu-min-width: var(--layout-menu-min-width);
--action-menu-padding: var(--space-1-5);
--action-menu-item-radius: var(--radius-sm);
--action-menu-item-padding-y: var(--space-2);
--action-menu-item-padding-x: var(--space-2);
--action-menu-item-gap: var(--space-2);
--action-menu-item-fg: var(--color-fg-primary);
--action-menu-item-subtitle-fg: var(--color-fg-tertiary);
--action-menu-item-bg-hover: var(--color-bg-subtle);
--action-menu-item-bg-active: var(--color-bg-strong);
--action-menu-item-danger-fg: var(--color-fg-danger);
--action-menu-item-danger-bg-hover: var(--color-bg-danger-subtle);
--action-menu-item-fg-disabled: var(--color-fg-disabled);
--action-menu-divider-color: var(--color-border-subtle);
--action-menu-z: var(--z-dropdown);
```

### Development — Basic Usage

```tsx
import { useState } from "react";
import { CopyIcon, EditIcon, MoreVerticalIcon, PauseIcon } from "@/components/shared/Icon";
import { IconButton } from "@/components/shared/IconButton";
import { ActionMenu } from "@/components/shared/ActionMenu";
```

Examples below are extracted verbatim from the component's Storybook stories.

#### Interactive
```tsx
() => {
    const [open, setOpen] = useState(true);
    return (
      <div style={{ position: "relative", minHeight: "220px", display: "flex", alignItems: "flex-start" }}>
        <IconButton
          ariaLabel="Job options"
          variant="bordered"
          icon={<MoreVerticalIcon size="sm" />}
          active={open}
          onClick={() => setOpen((v) => !v)}
        />
        <ActionMenu
          open={open}
          onOpenChange={setOpen}
          align="left"
          ariaLabel="Job options"
          items={[
            { id: "edit", label: "Edit role", icon: <EditIcon size="sm" />, onSelect: () => {} },
            { id: "copy", label: "Copy link", subtitle: "Share externally", icon: <CopyIcon size="sm" />, onSelect: () => {} },
            { id: "pause", label: "Pause hiring", icon: <PauseIcon size="sm" />, dividerBefore: true, variant: "danger", onSelect: () => {} },
          ]}
        />
      </div>
    );
  }
```

### Development — TypeScript Interface (`ActionMenu.types.ts`)
```ts
import type { HTMLAttributes, ReactNode } from "react";

export type ActionMenuAlign = "left" | "right";
export type ActionMenuItemVariant = "default" | "danger";

export interface ActionMenuItem {
  id: string;
  label: string;
  subtitle?: string;
  icon?: ReactNode;
  variant?: ActionMenuItemVariant;
  disabled?: boolean;
  dividerBefore?: boolean;
  onSelect: () => void;
}

export interface ActionMenuProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  items: ActionMenuItem[];
  align?: ActionMenuAlign;
  ariaLabel?: string;
}

```

---

## 10. Responsive Behavior

- Adapts cleanly inside flex and CSS grid parents without horizontal overflow.
- Uses `tabular-nums` globally for stable numeric widths across viewport sizes.
- Interactive targets preserve comfortable hit areas for both mouse and touch input.

---

## 11. Related Components

- **Works well with / related:** [`IconButton`](./IconButton.md), [`Button`](./Button.md), [`Popover`](./Popover.md), [`Dropdown`](./Dropdown.md)
- **Verification gate:** `npm run verify:ds && npm run build`

---

## 12. Best Practices

- Prefer `<ActionMenu />` over building bespoke component copies in feature modules.
- Compose with existing Bolt primitives (`Icon`, `Button`, `Alert`, `Skeleton`, `Spinner`, `EmptyState`).
- Keep visual state driven solely by semantic tokens so future theme overrides work automatically.

---

## 13. Change Log

- **2026-12-23 (v1.0.0):** Generated comprehensive 13-section developer & design documentation page synced with current source types and tokens (1,035 total design tokens verified via `npm run verify:ds`).
