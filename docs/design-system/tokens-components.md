# Component Semantic Tokens

Source of truth: [`src/tokens/components.css`](../../src/tokens/components.css). Every shared component under `src/components/shared/` owns a dedicated `--{component}-*` token namespace.

---

## 1. Layering Contract

```text
primitives.css (--primitive-*)  ──►  global.css (--color-*, --space-*, ...)  ──►  components.css (--{component}-*)
```

- `components.css` MUST reference `global.css` tokens only — never `--primitive-*` and never raw literals.
- Component CSS modules (`*.module.css`) MUST consume their own `--{component}-*` tokens for colors, heights, radii, shadows, and z-index, plus `--space-*`, `--duration-*`, and `--easing-*` for layout and transitions.

---

## 2. Nomenclature Grammar

`--{component}-{part_or_variant}-{property}-{state}`

- **Actions:** `--button-{primary|secondary|tertiary|danger}-{bg|fg|border}[-hover|-active|-disabled]`, `--icon-button-*`, `--link-button-*`, `--action-menu-*`
- **Forms:** `--input-{bg|fg|border|shadow}[-hover|-focus|-error|-disabled]`, `--textarea-*`, `--search-input-*`, `--dropdown-*`, `--checkbox-*`, `--radio-*`, `--switch-*`, `--file-upload-*`
- **Navigation:** `--segmented-*`, `--tab-*`, `--pill-nav-*`, `--nav-item-*`, `--side-navbar-*`, `--page-header-*`
- **Containers & Overlays:** `--card-*`, `--kpi-card-*`, `--drawer-*`, `--modal-*`, `--divider-*`, `--empty-state-*`, `--tooltip-*`, `--toast-*`
- **Data & Status:** `--badge-*`, `--tag-*`, `--avatar-*`, `--table-*`, `--milestone-*`, `--pipeline-funnel-*`, `--donut-chart-*`, `--bar-chart-*`, `--rolling-number-*`, `--icon-*`

---

## 3. New Component Token Checklist

When adding a new component under `src/components/shared/<Name>/`:
1. Add `--<name>-*` tokens in `src/tokens/components.css` covering `default`, `hover`, `active`, `focus`, `disabled`, and `error` (if form control).
2. Point every `--<name>-*` value to a `global.css` token (`var(--color-*)`, `var(--space-*)`, `var(--radius-*)`, `var(--shadow-*)`).
3. Consume only `--<name>-*` (plus `--space-*`, `--duration-*`, `--easing-*`) in `<Name>.module.css`.
4. Run `npm run verify:ds` to confirm zero undefined tokens, zero fallbacks, and zero primitive leaks.

```css
/* Correct — component CSS consumes its own namespace */
.button {
  height: var(--button-height-md);
  background: var(--button-primary-bg);
  color: var(--button-primary-fg);
  border-radius: var(--button-radius);
}

/* Incorrect — bypassing component tokens with global or raw values */
.button {
  height: 36px;
  background: var(--color-bg-brand);
  border-radius: 8px;
}
```
