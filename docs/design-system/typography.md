# Typography & Motion

Source of truth: [`src/tokens/global.css`](../../src/tokens/global.css) and [`src/index.css`](../../src/index.css). Font family is always `var(--font-family-sans)` (`Inter`), with `var(--font-family-mono)` for codes (IFSC, PAN, GSTIN, account numbers).

---

## 1. Typescale Rules

Only **9 font sizes** (`10`, `12`, `14`, `16`, `20`, `24`, `28`, `32`, `40px`) and **3 weights** (`400`, `500`, `600`) exist in Bolt. Never use `11px`, `13px`, `15px`, `18px`, or `font-weight: 700`.

- **Tabular numerals:** Enforced globally on `body`, `input`, `textarea`, `select`, and `button` in `src/index.css`.
- **Minimum readable body/UI size:** `12px` (`--font-size-12`). `10px` (`--font-size-10`) is restricted strictly to compact count pills (`SegmentedControl`, `NavItem`, `Badge sm`, `Tag sm`).
- **Prose cap:** Long-form descriptions and bullet lists cap at `max-width: var(--layout-prose-max-width)` (`65ch`).

| Style Class | Size / Line-Height | Weight | Tracking Token | When to Use |
| :--- | :--- | :--- | :--- | :--- |
| `.text-style-display` | `40px` / `48px` | `600` | `--tracking-display` (`-0.01em`) | Hero numerals only |
| `.text-style-heading-1` | `32px` / `40px` | `600` | `--tracking-heading` (`-0.005em`) | Lifetime financial hero figures |
| `.text-style-heading-2` | `24px` / `32px` | `600` | `--tracking-heading` (`-0.005em`) | `PageHeader` titles, KPI values |
| `.text-style-heading-3` | `20px` / `28px` | `600` | `--tracking-heading` (`-0.005em`) | Section & drawer titles |
| `.text-style-heading-4` | `16px` / `24px` | `600` | `--tracking-heading` (`-0.005em`) | Card & sub-section headings |
| `.text-style-body-1` | `16px` / `24px` | `400` | `--tracking-normal` (`0`) | Large input text (`Input` `lg`) |
| `.text-style-body-2` | `14px` / `20px` | `400` | `--tracking-normal` (`0`) | Default body copy, table cells |
| `.text-style-label-1` | `16px` / `24px` | `500` | `--tracking-normal` (`0`) | Card primary titles, `Button` `lg` |
| `.text-style-label-2` | `14px` / `20px` | `500` | `--tracking-normal` (`0`) | Field labels, `Tab`, `Button` `md` |
| `.text-style-label-3` | `12px` / `16px` | `500` | `--tracking-normal` (`0`) | `Badge`, `Tag`, `Button` `xs`/`sm`, `NavItem` |
| `.text-style-label-4` | `10px` / `12px` | `500` | `--tracking-normal` (`0`) | Compact count pills only |
| `.text-style-caption` | `12px` / `16px` | `400` | `--tracking-normal` (`0`) | Hints, validation errors, timestamps |
| `.text-style-overline` | `12px` / `16px` | `500` | `--tracking-overline` (`0.04em`) | Uppercase KPI & table headers |
| `.text-style-mono` | `12px` / `16px` | `400` | `--tracking-normal` (`0`) | Monospace IDs, tax/bank codes |

---

## 2. Motion Tokens

Never write `transition: all` or raw `ms`/`cubic-bezier()` values. Always list explicit GPU-composited or color properties.

- `--duration-fast` (`120ms`) + `--easing-standard`: hover, focus, active press (`scale(0.98)`), color/border changes.
- `--duration-normal` (`180ms`) / `--duration-slow` (`240ms`) + `--easing-out`: popover, menu, and drawer entrances.
- `--duration-spring` (`--easing-spring`): chart slice active emphasis (`DonutChart`).
- `prefers-reduced-motion: reduce` zeroes `--duration-fast` through `--duration-slower` globally in `src/index.css`.
