# Containers & Overlays

All components below are exported from [`@/components/shared`](../../src/components/shared/index.ts).

---

## Card (`@/components/shared/Card`)

Compound surface container (`Card`, `Card.Header`, `Card.Body`, `Card.Footer`) for settings panels, dashboard sections, and grouped forms. For metric tiles use `KpiCard`.

Variants: `default` (surface white), `subtle` (inset background), `interactive` (hover border + `--shadow-sm`). Padding: `none`, `sm` (`12px`), `md` (`16px`, default), `lg` (`24px`). Props: `selected?: boolean`, `as?: "div" | "section" | "article"`.

```tsx
// Correct
<Card padding="lg">
  <Card.Header><h2>Payout method</h2></Card.Header>
  <Card.Body>{content}</Card.Body>
</Card>

// Incorrect — raw <section className={s.card}> duplicating border/radius tokens
<section className={s.card}><h2>Payout method</h2></section>
```

---

## Drawer (`@/components/shared/Drawer`)

Compound split-view / slide-over panel (`Drawer`, `Drawer.Header`, `Drawer.Body`, `Drawer.Footer`, `Drawer.Overlay`) consuming `--drawer-*` tokens. Set `elevated` when overlaying content (`--shadow-drawer`). Use `Drawer.Overlay` for modal slide-over sheets with backdrop dismissal and `Escape` handling.

---

## Modal (`@/components/shared/Modal`)

Centered accessible dialog (`Modal`, `Modal.Header`, `Modal.Body`, `Modal.Footer`) consuming `--modal-*` tokens. Handles `Escape` key dismissal and backdrop clicks (`closeOnBackdropClick`, `closeOnEscape`). Sizes: `sm` (default), `md`, `lg`.

---

## Divider (`@/components/shared/Divider`)

Tokenized structural separator (`role="separator"`). Orientation: `horizontal` (default) | `vertical`. Tone: `subtle` | `default` (default) | `strong`. Optional centered `label`. Never write raw `<hr className={s.divider} />` with hardcoded `1px` borders.

---

## EmptyState (`@/components/shared/EmptyState`)

Standardized empty view with `icon`, `title`, `description`, `action` slot, and `size` (`"sm" | "md"` default). Use whenever a table, list, or search returns zero items.

```tsx
// Correct
<EmptyState title="No claimed roles yet" description="Claim roles from Explore to start submitting candidates." action={<Button onClick={goExplore}>Explore open roles</Button>} />

// Incorrect — ad-hoc <div className={s.emptyState}>
<div className={s.emptyState}><p>No roles found</p></div>
```

---

## Tooltip & Toast (`@/components/shared/Tooltip`, `Toast`)

- **`Tooltip`** — non-interactive informational hover/focus popover (`variant`: `"dark"` default | `"light"`, `placement`: `"top"` default | `"bottom"`). Never place clickable links or buttons inside a `Tooltip`.
- **`Toast`** — imperative notifications via `toast.success(...)`, `toast.error(...)`, `toast.warning(...)`, `toast.info(...)`, `toast.loading(...)` rendered by `<Toaster />` in `main.tsx`.
