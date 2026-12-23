# Getting Started — Bolt Design System

Everything designers and engineers need to work with **Bolt | Design System** in SuperHire Portal.

---

## For Designers

- **Figma Source File:** [Bolt | Design System](https://www.figma.com/design/R4SLa0NOU3UHMfnEFJJmxp/Bolt-%7C-Design-System) (`R4SLa0NOU3UHMfnEFJJmxp`)

| Foundation | Figma Page / Node ID | Description |
| :--- | :--- | :--- |
| **Color Palette** | Page `5:10` / Node `5:526` | Brand, Neutral, Success, Warning, Danger, Info `50`–`900` + Alpha scrims |
| **Typography (Typescale)** | Page `18:739` / Node `32:2825` | `Inter` + monospace, sizes `10`–`40px`, 14 `.text-style-*` classes |
| **Spatial Tokens** | Page `51:266` / Node `57:267` | `4px` base scale (`0`, `1px`, `2px`, `4px`–`80px`) |
| **Border Radius & Width** | Page `60:379` | `none`–`full` (`9999px`) & `thin` (`1px`), `thick` (`2px`) |
| **Elevation & Opacity** | Page `63:478` | `--shadow-xs`, `--shadow-sm`, `--shadow-md`, `--shadow-lg`, `--shadow-drawer` |
| **Icons** | Page `92:701` | `xs` (`12px`), `sm` (`16px`), `md` (`20px`), `lg` (`24px`) |

---

## For Engineers

1. **Import tokens** via `src/tokens/tokens.css` (do **not** import `primitives.css` directly in components or features).
2. **Import shared components** from `@/components/shared` (or `@/components/shared/<Name>`).
3. **Import icons** exclusively from `@/components/shared/Icon` (direct `lucide-react` imports are blocked outside `Icon.tsx`).
4. **Verify before merging:**

```bash
# Run automated design system lint (undefined tokens, primitive leaks, fallbacks, hex/rgba, transition: all)
npm run verify:ds

# Type-check and build production bundle
npm run build

# Launch Storybook interactive component playground
npm run storybook
```

### Automated Verification Gate (`npm run verify:ds`)

`scripts/verify-design-system.mjs` asserts:
1. Zero undefined `var(--*)` references in `src/components/`, `src/preview/`, and `src/index.css`.
2. Zero `--primitive-*` leaks outside `src/tokens/global.css`.
3. Zero CSS fallbacks (`var(--x, fallback)`), raw `#hex`, raw `rgba()`, or `transition: all` in component/feature CSS.
4. Zero direct `lucide-react` imports outside `src/components/shared/Icon/Icon.tsx`.

---

## Where Everything Lives

- **Tokens (CSS):** `src/tokens/primitives.css`, `src/tokens/global.css`, `src/tokens/components.css`
- **Tokens (W3C DTCG JSON):** `docs/design-system/zeroheight/tokens.json`
- **Shared Components (44):** `src/components/shared/`
- **Component Docs (44):** `docs/design-system/components/<ComponentName>.md`
- **Foundations Docs:** `docs/design-system/zeroheight/color.md`, `docs/design-system/typography.md`, `docs/design-system/zeroheight/spacing-and-layout.md`
- **Storybook Stories:** `src/components/shared/*/*.stories.tsx`
