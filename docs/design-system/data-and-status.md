# Data, Status & Icons

All components below are exported from [`@/components/shared`](../../src/components/shared/index.ts).

---

## Badge vs. Tag (Strict Semantic Split)

```text
Is this pill a system status, priority, or count — or a category/skill/metadata?
 ├── Status, priority, or count (Paid, Shortlisted, Priority, KYC Verified) ──► <Badge>
 └── Skill, taxonomy, or removable metadata (React, 10% TDS, onRemove) ────────► <Tag>
```

### Badge (`@/components/shared/Badge`)
Non-interactive status, priority, or count pill used across cards, tables, and panel headers. **Soft tinted fill, no border, no dots** (exception: the `priority` preset uses a tokenized subtle hairline border and shimmer sweep via `--badge-priority-*`). Never attach `onClick` or `onRemove`.
Variants: `neutral` (default), `brand`, `info`, `success`, `warning`, `danger` (plus domain `type` presets: `trending`, `priority`, `spotlight`, `just-in`, `paused`, `closed`). Sizes: `sm` (`20px`), `md` (`24px`, default). Pass `count` for numeric counters.

### Tag (`@/components/shared/Tag`)
Static informational metadata, skills, and removable form chips (`onRemove`). **`1px` border, transparent fill (no background), `--radius-sm` (`4px`) corners** to contrast by shape against pill `Badge`s. Never add `:hover` to the tag body.
Variants: `neutral` (default), `brand`, `info`, `warning`, `success`, `danger`. Sizes: `sm` (`20px`), `md` (`24px`, default).

```tsx
// Correct — Badge for status (tables/cards/headers), Tag for skill (outlined, no fill)
<Badge variant="success">Joined</Badge>
<Tag onRemove={() => removeSkill("TypeScript")}>TypeScript</Tag>

// Incorrect — using Tag for a table payment status
<Tag variant="success">Paid</Tag>
```

---

## Avatar (`@/components/shared/Avatar`)
Initials avatar (`getAvatarVariant(name)` for deterministic hashing). Sizes: `sm` (`28px`), `md` (`32px`, default). Shapes: `circle` (default), `rounded`. Tones: `subtle` (default), `solid`.

---

## Data Display (`Table`, `KpiCard`, `Milestone`, `PipelineFunnel`, `DonutChart`, `BarChart`)
- **`Table`** — typed columns (`align`: `"left" | "center" | "right"`, `numeric?: boolean`), `density` (`"compact" | "default" | "comfortable"`), `variant` (`"default" | "subtle" | "bordered"`), `stickyHeader`, `loading` skeletons, and `emptyState`.
- **`KpiCard`** — metric tile with `.text-style-overline` label, tabular value, optional `trend` (`up | down | neutral`), `size` (`sm | md | lg`), `variant` (`default | brand | subtle`).
- **`Milestone` / `MilestoneTimeline`** — vertical progression spine (`completed | current | upcoming | warning | danger`).
- **`PipelineFunnel`** — multi-stage recruitment funnel (`variant`: `default | subtle`, `size`: `sm | md | lg`, `layout`: `grid | chart`).
- **`DonutChart`** — interactive SVG breakdown (`variant`: `donut | pie`, `hero`, `legendDetail`, `formatValue`).
- **`BarChart`** — discrete vertical column chart with hover tooltips, keyboard focus, zero-value ticks, and optional screen-reader data table (`srCaption`), tokenized via `--bar-chart-*`.

---

## Icon (`@/components/shared/Icon`)
All icons come from `@/components/shared/Icon` (`<Name>Icon` or `<Icon name="..." />`). Direct `lucide-react` imports outside `Icon.tsx` fail `npm run verify:ds`. Sizes: `xs` (`12px`), `sm` (`16px`), `md` (`20px`, default), `lg` (`24px`). Pass `label` only when the icon stands alone without visible or `aria-label` parent text.
