# Bolt Design System (`DESIGN.md`)

Bolt is SuperHire's high-density recruiter workspace design system (`Inter` typography, crisp `1px` neutral borders, electric violet `#6938EF` interactive accents, and tabular numerals across every metric and input). Every view prioritizes scannable workflows, restrained surfaces, and zero visual clutter.

---

## Non-Negotiable Rules (Read First)

1. **Follow the 3-tier token architecture.** Tokens live in [`src/tokens/tokens.css`](src/tokens/tokens.css):
   - **Tier 1 (`primitives.css`, private):** `--primitive-*` raw literals. Never import or reference `--primitive-*` outside `global.css`.
   - **Tier 2 (`global.css`, global semantics):** `--color-*`, `--space-*`, `--radius-*`, `--border-width-*`, `--shadow-*`, `--focus-ring-*`, `--size-*`, `--font-*`, `--duration-*`, `--easing-*`, `--z-*`, `--layout-*`, and `.text-style-*`.
   - **Tier 3 (`components.css`, component semantics):** `--button-*`, `--input-*`, `--badge-*`, `--tag-*`, `--card-*`, `--drawer-*`, etc. Shared components consume their own `--{component}-*` tokens first.
   - **Banned everywhere in component/feature CSS:** `--primitive-*`, raw `#hex` / `rgba()`, CSS fallbacks (`var(--color-fg-primary, #0f172a)`), `transition: all`, and off-scale font sizes (`11px`, `13px`, `15px`, `18px`).
   - *Why:* Primitives and hardcoded fallbacks silently break theme overrides and hide missing token bugs.
2. **Reuse `@/components/shared` before writing custom controls.** Never build a `<button>`, `<input>`, `<textarea>`, `<select>`, `role="menu"`, or status pill by hand when a shared component exists.
3. **Split `Badge` and `Tag` strictly by semantics.**
   - **`Badge`** = status, priority, or numeric count (`Priority`, `Paid`, `Shortlisted`, `KYC Verified`). Soft tinted fill, **no border, no dot**. Never removable.
   - **`Tag`** = skill, taxonomy, or metadata (`React`, `10% TDS`, `onRemove`). **`1px` border, transparent fill (no background)**. Never carries a status dot.
4. **Close every variant and size union.** Documented variants map 1:1 to TypeScript union types in `src/components/shared/`. An unlisted variant or size is a bug, not an option.
5. **Every interactive component defines all 6 states via tokens:** `default`, `:hover:not(:disabled)`, `:active:not(:disabled)`, `:focus-visible`, `:disabled` / `[aria-disabled="true"]`, and (for form controls) `[aria-invalid="true"]`.
6. **All numbers use tabular numerals.** `font-variant-numeric: tabular-nums` and `font-feature-settings: "tnum" 1` are enforced globally in `src/index.css`.
7. **Run `npm run verify:ds && npm run build` after any UI or token change.** Zero errors is the merge bar.

---

## Documentation Index

Load only the file needed for your current task:

| Topic | File | Covers |
| :--- | :--- | :--- |
| **Complete Color Palette** | [`docs/design-system/color-palette.md`](docs/design-system/color-palette.md) | Every primitive color + all 80 `--color-*` semantic tokens with alias and resolved hex/rgba (generated: `npm run docs:colors`) |
| **Global Semantic Tokens** | [`docs/design-system/tokens-global.md`](docs/design-system/tokens-global.md) | 3-tier layering, `--color-bg-*`, `--color-fg-*`, `--color-border-*`, `--shadow-*`, `--space-*`, `--z-*` |
| **Component Semantic Tokens** | [`docs/design-system/tokens-components.md`](docs/design-system/tokens-components.md) | Component-level token namespaces (`components.css`) and authoring contract |
| **Typography & Motion** | [`docs/design-system/typography.md`](docs/design-system/typography.md) | Typescale (`10px`–`40px`), `.text-style-*`, tracking, `65ch` prose cap, motion curves |
| **Actions & Menus** | [`docs/design-system/actions-and-menus.md`](docs/design-system/actions-and-menus.md) | `Button`, `IconButton`, `LinkButton`, `ActionMenu` |
| **Navigation & Shell** | [`docs/design-system/navigation-and-shell.md`](docs/design-system/navigation-and-shell.md) | `SideNavbar`, `NavItem`, `PageHeader`, `Tab`, `SegmentedControl`, `PillNav` |
| **Forms & Inputs** | [`docs/design-system/forms-and-inputs.md`](docs/design-system/forms-and-inputs.md) | `Input`, `Textarea`, `SearchInput`, `Dropdown`, `Checkbox`, `Radio`, `Switch`, `FileUpload` |
| **Containers & Overlays** | [`docs/design-system/containers-and-overlays.md`](docs/design-system/containers-and-overlays.md) | `Card`, `Drawer`, `Modal`, `Tooltip`, `Toast`, `EmptyState`, `Divider` |
| **Data, Status & Icons** | [`docs/design-system/data-and-status.md`](docs/design-system/data-and-status.md) | `Badge`, `Tag`, `Avatar`, `Table`, `KpiCard`, `Milestone`, `PipelineFunnel`, `DonutChart`, `BarChart`, `RollingNumber`, `Icon` |
| **Figma Node Manifest** | [`docs/DESIGN_SYSTEM_FOUNDATIONS.md`](docs/DESIGN_SYSTEM_FOUNDATIONS.md) | Figma node IDs (`R4SLa0NOU3UHMfnEFJJmxp`) and token attachment matrix |
| **Missing Component Specs** | [`docs/design-system/missing-components-spec.md`](docs/design-system/missing-components-spec.md) | Full 5-section handoff specs for `Alert`, `Skeleton`, `Spinner`, `Breadcrumb`, `Pagination`, `Popover`, `ProgressBar`, `ConfirmDialog`, and `RollingNumber` |
| **Full Component Specs** | [`docs/design-system/specs/`](docs/design-system/specs/) | Full 5-section developer-handoff specs for all 35 other shared components (`actions-and-menus`, `forms-and-inputs`, `navigation-and-shell`, `containers-and-overlays`, `data-and-status`) |
| **Inventory & Prioritization** | [`docs/design-system/component-inventory-and-prioritization.md`](docs/design-system/component-inventory-and-prioritization.md) | Usage-frequency audit across 27 screens, 2×2 priority matrix, phased build order, dependency map, and resource plan |
| **Per-Component Docs (44)** | [`docs/design-system/components/README.md`](docs/design-system/components/README.md) | Full 13-section documentation pages for every shared component (`docs/design-system/components/<Name>.md`) |
