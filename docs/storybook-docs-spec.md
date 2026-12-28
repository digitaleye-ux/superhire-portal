# Storybook Component Documentation Spec

This spec governs the intensive Storybook documentation for every shared
component in `src/components/shared/`. Follow it exactly so all pages are
consistent. The canonical exemplar is `src/components/shared/Button/Button.mdx`
plus its `Button.stories.tsx`. Read the exemplar before starting.

## Goal

Each component gets one MDX docs page with seven sections, in this order:

1. **Introduction** — brief definition and overview; what it is, when to use it,
   and which component to use instead for adjacent cases.
2. **Dev Characteristics** — import line, the props table via `<ArgTypes>`, and
   the component's `--{component}-*` design tokens (copied from the matching
   section of `docs/design-system/components/<Name>.md` or from
   `src/tokens/components.css`). Note sizes/heights where relevant.
3. **Variants** — render the component's existing stories with `<Canvas of={...} />`,
   each under a short `###` heading, with one line of prose explaining the variant
   set (and naming the closed union where one exists).
4. **Usage Guidelines** — a **Do** list and a **Don't** list (bullets).
5. **Platform** — Web/responsive/theming notes. Mention native element semantics,
   overflow behavior, touch/pointer hit areas, and token-driven theming.
6. **Accessibility Guidelines** — WCAG 2.1 AA note, labeling, keyboard, ARIA
   attributes present in the source, focus handling, and a pointer to the
   Accessibility panel.
7. **Motion Guidelines** — which properties transition, the `--motion-*` tokens
   used, layout-shift avoidance, and `prefers-reduced-motion` handling. If the
   component has no motion, say so in one line.

## Rules

- Ground every factual claim in the component's real `*.types.ts` JSDoc, its
  `*.module.css`, `src/tokens/components.css`, and the existing
  `docs/design-system/components/<Name>.md`. Do not invent props, tokens, or
  variants. If the source has no motion/tokens, say so plainly — do not fabricate.
- Match the exemplar's heading structure and tone exactly: plain, direct,
  short sentences, no marketing language, no em-dash chains.
- Use the real story export names in `<Canvas of={Stories.ExportName} />`.

## MDX file template

```mdx
import { Meta, Canvas, ArgTypes } from "@storybook/addon-docs/blocks";
import * as Stories from "./<Name>.stories";

<Meta of={Stories} name="Docs" />

# <Name>

## Introduction
...

## Dev Characteristics
...<ArgTypes of={Stories} />...

## Variants
<Canvas of={Stories.<Export>} />

## Usage Guidelines
...

## Platform
...

## Accessibility Guidelines
...

## Motion Guidelines
...
```

## Story file changes (required for every component)

In `<Name>.stories.tsx`:

- Set `title:` to `"Components/<Category>/<Name>"` using one of the standard
  functional categories: `Actions`, `Forms`, `Data Display`, `Navigation`,
  `Layout`, `Feedback`, or `Overlays`.
- Add `tags: ["!autodocs"]` to the `meta` object so Storybook does NOT generate a
  second auto docs page (the MDX provides the single Docs page).
- **Story naming standard (CSF3 industry convention):**
  - Single-story components export a primary story named `Default`
    (`export const Default: Story = { name: "Default", ... }`) and reference
    `<Canvas of={Stories.Default} />` in `<Name>.mdx`. Avoid ad-hoc names like
    `AllVariants`, `Variants`, `States`, `Interactive`, or `Overview`.
  - Multi-story components (reserved for families that share one underlying
    shell or config-driven component, e.g. `Card` with `Base` / `Job` /
    `Candidate` / `Employer Job` / `Employer Candidate`, and `FilterSortBar`
    with `Jobs` / `Candidates`) use short title-case noun names for each
    variant or preset.
  - Every component's MDX page uses `<Meta of={Stories} name="Docs" />`.

## Components that have NO story file yet

For these, first write a minimal `<Name>.stories.tsx` (default meta with
`title: "Components/<Name>"`, `component`, `tags: ["!autodocs"]`, and one or two
representative stories using realistic props from the types file), then write the
MDX. Keep stories simple and compiling.

## Verification

After changes, the project must still build:
`npm run build-storybook` must exit 0.
