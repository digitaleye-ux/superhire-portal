---
title: "One design system to keep three SuperHire portals in sync"
description: "How I built a shared kit of buttons, forms, colors, and rules so three connected hiring portals looked and worked like one product."
date: 2026-12-28
status: "Shipped"
role: "Founding Product Designer"
skills: ["Design Systems", "Product Design", "Figma Variables", "Accessibility", "Documentation"]
---

# One design system to keep three SuperHire portals in sync

**SUPERHIRE • BOLT DESIGN SYSTEM**

**Role:** Founding Product Designer · **Scope:** Recruiter, Employer & Internal Portals · **System:** 1,035 unique style values · 56 shared component folders (50 Storybook entries, 60 stories) · 60/60 stories passing

We were building one hiring platform with three separate websites: one for **recruiters**, one for **employers**, and one for our **internal team**.

To launch the first version of the Recruiter Portal quickly, we skipped building a shared kit and jumped straight into designing individual screens. That worked for launch. Then we saw how slow and messy it was to keep building that way.

<!-- VIDEO: 01 Hero Walkthrough
     File: case-study-assets/videos/bolt-01-hero-walkthrough.mp4
     Poster: case-study-assets/bolt-01-overview.png
     Capture: Quick tour across Figma Bolt components, variables, and the live Recruiter and Employer portals sharing the same UI.
     Specs: 20-30s, 16:10, 60fps, muted, loop, .mp4 -->

## Context

### One kit powering three connected portals.

SuperHire helps companies hire vetted candidates through freelance recruiters and agencies. The platform runs on three portals: Recruiter, Employer, and Internal. We started doing everything by hand, with no software at all. The Recruiter Portal came first, feeding candidates into a basic dashboard our developers built without design, and the Employer Portal followed. All three grew over two years (`Jan 2022 - Jan 2024`). This case study is about **Bolt**: the shared kit of colors, text styles, buttons, and layouts that sits underneath all three portals so they look and behave like one product.

### How I worked.

I was the only designer. I built the entire kit in Figma (colors, reusable pieces, states like hover and error, and written guides) while working directly with four engineers who turned those pieces into real code. The plan didn't start on a whiteboard. It came from looking closely at the screens we had already built, noticing where they didn't match, and cleaning things up as the product grew.

## The problem with no shared kit

Without a shared library, every new screen felt like starting over. Engineers had to open static designs and look up colors, spacing, font sizes, and button styles by hand every single time. With the **Employer Portal** next in line and the **Internal Portal** right behind it, repeating that habit meant every small mistake would get copied across three products.

Three everyday problems kept slowing us down:

- **Things stopped matching:** Buttons, forms, and spacing looked slightly different from one screen to the next. Under tight deadlines, details like hover, disabled, and error states were easy to forget.
- **Constant back-and-forth on Slack:** Designers and developers kept losing focus answering the same small questions. *Which gray goes here? Is this label clickable? What happens when this box has an error?*
- **Rebuilding the same basics:** Engineers kept writing fresh code for the same tables, filters, side panels, and pop-ups instead of building new features. One small visual change meant hunting through dozens of files.

> A shared kit stops a team from having the same tiny debate every single week.

## The audit

My rule was simple: if something appeared on more than one page, I turned it into a reusable piece. If it only appeared once, I left it alone.

Instead of guessing what we might need, I went page by page through all **9 views** of the Recruiter Portal (6 pages and 3 drawers) to see what actually repeated:

- **How often each component appeared (across 27 screen files):** **4** showed up almost everywhere (50%+), **8** were common (30–49%), **9** were occasional (10–29%), and **15** were rare (<10%) — showing why we fixed the everyday pieces before rare charts.
- **Two levels of reuse:** Simple building blocks (like buttons and badges) showed up inside bigger repeated pieces (like job cards and candidate cards).
- **Hidden one-offs popped right out:** I found **34 custom buttons**, **12 hand-drawn divider lines**, and **5 custom text boxes** sitting inside individual screens, waiting to drift out of sync.
- **8 missing pieces made the list early:** Alerts, loading placeholders, spinners, confirmation pop-ups, floating panels, page numbers, navigation trails, and progress bars were planned before teams invented their own versions.

<!-- SCREENSHOT: 02 Priority Matrix & Component Inventory
     Capture: Clean 2x2 priority matrix (P0-P3) grounded in docs/design-system/component-inventory-and-prioritization.md.
     Specs: 16:10, clean readable text. -->

## Foundation

### Three simple layers so one change updates everything.

Think of styling like paint in a house. Instead of writing a raw color code onto every single button and card, Bolt separates style choices into three layers that flow in one direction:

1. **Raw values** (the actual colors and sizes, kept private in one place).
2. **Roles** (what a value is *for*, like "brand text" or "danger text").
3. **Component settings** (exact assignments for each piece, like "primary button background when hovered").

That separation matters because one purple (`#6938EF`) can do different jobs: button fills, link text, and focus outlines. If we need to make link text darker so it is easier to read, the button fills and focus outlines stay exactly the same.

Every name reads left to right like a short label: `--{piece}-{style}-{property}-{state}`. For example, `--button-primary-bg-hover` simply means *"the background color of a main button when you hover over it."*

```text
--button-primary-bg-hover            (Component layer · 643 entries)
  → --color-action-primary-bg-hover  (Role layer      · 237 entries)
    → --primitive-color-brand-700    (Raw value layer · 162 entries, #5925DC)
```

In total, there are **1,035 unique style settings** (1,042 lines across the three layers). An automatic check (`npm run verify:ds`) scans **75 styling files** and **280 code files** to make sure nobody sneaks in random color codes.

<!-- SCREENSHOT: 03 Figma Variables & Bindings
     Capture: Side-by-side of Figma Bolt variable collections (Primitives -> Global -> Component) and a Button instance showing bound variables.
     Specs: 16:10, light mode, clean crop showing variable bindings clearly. -->

### Two flat buckets instead of complex tiers

Instead of multi-level *atoms / molecules / organisms* folders, Bolt keeps just two buckets named for what they do so anyone can find pieces fast:

- **Core pieces:** Everyday controls used anywhere in SuperHire (`Button`, `Input`, `Badge`, `Tag`, `Modal`, `Table`).
- **Product cards & flows:** Bigger pieces snapped together from core controls for hiring tasks (`JobCard`, `CandidateCard`, `EmployerJobCard`, `EmployerCandidateCard`, `HiringProgressTracker`, `StageCompactBar`).

## The hardest part

### Learning as I went, then rebuilding when Figma improved.

This was the first design system I had ever built. I learned by watching tutorials and studying how bigger companies organized their libraries, then built mine step by step.

Along the way, Figma released major updates: smarter component settings (**Config 2022**) and variables (**Config 2023**). Both made the kit much easier to manage, which meant going back and rebuilding work I had already done. It took extra time, but catching up early made it much easier to build the next two portals.

## Scaling from one portal to three

### Each new portal needed far less custom work.

Once the Recruiter Portal ran on Bolt, the real test was building the **Employer** and **Internal** portals from the same kit. That is where the time savings became obvious:

| Portal | Reused components | New components | Extra styling per screen |
| :--- | :---: | :---: | :---: |
| **Recruiter** *(1st)* | — | 34 built | ~841 lines |
| **Employer** *(2nd)* | **89%** (31/35) | 4 new | ~428 lines (**−49%**) |
| **Internal** *(3rd)* | **86%** (24/28) | 4 new | ~31 lines (**−96%**) |

Each new portal reused almost everything already built. **22 components** appear in all 3 portals, and Bolt components are reused **301 times** across the platform. *(42 used directly in portal screens + 14 shell and ready-to-use components = 56 total.)*

<!-- SCREENSHOT: 06 Three Portals Sharing Bolt
     Capture: Side-by-side crops of Recruiter, Employer, and Internal views reusing the same buttons, badges, tags, tables, and drawers.
     Specs: 16:10, light mode, crisp crop. -->

## Cleaning up and testing the kit

### Growth revealed duplicate code and readability issues, so I fixed them at the source.

As the kit grew across three portals, a few shortcuts started showing up. Each fix led directly to the next:

```text
Figma (design docs)  →  Storybook (live previews & checks)  →  Chromatic (visual checks)  →  verify:ds (code guard)
```

### 1. Merging duplicate card frames and organizing the library

Four different cards (`CandidateCard`, `JobCard`, `EmployerCandidateCard`, and `EmployerJobCard`) each copied the same ~45 lines of box styling (size, border, rounded corners, hover outline, and selected state). At the same time, Storybook (our live preview catalog) had become a long flat list with inconsistent names.

I created one shared card frame (`Card variant="compact"`) and moved all four cards onto it, cutting **~210 lines** of repeated styling without breaking how any card works. I also organized Storybook from **56 → 50** entries (`49` components + `Foundations`, **60 stories** total) into **7 clear groups** (`Actions`, `Forms`, `Data Display`, `Navigation`, `Layout`, `Feedback`, `Overlays`), with every main story named `Default`. All **49 component guide pages** plus **Foundations** now include **Motion Guidelines** backed by shared timing and easing settings (`120ms` hover, `80ms` press, `250ms`/`150ms` pop-up enter/exit, and automatic reduced-motion support).

### 2. Fixing 17 accessibility issues automatically

Once the catalog was organized, I turned on automated accessibility checks that fail the build if a problem appears. That immediately caught **17 readability and keyboard issues across 13 components**.

Instead of patching individual screens, I fixed the shared causes once:

- **Low text contrast:** Two red warning text settings (`#dc2626` on `#fef2f2`) measured **4.41:1**, just below the **4.5:1** readability standard. Darkening one shared setting in `components.css` fixed `Avatar`, `KpiCard`, `CandidateCard`, and `EmployerCandidateCard` at the same time.
- **Better labels for screen readers:** Updated `RollingNumber` so assistive tools read the full number cleanly instead of individual spinning digits, and added clear descriptions to status dots and info icons.
- **Fixing buttons inside buttons:** In `Dropdown` and our four cards, smaller buttons were accidentally sitting *inside* larger clickable boxes, which confuses keyboard and screen-reader users. Separating them fixed every warning.
- **Clearer page sections and chart labels:** Gave chart bars fuller spoken labels (like `"Jan (January): 42"`), gave navigation trails unique names, and removed duplicate section labels.

![Storybook test runner catching 17 accessibility violations before token and ARIA fixes](case-study-assets/bolt-a11y-before-summary.jpg)
*Before fix: our automated check caught 17 accessibility issues across 13 components, while click tests already passed.*

![Avatar subtle danger contrast violation (4.41:1) caught by axe-core](case-study-assets/bolt-a11y-avatar-contrast.jpg)
*Example catch: red initials on a soft red circle measured 4.41:1 (just under 4.5:1). Changing one shared color setting fixed it across multiple components at once.*

### 3. Testing real clicks, typing, and keyboard actions

Looking at a picture doesn't prove a dropdown clears or a pop-up closes when you press Escape. So I added automated browser tests to **18 interactive components**: `ActionMenu`, `CandidateOverviewHeader`, `Drawer`, `Dropdown`, `FileUpload`, `FilterSortBar`, `Modal`, `PageHeader`, `Pagination`, `PillNav`, `Popover`, `SearchInput`, `SegmentedControl`, `SideNavbar`, `StageCompactBar`, `Table`, `Toast`, and `Tooltip`.

At first, the test coverage report mixed in non-UI files (like app data), which hid how well the kit itself was tested. I narrowed the report to just our shared components folder (`src/components/shared/`), giving a true picture: **62.75% of statements**, **56.94% of branches**, **54.36% of functions**, and **64.31% of lines** covered — with **60/60 stories passing and 0 accessibility errors**.

| Component | Before | After | What the test checks |
| :--- | :---: | :---: | :--- |
| **SearchInput** | 54.2% | **95.8%** | Check starting text, clear it, type a new search |
| **Tooltip** | 76.7% | **90.0%** | Hover button, confirm hint appears, move away |
| **Popover** | 48.5% | **86.8%** | Open floating panel, close with Escape |
| **Modal** | 50.0% | **85.3%** | Open pop-up, confirm it appears, cancel to close |
| **Dropdown** | 32.7% | **76.7%** | Open menu, check option, close with Escape, clear |

*13 more components also have automated tests (including `ActionMenu`, `Drawer`, `Toast`, `Table`, `FileUpload`, and `Pagination`).*

<details>
<summary>Proof: full automated test coverage report for shared components</summary>

![Vitest Istanbul coverage report scoped to src/components/shared/](case-study-assets/bolt-coverage-report.jpg)

Everyday pieces like `Alert`, `Badge`, `Breadcrumb`, `Button`, `Checkbox`, `ConfirmDialog`, and `Divider` hit **100%**, and `Card` hit **92.3%**. The lower rows are mostly optional actions on larger cards and an older filter wrapper kept for compatibility.

</details>

### 4. Catching accidental visual changes

Across the 2022 to 2024 build, all **50 Storybook entries (60 stories)** were published to **Chromatic**, a tool that compares before-and-after screenshots every time code changes. Alongside our automatic color and token check (`npm run verify:ds`), that kept accidental shifts out of all three portals even during busy sprints.

<!-- VIDEO: 05 Storybook Playground Walkthrough
     File: case-study-assets/videos/bolt-05-storybook-docs.mp4
     Poster: case-study-assets/bolt-05-docs.png
     Capture: Browse Storybook component sidebar, inspect states, show the docs alongside.
     Specs: 15-20s, 16:10, 60fps, muted, loop, .mp4 -->

## Impact

### Less guesswork for me, faster builds and fewer bugs for engineers.

Bolt helped both sides immediately. I stopped deciding from scratch whether to reuse a piece or draw a new one. Designing the Employer and Internal portals turned into snapping together trusted pieces instead of redrawing old layouts from memory.

For engineers, having one shared catalog with live previews, automatic visual checks, and accessibility tests meant building and checking pieces in one place instead of guessing from static pictures. Basic styling questions stopped interrupting the day, and there was far less to fix during QA.

**−96%** less custom CSS in Internal (`841 → 31` lines/screen) · **80%** reused from Recruiter (`32/40`) · **301** component reuses across **3 portals** · **60/60** stories passing tests & readability checks

<details>
<summary>For context: external industry studies (not SuperHire data)</summary>

We did not log exact sprint hours before and after Bolt inside SuperHire. To put a system of this size in context, here is what independent industry studies report:

- **Building from scratch (Industry estimates):** A ~44-component kit with colors, states, and guides usually takes **3 to 4 months (600 to 1,200 hrs)** of design and engineering work.
- **Developer speed (Sparkbox x IBM Carbon):** Developers built a standard form **47% faster** with a shared kit (**4.2 hrs down to 2.0 hrs**).
- **Designer speed (Figma Efficiency Study, 2019):** Designers finished UI tasks **34% faster** using a maintained library.
- **Time saved in handoff (Forrester TEI, Figma Dev Mode):** Clear specs saved developers **90+ min/week** and raised output by **20% to 30%**.

</details>

## Learnings

### Keep up with better tools, and don't cling to your first draft.

My biggest takeaway was to stay open to change. I designed Bolt one way before Figma added variables; when variables arrived, I rebuilt the kit to use them. Later, when scaling across three portals exposed repeated styling and readability gaps, I fixed the shared layer instead of patching individual pages. A design system isn't finished the day you launch it — it works because you keep improving it alongside the product.
