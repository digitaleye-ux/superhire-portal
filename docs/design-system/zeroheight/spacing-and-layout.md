# Spacing, Radii, Elevation & Layout

Source of truth: `src/tokens/global.css`. Bolt uses a strict **`4px` base grid** with sub-grid hairlines (`1px`, `2px`, `6px`).

---

## 1. Spatial Scale (`--space-*`)

| Token | Value | Common Usage |
| :--- | :--- | :--- |
| `--space-0` | `0px` | Reset / flush |
| `--space-px` | `1px` | Hairline offsets |
| `--space-0-5` | `2px` | Tight icon/text gaps |
| `--space-1` | `4px` | Badge padding, compact gaps |
| `--space-1-5` | `6px` | Compact control vertical padding |
| `--space-2` | `8px` | Control internal gaps, tight stacks |
| `--space-3` | `12px` | Form field spacing, small card padding |
| `--space-4` | `16px` | Standard card padding, grid gutters |
| `--space-5` | `20px` | Medium container padding |
| `--space-6` | `24px` | Panel/drawer padding, section spacing |
| `--space-7` | `28px` | Large gaps |
| `--space-8` | `32px` | Major section breaks |
| `--space-9` | `36px` | Button `md` height reference |
| `--space-10` | `40px` | Control `lg` height reference |
| `--space-12` | `48px` | Page vertical rhythm |
| `--space-16` | `64px` | Large section spacing |
| `--space-20` | `80px` | Sidebar rail width reference |

---

## 2. Border Radius & Width

| Radius Token | Value | Typical Use |
| :--- | :--- | :--- |
| `--radius-none` | `0px` | Flush table/layout edges |
| `--radius-xs` | `2px` | Progress bars, tiny accents |
| `--radius-sm` | `4px` | Checkboxes, small tags |
| `--radius-md` | `8px` | Buttons, inputs, dropdowns |
| `--radius-lg` | `12px` | Cards, panels, modals |
| `--radius-xl` | `16px` | Large containers |
| `--radius-full` | `9999px` | Pills, avatars, switches, badges |

- **Border Widths:** `--border-width-none` (`0px`), `--border-width-thin` (`1px`), `--border-width-thick` (`2px`).

---

## 3. Elevation & Focus

- `--shadow-xs` — Active pills & segmented control thumbs
- `--shadow-sm` — Card hover elevation
- `--shadow-md` — Menus, tooltips, and toasts
- `--shadow-lg` — Modals and popovers
- `--shadow-drawer` — Slide-over drawers
- **Focus ring:** `outline: var(--focus-ring-width) solid var(--focus-ring-color); outline-offset: var(--focus-ring-offset);`

---

## 4. Z-Index Layers

| Layer Token | Value |
| :--- | :--- |
| `--z-base` | `0` |
| `--z-raised` | `1` |
| `--z-sticky` | `20` |
| `--z-dropdown` | `100` |
| `--z-popover` | `150` |
| `--z-drawer` | `200` |
| `--z-modal` | `300` |
| `--z-toast` | `400` |
| `--z-tooltip` | `500` |

---

## 5. Layout Constraints

| Token | Value | Purpose |
| :--- | :--- | :--- |
| `--layout-rail-width` | `80px` | Collapsed `SideNavbar` rail |
| `--layout-drawer-width` | `420px` | Slide-over detail drawer |
| `--layout-settings-max-width` | `880px` | Settings content container |
| `--layout-prose-max-width` | `65ch` | Long-form description & bullet cap |
| `--layout-search-width` | `320px` | Toolbar search input width |
