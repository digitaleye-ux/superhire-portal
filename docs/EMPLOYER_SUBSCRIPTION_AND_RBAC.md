# SuperHire Employer Portal — RBAC, Subscription & Business Model

This document captures the finalized product, access-control, and monetization rules for the **SuperHire Employer Portal**.

---

## 1. Employer Role-Based Access Control (RBAC)

| Role | Scope | Job & Team Permissions | Candidate Pipeline Permissions | Billing & Settings |
| :--- | :--- | :--- | :--- | :--- |
| **Super Admin** | All company teams & jobs | Create/edit teams; invite Team Admins & Reviewers; post, edit, pause/resume, close, and reopen any job; assign Team Admins & Reviewers to jobs | Full pipeline access (`Shortlisted` → `Interview` → `Offer Extended` → `Joined` + 30-day retention verification) + internal notes | Full access to `Billing`, `Hiring Spend`, `Subscription & Credits`, `Company Profile`, and `GST` settings |
| **Team Admin** | Assigned team(s) & jobs | Invite Reviewers to their team(s); post, edit, pause/resume, close, and reopen team jobs; assign Reviewers to team jobs | Full pipeline access for team jobs + internal notes | No access to `Billing`, company-wide `Hiring Spend`, or `Company & GST Settings` |
| **Reviewer** | Explicitly assigned jobs only | Read-only view of assigned jobs (cannot post, edit, pause, close, or reopen) | Initial screening gate only (`Shortlist`, `Put on Hold`, `Not Moving Forward`) + internal notes. Post-shortlist stages are read-only | Zero access to `Billing`, `Hiring Spend`, `Team` directory, or commission fee amounts |

> **Design Rule:** **Teams, Team Admins, and Reviewers are unlimited across all subscription plans.** Reviewers drive candidate screening velocity and Round 1 interview volume, so seat caps are never used as a paywall.

---

## 2. Employer Subscription Plans (`1M / 3M / 6M / 1Y`)

All plans operate on **prepaid Interview Credits** with **no rollover** at the end of the subscription period.

| Feature | **Sprint (1 Month)** | **Quarterly (3 Months)** | **Growth (6 Months)** *(Recommended)* | **Enterprise (1 Year)** |
| :--- | :--- | :--- | :--- | :--- |
| **Duration** | 30 days | 90 days | 180 days | 365 days |
| **Interview Credits** *(no rollover)* | **5 credits** | **15 credits** | **30 credits** | **75 credits** *(+ mid-year top-up packs)* |
| **Simultaneous Active Jobs** | Up to **2** | Up to **4** | Up to **8** | **Unlimited** |
| **Active `Priority` Job Slots** | **0 slots** | **1 slot** | **3 slots** | **8+ slots** |
| **Teams, Team Admins & Reviewers** | **Unlimited** | **Unlimited** | **Unlimited** | **Unlimited** |
| **Allowed Recruiter Models** | `Pay per Shortlist` only | `Shortlist` + `Closure` *(roles ≥ ₹40 LPA)* | `Shortlist` + `Closure` *(roles ≥ ₹30 LPA)* | `Shortlist` + custom `Closure` fees |
| **Billing & Invoicing** | Prepaid upfront | Prepaid upfront | Prepaid upfront | Consolidated **Net-15 / Net-30 GST Invoicing** |

### Why Each Lever Exists
- **Active `Priority` Slots:** Prevents every employer from marking all jobs as `Priority`, preserving the signal for recruiters in `Explore` and creating a clear upgrade incentive.
- **Simultaneous Active Job Caps:** Prevents 1-month burst-and-churn behavior while keeping credit packs proportional to hiring volume.
- **Closure Eligibility:** Keeps contingency/closure roles gated to committed 3M+ plans (and higher-CTC roles) so recruiters are protected against low-intent postings.

---

## 3. Credit Consumption & Recruiter Payout Rules

### When a Credit Is Consumed
1. **Recruiter submits candidate** → **SuperHire Admin vets** (`SuperHire review`).
2. **Employer Reviewer / Admin shortlists** (`Shortlisted`) → **`0` credits consumed.**
3. **Candidate no-shows or cancels before Round 1** → **`0` credits consumed.**
4. **Candidate attends & completes Round 1 interview** → **`1` credit consumed** *(even if the candidate is rejected after Round 1).*

### Separation of Credit System & Recruiter Revenue Model
- The **Interview Credit** system governs how the **Employer** pays SuperHire for interview-ready candidates.
- **Pay per Shortlist** and **Pay per Closure** govern how the **Recruiter** is compensated and can both be used alongside the credit system (subject to plan eligibility):
  - **Pay per Shortlist:** Set by SuperHire using the role's CTC band (`< ₹20 LPA`: **₹1,500**, `₹20–40 LPA`: **₹2,000**, `> ₹40 LPA`: **₹2,500**).
  - **Pay per Closure:** **1.33%** of the candidate's final accepted compensation, finalized after joining + 30-day retention.

---

## 4. Marketplace Protection & Anti-Bypass Rules

1. **Contractual Non-Circumvention Clause:**
   - Employers agree not to contact SuperHire-introduced candidates directly prior to shortlisting them on the platform, and not to reject/hold a candidate and hire them off-platform within **6–12 months** of introduction.
   - All candidates carry timestamped attribution (`Introduced by SuperHire`).
2. **Work Verification vs. Direct Contact:**
   - **Keep Visible in `Needs review`:** Projects, work history, skills, compensation/notice period, SuperHire vetting proof, and **GitHub / Portfolio links** so Reviewers can verify real skills and spot fake resumes.
   - **Mask Until `Shortlisted` (Optional Light Guardrail):** `Email` and `Phone` remain masked until the candidate is shortlisted, reinforcing the non-circumvention workflow without blocking technical evaluation.
3. **Two-Sided Round 1 Verification:**
   - Round 1 completion is confirmed via SuperHire-scheduled interviews or two-sided candidate/recruiter confirmation so employers cannot falsely mark `No-Show` to avoid credit deduction.
