import type { CandidateStatus } from "@/components/recruiter/CandidateCard";
import {
  BASE_PAYOUT_RECORDS,
  buildCommissionRecords,
  computeEarningsSummary,
} from "@/components/recruiter/RecruiterEarnings/RecruiterEarnings.data";
import type { CandidateItem } from "@/proto/candidate-cards/data";
import type {
  ActionRequiredItem,
  ActivePipelineStageId,
  ActiveRoleSummary,
  ClaimedRoleInput,
  CommissionModel,
  DashboardSnapshot,
  PipelineStageMeta,
  SubmissionRecord,
  SubmissionStageId,
} from "./RecruiterDashboard.types";

export const ACTIVE_PIPELINE_STAGES: PipelineStageMeta[] = [
  {
    id: "submitted",
    step: 1,
    label: "Submitted",
    shortLabel: "Submitted",
    trackStatus: "submitted",
    description: "Sourced and submitted to SuperHire for second-level vetting",
  },
  {
    id: "profile-approved",
    step: 2,
    label: "SuperHire review",
    shortLabel: "SuperHire review",
    trackStatus: "superhire-review",
    description: "Vetted by SuperHire and forwarded to the employer",
  },
  {
    id: "shortlisted",
    step: 3,
    label: "Employer review",
    shortLabel: "Employer review",
    trackStatus: "employer-review",
    description: "Under employer review / shortlisted (triggers shortlist commission)",
  },
  {
    id: "interview",
    step: 4,
    label: "Interviews",
    shortLabel: "Interviews",
    trackStatus: "interview",
    description: "Candidate is actively interviewing with the employer's hiring team",
  },
  {
    id: "offer",
    step: 5,
    label: "Offer",
    shortLabel: "Offer",
    trackStatus: "offered",
    description: "Employer has extended an offer to the candidate",
  },
  {
    id: "joined",
    step: 6,
    label: "Joined",
    shortLabel: "Joined",
    trackStatus: "joined",
    description: "Candidate has joined the employer (closure roles require 1-month completion)",
  },
];

export function formatInr(amount: number): string {
  if (amount === 0) return "₹0";
  return "₹" + amount.toLocaleString("en-IN");
}

export function companyLogoUrl(domain: string): string {
  return `https://www.google.com/s2/favicons?domain=${domain}&sz=64`;
}

export function mapStageToTrackStatuses(
  stage: ActivePipelineStageId
): CandidateStatus[] {
  switch (stage) {
    case "submitted":
      return ["submitted"];
    case "profile-approved":
      return ["superhire-review", "employer-review", "under-review"];
    case "shortlisted":
      return ["shortlisted"];
    case "interview":
      return ["interview"];
    case "offer":
      return ["offered"];
    case "joined":
      return ["joined"];
  }
}

export const BASE_SUBMISSIONS: SubmissionRecord[] = [
  {
    id: 101,
    candidateId: 1,
    personId: "person-rohan",
    candidateName: "Rohan Mehta",
    initials: "RM",
    jobId: 1,
    roleTitle: "Senior Frontend Engineer",
    company: "Google",
    domain: "google.com",
    stage: "interview",
    trackStatus: "interview",
    stageContext: "Technical · Round 2 confirmed for Thu, 3:00 PM IST",
    lastUpdatedLabel: "2 hrs ago",
    lastUpdatedMinutesAgo: 120,
    submittedLabel: "4 days ago",
    commissionModel: "shortlist",
    commissionAmount: 2000,
    commissionFormatted: "₹2,000",
    earningEligibility: "earned",
    payoutStatus: "payment-pending",
    expectedPayoutDate: "28 Nov 2026",
    earningConditionNote: "Earned on employer shortlist · Payout scheduled 28 Nov",
  },
  {
    id: 102,
    candidateId: 2,
    personId: "person-priya",
    candidateName: "Priya Nair",
    initials: "PN",
    jobId: 2,
    roleTitle: "Senior Backend Engineer, Payments Platform",
    company: "Razorpay",
    domain: "razorpay.com",
    stage: "shortlisted",
    trackStatus: "employer-review",
    stageContext: "Shortlisted by Hiring Manager",
    lastUpdatedLabel: "5 hrs ago",
    lastUpdatedMinutesAgo: 300,
    submittedLabel: "5 days ago",
    commissionModel: "shortlist",
    commissionAmount: 2000,
    commissionFormatted: "₹2,000",
    earningEligibility: "earned",
    payoutStatus: "payment-pending",
    expectedPayoutDate: "28 Nov 2026",
    earningConditionNote: "Earned on employer shortlist · Awaiting weekly payout cycle",
  },
  {
    id: 103,
    candidateId: 4,
    personId: "person-sneha",
    candidateName: "Sneha Iyer",
    initials: "SI",
    jobId: 4,
    roleTitle: "Product Designer, Design Systems & Core Workflows",
    company: "Atlassian",
    domain: "atlassian.com",
    stage: "offer",
    trackStatus: "offered",
    stageContext: "Offer extended · Candidate reviewing compensation",
    lastUpdatedLabel: "12 hrs ago",
    lastUpdatedMinutesAgo: 720,
    submittedLabel: "14 days ago",
    commissionModel: "closure",
    commissionAmount: 39000,
    commissionFormatted: "₹39,000",
    earningEligibility: "potential",
    payoutStatus: "not-applicable",
    earningConditionNote: "Per-closure model · Unlocks 30 days after candidate joins",
  },
  {
    id: 104,
    candidateId: 6,
    personId: "person-karthik",
    candidateName: "Karthik Subramanian",
    initials: "KS",
    jobId: 8,
    roleTitle: "Design Systems Engineer",
    company: "Figma",
    domain: "figma.com",
    stage: "joined",
    trackStatus: "joined",
    stageContext: "Joined 08 Oct · 1-month retention confirmed",
    lastUpdatedLabel: "2 days ago",
    lastUpdatedMinutesAgo: 2880,
    submittedLabel: "45 days ago",
    commissionModel: "closure",
    commissionAmount: 55000,
    commissionFormatted: "₹55,000",
    joinedDate: "08 Oct 2026",
    oneMonthCompletionDate: "08 Nov 2026",
    oneMonthCompleted: true,
    daysIntoRetention: 30,
    earningEligibility: "earned",
    payoutStatus: "paid",
    paidDate: "15 Nov 2026",
    earningConditionNote: "Completed 1 month on 08 Nov · Paid via NEFT on 15 Nov",
  },
  {
    id: 105,
    candidateId: 6,
    personId: "person-siddharth",
    candidateName: "Siddharth Venkatasubramanian",
    initials: "SV",
    jobId: 9,
    roleTitle: "Senior Full-Stack Product Engineer",
    company: "Linear",
    domain: "linear.app",
    stage: "joined",
    trackStatus: "joined",
    stageContext: "Joined 05 Nov · Completing 1st month (Day 18 of 30)",
    lastUpdatedLabel: "3 days ago",
    lastUpdatedMinutesAgo: 4320,
    submittedLabel: "38 days ago",
    commissionModel: "closure",
    commissionAmount: 42000,
    commissionFormatted: "₹42,000",
    joinedDate: "05 Nov 2026",
    oneMonthCompletionDate: "05 Dec 2026",
    oneMonthCompleted: false,
    daysIntoRetention: 18,
    earningEligibility: "potential",
    payoutStatus: "not-applicable",
    earningConditionNote: "Joined 05 Nov · Moves to Earned after 1-month completion on 05 Dec",
  },
  {
    id: 106,
    candidateId: 3,
    personId: "person-arjun",
    candidateName: "Arjun Kapoor",
    initials: "AK",
    jobId: 3,
    roleTitle: "Staff Software Engineer, Payments Reliability & Developer Experience Platform",
    company: "Stripe",
    domain: "stripe.com",
    stage: "profile-approved",
    trackStatus: "under-review",
    stageContext: "Approved by SuperHire · Shared with Stripe hiring team",
    lastUpdatedLabel: "18 hrs ago",
    lastUpdatedMinutesAgo: 1080,
    submittedLabel: "2 days ago",
    commissionModel: "closure",
    commissionAmount: 90000,
    commissionFormatted: "₹90,000",
    earningEligibility: "potential",
    payoutStatus: "not-applicable",
    earningConditionNote: "Per-closure model · Requires join + 1 month retention",
  },
  {
    id: 107,
    candidateId: 8,
    personId: "person-aditya",
    candidateName: "Aditya Verma",
    initials: "AV",
    jobId: 12,
    roleTitle: "Senior iOS Engineer",
    company: "Cred",
    domain: "cred.club",
    stage: "interview",
    trackStatus: "interview",
    stageContext: "Leadership interview confirmed for Fri, 11:30 AM IST",
    lastUpdatedLabel: "1 day ago",
    lastUpdatedMinutesAgo: 1800,
    submittedLabel: "8 days ago",
    commissionModel: "closure",
    commissionAmount: 50000,
    commissionFormatted: "₹50,000",
    earningEligibility: "potential",
    payoutStatus: "not-applicable",
    earningConditionNote: "Per-closure model · Unlocks 30 days after joining",
  },
  {
    id: 108,
    candidateId: 5,
    personId: "person-vikram",
    candidateName: "Vikram Singh",
    initials: "VS",
    jobId: 5,
    roleTitle: "Engineering Manager, Consumer Growth",
    company: "Swiggy",
    domain: "swiggy.com",
    stage: "submitted",
    trackStatus: "submitted",
    stageContext: "Submitted to SuperHire · Vetting in progress",
    lastUpdatedLabel: "6 hrs ago",
    lastUpdatedMinutesAgo: 360,
    submittedLabel: "Today",
    commissionModel: "shortlist",
    commissionAmount: 2500,
    commissionFormatted: "₹2,500",
    earningEligibility: "potential",
    payoutStatus: "not-applicable",
    earningConditionNote: "Per-shortlist model · Unlocks when Swiggy shortlists profile",
  },
  {
    id: 109,
    candidateId: 1,
    personId: "person-rohan",
    candidateName: "Rohan Mehta",
    initials: "RM",
    jobId: 16,
    roleTitle: "Site Reliability Engineer",
    company: "PhonePe",
    domain: "phonepe.com",
    stage: "shortlisted",
    trackStatus: "employer-review",
    stageContext: "Shortlisted · Round 1 being coordinated by employer",
    lastUpdatedLabel: "4 days ago",
    lastUpdatedMinutesAgo: 5760,
    submittedLabel: "9 days ago",
    commissionModel: "shortlist",
    commissionAmount: 2000,
    commissionFormatted: "₹2,000",
    earningEligibility: "earned",
    payoutStatus: "paid",
    paidDate: "18 Oct 2026",
    earningConditionNote: "Earned on shortlist (2nd submission for Rohan) · Paid 18 Oct",
  },
  {
    id: 110,
    candidateId: 1,
    personId: "person-rohan",
    candidateName: "Rohan Mehta",
    initials: "RM",
    jobId: 9,
    roleTitle: "Senior Full-Stack Product Engineer",
    company: "Linear",
    domain: "linear.app",
    stage: "profile-approved",
    trackStatus: "under-review",
    stageContext: "Approved by SuperHire (3rd submission for Rohan)",
    lastUpdatedLabel: "2 days ago",
    lastUpdatedMinutesAgo: 2900,
    submittedLabel: "3 days ago",
    commissionModel: "closure",
    commissionAmount: 42000,
    commissionFormatted: "₹42,000",
    earningEligibility: "potential",
    payoutStatus: "not-applicable",
    earningConditionNote: "Independent submission #3 for Rohan Mehta · Closure model",
  },
  {
    id: 111,
    candidateId: 2,
    personId: "person-priya",
    candidateName: "Priya Nair",
    initials: "PN",
    jobId: 13,
    roleTitle: "Machine Learning Engineer, Recommendations",
    company: "Meesho",
    domain: "meesho.com",
    stage: "submitted",
    trackStatus: "submitted",
    stageContext: "Submitted · SuperHire reviewing resume correction",
    lastUpdatedLabel: "4 hrs ago",
    lastUpdatedMinutesAgo: 240,
    submittedLabel: "Today",
    commissionModel: "shortlist",
    commissionAmount: 2000,
    commissionFormatted: "₹2,000",
    earningEligibility: "potential",
    payoutStatus: "not-applicable",
    earningConditionNote: "Per-shortlist model · Unlocks when Meesho shortlists profile",
  },
  {
    id: 112,
    candidateId: 7,
    personId: "person-meera",
    candidateName: "Meera Joshi",
    initials: "MJ",
    jobId: 7,
    roleTitle: "Data Analyst, Core Product",
    company: "Notion",
    domain: "notion.so",
    stage: "on-hold",
    trackStatus: "on-hold",
    stageContext: "Employer paused hiring for Q4 headcount review",
    lastUpdatedLabel: "5 days ago",
    lastUpdatedMinutesAgo: 7200,
    submittedLabel: "10 days ago",
    commissionModel: "shortlist",
    commissionAmount: 1800,
    commissionFormatted: "₹1,800",
    earningEligibility: "potential",
    payoutStatus: "not-applicable",
    earningConditionNote: "Role on hold · Outside active 6-stage pipeline",
  },
  {
    id: 113,
    candidateId: 9,
    personId: "person-ananya",
    candidateName: "Ananya Reddy",
    initials: "AR",
    jobId: 6,
    roleTitle: "DevOps Engineer",
    company: "Zerodha",
    domain: "zerodha.com",
    stage: "unsuccessful",
    trackStatus: "rejected",
    stageContext: "Not shortlisted · Kubernetes production scale mismatch",
    lastUpdatedLabel: "3 days ago",
    lastUpdatedMinutesAgo: 4500,
    submittedLabel: "12 days ago",
    commissionModel: "shortlist",
    commissionAmount: 2000,
    commissionFormatted: "₹2,000",
    earningEligibility: "none",
    payoutStatus: "not-applicable",
    earningConditionNote: "Submission closed · No commission earned",
  },
  {
    id: 114,
    candidateId: 10,
    personId: "person-karthik",
    candidateName: "Karthik Rao",
    initials: "KR",
    jobId: 1,
    roleTitle: "Senior Frontend Engineer",
    company: "Google",
    domain: "google.com",
    stage: "profile-approved",
    trackStatus: "superhire-review",
    stageContext: "In SuperHire technical vetting before forwarding to Google",
    lastUpdatedLabel: "1 day ago",
    lastUpdatedMinutesAgo: 1500,
    submittedLabel: "4 days ago",
    commissionModel: "shortlist",
    commissionAmount: 2000,
    commissionFormatted: "₹2,000",
    earningEligibility: "potential",
    payoutStatus: "not-applicable",
    earningConditionNote: "Per-shortlist model · Unlocks when Google shortlists profile",
  },
  {
    id: 115,
    candidateId: 11,
    personId: "person-nisha",
    candidateName: "Nisha Verma",
    initials: "NV",
    jobId: 1,
    roleTitle: "Senior Frontend Engineer",
    company: "Google",
    domain: "google.com",
    stage: "submitted",
    trackStatus: "submitted",
    stageContext: "In SuperHire vetting queue",
    lastUpdatedLabel: "2 days ago",
    lastUpdatedMinutesAgo: 2800,
    submittedLabel: "2 days ago",
    commissionModel: "shortlist",
    commissionAmount: 2000,
    commissionFormatted: "₹2,000",
    earningEligibility: "potential",
    payoutStatus: "not-applicable",
    earningConditionNote: "Per-shortlist model · Unlocks when Google shortlists profile",
  },
  {
    id: 116,
    candidateId: 12,
    personId: "person-siddharth",
    candidateName: "Siddharth Menon",
    initials: "SM",
    jobId: 2,
    roleTitle: "Senior Backend Engineer, Payments Platform",
    company: "Razorpay",
    domain: "razorpay.com",
    stage: "profile-approved",
    trackStatus: "superhire-review",
    stageContext: "Under SuperHire vetting review before Razorpay handoff",
    lastUpdatedLabel: "1 day ago",
    lastUpdatedMinutesAgo: 1650,
    submittedLabel: "3 days ago",
    commissionModel: "shortlist",
    commissionAmount: 2000,
    commissionFormatted: "₹2,000",
    earningEligibility: "potential",
    payoutStatus: "not-applicable",
    earningConditionNote: "Per-shortlist model · Unlocks when Razorpay shortlists profile",
  },
  {
    id: 117,
    candidateId: 13,
    personId: "person-divya",
    candidateName: "Divya Krishnan",
    initials: "DK",
    jobId: 4,
    roleTitle: "Product Designer, Design Systems & Core Workflows",
    company: "Atlassian",
    domain: "atlassian.com",
    stage: "interview",
    trackStatus: "interview",
    stageContext: "Portfolio walkthrough scheduled with Design Systems lead",
    lastUpdatedLabel: "1 day ago",
    lastUpdatedMinutesAgo: 1800,
    submittedLabel: "5 days ago",
    commissionModel: "closure",
    commissionAmount: 39000,
    commissionFormatted: "₹39,000",
    earningEligibility: "potential",
    payoutStatus: "not-applicable",
    earningConditionNote: "Per-closure model · Unlocks 1 month after joining",
  },
  {
    id: 118,
    candidateId: 14,
    personId: "person-aditya",
    candidateName: "Aditya Sharma",
    initials: "AS",
    jobId: 3,
    roleTitle: "Staff Software Engineer, Payments Reliability & Developer Experience Platform",
    company: "Stripe",
    domain: "stripe.com",
    stage: "shortlisted",
    trackStatus: "employer-review",
    stageContext: "Shortlisted for Stripe systems architecture round",
    lastUpdatedLabel: "1 day ago",
    lastUpdatedMinutesAgo: 1920,
    submittedLabel: "6 days ago",
    commissionModel: "closure",
    commissionAmount: 90000,
    commissionFormatted: "₹90,000",
    earningEligibility: "potential",
    payoutStatus: "not-applicable",
    earningConditionNote: "Per-closure model · Unlocks 1 month after joining",
  },
  {
    id: 119,
    candidateId: 15,
    personId: "person-neha",
    candidateName: "Neha Kulkarni",
    initials: "NK",
    jobId: 3,
    roleTitle: "Staff Software Engineer, Payments Reliability & Developer Experience Platform",
    company: "Stripe",
    domain: "stripe.com",
    stage: "submitted",
    trackStatus: "submitted",
    stageContext: "In SuperHire technical vetting",
    lastUpdatedLabel: "2 days ago",
    lastUpdatedMinutesAgo: 3100,
    submittedLabel: "2 days ago",
    commissionModel: "closure",
    commissionAmount: 90000,
    commissionFormatted: "₹90,000",
    earningEligibility: "potential",
    payoutStatus: "not-applicable",
    earningConditionNote: "Per-closure model · Unlocks 1 month after joining",
  },
  {
    id: 120,
    candidateId: 16,
    personId: "person-varun",
    candidateName: "Varun Deshmukh",
    initials: "VD",
    jobId: 12,
    roleTitle: "Senior iOS Engineer",
    company: "Cred",
    domain: "cred.club",
    stage: "shortlisted",
    trackStatus: "employer-review",
    stageContext: "Shortlisted · UI architecture assignment shared",
    lastUpdatedLabel: "2 days ago",
    lastUpdatedMinutesAgo: 2400,
    submittedLabel: "5 days ago",
    commissionModel: "closure",
    commissionAmount: 50000,
    commissionFormatted: "₹50,000",
    earningEligibility: "potential",
    payoutStatus: "not-applicable",
    earningConditionNote: "Per-closure model · Unlocks 1 month after joining",
  },
  {
    id: 121,
    candidateId: 17,
    personId: "person-pooja",
    candidateName: "Pooja Hegde",
    initials: "PH",
    jobId: 5,
    roleTitle: "Engineering Manager, Consumer Growth",
    company: "Swiggy",
    domain: "swiggy.com",
    stage: "profile-approved",
    trackStatus: "superhire-review",
    stageContext: "In SuperHire leadership vetting before Swiggy review",
    lastUpdatedLabel: "2 days ago",
    lastUpdatedMinutesAgo: 2600,
    submittedLabel: "4 days ago",
    commissionModel: "shortlist",
    commissionAmount: 2500,
    commissionFormatted: "₹2,500",
    earningEligibility: "potential",
    payoutStatus: "not-applicable",
    earningConditionNote: "Per-shortlist model · Unlocks when Swiggy shortlists profile",
  },
  {
    id: 122,
    candidateId: 18,
    personId: "person-rahul",
    candidateName: "Rahul Bansal",
    initials: "RB",
    jobId: 13,
    roleTitle: "Machine Learning Engineer, Recommendations",
    company: "Meesho",
    domain: "meesho.com",
    stage: "shortlisted",
    trackStatus: "employer-review",
    stageContext: "Shortlisted · Ranking & retrieval round pending",
    lastUpdatedLabel: "3 days ago",
    lastUpdatedMinutesAgo: 3900,
    submittedLabel: "7 days ago",
    commissionModel: "shortlist",
    commissionAmount: 2000,
    commissionFormatted: "₹2,000",
    earningEligibility: "potential",
    payoutStatus: "not-applicable",
    earningConditionNote: "Per-shortlist model · Unlocks when Meesho shortlists profile",
  },
  {
    id: 123,
    candidateId: 23,
    personId: "person-ishaan",
    candidateName: "Ishaan Kulkarni",
    initials: "IK",
    jobId: 16,
    roleTitle: "Site Reliability Engineer",
    company: "PhonePe",
    domain: "phonepe.com",
    stage: "interview",
    trackStatus: "interview",
    stageContext: "Round 2 incident response & Kubernetes deep dive",
    lastUpdatedLabel: "4h ago",
    lastUpdatedMinutesAgo: 240,
    submittedLabel: "3 days ago",
    commissionModel: "shortlist",
    commissionAmount: 2000,
    commissionFormatted: "₹2,000",
    earningEligibility: "earned",
    payoutStatus: "paid",
    earningConditionNote: "Shortlist milestone completed · Paid in Nov settlement",
  },
  {
    id: 124,
    candidateId: 24,
    personId: "person-tanvi",
    candidateName: "Tanvi Deshpande",
    initials: "TD",
    jobId: 16,
    roleTitle: "Site Reliability Engineer",
    company: "PhonePe",
    domain: "phonepe.com",
    stage: "profile-approved",
    trackStatus: "superhire-review",
    stageContext: "Profile screening in progress",
    lastUpdatedLabel: "6h ago",
    lastUpdatedMinutesAgo: 360,
    submittedLabel: "1 day ago",
    commissionModel: "shortlist",
    commissionAmount: 2000,
    commissionFormatted: "₹2,000",
    earningEligibility: "potential",
    payoutStatus: "not-applicable",
    earningConditionNote: "Per-shortlist model · Unlocks when PhonePe shortlists profile",
  },
  {
    id: 125,
    candidateId: 25,
    personId: "person-kunal",
    candidateName: "Kunal Chatterjee",
    initials: "KC",
    jobId: 19,
    roleTitle: "Senior Backend Engineer, Quick Commerce",
    company: "Zepto",
    domain: "zeptonow.com",
    stage: "shortlisted",
    trackStatus: "shortlisted",
    stageContext: "Shortlisted for high-throughput order matching screen",
    lastUpdatedLabel: "5h ago",
    lastUpdatedMinutesAgo: 300,
    submittedLabel: "2 days ago",
    commissionModel: "shortlist",
    commissionAmount: 2500,
    commissionFormatted: "₹2,500",
    earningEligibility: "earned",
    payoutStatus: "payment-pending",
    earningConditionNote: "Shortlisted · Queued for next payout cycle",
  },
  {
    id: 126,
    candidateId: 26,
    personId: "person-riya",
    candidateName: "Riya Malhotra",
    initials: "RM",
    jobId: 19,
    roleTitle: "Senior Backend Engineer, Quick Commerce",
    company: "Zepto",
    domain: "zeptonow.com",
    stage: "interview",
    trackStatus: "interview",
    stageContext: "Technical round scheduled for tomorrow",
    lastUpdatedLabel: "2h ago",
    lastUpdatedMinutesAgo: 120,
    submittedLabel: "4 days ago",
    commissionModel: "shortlist",
    commissionAmount: 2500,
    commissionFormatted: "₹2,500",
    earningEligibility: "earned",
    payoutStatus: "paid",
    earningConditionNote: "Shortlist milestone completed · Paid in Nov settlement",
  },
  {
    id: 127,
    candidateId: 27,
    personId: "person-saurabh",
    candidateName: "Saurabh Joshi",
    initials: "SJ",
    jobId: 20,
    roleTitle: "Staff Data Engineer, Supply Chain",
    company: "Flipkart",
    domain: "flipkart.com",
    stage: "offer",
    trackStatus: "offered",
    stageContext: "Offer extended · Compensation review underway",
    lastUpdatedLabel: "3h ago",
    lastUpdatedMinutesAgo: 180,
    submittedLabel: "10 days ago",
    commissionModel: "closure",
    commissionAmount: 60000,
    commissionFormatted: "₹60,000",
    earningEligibility: "potential",
    payoutStatus: "not-applicable",
    earningConditionNote: "Per-closure model · Unlocks 1 month after joining",
  },
  {
    id: 128,
    candidateId: 28,
    personId: "person-aarti",
    candidateName: "Aarti Menon",
    initials: "AM",
    jobId: 20,
    roleTitle: "Staff Data Engineer, Supply Chain",
    company: "Flipkart",
    domain: "flipkart.com",
    stage: "profile-approved",
    trackStatus: "employer-review",
    stageContext: "Data platform lead reviewing architecture samples",
    lastUpdatedLabel: "9h ago",
    lastUpdatedMinutesAgo: 540,
    submittedLabel: "3 days ago",
    commissionModel: "closure",
    commissionAmount: 60000,
    commissionFormatted: "₹60,000",
    earningEligibility: "potential",
    payoutStatus: "not-applicable",
    earningConditionNote: "Per-closure model · Unlocks 1 month after joining",
  },
  {
    id: 129,
    candidateId: 29,
    personId: "person-devika",
    candidateName: "Devika Srinivasan",
    initials: "DS",
    jobId: 15,
    roleTitle: "Product Manager",
    company: "Zomato",
    domain: "zomato.com",
    stage: "interview",
    trackStatus: "interview",
    stageContext: "Product sense & metrics round with VP Product",
    lastUpdatedLabel: "5h ago",
    lastUpdatedMinutesAgo: 310,
    submittedLabel: "4 days ago",
    commissionModel: "closure",
    commissionAmount: 65000,
    commissionFormatted: "₹65,000",
    earningEligibility: "potential",
    payoutStatus: "not-applicable",
    earningConditionNote: "Per-closure model · Unlocks 1 month after joining",
  },
  {
    id: 130,
    candidateId: 30,
    personId: "person-nikhil",
    candidateName: "Nikhil Agarwal",
    initials: "NA",
    jobId: 15,
    roleTitle: "Product Manager",
    company: "Zomato",
    domain: "zomato.com",
    stage: "shortlisted",
    trackStatus: "shortlisted",
    stageContext: "Case study submitted · Review underway",
    lastUpdatedLabel: "1d ago",
    lastUpdatedMinutesAgo: 1440,
    submittedLabel: "5 days ago",
    commissionModel: "closure",
    commissionAmount: 65000,
    commissionFormatted: "₹65,000",
    earningEligibility: "potential",
    payoutStatus: "not-applicable",
    earningConditionNote: "Per-closure model · Unlocks 1 month after joining",
  },
  {
    id: 131,
    candidateId: 31,
    personId: "person-shruti",
    candidateName: "Shruti Raman",
    initials: "SR",
    jobId: 14,
    roleTitle: "Backend Engineer",
    company: "Groww",
    domain: "groww.in",
    stage: "shortlisted",
    trackStatus: "shortlisted",
    stageContext: "Shortlisted after Java concurrency screen",
    lastUpdatedLabel: "7h ago",
    lastUpdatedMinutesAgo: 420,
    submittedLabel: "3 days ago",
    commissionModel: "shortlist",
    commissionAmount: 2000,
    commissionFormatted: "₹2,000",
    earningEligibility: "earned",
    payoutStatus: "payment-pending",
    earningConditionNote: "Shortlisted · Queued for next payout cycle",
  },
  {
    id: 132,
    candidateId: 32,
    personId: "person-kabir",
    candidateName: "Kabir Malhotra",
    initials: "KM",
    jobId: 21,
    roleTitle: "Lead Product Designer, Beauty Commerce",
    company: "Nykaa",
    domain: "nykaa.com",
    stage: "profile-approved",
    trackStatus: "employer-review",
    stageContext: "Portfolio walkthrough requested by Design Director",
    lastUpdatedLabel: "12h ago",
    lastUpdatedMinutesAgo: 720,
    submittedLabel: "2 days ago",
    commissionModel: "closure",
    commissionAmount: 45000,
    commissionFormatted: "₹45,000",
    earningEligibility: "potential",
    payoutStatus: "not-applicable",
    earningConditionNote: "Per-closure model · Unlocks 1 month after joining",
  },
  {
    id: 133,
    candidateId: 33,
    personId: "person-anirudh",
    candidateName: "Anirudh Deshmukh",
    initials: "AD",
    jobId: 3,
    roleTitle: "Staff Software Engineer, Payments Reliability & Developer Experience Platform",
    company: "Stripe",
    domain: "stripe.com",
    stage: "joined",
    trackStatus: "joined",
    stageContext: "Joined Nov 15 · Retention milestone in progress",
    lastUpdatedLabel: "2 weeks ago",
    lastUpdatedMinutesAgo: 20160,
    submittedLabel: "4 weeks ago",
    commissionModel: "closure",
    commissionAmount: 90000,
    commissionFormatted: "₹90,000",
    earningEligibility: "earned",
    payoutStatus: "paid",
    oneMonthCompleted: true,
    earningConditionNote: "Closure milestone completed · Paid in Nov settlement",
  },
  {
    id: 134,
    candidateId: 34,
    personId: "person-meghna",
    candidateName: "Meghna Krishnan",
    initials: "MK",
    jobId: 16,
    roleTitle: "Site Reliability Engineer",
    company: "PhonePe",
    domain: "phonepe.com",
    stage: "unsuccessful",
    trackStatus: "rejected",
    stageContext: "Did not clear live incident debugging round",
    lastUpdatedLabel: "2 days ago",
    lastUpdatedMinutesAgo: 2880,
    submittedLabel: "6 days ago",
    commissionModel: "shortlist",
    commissionAmount: 2000,
    commissionFormatted: "₹2,000",
    earningEligibility: "earned",
    payoutStatus: "paid",
    earningConditionNote: "Shortlist milestone completed before round 2",
  },
  {
    id: 135,
    candidateId: 35,
    personId: "person-pranav",
    candidateName: "Pranav Kulkarni",
    initials: "PK",
    jobId: 19,
    roleTitle: "Senior Backend Engineer, Quick Commerce",
    company: "Zepto",
    domain: "zeptonow.com",
    stage: "joined",
    trackStatus: "joined",
    stageContext: "Joined Nov 18 · Shortlist commission paid",
    lastUpdatedLabel: "2 weeks ago",
    lastUpdatedMinutesAgo: 19800,
    submittedLabel: "3 weeks ago",
    commissionModel: "shortlist",
    commissionAmount: 2500,
    commissionFormatted: "₹2,500",
    earningEligibility: "earned",
    payoutStatus: "paid",
    oneMonthCompleted: true,
    earningConditionNote: "Shortlist milestone completed · Paid in Nov settlement",
  },
  {
    id: 136,
    candidateId: 36,
    personId: "person-ritika",
    candidateName: "Ritika Sen",
    initials: "RS",
    jobId: 20,
    roleTitle: "Staff Data Engineer, Supply Chain",
    company: "Flipkart",
    domain: "flipkart.com",
    stage: "on-hold",
    trackStatus: "on-hold",
    stageContext: "Panel paused pending Q1 supply-chain budget sign-off",
    lastUpdatedLabel: "1 day ago",
    lastUpdatedMinutesAgo: 1440,
    submittedLabel: "8 days ago",
    commissionModel: "closure",
    commissionAmount: 60000,
    commissionFormatted: "₹60,000",
    earningEligibility: "potential",
    payoutStatus: "not-applicable",
    earningConditionNote: "Per-closure model · Unlocks 1 month after joining",
  },
  {
    id: 137,
    candidateId: 37,
    personId: "person-harshvardhan",
    candidateName: "Harshvardhan Rao",
    initials: "HR",
    jobId: 15,
    roleTitle: "Product Manager",
    company: "Zomato",
    domain: "zomato.com",
    stage: "on-hold",
    trackStatus: "on-hold",
    stageContext: "Candidate requested interview reschedule to next week",
    lastUpdatedLabel: "1 day ago",
    lastUpdatedMinutesAgo: 1500,
    submittedLabel: "6 days ago",
    commissionModel: "closure",
    commissionAmount: 65000,
    commissionFormatted: "₹65,000",
    earningEligibility: "potential",
    payoutStatus: "not-applicable",
    earningConditionNote: "Per-closure model · Unlocks 1 month after joining",
  },
  {
    id: 138,
    candidateId: 38,
    personId: "person-ayesha",
    candidateName: "Ayesha Siddiqui",
    initials: "AS",
    jobId: 14,
    roleTitle: "Backend Engineer",
    company: "Groww",
    domain: "groww.in",
    stage: "unsuccessful",
    trackStatus: "rejected",
    stageContext: "Notice period mismatch for immediate backfill",
    lastUpdatedLabel: "3 days ago",
    lastUpdatedMinutesAgo: 4320,
    submittedLabel: "7 days ago",
    commissionModel: "shortlist",
    commissionAmount: 2000,
    commissionFormatted: "₹2,000",
    earningEligibility: "potential",
    payoutStatus: "not-applicable",
    earningConditionNote: "Profile rejected prior to shortlist",
  },
];

export const BASE_ACTIONS_REQUIRED: ActionRequiredItem[] = [
  {
    id: "act-1",
    submissionId: 108,
    candidateId: 5,
    candidateName: "Vikram Singh",
    initials: "VS",
    roleTitle: "Engineering Manager, Consumer Growth",
    company: "Swiggy",
    domain: "swiggy.com",
    issueType: "missing-details",
    badgeLabel: "Missing details",
    title: "Complete notice period buyout & current CTC breakdown",
    description:
      "SuperHire vetting needs clarity on whether Vikram's 60-day notice period at his current employer is negotiable before forwarding to Swiggy.",
    ctaLabel: "Complete details",
    requestedAt: "Requested 3h ago",
  },
  {
    id: "act-2",
    submissionId: 111,
    candidateId: 2,
    candidateName: "Priya Nair",
    initials: "PN",
    roleTitle: "Machine Learning Engineer, Recommendations",
    company: "Meesho",
    domain: "meesho.com",
    issueType: "corrected-resume",
    badgeLabel: "Resume update",
    title: "Upload unredacted resume with valid GitHub & contact header",
    description:
      "The uploaded PDF had truncated project descriptions on page 2. Upload a clean copy so SuperHire can approve the profile.",
    ctaLabel: "Upload corrected resume",
    requestedAt: "Requested 4h ago",
  },
];

function mapStatusToStageId(status: CandidateStatus): SubmissionStageId {
  switch (status) {
    case "submitted":
      return "submitted";
    case "superhire-review":
      return "profile-approved";
    case "employer-review":
    case "under-review":
    case "shortlisted":
      return "shortlisted";
    case "interview":
      return "interview";
    case "offered":
      return "offer";
    case "joined":
      return "joined";
    case "on-hold":
      return "on-hold";
    case "dropped":
    case "rejected":
      return "unsuccessful";
  }
}

function parseRelativeMinutesFromLabel(label: string): number {
  const lower = label.trim().toLowerCase();
  if (!lower || lower.includes("just now") || lower === "today") return 0;
  const match = lower.match(/(\d+)\s*([mhdw])\b/);
  if (!match) return Number.MAX_SAFE_INTEGER;
  const value = Number(match[1]);
  switch (match[2]) {
    case "m":
      return value;
    case "h":
      return value * 60;
    case "d":
      return value * 60 * 24;
    case "w":
      return value * 60 * 24 * 7;
    default:
      return Number.MAX_SAFE_INTEGER;
  }
}

export function buildDashboardSnapshot(
  dismissedActionIds: string[] = [],
  liveCandidates?: CandidateItem[],
  claimedJobs?: ClaimedRoleInput[]
): DashboardSnapshot {
  const liveById = new Map<number, CandidateItem & { retentionVerified?: boolean; jobId?: number }>();
  if (liveCandidates) {
    for (const c of liveCandidates) {
      liveById.set(c.id, c as CandidateItem & { retentionVerified?: boolean; jobId?: number });
    }
  }

  const baseCandidateIds = new Set(BASE_SUBMISSIONS.map((s) => s.candidateId));
  const submissions: SubmissionRecord[] = BASE_SUBMISSIONS.map((sub) => {
    const live = liveById.get(sub.candidateId);
    if (!live) return sub;
    const nextStage = mapStatusToStageId(live.status);
    const isShortlistedPlus =
      live.status === "shortlisted" ||
      live.status === "interview" ||
      live.status === "offered" ||
      live.status === "joined";
    const unlocked =
      sub.commissionModel === "shortlist"
        ? isShortlistedPlus
        : live.status === "joined" && Boolean(live.retentionVerified);
    const nextEligibility =
      live.status === "rejected"
        ? "none"
        : unlocked
          ? "earned"
          : sub.earningEligibility;
    const nextPayout =
      live.status === "rejected"
        ? "not-applicable"
        : unlocked && sub.payoutStatus === "not-applicable"
          ? "payment-pending"
          : sub.payoutStatus;
    return {
      ...sub,
      stage: nextStage,
      trackStatus: live.status,
      stageContext: live.stageSubtext || sub.stageContext,
      earningEligibility: nextEligibility,
      payoutStatus: nextPayout,
    };
  });

  if (liveCandidates) {
    liveCandidates.forEach((c, idx) => {
      if (baseCandidateIds.has(c.id)) return;
      const liveExt = c as CandidateItem & { retentionVerified?: boolean; jobId?: number };
      const model: CommissionModel = c.earningModel || "shortlist";
      const amt =
        parseInt(c.commission.replace(/[^\d]/g, ""), 10) ||
        (model === "closure" ? 50000 : 2000);
      const isShortlistedPlus =
        c.status === "shortlisted" ||
        c.status === "interview" ||
        c.status === "offered" ||
        c.status === "joined";
      const unlocked =
        model === "shortlist"
          ? isShortlistedPlus
          : c.status === "joined" && Boolean(liveExt.retentionVerified);
      submissions.unshift({
        id: 500 + idx,
        candidateId: c.id,
        personId: `live-${c.name.toLowerCase().replace(/\s+/g, "-")}`,
        candidateName: c.name,
        initials: c.initials,
        jobId: liveExt.jobId ?? 1,
        roleTitle: c.role,
        company: c.company,
        domain: c.domain,
        stage: mapStatusToStageId(c.status),
        trackStatus: c.status,
        stageContext: c.stageSubtext || "Submitted in current session",
        lastUpdatedLabel: c.stageDuration || "Just now",
        lastUpdatedMinutesAgo: parseRelativeMinutesFromLabel(c.stageDuration || "Just now"),
        submittedLabel: c.submitted || "Today",
        commissionModel: model,
        commissionAmount: amt,
        commissionFormatted: c.commission,
        oneMonthCompleted: Boolean(liveExt.retentionVerified),
        earningEligibility:
          c.status === "rejected" ? "none" : unlocked ? "earned" : "potential",
        payoutStatus: unlocked ? "payment-pending" : "not-applicable",
        earningConditionNote:
          model === "closure"
            ? "Per-closure model · Unlocks 30 days after joining"
            : "Per-shortlist model · Unlocks on employer shortlist",
      });
    });
  }

  const uniquePeople = new Set(submissions.map((s) => s.personId));

  const pipelineCounts: Record<ActivePipelineStageId, number> = {
    submitted: 0,
    "profile-approved": 0,
    shortlisted: 0,
    interview: 0,
    offer: 0,
    joined: 0,
  };

  let onHoldCount = 0;
  let unsuccessfulCount = 0;

  let totalEarned = 0;
  let paymentPending = 0;
  let paid = 0;
  let potentialCommission = 0;
  let shortlistModelEarned = 0;
  let shortlistModelCount = 0;
  let closureModelEarned = 0;
  let closureModelCount = 0;
  let shortlistModelPotential = 0;
  let closureModelPotential = 0;
  let retentionUnlockingAmount = 0;
  let retentionUnlockingCount = 0;
  let pendingCount = 0;

  submissions.forEach((s) => {
    if (s.stage === "on-hold") {
      onHoldCount += 1;
    } else if (s.stage === "unsuccessful") {
      unsuccessfulCount += 1;
    } else {
      pipelineCounts[s.stage] += 1;
    }

    if (s.earningEligibility === "earned") {
      totalEarned += s.commissionAmount;
      if (s.payoutStatus === "paid") {
        paid += s.commissionAmount;
      } else {
        paymentPending += s.commissionAmount;
        pendingCount += 1;
      }
      if (s.commissionModel === "shortlist") {
        shortlistModelEarned += s.commissionAmount;
        shortlistModelCount += 1;
      } else {
        closureModelEarned += s.commissionAmount;
        closureModelCount += 1;
      }
    } else if (s.earningEligibility === "potential") {
      potentialCommission += s.commissionAmount;
      if (s.commissionModel === "shortlist") {
        shortlistModelPotential += s.commissionAmount;
      } else {
        closureModelPotential += s.commissionAmount;
      }
      if (s.stage === "joined" && !s.oneMonthCompleted) {
        retentionUnlockingAmount += s.commissionAmount;
        retentionUnlockingCount += 1;
      }
    }
  });

  const earningsRecords = buildCommissionRecords(liveCandidates);
  const earningsSummary = computeEarningsSummary(
    earningsRecords,
    BASE_PAYOUT_RECORDS,
  );
  const [shortlistSummary, closureSummary] = earningsSummary.models;
  const retentionRecords = earningsRecords.filter(
    (r) =>
      r.earningStatus === "potential" &&
      r.commissionModel === "closure" &&
      Boolean(r.joiningDateIso) &&
      !r.oneMonthVerified,
  );
  const earningsRetentionAmount = retentionRecords.reduce(
    (sum, r) => sum + r.commissionAmount,
    0,
  );
  const earningsRetentionCount = retentionRecords.length;
  const nextScheduledPayout = earningsSummary.nextScheduledPayout;
  const latestPaidPayoutRecord = BASE_PAYOUT_RECORDS.find(
    (p) => p.status === "paid",
  );

  const ledgerSubmissions: SubmissionRecord[] = earningsRecords
    .filter((r) => r.earningStatus === "earned")
    .map((r) => {
      const stage =
        r.commissionModel === "closure" ? "joined" : "shortlisted";
      const trackStatus =
        r.commissionModel === "closure" ? "joined" : "employer-review";
      const payoutStatus =
        r.paymentStatus === "paid" ? "paid" : "payment-pending";
      return {
        id: r.submissionId,
        candidateId: r.candidateId,
        personId: r.personId,
        candidateName: r.candidateName,
        initials: r.initials,
        jobId: r.jobId,
        roleTitle: r.roleTitle,
        company: r.employer,
        domain: r.domain,
        stage,
        trackStatus,
        stageContext: r.statusExplanation,
        lastUpdatedLabel: r.updatedRelativeLabel,
        lastUpdatedMinutesAgo: parseRelativeMinutesFromLabel(r.updatedRelativeLabel),
        submittedLabel: r.submittedDateLabel,
        commissionModel: r.commissionModel,
        commissionAmount: r.commissionAmount,
        commissionFormatted: formatInr(r.commissionAmount),
        earningEligibility: "earned",
        payoutStatus,
        paidDate: r.paidDateLabel,
        expectedPayoutDate: nextScheduledPayout?.scheduledDateLabel,
        earningConditionNote: r.statusExplanation,
      };
    });

  const totalSubmissionsCount = submissions.length;
  const earnedSorted = submissions
    .filter((s) => s.earningEligibility === "earned")
    .sort((a, b) => a.lastUpdatedMinutesAgo - b.lastUpdatedMinutesAgo);
  const latestCommission = earnedSorted[0];
  const latestPaidSubmission = earnedSorted.find(
    (s) => s.payoutStatus === "paid",
  );
  // Submissions reviewed by SuperHire (excluding initial vetting queue)
  const reviewedSubmissions = submissions.filter((s) => s.stage !== "submitted");
  const reviewedSubmissionsCount = reviewedSubmissions.length;

  const employerShortlistedCount =
    pipelineCounts.shortlisted +
    pipelineCounts.interview +
    pipelineCounts.offer +
    pipelineCounts.joined;
  const shortlistRate =
    reviewedSubmissionsCount > 0
      ? Math.round((employerShortlistedCount / reviewedSubmissionsCount) * 100)
      : 0;

  const inHiringProcessCount =
    pipelineCounts.shortlisted + pipelineCounts.interview + pipelineCounts.offer;

  const recentProgress = [...submissions]
    .sort((a, b) => a.lastUpdatedMinutesAgo - b.lastUpdatedMinutesAgo)
    .slice(0, 5);

  const roleMap = new Map<number, ActiveRoleSummary>();
  submissions.forEach((s) => {
    const existing = roleMap.get(s.jobId);
    const breakdown = existing?.stageBreakdown ?? {
      submitted: 0,
      superhireReview: 0,
      approved: 0,
      shortlisted: 0,
      interview: 0,
      offer: 0,
      joined: 0,
      "on-hold": 0,
      unsuccessful: 0,
    };
    if (s.trackStatus === "superhire-review") {
      breakdown.superhireReview = (breakdown.superhireReview ?? 0) + 1;
    } else if (s.stage === "submitted") {
      breakdown.submitted += 1;
    } else if (s.stage === "profile-approved" || s.stage === "shortlisted") {
      breakdown.approved += 1;
    }
    if (s.stage === "interview") breakdown.interview += 1;
    if (s.stage === "offer") breakdown.offer += 1;
    if (s.stage === "joined") breakdown.joined += 1;
    if (s.stage === "on-hold") breakdown["on-hold"] = (breakdown["on-hold"] ?? 0) + 1;
    if (s.stage === "unsuccessful") breakdown.unsuccessful = (breakdown.unsuccessful ?? 0) + 1;

    const parts: string[] = [];
    if (breakdown.joined > 0) parts.push(`${breakdown.joined} Joined`);
    if (breakdown.offer > 0) parts.push(`${breakdown.offer} Offer`);
    if (breakdown.interview > 0) parts.push(`${breakdown.interview} Interview`);
    if (breakdown.approved > 0) parts.push(`${breakdown.approved} Employer review`);
    if ((breakdown.superhireReview ?? 0) > 0) {
      parts.push(`${breakdown.superhireReview} SuperHire review`);
    }
    if (breakdown.submitted > 0 && parts.length < 2) {
      parts.push(`${breakdown.submitted} Submitted`);
    }
    if ((breakdown["on-hold"] ?? 0) > 0) {
      parts.push(`${breakdown["on-hold"]} On hold`);
    }
    if ((breakdown.unsuccessful ?? 0) > 0) {
      parts.push(`${breakdown.unsuccessful} Rejected`);
    }

    roleMap.set(s.jobId, {
      jobId: s.jobId,
      roleTitle: s.roleTitle,
      company: s.company,
      domain: s.domain,
      commissionModel: s.commissionModel,
      commissionAmount: s.commissionAmount,
      commissionFormatted: s.commissionFormatted,
      totalSubmitted: (existing?.totalSubmitted ?? 0) + 1,
      progressSummary: parts.join(" · ") || "1 Submitted",
      stageBreakdown: breakdown,
      lastActivityLabel: existing ? existing.lastActivityLabel : s.lastUpdatedLabel,
    });
  });

  const activeRoles: ActiveRoleSummary[] = (claimedJobs
    ? claimedJobs.map((job) => {
        const existing = roleMap.get(job.id);
        if (existing) return existing;
        const model: CommissionModel = job.earningModel ?? "shortlist";
        const amt =
          parseInt(job.commission.replace(/[^\d]/g, ""), 10) ||
          (model === "closure" ? 50000 : 2000);
        return {
          jobId: job.id,
          roleTitle: job.role,
          company: job.company,
          domain: job.domain,
          commissionModel: model,
          commissionAmount: amt,
          commissionFormatted: job.commission,
          totalSubmitted: 0,
          progressSummary: "No submissions yet",
          stageBreakdown: { submitted: 0, approved: 0, shortlisted: 0, interview: 0, offer: 0, joined: 0 },
          lastActivityLabel: "Claimed",
        };
      })
    : Array.from(roleMap.values())
  ).sort((a, b) => b.totalSubmitted - a.totalSubmitted);
  const actionsRequired = BASE_ACTIONS_REQUIRED.filter(
    (a) => !dismissedActionIds.includes(a.id)
  );

  return {
    recruiterName: "Aisha",
    submissions,
    uniqueCandidateCount: uniquePeople.size,
    totalSubmissionsCount,
    reviewedSubmissionsCount,
    shortlistRate,
    employerShortlistedCount,
    inHiringProcessCount,
    pipelineCounts,
    onHoldCount,
    unsuccessfulCount,
    earnings: {
      totalEarned: earningsSummary.lifetimeEarned,
      paymentPending: earningsSummary.paymentPending,
      paid: earningsSummary.lifetimePaid,
      potentialCommission: earningsSummary.potentialTotal,
      shortlistModelEarned: shortlistSummary.earnedAmount,
      shortlistModelCount: shortlistSummary.earnedCount,
      closureModelEarned: closureSummary.earnedAmount,
      closureModelCount: closureSummary.earnedCount,
      shortlistModelPotential: shortlistSummary.potentialAmount,
      closureModelPotential: closureSummary.potentialAmount,
      retentionUnlockingAmount: earningsRetentionAmount,
      retentionUnlockingCount: earningsRetentionCount,
      pendingCount: earningsSummary.pendingSubmissionsCount,
      nextPayoutDate: nextScheduledPayout?.scheduledDateLabel ?? "28 Nov 2026",
      nextPayoutAmount:
        nextScheduledPayout?.amount ?? earningsSummary.paymentPending,
      nextPayoutId: nextScheduledPayout?.id,
      latestPayout: latestPaidPayoutRecord
        ? {
            id: latestPaidPayoutRecord.id,
            amount: latestPaidPayoutRecord.amount,
            paidDateLabel:
              latestPaidPayoutRecord.paidDateLabel ??
              latestPaidPayoutRecord.scheduledDateLabel ??
              "",
            itemsCount: latestPaidPayoutRecord.includedCommissionIds.length,
          }
        : undefined,
      latestCommission,
      latestPaidSubmission,
      ledgerSubmissions,
    },
    recentProgress,
    activeRoles,
    actionsRequired,
  };
}
