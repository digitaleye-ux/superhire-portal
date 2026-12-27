---
title: "Making recruiting easier to manage"
description: "SuperHire Recruiter Portal case study: right info at the right time for independent recruiters."
date: 2024-01-31
status: "Shipped"
role: "Founding Product Designer"
timeline: "Jan 2022 - Jan 2024 (Multiple releases across 3 portals + DS)"
team: ["1 PM", "4 Engineers", "1 Designer (Me)"]
skills: ["Product Design", "User Research", "Prototyping"]
---

# Making recruiting easier to manage

**SUPERHIRE • SHIPPED**

## Context

SuperHire helps companies hire double-vetted, interview-ready candidates through freelance recruiters and recruitment agencies.

We started manually, with no software at all. The Recruiter Portal came first, feeding candidates into a basic internal dashboard our developers built without design. The Employer Portal followed later, and all three evolved over two years. This case study covers the recruiter experience, where recruiters source and submit candidates for open roles. Once shortlisted, the employer talks to the candidate directly.

## TL;DR

Independent recruiters were living inside spreadsheets, WhatsApp chats, emails, and job boards just to track candidates and chase payments. I built the Recruiter Portal around one simple idea: show the right info at the right moment, not everything at once. After launch, SuperHire grew to 500+ monthly active recruiters and 100+ active employers, with most roles getting candidates in under 48 hours and 65% of vetted submissions getting shortlisted by employers.

<!-- VIDEO: 01 Hero Walkthrough
     File: case-study-assets/videos/recruiter-01-hero-walkthrough.mp4
     Poster: case-study-assets/01-overview.png
     Capture: End-to-end tour: Overview -> Explore -> Job Detail -> Submit -> Track -> Earnings.
     Specs: 20-30s, 16:10, 60fps, muted, loop, .mp4 -->

## Problem

### Recruiters needed to make decisions quickly and stay in control after submitting candidates.

If you ever sit next to a recruiter during their workday, their screen is wild. A giant Excel sheet for candidates, three job boards in other tabs, WhatsApp pinging nonstop, and an email from last week asking if anyone even opened the resume they sent.

Looking closely at how they worked surfaced four recurring problems:

- **They decide in seconds:** Recruiters glance at just a few details before deciding if a role is worth their time.
- **Switching tabs slowed work:** Recruiters constantly jumped between spreadsheets, phone, emails, and job boards.
- **Waiting felt like a black hole:** Once they sent a candidate, they had no clear view of what happened next.
- **Too much repeat typing:** Sending the same strong candidate to a second role meant re-entering everything.

> Recruiters didn't need more information. They needed the right information at the right time.

## Ecosystem

### How the three portals actually talk to each other

Employers come to SuperHire to avoid digging through hundreds of random resumes, while recruiters want real open roles with clear pay. Because our internal team vets every candidate before the company sees them, recruiters could easily feel like resumes vanished into a black hole. Every status label and payout update in the portal exists to keep that middle step open and honest.

```
EMPLOYER (Posts a role / Syncs to recruiters) -> RECRUITER (Claims & submits / Tracks stages & pay) -> INTERNAL (Reviews & vets / Approves fit) -> EMPLOYER (Interviews & hires / Shortlists & offers)
                                                     ^                                                                                                 |
                                                     +----------------------------------- Stage updates & payouts sync back ---------------------------+
```

## Explore Roles

### I made jobs easier to scan.

My first idea for the jobs page was a table. Tables fit a lot of rows on screen, so I thought recruiters could scan more roles faster.

Recruiters pushed back. One of them summed it up in six words:

> "It feels like another Excel sheet."

So I dropped the table and moved to scannable cards paired with a slide-over detail panel. The card answers the five-second question (role, company, location, salary, commission); the drawer holds everything else.

<!-- VIDEO: 02 Explore Card Grid & Filters
     File: case-study-assets/videos/recruiter-02-explore-filters.mp4
     Poster: case-study-assets/02-explore-job-detail.png
     Capture: Scan role cards, apply SortFilterBar filters/sort, claim a role into Claimed.
     Specs: 10-15s, 16:10, 60fps, muted, loop, .mp4 -->

<!-- VIDEO: 03 Job Detail Drawer
     File: case-study-assets/videos/recruiter-03-job-detail.mp4
     Poster: case-study-assets/02-explore-job-detail.png
     Capture: Click a card to open JobDetail drawer, scroll Must-have requirements & commission breakdown, hover submit CTA.
     Specs: 10-15s, 16:10, 60fps, muted, loop, .mp4 -->

## Submit Candidate

### Keeping the job description one click away

Submitting a candidate had its own annoying friction. In early versions, if you wanted to check a job requirement while filling out the form, you had to open a modal or leave the page.

So I put two tabs right at the top of the submission panel: **Submit candidate** and **Job details**. Halfway through typing? Tap **Job details**, double-check the requirement, and jump right back without losing your spot.

<!-- VIDEO: 04 Inline JD Tab
     File: case-study-assets/videos/recruiter-04-inline-jd-tab.mp4
     Poster: case-study-assets/03-submit-candidate.png
     Capture: Toggle Submit candidate <-> Job details mid-form without losing state.
     Specs: 10-15s, 16:10, 60fps, muted, loop, .mp4 -->

I also wanted to end repetitive typing. If you're submitting a strong candidate to two roles, re-typing their whole work history is painful. I added two ways to reuse a candidate directly (alongside PDF resume prefill for first-time uploads):

- **Prefill from your candidate pool:** Inside the Submit candidate form, pick someone you've already added to fill every field in one click.
- **Add to another role:** From Track candidates, send an existing candidate straight to another claimed role without starting over.

<!-- VIDEO: 05 Prefill from Existing Candidate Pool
     File: case-study-assets/videos/recruiter-05-prefill-pool.mp4
     Poster: case-study-assets/03-submit-candidate.png
     Capture: Inside Submit candidate form, pick an existing candidate from your pool to auto-fill all fields.
     Specs: 12-18s, 16:10, 60fps, controls, .mp4 -->

<!-- VIDEO: 06 Add to Another Role (from Track Candidates)
     File: case-study-assets/videos/recruiter-06-select-role.mp4
     Poster: case-study-assets/03-submit-candidate.png
     Capture: From Track candidates, click Add to another role, search Claimed roles, spot already-Submitted/closed states, select a role.
     Specs: 10-15s, 16:10, 60fps, muted, loop, .mp4 -->

At the same time, moving too fast without guardrails would just flood our vetting team with poor fits. So we pulled **Must-have requirements** out of long job descriptions, put them at the top of the job panel, and turned them into a quick checklist at the bottom of the form. That small pause made recruiters double-check the deal-breakers before hitting send.

<!-- VIDEO: 07 Must-Have Requirements Checklist (Deliberate Friction)
     File: case-study-assets/videos/recruiter-07-must-have-checklist.mp4
     Poster: case-study-assets/05-must-have-checklist.png
     Capture: Jump via pill TOC to Must-have requirements, tick each checkbox deliberately, submit candidate and show confirmation state.
     Specs: 10-15s, 16:10, 60fps, controls, .mp4 -->

## Staying in control after hitting send

A lot of hiring apps stop caring the moment you upload a resume. For us, that's where trust actually starts.

I built **Overview** as a simple morning check-in, not a scary wall of graphs. In a few seconds, a recruiter can see what needs attention today, how their candidates are moving from review to interviews to offers, and what they've earned so far.

<!-- VIDEO: 08 Overview Check-in & Drill-Down
     File: case-study-assets/videos/recruiter-08-overview-checkin.mp4
     Poster: case-study-assets/01-overview.png
     Capture: Overview KPIs + Pipeline Progress earnings bar, click a stage to jump to Track pre-filtered.
     Specs: 12-18s, 16:10, 60fps, muted, loop, .mp4 -->

Next, **Track** keeps every submitted candidate in one place so recruiters never have to wonder if someone is stuck in internal vetting, waiting on the company, or already interviewing. Opening any candidate reveals step-by-step **hiring milestones** (under *Hiring progress*) alongside private **recruiter notes** to jot down call takeaways, follow-ups, and context as the role moves forward.

<!-- VIDEO: 09 Track Candidates, Milestones & Notes
     File: case-study-assets/videos/recruiter-09-track-detail.mp4
     Poster: case-study-assets/06-track-candidates.png
     Capture: Filter with CandidateSortFilterBar, open CandidateDetail drawer, show Hiring progress milestones, then add/edit a private note under Recruiter notes.
     Specs: 12-18s, 16:10, 60fps, controls, .mp4 -->

## Earnings & Payouts

### Separating what you earned from what hit your bank.

Getting a shortlist feels great. A few days later, two questions hit: *"Did I earn that?"* and *"Why isn't it in my bank yet?"*

Cramming both into one status label confused everyone, so we split them into two tracks (`Potential` / `Earned` vs. `Pending`, `Processing`, `Paid`, `Failed`).

The rest follows payday: shortlist and closure totals up top, an earned-only ledger below, payout batches with copyable **UTR** references, and one-click CSV export.

<!-- VIDEO: 10 Earnings Ledger & Payout Batches
     File: case-study-assets/videos/recruiter-10-earnings-ledger.mp4
     Poster: case-study-assets/07-earnings-ledger-detail.png
     Capture: Show summary KPI cards & chart period switch, filter Commission Ledger by model and status (Paid/Pending/Processing/Failed), open payout batch drawer and copy UTR, click Download report for CSV export.
     Specs: 18-25s, 16:10, 60fps, controls, .mp4 -->

<!-- VIDEO: 11 Settings: Payout & Tax, Profile, Notifications
     File: case-study-assets/videos/recruiter-11-settings-payouts.mp4
     Poster: case-study-assets/04-earnings.png
     Capture: RecruiterSettings — switch Payout & Tax (Bank Transfer / UPI), Profile, and Notifications tabs.
     Specs: 10-15s, 16:10, 60fps, controls, .mp4 -->

## I changed the product when our assumptions were wrong.

The hardest problems we ran into weren't about colors, buttons, or layouts. Twice, a business rule we thought sounded smart backfired the moment real recruiters used it.

- **Claim cap -> Submission cap:** We removed per-job claim caps and instead paused jobs after enough candidates had been submitted, while keeping a dedicated **Claimed** workspace for active roles.
- **Closure-only -> Shortlist + Closure payouts:** Our first incentive model rewarded recruiters only when a candidate joined and stayed at a company for a month. Since recruiters couldn't control what happened after an offer, we introduced shortlist-based payouts alongside closure payouts.

Those two moments taught me something I still carry everywhere: good design goes way beyond pretty screens. The rules behind the product shape how people behave.

<!-- VIDEO: 12 Process & Bolt Design System
     File: case-study-assets/videos/recruiter-12-process-system.mp4
     Poster: case-study-assets/04-earnings.png
     Capture: Bolt Design System docs, shared components across portals, prototype vs shipped view.
     Specs: 15-25s, 16:10, 60fps, controls, .mp4 -->

## Results

### SuperHire launched and grew into an active recruiting marketplace.

- **500+** Monthly active recruiters
- **100+** Active employers
- **<48 hrs** Most roles received submissions
- **65%** Vetted submissions shortlisted by employers

Beyond the numbers, the best feedback was simple relief. Recruiters were glad to ditch their mix of spreadsheets, emails, and job boards for one tool. Everything moved faster, and with shortlist payouts in place, they started earning more too.

## Learnings

### Good design isn't always about removing friction.

Being the only designer early in my career forced me to learn fast. I had to try, fail, unlearn, and redo almost everything on my own. That taught me a lot, though I didn't have a senior designer or design team to push back on my ideas.

Having more honest feedback from peers early on would have helped me spot dead ends faster and reach better answers sooner. Still, seeing recruiters go from fighting spreadsheets to feeling in charge of their day made every round of changes worth it.

> Building products isn't about getting everything right the first time.
