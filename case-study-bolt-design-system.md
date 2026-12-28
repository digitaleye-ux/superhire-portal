---
title: "One design system to keep three SuperHire portals in sync"
description: "How I built the Bolt Design System from scratch so three connected hiring portals could look, feel, and ship like one product."
date: 2026-12-23
status: "Shipped"
role: "Founding Product Designer"
skills: ["Design Systems", "Product Design", "Figma Variables", "Documentation"]
---

# One design system to keep three SuperHire portals in sync

**SUPERHIRE • BOLT DESIGN SYSTEM**

**Role:** Founding Product Designer · **Scope:** Recruiter, Employer & Internal Portals · **System:** 1,035 tokens, 44 core components (55 documented), documented in Figma with a Storybook playground

We were building one hiring platform with three different portals: one for **recruiters**, one for **employers**, and one for our **internal team**.

To get the first version of the Recruiter Portal out the door, we skipped the design system and jumped straight into screens. It worked for shipping v1. Then we looked around at what it actually cost to keep building that way.

<!-- VIDEO: 01 Hero Walkthrough
     File: case-study-assets/videos/bolt-01-hero-walkthrough.mp4
     Poster: case-study-assets/bolt-01-overview.png
     Capture: Quick tour across Figma Bolt components, variables, and the live Recruiter and Employer portals sharing the same UI.
     Specs: 20-30s, 16:10, 60fps, muted, loop, .mp4 -->

## Context

### One system spanning a three-portal ecosystem.

SuperHire helps companies hire double-vetted, interview-ready candidates through freelance recruiters and recruitment agencies. The platform runs on three portals: Recruiter, Employer, and Internal. We started manually, with no software at all. The Recruiter Portal came first, feeding candidates into a basic internal dashboard our developers built without design, and the Employer Portal followed. All three evolved over two years (`Jan 2022 - Jan 2024`). This case study covers Bolt, the design system that sits underneath all three and keeps them looking and behaving like one product.

### How I worked.

I was the only designer. I built the entire system in Figma, tokens, components, states, and documentation, working directly with four engineers who consumed it in React. The structure wasn't planned up front. It came from auditing the screens we had already shipped, watching where they drifted, and reworking the system around what the product actually used.

## The short version

Before repeating our v1 guesswork on the Employer and Internal portals, I paused and built **Bolt** from scratch. I audited the Recruiter Portal we had (6 pages and 3 drawer flows), separated raw colors from their actual jobs, mapped every interactive state upfront, and paired Figma 1-to-1 with Storybook and written docs.

The system started with 44 core shared components and grew to 55 documented components as domain cards joined the library. Today, all three portals share one look, one set of rules, and far fewer back-and-forth Slack messages over tiny UI details.

## The cost of no system

Without a shared library, every new screen felt like starting from a blank page. Engineers had to open static designs and hunt down colors, spacing, font sizes, and button styles by hand. With the **Employer Portal** next in line and the **Internal Portal** right behind it, repeating that habit meant multiplying every small crack across three products.

Three everyday frustrations kept slowing us down:

- **Visual drift:** Buttons, forms, and spacing shifted slightly from one screen to the next. Under tight deadlines, hover, focus, disabled, and error states were easy to forget.
- **Slack ping-pong:** Designers and developers lost focus checking the same small questions again and again. *Which gray goes here? Is this badge clickable? What happens when this field has an error?*
- **Rebuilding the basics:** Engineers kept re-coding the same tables, filters, drawers, and modals instead of shipping product features. One tiny fix meant touching dozens of places.

> A design system stops a team from arguing about the basics every single sprint.

## The audit

My rule was simple: if a pattern showed up on more than one page, it became a component; if it was genuinely one-off, it stayed local.

Rather than inventing components up front, I started with the screens I already had: the first version of the Recruiter Portal. I went page by page, looking for the patterns that repeated. The goal was to standardize usage, not to spin up a fresh component for every one-off case.

The repetition was the whole argument. Most components repeated across views, so those earned a place in the library first. The handful that didn't, I turned into components only where they needed to scale to the Employer and Internal portals later. I worked through all **9 views** (6 pages and 3 drawer flows) this way to see which building blocks actually carried the product:

- **Boring pieces did the heavy lifting:** Icon (`100%`), Button (`89%`), Badge (`67%`), and Icon Button (`67%`) showed up across nearly every view. Getting everyday controls right mattered far more than perfecting a rare chart.
- **Repetition came in two levels:** the atoms above, and domain cards like `JobCard` and `CandidateCard` that recur across the listing views and are themselves assembled from those atoms. The atoms earned a spot in the core library; the cards became reusable domain patterns.
- **Ad-hoc leaks surfaced immediately:** The audit caught **34 raw buttons**, **12 raw dividers**, and **5 raw inputs** hiding inside feature screens, ready to drift the next time someone edited them.
- **8 missing gaps made the list early:** `Alert`, `Skeleton`, `Spinner`, `ConfirmDialog`, `Popover`, `Pagination`, `Breadcrumb`, and `ProgressBar` were specced before future screens had to invent one-off workarounds.

<!-- SCREENSHOT: 02 Priority Matrix & Component Inventory
     Capture: Clean 2x2 priority matrix (P0-P3) grounded in docs/design-system/component-inventory-and-prioritization.md.
     Specs: 16:10, clean readable text. -->

## Foundation

### Three simple layers so one change updates everything.

Instead of painting raw colors directly onto every button and card, Bolt organizes its tokens into three layers, and everything flows in one direction with no shortcuts. Raw values stay private, global roles give them meaning, and component tokens wire straight into the UI across all three portals.

Take color. One raw violet (`#6938EF`) feeds three separate jobs, solid button fills, brand text and icons, and focus rings, and each job can change on its own. Make brand text darker for readability and the button fills and focus rings stay exactly where they are.

The naming convention is the shape of that chain. Every component token reads left to right like a sentence: `--{component}-{variant}-{property}-{state}`. So `--button-primary-bg-hover` means *"the background of a primary button when hovered."*

| Segment | `button` | `primary` | `bg` | `hover` |
| :--- | :--- | :--- | :--- | :--- |
| Role | Component | Variant | Property | State |

That name never holds a raw color. It points at a semantic role, which points at a primitive:

```text
--button-primary-bg-hover            (Tier 3: component   · 643 tokens)
  → --color-action-primary-bg-hover  (Tier 2: semantic    · 237 tokens)
    → --primitive-color-brand-700    (Tier 1: raw value   · 162 tokens, #5925DC)
```

Change the brand hover color once at the semantic tier and every primary button across all three portals updates, without touching a single component file. In all, **1,035 tokens** across these three tiers, enforced by `npm run verify:ds`.

<!-- SCREENSHOT: 03 Figma Variables & Bindings
     Capture: Side-by-side of Figma Bolt variable collections (Primitives -> Global -> Component) and a Button instance showing bound variables.
     Specs: 16:10, light mode, clean crop showing variable bindings clearly. -->

## How pieces became screens

### Two flat buckets, named for what they are.

Rather than the multi-level *atoms / molecules / organisms* hierarchy of atomic design, Bolt uses two flat buckets named for their job:

- **Core Components (44):** Reusable anywhere across SuperHire (`Button`, `Input`, `Badge`, `Tag`, `Modal`, `Table`).
- **Domain Patterns (11):** Built by snapping core pieces together for real hiring workflows (`JobCard`, `CandidateCard`, `EmployerJobCard`, `HiringProgressTracker`, `StageCompactBar`).

```text
Tokens (1,035)  →  Core Components (44)  →  Domain Patterns (11)  →  3 Portal Screens
```

Core pieces compose into domain patterns, which compose into the screens of all three portals.

## The hardest part

### Learning as I went, then rebuilding every time Figma caught up.

This was the first design system I had ever built, with no prior experience to lean on. I learned by studying videos and taking apart the systems from well-known companies, and I built mine slowly, by hand, one problem at a time.

Then the Figma updates arrived, and I liked them. Component properties at Config 2022, then variables and modes at Config 2023, each made the work easier than how I had been doing it. The catch was that liking them meant rebuilding: I went back and collapsed hand-drawn variants into component properties, then re-architected color and spacing into tokens. Worth doing, but a lot of time spent catching my own system up to the tools.

## Keeping it honest

### A system only works if it stays in sync with the product.

A gorgeous Figma file sitting in a forgotten tab is not a design system. For Bolt to actually get used, it had to stay honest with the product and easy to check:

```text
Figma (document)  →  Storybook (play)  →  verify:ds (guard on every merge)
```

- **Figma is the home of the docs:** Foundations, component usage, variants, and token bindings all live in Figma, where the design work already happens. One place to look, not a forgotten tab.
- **Storybook is the developer playground:** Engineers poke the real components, every variant and state, live from the shipped code, with the documentation sitting right alongside them.
- **1-to-1 with real code:** I refused to invent "concept" variants in Figma that did not exist in the codebase. Every documented variant maps directly to what engineers actually ship.
- **A quiet safety net:** An automated check (`npm run verify:ds`) catches stray hex codes, undefined tokens, or bypassed icons before changes merge, so the rules stay intact even on busy weeks.
- **Automated accessibility and interaction checks:** Storybook's test runner (`@storybook/addon-vitest` with Playwright Chromium) runs all 60 stories with `@storybook/addon-a11y` set to `"error"`. That surfaced 17 WCAG AA violations across 13 components. Fixing the shared root causes cleared all 17: switching `--avatar-danger-subtle-fg` and `--kpi-card-trend-down-fg` from 4.41:1 (`--color-fg-danger`) to `--color-fg-danger-hover`, moving `Dropdown`'s trigger onto a native `<button>` so the clear button is no longer nested, switching clickable record cards to `role="group"`, replacing bare `aria-label` spans in `RollingNumber` with `.srOnly` text, adding `role="img"` to `MilestoneNode` and `CommissionInfoIcon`, and fixing duplicate landmarks and `BarChart` labels.
- **Playwright `play()` interaction tests:** Added real user-flow tests using `storybook/test` to 18 interactive components (Escape dismissal, portal dialogs, checkbox toggles, file upload, tooltips, table sorting, clearing inputs, pagination, tab switching, and toast triggers), lifting scoped design-system coverage (`src/components/shared/`) to **62.8% statements / 64.3% lines**. Highlights include `ActionMenu` (33.9% to 76.8%), `Dropdown` (32.7% to 76.7%), `Drawer` (47.2% to 83.3%), `Modal` (50.0% to 85.3%), `Popover` (48.5% to 86.8%), `Tooltip` (76.7% to 90.0%), `SearchInput` (54.2% to 95.8%), `Toast` (26.7% to 73.3%), `FileUpload` (37.0% to 59.3%), and `Table` (67.6% to 73.0%).
- **Storybook structure & visual regression:** Grouped all 49 component story files into 7 functional categories (`Actions`, `Forms`, `Data Display`, `Navigation`, `Layout`, `Feedback`, `Overlays`), standardized single-story exports to `Default`, extracted a shared `<Card variant="compact">` shell across 4 domain cards (removing ~210 lines of duplicated CSS), and installed `@chromatic-com/storybook` for visual regression checks.

<!-- VIDEO: 05 Storybook Playground Walkthrough
     File: case-study-assets/videos/bolt-05-storybook-docs.mp4
     Poster: case-study-assets/bolt-05-docs.png
     Capture: Browse Storybook component sidebar, inspect states, show the docs alongside.
     Specs: 15-20s, 16:10, 60fps, muted, loop, .mp4 -->

## Impact

### Less second-guessing for me, less QA for the developers.

Bolt sped up both sides. I stopped second-guessing whether to reuse a component or build one from scratch, which cut my decision overhead and brought my design turnaround time down. New Employer and Internal screens became assembly from tested blocks, not redrawing old modals from memory.

For the developers, one source of truth plus Storybook meant building and testing each component in isolation instead of interpreting a mockup. The basic questions, which color, what padding, what spacing, stopped coming, because it was all documented, so there was less to catch in QA.

**−96%** custom CSS per screen (Recruiter → Internal) · **80%** component carryover (32/40 reused from Recruiter) · **301** shared component imports across 23 screens · **60/60** Storybook tests passing (0 a11y errors)

| Portal | Screens | Portal-specific CSS | Per screen | Shared component imports |
| :--- | :---: | :---: | :---: | :---: |
| **Recruiter** *(built first)* | 8 | 6,727 lines | ~841 lines/screen | 91 |
| **Employer** *(built second)* | 7 | 2,993 lines | ~428 lines/screen (−49%) | 104 |
| **Internal** *(built third)* | 8 | 249 lines | ~31 lines/screen (−96%) | 106 |

Out of 40 shared components used in the Employer and Internal portals, **32 (80%)** already existed from the Recruiter Portal. **22** components power all 3 portals (`Avatar`, `Badge`, `Button`, `CandidateCard`, `Card`, `Divider`, `Drawer`, `Dropdown`, `Icon`, `IconButton`, `Input`, `KpiCard`, `LinkButton`, `NotesPrivateScratchpad`, `PipelineFunnel`, `SearchInput`, `Switch`, `Tab`, `Table`, `Tag`, `Textarea`, `Toast`), and **11** more power 2 portals, meaning **33 of 42 (79%)** portal-used shared components serve multiple portals.

<!-- SCREENSHOT: 06 Three Portals Sharing Bolt
     Capture: Side-by-side crops of Recruiter, Employer, and Internal views reusing the same buttons, badges, tags, tables, and drawers.
     Specs: 16:10, light mode, crisp crop. -->

<details>
<summary>For context: external industry benchmarks (not internal SuperHire data)</summary>

We did not track exact sprint hours before and after Bolt inside SuperHire. To put the scale of a system this size in context, here is what independent industry studies report:

- **Building from scratch (Industry estimates):** A ~44-component system with tokens, states, and docs typically takes **3 to 4 months (600 to 1,200 hrs)** of design and engineering work.
- **Developer build speed (Sparkbox x IBM Carbon):** Developers built a standard form **47% faster** with a design system (**4.2 hrs down to 2.0 hrs**), with better consistency and accessibility.
- **Designer speed (Figma Efficiency Study, 2019):** Designers finished UI tasks **34% faster** using a maintained design system.
- **Handoff time saved (Forrester TEI, Figma Dev Mode):** Clear specs and shared rules helped developers save **90+ min/week** and lifted output by **20% to 30%**.

</details>

## Learnings

### Stay current, and don't get attached to your first approach.

My biggest lesson was to stay current and not get attached to how I first built things. I'd designed the system one way before Figma had variables. When variables shipped, I didn't resist the change. I embraced it and reworked the system to adopt them. A design system isn't finished when you ship it. It has to keep pace with the tools it's built on.
