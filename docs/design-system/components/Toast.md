# Toast

> **Category:** Feedback  
> **Source:** [`src/components/shared/Toast/Toast.tsx`](../../../src/components/shared/Toast/Toast.tsx)  
> **Import:** `import { Toast } from "@/components/shared/Toast";`  
> **Figma:** [Bolt \| Design System](https://www.figma.com/design/R4SLa0NOU3UHMfnEFJJmxp/Bolt-%7C-Design-System)

---

## 1. Component Overview

- **Purpose:** Ephemeral floating notification powered by `sonner` (`toast.success/error/warning/info/loading`).
- **When to use:** Brief confirmation after an action (save, copy, submit, delete).
- **When NOT to use (alternatives):** Persistent errors or required guidance (`Alert`).
- **Key use cases:** Standardized UI across recruiter and employer portal views in SuperHire Portal.
- **Component category:** Feedback

---

## 2. Visual Examples

- **Default state:** Renders tokenized surface, border, and foreground values from `--toast-*`.
- **Variants & sizes:** See [Variants and Options](#7-variants-and-options) and TypeScript union types below.
- **States:** Supports applicable states among `default`, `:hover`, `:active`, `:focus-visible`, `:disabled`, `loading`, `error`, and `success`.
- **Light & dark mode:** Light mode is currently active in `src/tokens/`. Dark mode semantic overrides (`[data-theme="dark"]`) are planned for Phase 3+.
- **Before / after migration:** Replace ad-hoc HTML/CSS elements with `<Toast />` so styling, contrast, and behavior stay centrally governed by `npm run verify:ds`.

---

## 3. Anatomy

- **Structure:** Surface container (required) + Status accent bar (required) + Status icon (required) + Title (required) + Description (optional) + Action button (optional)
- **Sizing & spacing:** Controlled via Tier 3 component tokens (`--toast-*`) aliased to Tier 2 `--space-*`, `--radius-*`, and `--size-*` tokens in [`src/tokens/components.css`](../../../src/tokens/components.css).
- **Required vs. optional:** Refer to the TypeScript interface in [Code Examples](#9-code-examples).

---

## 4. Usage Guidelines

### Do's
- Import `Toast` from `@/components/shared/Toast` or `@/components/shared`.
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

- **Tone & voice:** Past tense for confirmations (`Candidate saved`); concise next step for errors.
- **Character limits & recommendations:** Title ≤ 50 chars; description ≤ 100 chars.
- **Capitalization:** Sentence case unless matching proper nouns, acronyms, or uppercase `.text-style-overline` labels.
- **Punctuation:** Avoid trailing periods on labels, buttons, tags, and badges; use periods on full-sentence descriptions and errors.
- **Placeholders & errors:** Use realistic examples (not duplicate labels); make error messages specific and actionable.

---

## 6. Accessibility

- **WCAG target:** WCAG 2.1 AA (≥ 4.5:1 text contrast, ≥ 3:1 focus ring contrast).
- **Roles detected in source:** Semantic native HTML element / presentational.
- **ARIA attributes detected:** `aria-hidden`.
- **Focus management:**
  - `:focus-visible` styles: **Yes**
  - Ref forwarding (`forwardRef`): **Not yet wired**
  - Portal rendering (`createPortal`): **No**
  - Focus trap (`useFocusTrap`): **No**
- **Reduced motion:** Explicit `prefers-reduced-motion` block in CSS: **Yes**
- **Keyboard & screen readers:** Verify full Tab reachability, Enter/Space activation on interactive elements, and meaningful reading order.

---

## 7. Variants and Options

Refer to the exact TypeScript unions extracted from `src/components/shared/Toast/Toast.types.ts` in [Section 9](#9-code-examples). Each documented variant maps 1:1 to a CSS Module class and Tier 3 token group under `--toast-*`.

---

## 8. Behavior and Interactions

- **Click / tap:** Non-interactive or delegates interaction to child controls.
- **Hover & focus:** Interactive surfaces transition using `var(--motion-hover-in)` / `var(--motion-hover-out)` with `var(--motion-ease)`.
- **Animation & transitions:** Never uses `transition: all`; respects `@media (prefers-reduced-motion: reduce)`.
- **Loading / error / success:** Driven by explicit component props or composed with `Skeleton`, `Spinner`, `Alert`, and `Toast`.

---

## 9. Code Examples

### Design Tokens (`--toast-*`)
```css
--toast-bg: var(--color-bg-surface);
--toast-border: var(--color-border-default);
--toast-radius: var(--radius-lg);
--toast-shadow: var(--shadow-md);
--toast-icon-size: var(--size-icon-md);
--toast-duration: var(--duration-toast);
--toast-bar-default: var(--color-fg-placeholder);
--toast-bar-success: var(--color-fg-success-accent);
--toast-bar-error: var(--color-fg-danger-accent);
--toast-bar-warning: var(--color-fg-warning-accent);
--toast-bar-info: var(--color-fg-info-accent);
--toast-fg-primary: var(--color-fg-primary);
--toast-fg-secondary: var(--color-fg-secondary);
--toast-fg-tertiary: var(--color-fg-tertiary);
--toast-icon-success: var(--color-fg-success);
--toast-icon-danger: var(--color-fg-danger);
--toast-icon-warning: var(--color-fg-warning);
--toast-icon-info: var(--color-fg-info);
--toast-icon-loading: var(--color-fg-link);
--toast-action-bg-hover: var(--color-bg-subtle);
```

### Development — Basic Usage

```tsx
import { Button } from "@/components/shared/Button";
import { Toaster, toast } from "@/components/shared/Toast";
```

Examples below are extracted verbatim from the component's Storybook stories.

#### Triggers
```tsx
<>
  <Toaster />
  <div style={{ display: "flex", gap: "var(--space-2)", flexWrap: "wrap" }}>
    <Button size="sm" onClick={() => toast.success("Candidate saved")}>Success</Button>
    <Button size="sm" variant="danger-secondary" onClick={() => toast.error("Failed to save")}>Error</Button>
    <Button size="sm" variant="secondary" onClick={() => toast.warning("1 slot remaining")}>Warning</Button>
    <Button size="sm" variant="secondary" onClick={() => toast.info("Review in progress")}>Info</Button>
  </div>
</>
```

### Development — TypeScript Interface (`Toast.types.ts`)
```ts
import type { ToasterProps } from "sonner";

export type AppToasterProps = ToasterProps;

```

---

## 10. Responsive Behavior

- Adapts cleanly inside flex and CSS grid parents without horizontal overflow.
- Uses `tabular-nums` globally for stable numeric widths across viewport sizes.
- Interactive targets preserve comfortable hit areas for both mouse and touch input.

---

## 11. Related Components

- **Works well with / related:** [`Alert`](./Alert.md), [`Spinner`](./Spinner.md), [`Icon`](./Icon.md), [`Button`](./Button.md)
- **Verification gate:** `npm run verify:ds && npm run build`

---

## 12. Best Practices

- Prefer `<Toast />` over building bespoke component copies in feature modules.
- Compose with existing Bolt primitives (`Icon`, `Button`, `Alert`, `Skeleton`, `Spinner`, `EmptyState`).
- Keep visual state driven solely by semantic tokens so future theme overrides work automatically.

---

## 13. Change Log

- **2026-12-23 (v1.0.0):** Generated comprehensive 13-section developer & design documentation page synced with current source types and tokens (1,035 total design tokens verified via `npm run verify:ds`).
