# Forms & Inputs — Component Specifications

Developer-handoff specifications for `Input`, `Textarea`, `SearchInput`, `Dropdown`, `Checkbox`, `Radio`, `Switch`, and `FileUpload`. All tokens map to [`src/tokens/components.css`](../../../src/tokens/components.css).

---

## 1. Input

### 1.1 Component Overview
- **Purpose & use cases:** Single-line text, number, email, tel, URL, and monospace code input with optional label, hint, error, prefix/suffix addons, and leading/trailing icons.
- **When to use vs. when not to use:**
  - **Use `Input`** for single-line user entry.
  - **Do not use `Input`** for search filters (`SearchInput`), multi-line text (`Textarea`), or enumerated selection (`Dropdown`).
- **Accessibility requirements:**
  - Auto-generates `id` via `useId()` and connects `<label htmlFor={inputId}>`.
  - Connects `hint` / `error` via `aria-describedby={msgId}` and sets `aria-invalid={Boolean(error)}`.
  - Native `disabled` attribute when disabled.

### 1.2 Visual Design
- **Dimensions & spacing (`--input-*`):** Heights `sm` (`32px`), `md` (`36px`), `lg` (`40px`, default); horizontal padding `var(--input-padding-x)` (`12px`); radius `var(--input-radius)` (`8px`).
- **Color variants:** Bg `--input-bg` (hover `--input-bg-hover`, disabled `--input-bg-disabled`); border `--input-border` (hover `--input-border-hover`, focus `--input-border-focus`, error `--input-border-error`, disabled `--input-border-disabled`); fg `--input-fg` (placeholder `--input-fg-placeholder`, disabled `--input-fg-disabled`); focus halo `--input-shadow-focus` / error halo `--input-shadow-error`.
- **Typography:** Label `.text-style-label-2` (`--input-label-fg`); value `.text-style-body-2` (or `.text-style-mono` when `mono={true}`); hint `.text-style-caption` (`--input-hint-fg`); error `.text-style-caption` (`--input-error-fg`).
- **Iconography:** Optional `leadingIcon` / `trailingIcon` at `size="sm"` (`16px`).

### 1.3 States and Variants
- **Default:** Clean neutral border and surface.
- **Interactive:** `:hover`, `:focus` (brand border + `--input-shadow-focus`), `:active`.
- **Error:** `error` prop overrides `hint`, sets danger border and `--input-shadow-error`.
- **Loading:** Not intrinsic; disable input or pass spinner as `trailingIcon`.
- **Disabled:** Muted surface (`--input-bg-disabled`) and text (`--input-fg-disabled`).

### 1.4 Interaction Patterns
- **User interactions:** Standard native text editing, keyboard tabbing, click label to focus.
- **Animation & transitions:** Border and box-shadow transition over `var(--motion-hover-in) var(--motion-ease)`.
- **Responsive behavior:** Fills `100%` of parent width; prefix addon stays shrink-resistant.

### 1.5 Technical Specifications
```ts
export type InputSize = "sm" | "md" | "lg";

export interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "prefix" | "size"> {
  size?: InputSize; // default: "lg"
  label?: string;
  showLabel?: boolean;
  optional?: boolean;
  labelAction?: ReactNode;
  hint?: string;
  error?: string;
  leadingIcon?: ReactNode;
  trailingIcon?: ReactNode;
  prefix?: ReactNode;
  suffix?: string;
  mono?: boolean;
  className?: string;
}
```
- **Events/callbacks:** Standard `InputHTMLAttributes` (`onChange`, `onBlur`, `onFocus`).
- **Dependencies:** `src/tokens/components.css` (`--input-*`).

---

## 2. Textarea

### 2.1 Component Overview
- **Purpose & use cases:** Multi-line free-text entry for notes, remarks, job descriptions, or candidate summaries.
- **When to use vs. when not to use:**
  - **Use `Textarea`** for multi-line prose; use `Input` for single-line values.
- **Accessibility requirements:** Label linked via `htmlFor`; hint/error via `aria-describedby`; `aria-invalid` when `error` is set; character count stays readable.

### 2.2 Visual Design
- **Dimensions & spacing (`--textarea-*`, `--input-*`):** Min height `var(--textarea-min-height)` (`104px`); padding `var(--textarea-padding-y) var(--textarea-padding-x)` (`8px` × `12px`); radius `var(--input-radius)`.
- **Color variants:** Reuses `--input-*` surface, border, fg, focus, error, and disabled tokens; counter uses `--textarea-counter-fg`.
- **Typography:** Label `.text-style-label-2`; value `.text-style-body-2`; counter `.text-style-caption` with `tabular-nums`.
- **Iconography:** None.

### 2.3 States and Variants
- **Default / Interactive / Error / Disabled:** Mirrors `Input` state styling.
- **Loading:** Not intrinsic.

### 2.4 Interaction Patterns
- **User interactions:** Native multi-line entry, vertical resize handle allowed.
- **Animation & transitions:** Border/shadow transition `var(--motion-hover-in) var(--motion-ease)`.
- **Responsive behavior:** Fluid `width: 100%`.

### 2.5 Technical Specifications
```ts
export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  showLabel?: boolean;
  optional?: boolean;
  labelAction?: ReactNode;
  hint?: string;
  error?: string;
  showCount?: boolean;
}
```
- **Events/callbacks:** Standard `TextareaHTMLAttributes` (`onChange`, `onBlur`, `onFocus`).
- **Dependencies:** `src/tokens/components.css` (`--textarea-*`, `--input-*`).

---

## 3. SearchInput

### 3.1 Component Overview
- **Purpose & use cases:** Keyword filter input wrapping `Input` with a leading `SearchIcon` and conditional clear (`×`) button.
- **When to use vs. when not to use:**
  - **Use `SearchInput`** in `PageHeader` or toolbars for live search/filtering.
  - **Do not use `SearchInput`** for general form text fields (`Input`).
- **Accessibility requirements:** `ariaLabel` defaults to `"Search"`; clear button provides `aria-label="Clear search"`.

### 3.2 Visual Design
- **Dimensions & spacing (`--search-input-*`):** Default width `var(--search-input-width)` (`320px`) when unconstrained; default `size="sm"` (`32px`).
- **Color variants:** Icon `--search-input-icon-fg`; clear button `--search-input-clear-fg` / `-fg-hover` / `-bg-hover` / radius `--search-input-clear-radius`.
- **Typography:** Inherits `Input` `.text-style-body-2`.
- **Iconography:** Leading `SearchIcon` (`size="sm"`), clear `XIcon` (`size="xs"`/`"sm"`).

### 3.3 States and Variants
- **Default:** Empty with placeholder + search icon.
- **Filled:** Displays clear (`×`) button when value is non-empty.
- **Interactive / Error / Disabled:** Inherits `Input` states.

### 3.4 Interaction Patterns
- **User interactions:** Typing filters; clicking clear calls `onClear()` and returns focus to input.
- **Animation & transitions:** Clear button hover transition `var(--motion-hover-in) var(--motion-ease)`.
- **Responsive behavior:** Full-width on narrow screens inside flex headers; capped by parent container.

### 3.5 Technical Specifications
```ts
export interface SearchInputProps
  extends Omit<InputProps, "leadingIcon" | "trailingIcon" | "label" | "showLabel"> {
  placeholder?: string;
  ariaLabel?: string; // default: "Search"
  className?: string;
  onClear?: () => void;
}
```
- **Events/callbacks:** `onChange`, `onClear`.
- **Dependencies:** `@/components/shared/Input`, `@/components/shared/Icon`, `src/tokens/components.css` (`--search-input-*`).

---

## 4. Dropdown

### 4.1 Component Overview
- **Purpose & use cases:** Single- or multi-select menu replacing native `<select>` across forms, toolbar filters, and table header sorts.
- **When to use vs. when not to use:**
  - **Use `Dropdown`** for 4+ options, multi-select filter chips, or form selects.
  - **Do not use `Dropdown`** for 2–4 short mode switches (`SegmentedControl`) or command lists (`ActionMenu`).
- **Accessibility requirements:**
  - Trigger uses `aria-expanded`, `aria-haspopup="listbox"`, and label association.
  - Menu options support keyboard navigation, `Escape` dismissal, and `aria-selected`.

### 4.2 Visual Design
- **Dimensions & spacing (`--dropdown-*`):** Heights `sm` (`32px`, default), `md` (`36px`), `lg` (`40px`); radius `var(--dropdown-radius)` (`8px`); menu max height `var(--dropdown-menu-max-height)` (`280px`); z-index `var(--dropdown-z)`.
- **Color variants:**
  - `filter`: brand-tinted open state (`--dropdown-bg-open`, `--dropdown-border-open`) + counter pill (`--dropdown-count-bg` / `-fg`).
  - `form`: input-styled bordered selector matching `Input`.
  - `plain`: borderless compact trigger for dense headers.
- **Typography:** Trigger & options `.text-style-body-2` (or `.text-style-label-2` for `filter` labels); option description `.text-style-caption`.
- **Iconography:** `ChevronDownIcon` (`size="sm"`), option check/checkbox/radio indicators.

### 4.3 States and Variants
- **Default:** Closed with placeholder or `selected` label/count.
- **Interactive:** Open/hover/active/focus-visible (`--dropdown-focus-ring`).
- **Error:** `error` applies `--dropdown-border-error`.
- **Loading:** Not intrinsic; disable trigger while loading options.
- **Disabled:** Whole control or individual `option.disabled`.

### 4.4 Interaction Patterns
- **User interactions:** Click trigger to toggle; select options updates `selected` array via `onChange(next)`; clear button resets to `defaultValue` or `[]`; outside click/`Escape` closes.
- **Animation & transitions:** Menu enter/exit fade & subtle slide (`var(--motion-overlay-enter)` / `var(--motion-ease)`).
- **Responsive behavior:** `align="left" | "right"` prevents viewport clipping; `fullWidth` stretches trigger in forms.

### 4.5 Technical Specifications
```ts
export type DropdownVariant = "filter" | "form" | "plain";
export type DropdownSize = "sm" | "md" | "lg";
export type DropdownAlign = "left" | "right";

export interface DropdownOption {
  value: string;
  label: string;
  description?: string;
  badge?: string;
  disabled?: boolean;
}

export interface DropdownProps {
  label: string;
  options: DropdownOption[];
  selected: string[];
  onChange: (next: string[]) => void;
  variant?: DropdownVariant; // default: "filter"
  size?: DropdownSize; // default: "sm"
  multiple?: boolean; // default: true
  singleShowsValue?: boolean; // default: false
  defaultValue?: string;
  // plus form/layout options (fullWidth, align, error, disabled, etc.)
}
```
- **Events/callbacks:** `onChange(next: string[])`.
- **Dependencies:** `@/components/shared/Icon`, `src/tokens/components.css` (`--dropdown-*`).

---

## 5. Checkbox

### 5.1 Component Overview
- **Purpose & use cases:** Independent boolean or multi-select checklist option (e.g., selecting candidates, agreeing to terms, toggling multiple filters).
- **When to use vs. when not to use:**
  - **Use `Checkbox`** for multi-select forms or explicit opt-ins.
  - **Do not use `Checkbox`** for immediate settings toggles (`Switch`) or mutually exclusive choices (`Radio`).
- **Accessibility requirements:** Native `<input type="checkbox">` paired with visible `<label>`; `:focus-visible` ring on visual box.

### 5.2 Visual Design
- **Dimensions & spacing (`--checkbox-*`):** Box `var(--checkbox-size)` (`16px`), radius `var(--checkbox-radius)` (`4px`).
- **Color variants:** Unchecked `--checkbox-bg` / `--checkbox-border` (hover `--checkbox-border-hover`); checked `--checkbox-bg-checked` (hover `--checkbox-bg-checked-hover`, active `--checkbox-bg-checked-active`) + `--checkbox-check-fg`; error `--checkbox-border-error`; disabled `--checkbox-bg-disabled` / `--checkbox-border-disabled` / `--checkbox-label-fg-disabled`.
- **Typography:** Label `.text-style-body-2` (`--checkbox-label-fg`).
- **Iconography:** Internal crisp check mark (`--checkbox-check-fg`).

### 5.3 States and Variants
- **Default:** Unchecked or checked.
- **Interactive:** Hover, active, `:focus-visible` (`--checkbox-focus-ring`).
- **Error / Disabled:** Border error token or native `disabled`.
- **Loading:** Not intrinsic.

### 5.4 Interaction Patterns
- **User interactions:** Click box or label, or press `Space`.
- **Animation & transitions:** Fill/border/check transition `var(--motion-hover-in) var(--motion-ease)`.
- **Responsive behavior:** Inline-flex; label wraps cleanly on narrow screens.

### 5.5 Technical Specifications
```ts
export interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type"> {
  label?: string;
}
```
- **Events/callbacks:** Standard `onChange`.
- **Dependencies:** `src/tokens/components.css` (`--checkbox-*`).

---

## 6. Radio

### 6.1 Component Overview
- **Purpose & use cases:** Mutually exclusive single selection among 2–5 visible options sharing a `name`.
- **When to use vs. when not to use:**
  - **Use `Radio`** when users benefit from seeing all choices at once.
  - **Do not use `Radio`** for 5+ options (`Dropdown`) or multi-select (`Checkbox`).
- **Accessibility requirements:** Native `<input type="radio">` paired with `<label>`; arrow keys navigate within shared `name` group.

### 6.2 Visual Design
- **Dimensions & spacing (`--radio-*`):** Outer circle `var(--radio-size)` (`16px`), inner dot `var(--radio-dot-size)` (`8px`), radius `var(--radio-radius)` (`full`).
- **Color variants:** Unchecked `--radio-bg` / `--radio-border`; checked `--radio-border-checked` + `--radio-dot-bg`; error `--radio-border-error`; disabled `--radio-bg-disabled` / `--radio-border-disabled` / `--radio-label-fg-disabled`.
- **Typography:** Label `.text-style-body-2` (`--radio-label-fg`).
- **Iconography:** CSS dot indicator.

### 6.3 States and Variants
- **Default / Interactive / Error / Disabled:** Mirrors `Checkbox`.

### 6.4 Interaction Patterns
- **User interactions:** Click or arrow keys inside radio group.
- **Animation & transitions:** Dot scale & border color over `var(--motion-hover-in) var(--motion-ease)`.
- **Responsive behavior:** Wraps cleanly with label text.

### 6.5 Technical Specifications
```ts
export interface RadioProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type"> {
  label?: string;
}
```
- **Events/callbacks:** Standard `onChange`.
- **Dependencies:** `src/tokens/components.css` (`--radio-*`).

---

## 7. Switch

### 7.1 Component Overview
- **Purpose & use cases:** Immediate on/off boolean toggle for preferences and settings that take effect immediately without a submit button.
- **When to use vs. when not to use:**
  - **Use `Switch`** for live toggles (email notifications, auto-save, public visibility).
  - **Do not use `Switch`** inside multi-field submit forms where `Checkbox` is clearer.
- **Accessibility requirements:** Native `<button role="switch" aria-checked={checked}>` with accessible label/description association.

### 7.2 Visual Design
- **Dimensions & spacing (`--switch-*`):**
  - `sm`: track `32px × 16px`, thumb `12px`.
  - `md` (default): track `40px × 20px`, thumb `16px`.
- **Color variants:** Off track `--switch-track-bg` (hover `--switch-track-bg-hover`); on track `--switch-track-bg-checked` (hover `--switch-track-bg-checked-hover`); thumb `--switch-thumb-bg` + `--switch-thumb-shadow`; disabled `--switch-track-bg-disabled` / `--switch-fg-disabled`.
- **Typography:** Label `.text-style-label-2` (`--switch-label-fg`); description `.text-style-caption` (`--switch-desc-fg`).
- **Iconography:** None.

### 7.3 States and Variants
- **Default:** Off or on.
- **Interactive:** Hover, active, `:focus-visible` (`--switch-focus-ring`).
- **Disabled:** Native `disabled`.
- **Error / Loading:** Not intrinsic.

### 7.4 Interaction Patterns
- **User interactions:** Click, `Enter`, or `Space` calls `onCheckedChange(!checked)`.
- **Animation & transitions:** Thumb `translateX` + track background over `var(--motion-slide) var(--motion-ease)`. Instant under `prefers-reduced-motion`.
- **Responsive behavior:** Track remains fixed-size (`flex-shrink: 0`) beside wrapping label text.

### 7.5 Technical Specifications
```ts
export type SwitchSize = "sm" | "md";

export interface SwitchProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "onChange" | "role"> {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  label?: string;
  description?: string;
  size?: SwitchSize; // default: "md"
}
```
- **Events/callbacks:** `onCheckedChange(checked: boolean)`.
- **Dependencies:** `src/tokens/components.css` (`--switch-*`).

---

## 8. FileUpload

### 8.1 Component Overview
- **Purpose & use cases:** Drag-and-drop file dropzone (primarily PDF/DOCX resume uploads) with filled file preview, remove action, busy state, and validation errors.
- **When to use vs. when not to use:**
  - **Use `FileUpload`** for single file attachments inside drawers/forms.
- **Accessibility requirements:** Hidden native `<input type="file">` connected to clickable/keyboard-accessible dropzone label; displays explicit error text via `role="alert"`.

### 8.2 Visual Design
- **Dimensions & spacing (`--file-upload-*`):** Radius `var(--file-upload-radius)` (`8px`); compact mode reduces vertical padding for tight forms.
- **Color variants:** Resting `--file-upload-bg` / `--file-upload-border` (dashed); hover `--file-upload-bg-hover` / `--file-upload-border-hover`; drag-over `--file-upload-bg-drag`; filled card `--file-upload-bg-filled` / `--file-upload-card-border`; error `--file-upload-border-error`; disabled `--file-upload-bg-disabled`; icon chip `--file-upload-icon-bg` / `-fg`.
- **Typography:** Title `.text-style-label-2` (`--file-upload-title-fg`); help text `.text-style-caption` (`--file-upload-help-fg`).
- **Iconography:** `UploadIcon` / `FileTextIcon` / `XIcon` from `@/components/shared/Icon`.

### 8.3 States and Variants
- **Default:** Empty dropzone prompt.
- **Interactive:** Hover, drag-over highlight, `:focus-visible`.
- **Filled:** Shows uploaded file name, size, and remove button.
- **Loading:** `busy={true}` shows `busyLabel` and disables re-upload.
- **Error:** `error` highlights border in danger token and displays error message.
- **Disabled:** Blocks file selection and drag-drop.

### 8.4 Interaction Patterns
- **User interactions:** Click to browse, drag-and-drop file, or click remove to emit `onChange(null)`.
- **Animation & transitions:** Border/bg transition `var(--motion-hover-in) var(--motion-ease)`.
- **Responsive behavior:** Fluid `width: 100%`; long filenames truncate with ellipsis.

### 8.5 Technical Specifications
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
- **Events/callbacks:** `onChange(file | null)`, `onBlur()`.
- **Dependencies:** `@/components/shared/Icon`, `src/tokens/components.css` (`--file-upload-*`).
