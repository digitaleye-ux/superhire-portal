# Bolt Design System — Foundations & Component Manifest

This document records the 3-tier token architecture, Figma node IDs (`R4SLa0NOU3UHMfnEFJJmxp`), and component token contracts for **Bolt | Design System**. For agent usage rules and component decision trees, start at [`DESIGN.md`](../DESIGN.md).

---

## 1. Three-Tier Token Architecture (`src/tokens/`)

| Tier | File | Prefix / Namespace | Consumers |
| :--- | :--- | :--- | :--- |
| **1. Primitives (Private)** | [`src/tokens/primitives.css`](../src/tokens/primitives.css) | `--primitive-*` | `src/tokens/global.css` only |
| **2. Global Semantics** | [`src/tokens/global.css`](../src/tokens/global.css) | `--color-*`, `--space-*`, `--radius-*`, `--border-width-*`, `--shadow-*`, `--focus-ring-*`, `--size-*`, `--font-*`, `--duration-*`, `--easing-*`, `--z-*`, `--layout-*`, `.text-style-*` | `src/tokens/components.css`, feature layouts |
| **3. Component Semantics** | [`src/tokens/components.css`](../src/tokens/components.css) | `--{component}-*` (36 component namespaces) | `src/components/shared/*` |

---

## 2. Figma Source File & Foundation Nodes

* **File Name:** `Bolt | Design System` (`R4SLa0NOU3UHMfnEFJJmxp`)
* **Base URL:** `https://www.figma.com/design/R4SLa0NOU3UHMfnEFJJmxp/Bolt-%7C-Design-System`

| Foundation | Figma Page / Node ID | Description |
| :--- | :--- | :--- |
| **Color Palette** | Page `5:10` / Node `5:526` | Brand, Neutral, Success, Warning, Danger, Info 50–900 + Alpha scrims |
| **Typography (Typescale)** | Page `18:739` / Node `32:2825` | `Inter` + monospace, sizes `10`–`40px`, 14 `.text-style-*` classes |
| **Spatial Tokens** | Page `51:266` / Node `57:267` | 4px base scale (`0`, `1px`, `2px`, `4px`–`80px`) |
| **Border Radius & Width** | Page `60:379` | `none`–`full` (`9999px`) & `thin` (`1px`), `thick` (`2px`) |
| **Elevation & Opacity** | Page `63:478` | `--shadow-xs`, `--shadow-sm`, `--shadow-md`, `--shadow-lg`, `--shadow-drawer` |
| **Icons** | Page `92:701` | `xs` (`12px`), `sm` (`16px`), `md` (`20px`), `lg` (`24px`) |

---

## 3. Shared Component Inventory (`src/components/shared/`)

| Category | Components (36) | Component Token Namespace |
| :--- | :--- | :--- |
| **Actions & Menus** | `Button`, `IconButton`, `LinkButton`, `ActionMenu` | `--button-*`, `--icon-button-*`, `--link-button-*`, `--action-menu-*` |
| **Forms & Controls** | `Input`, `Textarea`, `SearchInput`, `Dropdown`, `Checkbox`, `Radio`, `Switch`, `FileUpload` | `--input-*`, `--textarea-*`, `--search-input-*`, `--dropdown-*`, `--checkbox-*`, `--radio-*`, `--switch-*`, `--file-upload-*` |
| **Navigation & Shell** | `SideNavbar`, `NavItem`, `PageHeader`, `Tab`, `SegmentedControl`, `PillNav` | `--side-navbar-*`, `--nav-item-*`, `--page-header-*`, `--tab-*`, `--segmented-*`, `--pill-nav-*` |
| **Containers & Overlays** | `Card`, `Drawer`, `Modal`, `Divider`, `EmptyState`, `Tooltip`, `Toast` | `--card-*`, `--drawer-*`, `--modal-*`, `--divider-*`, `--empty-state-*`, `--tooltip-*`, `--toast-*` |
| **Data, Status & Icons** | `Badge`, `Tag`, `Avatar`, `Table`, `KpiCard`, `Milestone`, `PipelineFunnel`, `DonutChart`, `BarChart`, `RollingNumber`, `Icon` | `--badge-*`, `--tag-*`, `--avatar-*`, `--table-*`, `--kpi-card-*`, `--milestone-*`, `--pipeline-funnel-*`, `--donut-chart-*`, `--bar-chart-*`, `--rolling-number-*`, `--icon-*` |

---

## 4. Automated Verification Gate

Run `npm run verify:ds` (`scripts/verify-design-system.mjs`) to assert:
1. Zero undefined `var(--*)` references in `src/components/`, `src/preview/`, and `src/index.css`.
2. Zero `--primitive-*` leaks outside `src/tokens/global.css`.
3. Zero CSS fallbacks (`var(--x, fallback)`), raw `#hex`, raw `rgba()`, or `transition: all` in component/feature CSS.
4. Zero direct `lucide-react` imports outside `src/components/shared/Icon/Icon.tsx`.
