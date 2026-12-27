# FileUpload

> **Category:** Forms  
> **Source:** [`src/components/shared/FileUpload/FileUpload.tsx`](../../../src/components/shared/FileUpload/FileUpload.tsx)  
> **Import:** `import { FileUpload } from "@/components/shared/FileUpload";`  
> **Figma:** [Bolt \| Design System](https://www.figma.com/design/R4SLa0NOU3UHMfnEFJJmxp/Bolt-%7C-Design-System)

---

## 1. Component Overview

- **Purpose:** Drag-and-drop single-file dropzone with filled file preview, remove control, busy state, and validation errors.
- **When to use:** Uploading resumes, documents, or attachments inside forms/drawers.
- **When NOT to use (alternatives):** Plain text URLs (`Input`).
- **Key use cases:** Standardized UI across recruiter and employer portal views in SuperHire Portal.
- **Component category:** Forms

---

## 2. Visual Examples

- **Default state:** Renders tokenized surface, border, and foreground values from `--file-upload-*`.
- **Variants & sizes:** See [Variants and Options](#7-variants-and-options) and TypeScript union types below.
- **States:** Supports applicable states among `default`, `:hover`, `:active`, `:focus-visible`, `:disabled`, `loading`, `error`, and `success`.
- **Light & dark mode:** Light mode is currently active in `src/tokens/`. Dark mode semantic overrides (`[data-theme="dark"]`) are planned for Phase 3+.
- **Before / after migration:** Replace ad-hoc HTML/CSS elements with `<FileUpload />` so styling, contrast, and behavior stay centrally governed by `npm run verify:ds`.

---

## 3. Anatomy

- **Structure:** Label (optional) + Hidden file input (required) + Dropzone surface / filled card (required) + Icon chip (required) + Title & help text (optional) + Error message (optional)
- **Sizing & spacing:** Controlled via Tier 3 component tokens (`--file-upload-*`) aliased to Tier 2 `--space-*`, `--radius-*`, and `--size-*` tokens in [`src/tokens/components.css`](../../../src/tokens/components.css).
- **Required vs. optional:** Refer to the TypeScript interface in [Code Examples](#9-code-examples).

---

## 4. Usage Guidelines

### Do's
- Import `FileUpload` from `@/components/shared/FileUpload` or `@/components/shared`.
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

- **Tone & voice:** State accepted formats and max size upfront (e.g., `PDF or DOCX, up to 5 MB`).
- **Character limits & recommendations:** Title ≤ 40 chars; help text ≤ 80 chars.
- **Capitalization:** Sentence case unless matching proper nouns, acronyms, or uppercase `.text-style-overline` labels.
- **Punctuation:** Avoid trailing periods on labels, buttons, tags, and badges; use periods on full-sentence descriptions and errors.
- **Placeholders & errors:** Use realistic examples (not duplicate labels); make error messages specific and actionable.

---

## 6. Accessibility

- **WCAG target:** WCAG 2.1 AA (≥ 4.5:1 text contrast, ≥ 3:1 focus ring contrast).
- **Roles detected in source:** Semantic native HTML element / presentational.
- **ARIA attributes detected:** `aria-hidden`, `aria-invalid`, `aria-describedby`, `aria-live`.
- **Focus management:**
  - `:focus-visible` styles: **Yes**
  - Ref forwarding (`forwardRef`): **Yes**
  - Portal rendering (`createPortal`): **No**
  - Focus trap (`useFocusTrap`): **No**
- **Reduced motion:** Explicit `prefers-reduced-motion` block in CSS: **Global token override**
- **Keyboard & screen readers:** Verify full Tab reachability, Enter/Space activation on interactive elements, and meaningful reading order.

---

## 7. Variants and Options

Refer to the exact TypeScript unions extracted from `src/components/shared/FileUpload/FileUpload.types.ts` in [Section 9](#9-code-examples). Each documented variant maps 1:1 to a CSS Module class and Tier 3 token group under `--file-upload-*`.

---

## 8. Behavior and Interactions

- **Click / tap:** Supports callbacks: `onChange`, `onBlur`.
- **Hover & focus:** Interactive surfaces transition using `var(--motion-hover-in)` / `var(--motion-hover-out)` with `var(--motion-ease)`.
- **Animation & transitions:** Never uses `transition: all`; respects `@media (prefers-reduced-motion: reduce)`.
- **Loading / error / success:** Driven by explicit component props or composed with `Skeleton`, `Spinner`, `Alert`, and `Toast`.

---

## 9. Code Examples

### Design Tokens (`--file-upload-*`)
```css
--file-upload-bg: var(--color-bg-subtle);
--file-upload-bg-hover: var(--color-bg-brand-subtle);
--file-upload-bg-drag: var(--color-bg-brand-subtle-hover);
--file-upload-bg-filled: var(--color-bg-surface);
--file-upload-bg-disabled: var(--color-bg-disabled);
--file-upload-border: var(--color-border-strong);
--file-upload-border-hover: var(--color-border-brand);
--file-upload-border-error: var(--color-border-danger);
--file-upload-card-border: var(--color-border-default);
--file-upload-radius: var(--radius-md);
--file-upload-icon-bg: var(--color-bg-brand-subtle);
--file-upload-icon-fg: var(--color-fg-brand);
--file-upload-title-fg: var(--color-fg-primary);
--file-upload-help-fg: var(--color-fg-tertiary);
```

### Development — Basic Usage

```tsx
import { useState } from "react";
import { FileUpload } from "@/components/shared/FileUpload";
```

Examples below are extracted verbatim from the component's Storybook stories.

#### Interactive
```tsx
() => {
    const [file, setFile] = useState<File | null>(null);
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-4)", width: "420px" }}>
        <FileUpload
          label="Candidate resume"
          value={file}
          onChange={setFile}
          accept=".pdf,.docx"
          description="PDF or DOCX, up to 5 MB"
        />
        <FileUpload
          label="Error state"
          value={null}
          onChange={() => {}}
          error="Only PDF and DOCX files are supported."
          compact
        />
      </div>
    );
  }
```

### Development — TypeScript Interface (`FileUpload.types.ts`)
```ts
export interface FileUploadProps {
  id?: string;
  label?: string;
  showLabel?: boolean;
  value: File | null;
  onChange: (file: File | null) => void;
  onBlur?: () => void;
  accept?: string;
  title?: string;
  description?: string;
  error?: string;
  busy?: boolean;
  busyLabel?: string;
  disabled?: boolean;
  compact?: boolean;
  className?: string;
}

```

---

## 10. Responsive Behavior

- Adapts cleanly inside flex and CSS grid parents without horizontal overflow.
- Uses `tabular-nums` globally for stable numeric widths across viewport sizes.
- Interactive targets preserve comfortable hit areas for both mouse and touch input.

---

## 11. Related Components

- **Works well with / related:** [`Input`](./Input.md), [`Alert`](./Alert.md), [`Spinner`](./Spinner.md), [`IconButton`](./IconButton.md)
- **Verification gate:** `npm run verify:ds && npm run build`

---

## 12. Best Practices

- Prefer `<FileUpload />` over building bespoke component copies in feature modules.
- Compose with existing Bolt primitives (`Icon`, `Button`, `Alert`, `Skeleton`, `Spinner`, `EmptyState`).
- Keep visual state driven solely by semantic tokens so future theme overrides work automatically.

---

## 13. Change Log

- **2026-12-23 (v1.0.0):** Generated comprehensive 13-section developer & design documentation page synced with current source types and tokens (1,035 total design tokens verified via `npm run verify:ds`).
