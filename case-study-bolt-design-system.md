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

**Role:** Founding Product Designer · **Scope:** Recruiter, Employer & Internal Portals · **System:** 1,035 tokens, 44 core components (55 documented), Storybook & Zeroheight docs

We were building one hiring platform with three different portals: one for **recruiters**, one for **employers**, and one for our **internal team**.

To get the first version of the Recruiter Portal out the door, we skipped the design system and jumped straight into screens. It worked for shipping v1. Then we looked around at what it actually cost to keep building that way.

<!-- VIDEO: 01 Hero Walkthrough
     File: case-study-assets/videos/bolt-01-hero-walkthrough.mp4
     Poster: case-study-assets/bolt-01-overview.png
     Capture: Quick tour across Figma Bolt components, variables, and the live Recruiter and Employer portals sharing the same UI.
     Specs: 20-30s, 16:10, 60fps, muted, loop, .mp4 -->

## The short version

Before repeating our v1 guesswork on the Employer and Internal portals, I paused and built **Bolt** from scratch. I audited 27 real screens, separated raw colors from their actual jobs, split status pills from tags, mapped every interactive state upfront, and paired Figma 1-to-1 with Storybook and written docs.

The system started with 44 core shared components and grew to 55 documented components as domain cards joined the library. Today, all three portals share one look, one set of rules, and far fewer back-and-forth Slack messages over tiny UI details.

## Act 1 · The tax of moving fast

Without a shared library, every new screen felt like starting from a blank page. Engineers had to open static designs and hunt down colors, spacing, font sizes, and button styles by hand. With the **Employer Portal** next in line and the **Internal Portal** right behind it, repeating that habit meant multiplying every small crack across three products.

Three everyday frustrations kept slowing us down:

- **Visual drift:** Buttons, forms, and spacing shifted slightly from one screen to the next. Under tight deadlines, hover, focus, disabled, and error states were easy to forget.
- **Slack ping-pong:** Designers and developers lost focus checking the same small questions again and again. *Which gray goes here? Is this badge clickable? What happens when this field has an error?*
- **Rebuilding the basics:** Engineers kept re-coding the same tables, filters, drawers, and modals instead of shipping product features. One tiny fix meant touching dozens of places.

> A design system stops a team from arguing about the basics every single sprint.

## Act 2 · Auditing reality, not a wish list

When you build a design system from scratch, it is tempting to spend weeks crafting fancy components nobody has asked for yet. I took the opposite route.

I audited **27 real screens** across the portals to see which building blocks actually carried the product:

- **Boring pieces did the heavy lifting:** Icons (`85%`), Badges (`67%`), Icon Buttons (`59%`), and Buttons (`56%`) showed up almost everywhere. Getting everyday controls right mattered way more than perfecting a rare chart.
- **Ad-hoc leaks surfaced immediately:** The audit caught **34 raw buttons**, **12 raw dividers**, and **5 raw inputs** hiding inside feature screens, ready to drift the next time someone edited them.
- **8 missing gaps made the list early:** `Alert`, `Skeleton`, `Spinner`, `ConfirmDialog`, `Popover`, `Pagination`, `Breadcrumb`, and `ProgressBar` were specced before future screens had to invent one-off workarounds.

<!-- SCREENSHOT: 02 Priority Matrix & Component Inventory
     Capture: Clean 2x2 priority matrix (P0-P3) grounded in docs/design-system/component-inventory-and-prioritization.md.
     Specs: 16:10, clean readable text. -->

## Act 3 · Three small rules that did the heavy lifting

Drawing components is the easy part. Writing rules so everyone knows *which* piece to pick, and *why*, is what actually keeps a product cohesive.

### 1. Give every color a job, not a hex code

Think of color like paint in a house. You might buy one bucket of violet paint, `#6938EF`. If you slap that bucket directly on buttons, links, and keyboard focus rings, changing how readable your links look later means accidentally repainting your buttons too.

Bolt splits every value into three simple layers: **the paint bucket** (raw value), **its job** (meaning), and **the room it goes in** (the component).

- **One raw color** (our brand violet `#6938EF`) feeds **three separate jobs**: solid button fills, brand text and icons, and focus rings.
- If brand text ever needs to shift darker for readability, we update the *text job* without touching a single button or focus ring.

<details>
<summary>Peek under the hood: how the naming works</summary>

Every component token reads left to right like a short sentence: `--{component}-{variant}-{property}-{state}`.

For example, `--button-primary-bg-hover` simply means *"the background of a primary button when hovered."* In total, Bolt manages **1,035 design tokens** across three tiers: **162** raw primitives, **230** global semantic roles, and **643** component-level tokens.

</details>

<!-- SCREENSHOT: 03 Figma Variables & Bindings
     Capture: Side-by-side of Figma Bolt variable collections (Primitives -> Global -> Component) and a Button instance showing bound variables.
     Specs: 16:10, light mode, clean crop showing variable bindings clearly. -->

### 2. End the `Badge` vs. `Tag` identity crisis

On early screens, status labels and skill chips started looking nearly identical. People had to guess which ones were system statuses and which ones could be removed.

So I drew a hard line between them:

- **`Badge` = status, priority, or count.** Soft tinted fill, no border, never removable. Think *Priority*, *Paid*, *Shortlisted*, or *KYC Verified*.
- **`Tag` = skill, taxonomy, or metadata.** Thin `1px` border, transparent fill, removable. Think *React* or *10% TDS*.

Once that rule existed, nobody had to ask which pill to grab.

<!-- VIDEO: 04 Component Variants & Interactive States
     File: case-study-assets/videos/bolt-03-variants-states.mp4
     Poster: case-study-assets/bolt-03-badge-tag.png
     Capture: Side-by-side Badge vs Tag comparison, followed by Button and Input states.
     Specs: 10-15s, 16:10, 60fps, muted, loop, .mp4 -->

### 3. Design the messy states, not just the happy path

Static mockups love the happy path. Real software lives in hover states, keyboard focus rings, disabled buttons, and red validation messages.

For every interactive control in Bolt, all **6 states** (default, hover, active, focus, disabled, and error for form fields) were baked in from day one. Engineers never had to guess what happened when a user clicked, tabbed, or hit an error.

And because SuperHire is packed with candidate counts, salaries, and commission payouts, I enforced **tabular numerals** globally. Columns of numbers line up neatly and stop jumping around when values update.

**The trade-off:** Doing this groundwork before starting the Employer Portal meant slowing down briefly upfront and wiring every variable down to the component level. The payoff was never having to rebuild the basics when portals two and three arrived.

## Act 4 · How small pieces snap into whole screens

Bolt skips chemistry labels like *atoms* and *molecules*. Everything lives in two simple buckets:

- **Core Components (44):** Reusable anywhere across SuperHire (`Button`, `Input`, `Badge`, `Tag`, `Modal`, `Table`).
- **Domain Patterns (11):** Built by snapping core pieces together for real hiring workflows (`JobCard`, `CandidateCard`, `EmployerJobCard`, `HiringProgressTracker`, `StageCompactBar`).

```text
Tokens (1,035)  →  Core Components (44)  →  Domain Patterns (11)  →  3 Portal Screens
```

That simple split keeps Storybook and Zeroheight flat and easy to search, without turning component naming into a debate.

## Act 5 · A system only works if people trust it

A gorgeous Figma file sitting in a forgotten tab is not a design system. For Bolt to actually get used, it had to stay honest with the product and easy to check:

```text
Figma Variables  →  Tokens JSON  →  GitHub  →  Zeroheight & Storybook
```

- **1-to-1 with real code:** I refused to invent "concept" variants in Figma that did not exist in the codebase. Every documented variant maps directly to what engineers actually ship.
- **Interactive previews in Storybook:** Pairing shared components with live Storybook previews let anyone inspect real states, spacing, and behavior instead of squinting at static screenshots.
- **One home for the rules:** Every component got its own plain-language doc page synced to **Zeroheight**. Answers lived in one searchable place instead of getting buried in old Slack threads.
- **A quiet safety net:** An automated check (`npm run verify:ds`) catches stray hex codes, undefined tokens, or bypassed icons before changes merge, so the rules stay intact even on busy weeks.

<!-- VIDEO: 05 Storybook & Documentation Walkthrough
     File: case-study-assets/videos/bolt-05-storybook-docs.mp4
     Poster: case-study-assets/bolt-05-docs.png
     Capture: Browse Storybook component sidebar, inspect states, and show the matching Zeroheight doc page.
     Specs: 15-20s, 16:10, 60fps, muted, loop, .mp4 -->

## Three portals, one family

Once Bolt was in place, designing new Employer and Internal screens stopped feeling like redrawing old modals from memory. It shifted to assembling tested building blocks. All three portals finally started feeling like rooms in the same house instead of three separate apps stitched together.

**3** connected portals · **55** documented components (44 core) · **1,035** design tokens · **27** real screens audited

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
