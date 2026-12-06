# Actions & Menus

All components below are exported from [`@/components/shared`](../../src/components/shared/index.ts).

```text
What action control do I need?
 ├── Framed button for primary/secondary/destructive action ──► <Button>
 ├── Inline text action inside a card footer or table row ──► <LinkButton>
 ├── Circular single-icon action (close, kebab, dismiss) ───► <IconButton>
 └── Anchored overflow menu triggered by an IconButton ──────► <ActionMenu>
```

---

## Button (`@/components/shared/Button`)

Use for actions that mutate state, submit forms, open drawers, or reset filters. Inline text links use `LinkButton`; circular icon-only triggers use `IconButton`.

Variants: `primary`, `secondary`, `tertiary`, `danger`. Sizes: `xs` (`28px`), `sm` (`32px`), `md` (`36px`, default), `lg` (`40px`). Props: `loading?: boolean`, `leadingIcon`, `trailingIcon`. Nothing else exists — an unlisted variant or size is a bug, not an option.

```text
Which Button variant?
 ├── Is it the single primary CTA in this view/drawer? ──► variant="primary" (max 1 per view)
 ├── Is it a destructive / irreversible action? ─────────► variant="danger"
 └── Everything else
      ├── Needs a visible border (cancel, filter reset)? ► variant="secondary" (default secondary)
      └── Low-emphasis inline/back action? ──────────────► variant="tertiary"
```

```tsx
// Correct
<Button variant="secondary" size="sm" onClick={clearFilters}>Clear filters</Button>

// Incorrect — "ghost" and "outline" do not exist
<Button variant="ghost" size="small">Clear filters</Button>
```

---

## LinkButton (`@/components/shared/LinkButton`)

Use for inline text-link actions (`Claim role →`, `Add another role →`, `View all →`) or polymorphic `<a>` links. Never hand-roll `<button className={styles.link}>`.

Variants: `brand` (default), `neutral`, `danger`. Sizes: `sm` (`12px`), `md` (`14px`, default), `lg` (`16px`). Underline: `none` (default), `hover`, `always`. Set `arrow` for a `2px` trailing arrow glide on hover.

```tsx
// Correct
<LinkButton variant="brand" size="md" arrow onClick={handleClaim}>Claim role</LinkButton>

// Incorrect — raw button duplicating LinkButton
<button className={styles.link}><ArrowRightIcon size="sm" /> Claim role</button>
```

---

## IconButton (`@/components/shared/IconButton`)

Use for circular single-icon triggers (panel close `×`, kebab `⋮`, external link). Always pass `ariaLabel`.

Variants: `default` (surface fill, borderless), `bordered` (`1px` border), `ghost` (transparent resting). Sizes: `xs` (`28px`), `sm` (`32px`, default), `md` (`36px`), `lg` (`40px`).

```tsx
// Correct
<IconButton icon={<XIcon size="md" />} ariaLabel="Close job details" size="md" onClick={onClose} />

// Incorrect — missing ariaLabel on icon-only button
<button onClick={onClose}><XIcon size="md" /></button>
```

---

## ActionMenu (`@/components/shared/ActionMenu`)

Use for anchored overflow menus (`role="menu"`) with keyboard navigation (`ArrowUp`/`ArrowDown`/`Home`/`End`/`Escape`) and click-outside dismissal. Never hand-roll `<div role="menu">` in feature components.

Props: `open: boolean`, `onOpenChange: (open: boolean) => void`, `items: ActionMenuItem[]` (`variant?: "default" | "danger"`, `dividerBefore?: boolean`, `disabled?: boolean`), `align?: "left" | "right"` (default `"right"`).

```tsx
// Correct
<ActionMenu open={menuOpen} onOpenChange={setMenuOpen} items={menuItems} ariaLabel="Job options" />

// Incorrect — bespoke <div role="menu"> with manual document listeners
{menuOpen && <div className={styles.dropdown} role="menu">...</div>}
```
