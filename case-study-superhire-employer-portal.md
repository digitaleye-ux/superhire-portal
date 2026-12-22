# Designing the SuperHire Employer Portal: Less Noise, Smarter Hiring

> How we turned resume chaos, seat-capped collaboration, and rigid annual subscriptions into one calm workspace built around how teams actually hire.

- **Role:** Founding Product Designer
- **Team:** Solo Designer + Engineering
- **Scope:** Employer Portal, Recruiter Portal, Internal Dashboard & Design System
- **Tags:** `Employer Portal` · `UX & Product Design` · `B2B SaaS` · `Design System`

---

## Context

SuperHire connects companies with pre-vetted, interview-ready candidates through a network of independent recruiters. When I joined as the founding Product Designer, I started from a blank canvas and designed all three parts of the product: the Employer Portal, the Recruiter Portal, the Internal Dashboard, and the shared design system powering them.

If the Recruiter Portal kept the supply side moving, the Employer Portal was where trust was won. A single bad shortlist—or a billing model that felt like a trap—meant a company wouldn't post a second role.

## TL;DR

Hiring teams using big job boards like Naukri or Indeed were drowning in irrelevant applications and stuck paying monthly subscriptions even when hiring paused. I designed the Employer Portal around three promises: **only show vetted candidates**, **let the whole hiring team collaborate without seat fees**, and **bend billing around real hiring cycles** with flexible 1, 3, 6, and 12-month credit plans.

After launch, SuperHire grew to **100+ active employers** and **500+ monthly active recruiters**, with most roles getting submissions in **under 48 hours** and a **65% employer shortlist rate**.

![SuperHire Employer Portal Overview showing roles, candidates needing review, Interview Credits, and total hiring spend](case-study-assets/employer-01-overview.png)
*The Employer Overview acts as a calm daily check-in: what needs review today, open roles, remaining Interview Credits, and total hiring spend—no buried tabs.*

## Problem: Hiring teams didn't have a talent problem. They had a noise problem.

Watch what happens the morning after a startup posts a backend role on Naukri or Indeed. By lunch, the inbox has 200+ resumes. Half are missing core skills. Another quarter didn't read the location or experience bar. The hiring manager spends two evenings rejecting strangers instead of talking to the three people who could actually do the job.

And the software around that inbox made everything stiffer: per-seat fees punished teams for pulling in engineers to review profiles, while fixed subscriptions kept charging even during quiet quarters with zero open roles.

- **Signal buried in spam:** Teams spent days filtering irrelevant resumes before ever scheduling a single real interview.
- **Pricing fought reality:** Hiring happens in sprints, yet traditional tools forced flat subscriptions every single month.
- **Slow team handoffs:** Per-seat limits kept hiring managers and engineers out of the tool, pushing feedback into messy chat threads.
- **Zero spend clarity:** Leadership couldn't quickly tell which roles were moving, who owned them, or what each hire really cost.

> **The Core Bet:** If employers only see vetted fits, can invite every reviewer for free, and only spend credits on real interviews, hiring stops feeling like a gamble.

## Ecosystem: How the three portals protect signal

The Employer Portal is where a role begins and where a hire closes. Between those two moments, SuperHire's internal vetting team stands between the recruiter network and the employer's inbox.

1. **Employer Portal:** Posts a role, assigns team & commission model.
2. **Recruiter Portal:** Sources & checks candidates against must-have requirements.
3. **Internal Dashboard:** Vets & filters submissions to stop spam early.
4. **Employer Portal:** Screens & hires vetted fits—decisions and interview checks sync straight back to recruiters.

## Teams & Roles: Built for the whole hiring team, not just one seat

In real companies, hiring is a team sport. Founders or HR leads set the budget, team leads own their department's pipeline, and engineers jump in just to review resumes. When software charges per seat, companies share logins or paste PDFs into Slack—and the feedback trail disappears.

So we made **teams, Team Admins, and Reviewers unlimited on every plan**, and gave each role only the controls they actually need:

- **Super Admin (Org-wide):** Sees every team, role, and candidate; creates teams and invites Team Admins; manages plans, credits, and billing.
- **Team Admin (Team-scoped):** Runs their own team's roles, invites and assigns Reviewers later, and moves shortlisted candidates to offer (no billing or org settings).
- **Reviewer (Role-scoped):** Sees only assigned roles with focused screening actions (Shortlist, Put on hold, or Not moving forward) and zero admin or billing clutter.

### Keeping ownership compact inside Job Detail

Early wireframes for assigning people inside the Job Detail drawer got heavy fast. We tried three patterns—a stacked **Dropdown + Tags** form, a full **People List** that shoved the job description off-screen, and a tall **Checklist Panel** that broke down as teams grew.

We landed on a **compact inline chip strip** (~60–70px tall) pinned at the top of the drawer. You can see who owns the role at a glance, tweak assignments in one click, and keep the actual job description right above the fold.

![Employer Roles grid and Job Detail drawer showing inline Team Admin and Reviewer chips](case-study-assets/employer-02-roles-chip-strip.png)
*Team Admin and Reviewer chips stay visible yet compact at the top of the Job Detail drawer so the role context stays front and center.*

![Employer Team and RBAC management view](case-study-assets/employer-04-team-rbac.png)
*Unlimited teams, Team Admins, and Reviewers keep hiring velocity high—no awkward seat upgrades before adding a technical reviewer.*

## Posting Without Detours: Fixing the dead end inside role creation

When an employer opened the **Post a role** drawer and got to *Hiring team* and *Team admin(s)*, we noticed a painful detour: if the team didn't exist yet—or the right Team Admin hadn't been invited—they had to abandon their draft, switch to the Team tab, create it, and come back to start over.

Instead of stacking a heavy second drawer or pushing them off the page, we added lightweight, in-flow actions right inside the dropdown footers:

- **Create new team inline:** A pinned `+ Create new team` footer action opens a one-field modal and auto-selects the new team immediately.
- **Invite a Team Admin without leaving the draft:** Even if no team is selected yet, `+ Invite team admin` opens a compact modal, lets you pick or confirm the team, and auto-checks the invited admin (badged `Invited`).
- **Leave reviewer invites for later:** We intentionally omitted *Invite reviewer* from role creation—Team Admins can bring reviewers onto their team once the role is live, keeping posting fast and focused.

We also upgraded the shared `Dropdown` to automatically flip upward when a drawer has more room above than below—no clipping, and no forced scrolling just to read the options.

![Post a role drawer with Hiring team dropdown open showing pinned Create new team action](case-study-assets/employer-06-post-role-team-create.png)
*The pinned `+ Create new team` footer stays visible inside the Hiring team dropdown without interrupting the role draft.*

![Compact Create new team modal open over the Post a role drawer](case-study-assets/employer-07-create-team-modal.png)
*One-field **Create new team** modal auto-selects the new team on save.*

![Invite team admin modal open over the Post a role drawer](case-study-assets/employer-11-invite-admin-modal.png)
***Invite team admin** modal lets you pick or confirm the team and auto-checks the invited admin.*

## Plans & Credits: Pricing that bends around hiring cycles

Companies don't hire at a steady hum. They sprint to hire four engineers, pause for two months, then spin up a new pod. So we designed four duration-based credit plans matched to real hiring waves:

| Plan | Duration | Interview Credits | Active Jobs | Priority Slots |
| --- | --- | --- | --- | --- |
| **Sprint** | 1 Month | 5 | Up to 2 | 0 |
| **Quarterly** | 3 Months | 15 | Up to 4 | 1 |
| **Growth** *(Popular)* | 6 Months | 30 | Up to 8 | 3 |
| **Enterprise** | 12 Months | 75 | Unlimited | 8+ |

Credit consumption is tied strictly to real value:

- **0 credits:** Shortlisting a candidate for review or scheduling
- **0 credits:** Candidate no-show or cancelled interview
- **1 credit:** Round 1 interview completed & confirmed by both sides

Capping Priority slots per plan kept the badge meaningful for recruiters instead of letting every role compete for the same top label.

![Employer Billing and Interview Credits view](case-study-assets/employer-05-billing-credits.png)
*Billing puts active plan duration, remaining Interview Credits, Priority job slots, and full spend history in plain sight—no surprise invoices.*

## Fair Screening: Transparent profiles and fair accountability

Heavy lockouts and redacted resumes slow down real hiring, because hiring managers and reviewers need full context to trust a profile and move fast. We chose not to block or mask candidate information:

- **Full visibility up front:** **Email, phone**, projects, work history, skills, salary/notice details, vetting proof, and **GitHub or portfolio links** are all visible from the start.
- **Two-sided Round 1 check:** Instead of restricting access, fairness is built into the workflow—interviews are confirmed by both sides so no one can wrongly mark a no-show just to save an Interview Credit.

![Employer Candidates screening view](case-study-assets/employer-03-candidates.png)
*Vetted candidates arrive ready to review with full profiles, projects, skills, portfolio links, and contact details visible up front.*

## Milestones & Lifecycle: From first review to 30-day retention—every transition inside one drawer

In most hiring tools, moving a candidate forward means clicking through popups, losing context, and leaving recruiters guessing what happened. We replaced all of that with a **compact action bar pinned to the bottom of the candidate drawer**. Every stage change opens an inline composer right above the footer—no extra pages, no lost profile context.

### How every transition actually works

1. **Shortlisting (Reviewer or Team Admin):** Vetted candidates arrive as **Needs review**. Both Reviewers and Team Admins get two clear footer buttons: **Shortlist candidate** (0 credits) or **Reject candidate**. Once shortlisted, the drawer unlocks the full milestone tracking tab—and for Reviewers, the footer switches to a calm note explaining that post-shortlist steps are managed by the Team Admin.
2. **Moving to Interview Rounds (inline composer):** Clicking **Move to Round 1** (or **Move to Round N+1**) opens an inline composer with two dropdowns:
   - **Interview type** (*Technical screening*, *Coding & problem solving*, *System design & architecture*, *Hiring manager round*, *Culture & team fit*, *Final leadership round*—smartly defaulted by round number).
   - **Action taken** (*Sent email to candidate*, *Scheduled interview invite*, *Coordinating availability*, *Awaiting panel feedback*, *Cleared previous round*).
   - Plus an optional note (`Enter` to save, `Esc` to cancel). Existing rounds can also be edited in place (`Update Round N`).
3. **Extending an Offer:** Advancing from an interview opens **Extend Offer** with one-tap chips (*"Formal offer shared with candidate"*, *"Compensation & joining date aligned"*) and an optional note. On **Pay per Closure** roles, entering the offered CTC in LPA live-calculates the exact **1.33% closure fee** right underneath the field.
4. **Joined & 30-day Retention Verification:** On shortlist roles, marking **Joined** completes the flow. On **Pay per Closure** roles, the footer switches to a **30-day retention verification** banner where the Team Admin clicks **Confirm 30-day retention** after one month to finalize the recruiter's closure payout.
5. **Put on Hold (exact resume memory):** Available from the header `⋮` menu at any active stage. Pausing saves both the previous stage and interview round (e.g. *"Paused from Interview · Round 2"*) and turns the primary footer button into **Resume to Interview · Round 2**.
6. **Hiring Team Notes:** Adding or editing internal notes reuses the exact same inline footer composer (`Cmd/Ctrl + Enter` to save, `Esc` to cancel).

![Candidate status tab showing Hiring progress timeline and the inline Move to Round 3 composer](case-study-assets/employer-08-interview-composer.png)
*Inside the **Candidate status** tab, completed rounds sit right above the inline **Move to Round 3** composer with pre-filled interview type and action selectors.*

### Rejected vs. Dropped—and why both can be reopened

We kept **company-side rejections** and **candidate-side withdrawals** strictly separate:

- **Rejected (company-side, any active stage):** Requires choosing a **Primary reason** tailored to the stage/round (or **Other reason**, which unlocks a required custom text box). Saves `rejectedAtStage` and `rejectedAtRound` so recruiters see *where* and *why* the candidate didn't move forward.
- **Candidate Dropped (candidate-side, Interview or Offered only):** Appears in the header `⋮` menu only once a candidate is in **Interview** or **Offered**. Records `droppedAtStage` and `droppedAtRound` separately so withdrawals never distort rejection reasons or recruiter quality scores.
- **Reopen candidate:** Neither exit is a dead end. Both **Rejected** and **Dropped** show a **Reopen candidate** action that restores the candidate straight back to the exact stage and round where they left (falling back to **Shortlisted** when needed).

![Dropped candidate view with neutral Dropped badge, hiring progress, team notes, and Reopen candidate CTA](case-study-assets/employer-10-dropped-reopen.png)
***Candidate Dropped** stays visually distinct from company rejections and offers a one-click **Reopen candidate** action in the footer.*

### Stage-aware rejection reasons (no silent black holes)

The **Primary reason** dropdown adapts to the candidate's current stage and round, with optional **Additional context** (or required context when **Other reason** is selected):

- **During screening:** Insufficient experience for role, Skillset mismatch, Compensation expectations above budget, Notice period too long, Other reason.
- **Round 1 (Technical screening):** Did not clear technical screening, Weak problem-solving fundamentals, Coding depth below bar, Role expectations misaligned.
- **Round 2 (System design & architecture):** System design depth below bar, Architecture & scale gaps, Did not clear Round 2 panel, Stronger candidates in pipeline.
- **Hiring manager / Later rounds:** Hiring manager round not cleared, Team & leadership fit mismatch, Compensation expectations above band, Role priorities shifted.
- **Offered stage:** Offer terms not aligned, Compensation negotiation fell through, Position filled / headcount closed.

Every decision, round update, note, hold, drop, and rejection reason syncs directly back to the recruiter's tracking timeline—turning feedback from a manual chore into a built-in habit that improves the very next batch of submissions.

![Reject candidate composer showing the Primary reason dropdown open with stage-specific options](case-study-assets/employer-09-reject-reasons.png)
*The **Reject candidate** composer surfaces stage-specific reasons and auto-flips the dropdown upward so all options stay readable inside the drawer.*

## Key Decisions: Where product rules mattered as much as the UI

1. **Unlimited seats over per-user upsells:** Charging per reviewer is easy SaaS revenue, but it punishes collaboration. Making teams, Team Admins, and Reviewers free removed friction and made the portal stickier inside larger orgs.
2. **Full transparency over contact masking:** Hiding emails and phone numbers treats customers like suspects and slows down urgent outreach. Keeping profiles completely open—paired with two-sided Round 1 confirmation—kept the experience fast and grounded in trust.
3. **Scoped actions instead of one bloated form:** During role posting, Super Admins can create a team or invite a Team Admin inline, while Reviewer invitations stay inside the Team Admin's workflow. Every role sees the exact shortcut it needs—nothing extra.

## Process: One shared design system across all three portals

As the only founding designer, I built the Employer Portal on top of the exact same documented design system (**Bolt Design System** — primitives, semantic tokens, 32 components across 3 portals) as the Recruiter Portal and Internal Dashboard. Taking everything from rough flows to tokens, components, and developer handoff meant engineers never had to guess spacing, states, or edge cases.

I also leaned on AI as a daily thinking partner to stress-test edge cases (like zero-team onboarding and credit rules), tighten interface copy, and iterate faster—while every final call came from balancing real employer workflows with engineering realities.

## Results: SuperHire grew into an active marketplace

- **100+** active employers
- **500+** monthly active recruiters
- **<48 hrs** for most roles to receive submissions
- **65%** employer shortlist rate

That **65% shortlist rate** tells the real story of the Employer Portal: instead of rejecting 95% of an overflowing inbox, teams were genuinely excited to talk to most of the profiles that landed on their desk. And flexible credit plans made it easy to return whenever the next hiring wave kicked off.

## Learnings: What I'd do differently next time

Being the only designer early in my career meant wearing every hat—figuring out RBAC hierarchies, credit economics, and multi-portal workflows largely through trial and error. Having a senior design mentor or peers to challenge decisions early would have helped me spot simpler answers faster.

Even so, designing both sides of a marketplace together changed how I think about product work. Every rule you put on an employer—like Priority slot limits or two-sided interview confirmation—shows up as motivation or friction on the recruiter side. Good design isn't just clean screens; it's making the whole system feel fair.
