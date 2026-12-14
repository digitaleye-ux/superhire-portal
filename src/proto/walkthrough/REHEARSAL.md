# Rehearsal: Recruiter walkthrough — Claim a role

A cursor walkthrough of the recruiter portal's defining action: finding a role on
the **Explore** screen and claiming it. Built from the real product, not a
reconstruction — it renders the actual `SideNavbar`, `PageHeader`,
`SortFilterBar` and `JobCard` components with real seed data, real company
logos, and fires the real `sonner` success toast.

Route: `/?walkthrough=claim` (wired in `src/main.tsx`). Served via
`vite build && vite preview` (the dev server's transform hangs in this repo's
vite 8 setup; preview serves pre-transformed static files).

## Gold

`examples/hero-demo` — five beats, a named target, a result that lands under the
cursor. Kept: the `Stage` + `Window`-style crop, measured `data-target` cursor
aiming, the "open on a finished screen" rule, a single payoff that holds.
Changed: instead of kit `Bar`/`Text` placeholders, the stage renders the real
recruiter components inside it, so the UI is the product exactly as shipped.

## Beats

1. Open on the finished Explore screen (sidebar, header, filter bar, three real
   role cards). Cursor at rest on empty surface. ~0.0s
2. Cursor travels to the focal Razorpay card's revealed **Claim role →** action
   and presses it. ~0.7s
3. Payoff: the card takes its violet claimed/selected border and the real
   success toast fires — "Claimed role / Senior Backend Engineer, Payments
   Platform at Razorpay". ~0.7–3.6s, held.
4. Reset with a visible cause: the toast times out and dismisses, the claimed
   border clears, the cursor returns to rest. ~4.2s
5. Loop, ~9.5s total.

Poster: the claimed beat (card bordered, "Claim role →" under the cursor, toast
confirming) — tells the story on its own.

## Captured

- Width: 1040×468 (hero beside copy / full-width hero). **Compact (390) not yet
  built** — see Not checked.
- Look: the product's own Bolt tokens (Inter, violet `#6938EF`, 1px neutral
  borders, tabular numerals). No stageshow kit theme.
- States: opening (clean), claimed (`a.mark('claimed')`), reset.
- Reduced motion: not yet filmed — see Not checked.

## Gate

`film.mjs --gate` on the wide loop:

```
rehearsal failed: 9 never-intentional line(s) (4 unique, repeated across frames)
```

## Film: each gate line → fix or why it stands

| Line | Origin | Resolution |
|---|---|---|
| `near-tangent: nav 1px from content` | sidebar edge vs content box | **Fixed** (demo crop): 8px left margin on `.wt-content`. |
| webfont reflow jumps + `steps in its box` (badges) at ~0.4s | Inter loads with `display=swap`, swaps in after first paint | **Fixed**: `WalkthroughHost` holds the render until `document.fonts.load()` for all weights resolves, so every measure is on final metrics. |
| `appears/vanishes with no entrance` (Claim button) | hover-only reveal toggling | **Fixed**: the focal card keeps its action revealed for the whole loop via `revealActions`. |
| `jump: Claim role label -50px` | label swapping "Claim role"→"Submit candidate" | **Fixed**: the label no longer flips; the card resets instead. |
| `framing: 8px sliver past right edge` | second column barely bleeding | **Fixed**: 500px columns, Stripe card now bleeds ~90px off the right. |
| `uneven padding: header 16px/32px` | real `PageHeader.module.css` (`padding: x x space-4`) | **Stands — intrinsic to the product.** Changing it edits the shared design-system component, which the brief forbids ("use the UI exactly as it"). |
| `uneven padding: nav 7px/12px` | real `SideNavbar.module.css` | **Stands — intrinsic to the product.** Same reason. |
| `layout: card body -117px void` | `JobCard.module.css` `.card { height: calc(...) }` — fixed height so grid rows are equal; the Razorpay title is 1 line, so the body has slack | **Stands — intrinsic to the product.** The void is how a short-title card looks in the real Explore grid. Closing it means a 2-line title (needs a narrower column, which kills the right bleed) or editing the fixed height. |
| `uneven gutters: focal card` | the first grid card measured as if it were a lone hero | **Stands — composition.** The hero here is the whole Explore screen, which bleeds right (Stripe) and bottom (Swiggy); the gate's lone-hero gutter rule doesn't apply to a card inside a real multi-card grid. |

Per the agreed plan (B): tune only the demo's crop/inset to clear framing
artifacts; leave the component-internal lines documented rather than distort the
real UI.

## Component change

Added one optional prop to the real `JobCard`: `revealActions?: boolean`, which
forces the footer action into the same revealed layout the component already
uses on `:hover`/`:focus`. Needed because the stageshow cursor can't trigger CSS
`:hover`, and the action button (`.claim { display: none }` by default) is the
subject of the walkthrough. The `.revealed` class mirrors the existing three
hover rules exactly; no geometry invented. CSS in `JobCard.module.css`, prop in
`JobCard.types.ts` and `JobCard.tsx`.

## Assumptions

- The hero sits beside marketing copy or as a full-width hero at ~1040px, looping.
- The real top-right app toast is kept as-is (per request), sized to `--width:
  340px` so it reads whole inside the crop.

## Unresolved

- 4 static gate lines above stand as intrinsic-to-product; a fresh eye should
  confirm they read as the real UI, not as defects.

## Not checked

- Compact (390) design — not yet built; needs a redesigned crop for a phone column.
- Reduced-motion poster via `--reduced`.
- The three sibling clips (claim-only card, Track progress, Earnings) — planned next.
- Live playback in a browser at 60fps (filmed via headless Chrome only).
