---
title: "Designing a portal built for interview-ready hiring"
description: "SuperHire Employer Portal case study. Replacing email threads and Excel sheets with a self-serve portal for double-vetted, interview-ready candidates."
date: 2024-01-31
status: "Shipped"
role: "Founding Product Designer"
timeline: "Jan 2022 - Jan 2024 (Multiple releases across 3 portals + DS)"
team: ["1 PM", "4 Engineers", "1 Designer (Me)"]
skills: ["Product Design", "Systems Thinking", "Flows", "UI Systems", "Prototyping"]
---

# Designing a portal built for interview-ready hiring

**SUPERHIRE • SHIPPED**

<!-- VIDEO: 01 Hero Walkthrough
     File: case-study-assets/videos/employer-01-hero-walkthrough.mp4
     Poster: case-study-assets/employer-01-overview.png
     Capture: Overview -> Roles -> Post -> Screen -> Milestones -> Billing.
     Specs: 20-30s, 16:10, 60fps, muted, loop, .mp4 -->

## TL;DR

Hiring teams were losing time to spam resumes and chasing candidate updates across email and spreadsheets. I designed the SuperHire employer portal so teams post roles and review double-vetted candidates in one drawer, with a credit deducted only after a completed first-round interview. After launch, SuperHire grew to 100+ active employers and 500+ monthly active recruiters, most roles got candidates in under 48 hours, and 65% of vetted submissions were shortlisted.

## Context

### Growing from a manual business into a three-portal ecosystem.

SuperHire helps companies hire double-vetted, interview-ready candidates through a network of freelance recruiters and agencies. The platform runs on three portals: Employer, Recruiter, and Internal. We started with no software at all. The recruiter portal came first, feeding candidates into a basic internal dashboard our developers built without design, and the employer portal followed. All three evolved over two years (`Jan 2022 - Jan 2024`). This case study covers the employer portal from the **Super Admin** view (founder or HR): posting roles, reviewing vetted candidates, and moving finalists through interviews and offers.

### How I worked.

I was the only designer. I designed the whole portal in Figma, flows, states, and the component system, working directly with four engineers who built it in React. The harder calls (the inline composer, the stage-aware reject reasons, the Dropped-vs-Rejected split) came from prototyping a flow, watching it break on a real edge case, and reworking it with the team, not from a spec written up front.

## Problem

### Before the portal, everything bounced across spreadsheets and email.

Early on, when an employer needed someone, we contacted freelance recruiters, vetted what came back, and shared the shortlist over a spreadsheet or email. Every status check ran through calls and back-and-forth threads that confused both sides and slowed our internal team down. The Employer Portal took us out of the middle of routine hiring work while keeping internal vetting in place to protect quality.

### Why hiring managers stop using their own hiring tools.

Watching how startup teams actually hired, four problems kept showing up.

- **Too much noise before a real signal.** Teams burned evenings rejecting mismatched resumes before ever speaking to a strong fit.
- **Feedback vanished into chat.** Hiring leads reviewed PDFs outside the product, so nobody knew what happened next.
- **Posting broke your train of thought.** Missing a team or reviewer halfway through creating a role meant abandoning the draft.
- **Decisions felt like dead ends.** A rejection with no reason left recruiters guessing what to fix next time.

> I wasn't trying to build a heavier ATS. I wanted a tool someone could open for five minutes, make a fair call, and close without losing context.

## Ecosystem

### Every click on the employer side ripples to a recruiter.

One thing I kept pinned in my head: our internal team vets every candidate before an employer sees them. That shields hiring managers from spam, but it only holds up if employers review quickly and send clear signals back. A slow or silent employer leaves a recruiter in the dark two steps upstream.

```
EMPLOYER (Posts a role / Assigns owners) -> RECRUITER (Sources & submits / Checks must-haves) -> INTERNAL (Vets & filters / Keeps spam out) -> EMPLOYER (Screens & hires / Fast, clear calls)
                                                    ^                                                                                                     |
                                                    +------------------------------ Stage updates, reasons & Round 1 checks sync back --------------------+
```

## Teams & roles

### Unlimited seats, scoped to what each person needs.

Per-seat pricing quietly breaks hiring tools. The moment adding an interviewer costs money, teams start sharing one login or pasting resumes into Slack. So **Teams, Team Admins, and Reviewers are unlimited on every plan**. Each company has **one Super Admin**, and everyone else is added freely.

The flip side of unlimited people: not everyone should see everything. So each role is scoped to what it needs:

- **Super Admin (Founder / HR · 1 per company).** All teams, roles, plans, credits, and billing.
- **Team Admin (Hiring Lead).** Their team's roles, reviewers, interviews, and offers.
- **Reviewer (Interviewer).** Assigned roles, screening, stage updates, and notes. Billing and commission fees stay hidden.

The **Teams & Members** page holds both views: a **Teams** table (admins, reviewers, open roles, with quick edit and invite) and a **Members** table with search, filters, `Invited` badges, and a drawer to manage who belongs where.

<!-- VIDEO: 04 Teams & RBAC
     File: case-study-assets/videos/employer-04-team-rbac.mp4
     Poster: case-study-assets/employer-04-team-rbac.png
     Capture: Team view organizing teams and collaborators without overwhelming reviewers.
     Specs: 12-18s, 16:10, 60fps, controls, .mp4 -->

## Roles & posting

### One drawer to get a role live.

Posting a role happens in one drawer, in three parts: **role basics and ownership**, the **recruiter commission model** (Pay per Shortlist or Pay per Closure, plus an optional Priority toggle), and the **must-have requirements** recruiters check off before submitting.

The messy part was the dropdowns. Picking a *Hiring team* that didn't exist yet used to kick you out of the drawer and lose your draft. I pulled **Create new team** and **Invite team admin** into those dropdowns, so you set up the team without leaving the role you're posting.

<!-- VIDEO: 05 Post a Role
     File: case-study-assets/videos/employer-05-post-role.mp4
     Poster: case-study-assets/employer-06-post-role-team-create.png
     Capture: Role basics, commission model, must-haves, and publishing a role (including inline Create team / Invite admin).
     Specs: 15-20s, 16:10, 60fps, muted, loop, .mp4 -->

### Your roles and the Job Detail drawer.

Clicking any live role opens the Job Detail drawer beside the list: a pipeline snapshot (`Needs Review`, `In Interview`, `Hired`), must-haves, the job description, and a direct `View candidates` action without leaving the page. It's also where you reassign owners after posting, through a compact `Team admin` / `Reviewers` chip strip with an inline `+ Add` popover.

<!-- VIDEO: 03 Roles & Chip Strip
     File: case-study-assets/videos/employer-03-roles-chip-strip.mp4
     Poster: case-study-assets/employer-02-roles-chip-strip.png
     Capture: Roles grid + Job Detail drawer with compact inline chip strip.
     Specs: 10-15s, 16:10, 60fps, muted, loop, .mp4 -->

## Screen candidates

### Show the vetting before the resume.

Every role carries a set of must-have requirements. When a recruiter submits a candidate, our internal team checks them against that list, and only the ones who pass reach the employer. So by the time a candidate shows up in the drawer, they've already cleared a bar the employer set.

I wanted the employer to see that bar first. Drop them straight into a resume and they're reading cold, re-deriving what the role even needed. So a **SuperHire vetting** block sits at the top of the profile: the role's must-haves, each checked off, with a short note from the vetting team where something was a gap. Read the requirements, then read the resume against them. The full profile, resume, and private team notes live in the same drawer, so a reviewer forms an opinion and leaves feedback without opening email or Slack.

<!-- VIDEO: 08 Vetted Screening
     File: case-study-assets/videos/employer-08-candidates-screening.mp4
     Poster: case-study-assets/employer-03-candidates.png
     Capture: SuperHire vetting block with checked must-haves alongside the full profile and internal notes.
     Specs: 12-18s, 16:10, 60fps, muted, loop, .mp4 -->

## Stage updates

### Many rounds, and the recruiter sees every one.

Hiring isn't one interview. A candidate might go through a technical screen, then system design, then a hiring-manager round, with different people running each. So a team can add as many interview rounds as a role needs, and edit any of them after the fact, from one slim bar at the bottom. No popup covering the profile while you type.

What I care about is what each round broadcasts. When a reviewer logs a round, they pick an interview type and the action they just took from a dropdown (`Scheduled interview invite`, `Coordinating availability`, `Awaiting panel feedback`, `Cleared previous round`), or write their own. That update tells the rest of the hiring team where the candidate stands and syncs straight to the recruiter's Track view. The recruiter sees the invite went out, or Round 2 is being scheduled, instead of staring at a status that hasn't moved in a week.

Putting someone on hold from the `⋮` menu remembers the exact round they paused on, so resuming doesn't lose the thread.

<!-- VIDEO: 09 Interview Composer
     File: case-study-assets/videos/employer-09-interview-composer.mp4
     Poster: case-study-assets/employer-08-interview-composer.png
     Capture: Smart-defaulted interview types and quick actions keeping progress updates quick.
     Specs: 15-20s, 16:10, 60fps, controls, .mp4 -->

## Rejections & exits

### A rejection with no reason is a dead end for the recruiter.

The feedback came from the recruiter side, over and over. A recruiter would source a candidate, clear our vetting, submit them, and watch them get rejected at shortlist or mid-interview with no reason given. They couldn't tell whether the skills were off, the budget didn't match, or the role had changed, so they couldn't tune what they sent next.

I wanted to close that gap without making it homework for the employer. Nobody writes a paragraph every time they pass on someone. So the reject action offers a few stage-aware reasons to tap and submit in one go, and they change with where the candidate is: Round 1 offers *Did not clear technical screening*, a later round offers *Team & leadership fit mismatch* or *Compensation above band*. An `Other reason` field covers the rest. Either way, the recruiter now sees why. The same thinking drove the per-round status updates above, so a recruiter learns what's happening as it happens, not only at the end.

<!-- VIDEO: 10 Gentle Feedback Loop
     File: case-study-assets/videos/employer-10-reject-reasons.mp4
     Poster: case-study-assets/employer-09-reject-reasons.png
     Capture: Stage-aware reasons in one tap, flipping upward inside the drawer.
     Specs: 12-18s, 16:10, 60fps, controls, .mp4 -->

<!-- VIDEO: 11 Dropped & Reopen
     File: case-study-assets/videos/employer-11-dropped-reopen.mp4
     Poster: case-study-assets/employer-10-dropped-reopen.png
     Capture: Neutral Dropped badge + one-click Reopen back to the exact round.
     Specs: 10-15s, 16:10, 60fps, muted, loop, .mp4 -->

## Overview

### A ten-second check-in, not a wall of charts.

A founder opening this portal has thirty seconds, not thirty minutes. So Overview isn't a dashboard of charts, it's the four things a hiring lead checks first: who's waiting for review, open roles, credits left, and spend. Each number links straight to the thing behind it, turning the check-in into an action without a detour.

<!-- VIDEO: 02 Overview Check-in
     File: case-study-assets/videos/employer-02-overview-checkin.mp4
     Poster: case-study-assets/employer-01-overview.png
     Capture: Needs review, open roles, credits & spend, all one click from action.
     Specs: 12-18s, 16:10, 60fps, muted, loop, .mp4 -->

## Credits & plans

### Pay only when a candidate actually interviews.

What erodes trust in hiring tools is paying for nothing: pay to browse, pay to shortlist, pay and then the candidate no-shows. So I tied the credit to the one moment clearly worth something, a candidate attending and completing Round 1. Browsing, shortlisting, and no-shows cost zero.

Four prepaid Interview Credit plans, no rollover: **Sprint** (1M, 5 credits, 2 active jobs), **Quarterly** (3M, 15 credits, 4 jobs, 1 Priority slot), **Growth** (6M, 30 credits, 8 jobs, 3 Priority slots), and **Enterprise** (1Y, 75 credits, unlimited jobs, 8 Priority slots, GST invoicing). Employer billing stays separate from recruiter payouts (Pay per Shortlist or Pay per Closure), with credits, caps, and history in plain language so nobody gets a surprise invoice.

<!-- VIDEO: 07 Making Credits Clear
     File: case-study-assets/videos/employer-07-billing-credits.mp4
     Poster: case-study-assets/employer-05-billing-credits.png
     Capture: Plain-language plans, Priority caps, and credit history with no surprise invoices.
     Specs: 15-20s, 16:10, 60fps, controls, .mp4 -->

## Pivots

### What took more than one pass.

None of these landed right early on. The shape of each one came from several iterations: building it, watching it break on a real case, and reworking it:

- **Posting isn't one linear form.** Creating a missing team mid-post wiped the draft. Setup moved inside the form.
- **Updates shouldn't cover the profile.** A popup hid the candidate being judged. The composer docked to a slim bar instead.
- **A rejection is a signal, not an endpoint.** "Rejected" with no reason dead-ended recruiters. Each pass now carries a stage-aware reason.
- **Not every exit is a rejection.** A walkaway looked like the recruiter's fault. So exits split into Rejected and Dropped.

The last one took the most reworking. Early on, every exit was a single red **Rejected** badge, so a candidate who took another offer after Round 2 still read as *Rejected*, making it look like the recruiter sent a poor fit. So I split exits into two states, both reversible with a one-click **Reopen** back to the exact round:

- **Rejected · Company passed.** The employer decided against the candidate, with a reason attached.
- **Dropped · Candidate walked away.** A calm neutral badge only after interviews start, so a withdrawal never gets read as bad vetting.

<!-- VIDEO: 12 Process & Bolt Design System
     File: case-study-assets/videos/employer-12-process-system.mp4
     Poster: case-study-assets/employer-05-billing-credits.png
     Capture: One shared design system across employers, recruiters, and internal vetting.
     Specs: 15-25s, 16:10, 60fps, controls, .mp4 -->

## Results

### SuperHire grew into an active recruiting marketplace.

The metric I care most about is the **65% shortlist rate**. Instead of rejecting most of an unvetted inbox, hiring teams wanted to speak with most of the candidates reaching their queue, and keeping decisions in one drawer gave recruiters clear feedback instead of silence.

- **100+** Active employers
- **500+** Monthly active recruiters
- **<48 hrs** Most roles received submissions
- **65%** Employer shortlist rate

## Learnings

### Good marketplace design keeps both sides honest.

Working as the sole designer early in my career meant figuring out permissions, inline drawer patterns, and a three-portal system by prototyping, hitting snags, and reworking flows. Senior peers challenging early drafts would have helped spot dead ends faster, especially on edge cases like mid-draft team creation and post-shortlist exits.

What stayed with me is how closely product rules and UI depend on each other. Unlimited reviewer seats kept hiring teams inside the product. Splitting `Dropped` from `Rejected` kept recruiters trusting the queue. One side's small courtesy becomes the other side's signal.
