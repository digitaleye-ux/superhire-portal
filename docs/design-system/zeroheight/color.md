# Color — Bolt Design System

Color in Bolt communicates meaning, establishes clear hierarchy across dense recruiter workflows, and maintains WCAG 2.1 AA contrast (`≥ 4.5:1` for body/captions, `≥ 3:1` for focus rings and UI controls).

---

## Primitive Palettes (Private — `src/tokens/primitives.css`)

> Never reference `--primitive-*` directly in component or feature CSS. Always use Tier 2 (`--color-*`) or Tier 3 (`--{component}-*`) semantic tokens.

### Neutrals & Slate

| Token | Value | Notes |
| :--- | :--- | :--- |
| `--primitive-color-white` | `#FFFFFF` | Pure white surface / on-brand text |
| `--primitive-color-black` | `#000000` | Pure black |
| `--primitive-color-neutral-50` | `#F8FAFC` | Canvas / subtle fill |
| `--primitive-color-neutral-100` | `#F1F5F9` | Inset track / hover surface |
| `--primitive-color-neutral-200` | `#E2E8F0` | Default border / divider |
| `--primitive-color-neutral-300` | `#CBD5E1` | Strong border |
| `--primitive-color-neutral-400` | `#94A3B8` | Placeholders only (fails AA for body text) |
| `--primitive-color-neutral-500` | `#64748B` | Tertiary text / captions (passes AA) |
| `--primitive-color-neutral-600` | `#475569` | Secondary text |
| `--primitive-color-neutral-700` | `#334155` | Emphasized body / icons |
| `--primitive-color-neutral-800` | `#1E293B` | Dark UI accents |
| `--primitive-color-neutral-900` | `#0F172A` | Primary headings & KPI values |

### Brand (Electric Violet)

| Step | Hex |
| :--- | :--- |
| `50` | `#FAFAFF` |
| `100` | `#EBE9FE` |
| `200` | `#D9D6FE` |
| `300` | `#BDB4FE` |
| `400` | `#9B8AFB` |
| `500` | `#7A5AF8` |
| `600` (Primary) | `#6938EF` |
| `700` | `#5925DC` |
| `800` | `#4A1FB8` |
| `900` | `#3E1C96` |

### Semantic Status Palettes

| Step | Success | Warning | Danger | Info |
| :--- | :--- | :--- | :--- | :--- |
| `50` | `#ECFDF5` | `#FFFBEB` | `#FEF2F2` | `#EFF6FF` |
| `100` | `#D1FAE5` | `#FEF3C7` | `#FEE2E2` | `#DBEAFE` |
| `200` | `#A7F3D0` | `#FDE68A` | `#FECACA` | `#BFDBFE` |
| `300` | `#6EE7B7` | `#FCD34D` | `#FCA5A5` | `#93C5FD` |
| `400` | `#34D399` | `#FBBF24` | `#F87171` | `#60A5FA` |
| `500` | `#10B981` | `#F59E0B` | `#EF4444` | `#3B82F6` |
| `600` | `#059669` | `#D97706` | `#DC2626` | `#2563EB` |
| `700` | `#047857` | `#B45309` | `#B91C1C` | `#1D4ED8` |
| `800` | `#065F46` | `#92400E` | `#991B1B` | `#1E40AF` |
| `900` | `#064E3B` | `#78350F` | `#7F1D1D` | `#1E3A8A` |

---

## Semantic Usage Rules

### Surfaces (`--color-bg-*`)
- `--color-bg-canvas` — App viewport / root canvas
- `--color-bg-surface` — Primary card, table, drawer, or popover
- `--color-bg-subtle` — Subtle inset band, toolbar track, hover row
- `--color-bg-muted` — Pressed row, count chip, or muted fill
- `--color-bg-disabled` — Disabled input, button, or card
- `--color-bg-overlay` — Modal / drawer backdrop scrim
- `--color-bg-hover` — Hover tint on a transparent track
- `--color-bg-brand-subtle` / `--color-bg-success-subtle` / `--color-bg-warning-subtle` / `--color-bg-danger-subtle` / `--color-bg-info-subtle` — Tinted callouts & selected states

### Foreground (`--color-fg-*`)
- `--color-fg-primary` — Headings, KPI values, candidate/role names
- `--color-fg-secondary` — Body copy, table cells, unselected controls
- `--color-fg-tertiary` — Captions, overlines, timestamps, hints (`#64748B`, passes AA)
- `--color-fg-placeholder` — Input placeholders only (`#94A3B8`, **never** for body/captions)
- `--color-fg-disabled` — Disabled labels or controls
- `--color-fg-link` / `--color-fg-link-hover` — Clickable links, active tabs, inline actions
- `--color-fg-on-brand` — Text on `--color-bg-brand`
- `--color-fg-success` / `--color-fg-warning` / `--color-fg-danger` / `--color-fg-info` — Semantic status copy

### Do's & Don'ts
- **Do** use semantic tokens (`--color-bg-*`, `--color-fg-*`, `--color-border-*`) so theming stays consistent.
- **Don't** use `--color-fg-placeholder` (`#94A3B8`) for readable captions or helper text — it fails WCAG AA contrast.
- **Don't** hardcode hex or `rgba()` values or CSS fallbacks (`var(--token, #hex)`).
