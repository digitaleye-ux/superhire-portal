# Global Semantic Tokens

Source of truth: [`src/tokens/global.css`](../../src/tokens/global.css). Never reference `--primitive-*` or raw `#hex` / `rgba()` / `px` / `ms` in component or feature CSS.

---

## 1. Surface Selection (`--color-bg-*`)

```text
What surface am I coloring?
 ├── App viewport / root canvas ──────────────────► --color-bg-canvas
 ├── Primary card, table, drawer, or popover ─────► --color-bg-surface
 ├── Subtle inset band, toolbar track, hover row ─► --color-bg-subtle
 ├── Pressed row, count chip, or muted fill ──────► --color-bg-muted
 ├── Disabled input, button, or card ─────────────► --color-bg-disabled
 ├── Modal / drawer backdrop scrim ───────────────► --color-bg-overlay
 ├── Hover tint on a transparent track ───────────► --color-bg-hover
 └── Tinted callout or selected state
      ├── Brand / selected row or card ───────────► --color-bg-brand-subtle
      ├── Positive / verified banner ─────────────► --color-bg-success-subtle
      ├── Caution / pending callout ──────────────► --color-bg-warning-subtle
      ├── Error / destructive hover ──────────────► --color-bg-danger-subtle
      └── Informational notice ───────────────────► --color-bg-info-subtle
```

---

## 2. Foreground Selection (`--color-fg-*`)

```text
What text or icon am I coloring?
 ├── Headings, KPI values, candidate/role names ──► --color-fg-primary
 ├── Body copy, table cells, unselected controls ─► --color-fg-secondary
 ├── Captions, overlines, timestamps, hints ──────► --color-fg-tertiary
 ├── Input placeholders (never body copy) ────────► --color-fg-placeholder
 ├── Disabled labels or controls ─────────────────► --color-fg-disabled
 ├── Clickable links, active tabs, inline actions ► --color-fg-link (hover: --color-fg-link-hover)
 ├── Text on --color-bg-brand ────────────────────► --color-fg-on-brand
 └── Semantic status copy
      ├── Earned / positive ──────────────────────► --color-fg-success
      ├── Warning / pending ──────────────────────► --color-fg-warning
      ├── Validation error / destructive action ──► --color-fg-danger
      └── Informational ──────────────────────────► --color-fg-info
```

*Why `--color-fg-placeholder` is banned for captions:* `#94A3B8` fails WCAG AA 4.5:1 contrast for body/caption reading; `--color-fg-tertiary` (`#64748B`) passes.

---

## 3. Borders, Focus & Shadows

- **Neutral Borders:** `--color-border-subtle` (hairlines), `--color-border-default` (cards/dividers), `--color-border-strong` (inputs/menus), `--color-border-hover`, `--color-border-disabled`. Pair with `--border-width-thin` (`1px`) or `--border-width-thick` (`2px`).
- **Focus:** `outline: var(--focus-ring-width) solid var(--focus-ring-color); outline-offset: var(--focus-ring-offset);` (or `--shadow-focus-brand` / `--shadow-focus-danger` on inputs).
- **Elevations:** `--shadow-xs` (active pills), `--shadow-sm` (card hover), `--shadow-md` (menus/tooltips/toasts), `--shadow-lg` (modals/popovers), `--shadow-drawer` (slide-over drawers).

---

## 4. Spatial (`--space-*`), Radii, Z-Index & Layout

- **Spacing (`4px` grid):** `--space-0` (`0`), `--space-px` (`1px`), `--space-0-5` (`2px`), `--space-1` (`4px`), `--space-1-5` (`6px`), `--space-2` (`8px`), `--space-3` (`12px`), `--space-4` (`16px`), `--space-5` (`20px`), `--space-6` (`24px`), `--space-7` (`28px`), `--space-8` (`32px`), `--space-9` (`36px`), `--space-10` (`40px`), `--space-12` (`48px`), `--space-16` (`64px`), `--space-20` (`80px`).
- **Radii:** `--radius-none` (`0`), `--radius-xs` (`2px`), `--radius-sm` (`4px`), `--radius-md` (`8px`), `--radius-lg` (`12px`), `--radius-xl` (`16px`), `--radius-full` (`9999px`).
- **Z-Layers:** `--z-base` (`0`), `--z-raised` (`1`), `--z-sticky` (`20`), `--z-dropdown` (`100`), `--z-popover` (`150`), `--z-drawer` (`200`), `--z-modal` (`300`), `--z-toast` (`400`), `--z-tooltip` (`500`).
- **Layout constraints:** `--layout-rail-width` (`80px`), `--layout-drawer-width` (`420px`), `--layout-settings-max-width` (`880px`), `--layout-prose-max-width` (`65ch`), `--layout-search-width` (`320px`).

```css
/* Correct — pure global semantic tokens */
.panel {
  background: var(--color-bg-surface);
  border: var(--border-width-thin) solid var(--color-border-default);
  padding: var(--space-6);
}

/* Incorrect — primitive leak, legacy token, hex fallback */
.panel {
  background: var(--semantics-surface-primary, #ffffff);
  border: 1px solid var(--primitive-color-neutral-200);
  padding: 24px;
}
```
