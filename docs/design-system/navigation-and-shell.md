# Navigation & Shell

All components below are exported from [`@/components/shared`](../../src/components/shared/index.ts).

```text
What navigation pattern do I need?
 ├── Top-level portal sections (Overview, Explore, Track) ─► <SideNavbar> + <NavItem>
 ├── Page title bar with search and trailing actions ──────► <PageHeader>
 ├── Switching structural content panes (Details/Company) ─► <Tab> inside role="tablist"
 ├── 2–4 mutually exclusive toolbar slices or modes ───────► <SegmentedControl>
 └── Horizontal scrollable anchor/section pills ───────────► <PillNav>
```

---

## SideNavbar & NavItem (`@/components/shared/SideNavbar`, `NavItem`)

`SideNavbar` renders the `80px`-wide left portal rail (`--side-navbar-width`) with logo tile, top `items`, `footerItems`, `updates` popover, and `user` menu. One per portal shell. `NavItem` is the `80px × 80px` rail tile consumed by `SideNavbar` — never use `NavItem` for in-page tabs.

---

## PageHeader (`@/components/shared/PageHeader`)

Standard top bar for collection pages (`Explore`, `Claimed`, `Track`, `Earnings`) with `.text-style-heading-2` `title`, optional `search` (`SearchInput`), and `actions` slot. Padding is `var(--space-8)` horizontal.

---

## Tab (`@/components/shared/Tab`)

Use inside a `<div role="tablist">` with a `1px solid var(--color-border-default)` bottom border to switch structural panels (`JobDetail`, `SubmitCandidate`, `RecruiterSettings`). Never use inside a padded toolbar next to inputs.

Props: `label: ReactNode`, `active?: boolean` (default `false`), `count?: number | string`, `disabled?: boolean`. No `variant` or `size` props exist.

```tsx
// Correct
<div role="tablist" aria-label="Settings sections">
  <Tab label="Payout & Tax" active={tab === "payout"} onClick={() => setTab("payout")} />
  <Tab label="Profile" active={tab === "profile"} onClick={() => setTab("profile")} />
</div>

// Incorrect — pill tabs do not exist on <Tab>; use <SegmentedControl>
<Tab label="Payout" variant="pill" />
```

---

## SegmentedControl (`@/components/shared/SegmentedControl`)

Use for 2–4 mutually exclusive mode, granularity, or toolbar slice switches (`Bank Transfer` / `UPI`, `All` / `Earned`). For 5+ options or multi-select, use `Dropdown`.

Sizes: `sm` (`32px`, default — matches toolbar `Dropdown`), `md` (`36px`), `lg` (`40px`). Props: `options` (`value`, `label`, `count`, `icon`, `disabled`), `value`, `onChange`, `fullWidth`.

```tsx
// Correct
<SegmentedControl
  size="sm"
  value={payoutMethod}
  onChange={(v) => setPayoutMethod(v as "bank" | "upi")}
  options={[{ value: "bank", label: "Bank Transfer" }, { value: "upi", label: "UPI" }]}
/>

// Incorrect — custom div + button loop with aria-pressed
<div className={s.segmented}><button aria-pressed="true">Bank</button></div>
```

---

## PillNav (`@/components/shared/PillNav`)

Use for horizontal scrollable section jump-links inside dense panels (such as `CandidateDetail` profile sections). Sizes: `sm` (`32px`, default), `md` (`36px`). Props: `items`, `activeId`, `onSelect`, `bordered?: boolean`.
