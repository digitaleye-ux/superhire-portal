# Bolt Design System — Principles

Bolt is SuperHire's high-density recruiter workspace design system (`Inter` typography, crisp `1px` neutral borders, electric violet `#6938EF` interactive accents, and tabular numerals across every metric and input). Every view prioritizes scannable workflows, restrained surfaces, and zero visual clutter.

---

## 7 Non-Negotiable Principles

1. **Follow the 3-tier token architecture.**
   - **Tier 1 (`src/tokens/primitives.css`, private):** `--primitive-*` raw literals. Never import or reference `--primitive-*` outside `global.css`.
   - **Tier 2 (`src/tokens/global.css`, global semantics):** `--color-*`, `--space-*`, `--radius-*`, `--border-width-*`, `--shadow-*`, `--focus-ring-*`, `--size-*`, `--font-*`, `--duration-*`, `--easing-*`, `--z-*`, `--layout-*`, and `.text-style-*`.
   - **Tier 3 (`src/tokens/components.css`, component semantics):** `--button-*`, `--input-*`, `--badge-*`, `--tag-*`, `--card-*`, `--drawer-*`, etc. Shared components consume their own `--{component}-*` tokens first.
   - **Banned everywhere in component/feature CSS:** `--primitive-*`, raw `#hex` / `rgba()`, CSS fallbacks (`var(--color-fg-primary, #0f172a)`), `transition: all`, and off-scale font sizes (`11px`, `13px`, `15px`, `18px`).

2. **Reuse shared components before writing custom controls.**
   - Always import from `@/components/shared` before building a `<button>`, `<input>`, `<textarea>`, `<select>`, `role="menu"`, or status pill by hand.

3. **Split `Badge` and `Tag` strictly by semantics.**
   - **`Badge`** = status, priority, or numeric count (`Priority`, `Paid`, `Shortlisted`, `KYC Verified`). Soft tinted fill, **no border, no dot**. Never removable.
   - **`Tag`** = skill, taxonomy, or metadata (`React`, `10% TDS`, `onRemove`). **`1px` border, transparent fill (no background)**. Never carries a status dot.

4. **Close every variant and size union.**
   - Documented variants map 1:1 to TypeScript union types in `src/components/shared/`. An unlisted variant or size is a bug, not an option.

5. **Define all 6 interactive states via tokens.**
   - Every interactive component defines: `default`, `:hover:not(:disabled)`, `:active:not(:disabled)`, `:focus-visible`, `:disabled` / `[aria-disabled="true"]`, and (for form controls) `[aria-invalid="true"]`.

6. **Use tabular numerals everywhere.**
   - `font-variant-numeric: tabular-nums` and `font-feature-settings: "tnum" 1` are enforced globally in `src/index.css`.

7. **Pass automated verification before merging.**
   - Run `npm run verify:ds && npm run build` after any UI or token change. Zero errors is the merge bar.
