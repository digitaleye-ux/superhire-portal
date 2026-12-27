import type { JobDetailCompany } from "@/components/recruiter/JobDetail";
import { formatLocations, formatPackage, locationsTitle } from "@/lib/format";
import { DUMMY_CANDIDATE_ITEMS, type CandidateItem } from "@/proto/candidate-cards/data";
import { buildDetail } from "@/proto/candidate-panel/data";
import {
  buildSeedEmployerAccounts,
  buildSeedEscalations,
  INTERNAL_SEED_AUDIT_LOG,
  INTERNAL_SEED_NOTIFICATIONS,
  INTERNAL_SEED_RECRUITERS,
  INTERNAL_SEED_TEAM,
} from "./internalSeedData";
import type {
  BadgeKind,
  EarningModel,
  EmployerJobStatus,
  EmployerMember,
  EmployerTeam,
  MarketplaceCandidate,
  MarketplaceJob,
  MarketplaceState,
} from "./marketplace.types";

export function logoUrl(domain: string): string {
  return `https://www.google.com/s2/favicons?domain=${domain}&sz=64`;
}

export function formatInr(amount: number): string {
  if (amount === 0) return "₹0";
  const sign = amount < 0 ? "-" : "";
  return `${sign}₹${Math.abs(Math.round(amount)).toLocaleString("en-IN")}`;
}

export function parseCommissionAmount(comm: string): number {
  const clean = comm.replace(/[^\d]/g, "");
  return clean ? parseInt(clean, 10) : 0;
}

interface RawSeedJob {
  id: number;
  company: string;
  domain: string;
  role: string;
  pkg: { min: number; max: number };
  experience: string;
  locations: string[];
  mode: string;
  jobType: string;
  commission: string;
  earningModel: EarningModel;
  badge?: BadgeKind;
  openings?: number;
  filledCount?: number;
  sourcingRecruitersCount?: number;
  teamId?: string;
  reviewerIds?: string[];
  mustHaves?: string[];
}

const RAW_SEED_JOBS: RawSeedJob[] = [
  {
    id: 1,
    company: "Google",
    domain: "google.com",
    role: "Senior Frontend Engineer",
    pkg: { min: 3200000, max: 4800000 },
    experience: "5–8 yrs",
    locations: ["Bengaluru"],
    mode: "On-site",
    jobType: "Full-time",
    commission: "₹6,500",
    earningModel: "shortlist",
    openings: 3,
    filledCount: 0,
    sourcingRecruitersCount: 14,
    teamId: "team-frontend",
    reviewerIds: ["emp-rev-ananya"],
    mustHaves: [
      "5+ years of frontend engineering experience",
      "Production experience with React and TypeScript",
      "Notice period of 30 days or less",
      "Able to work on-site in Bengaluru",
    ],
  },
  {
    id: 101,
    company: "Google",
    domain: "google.com",
    role: "Staff Cloud Infrastructure Engineer",
    pkg: { min: 5800000, max: 8200000 },
    experience: "8+ yrs",
    locations: ["Bengaluru", "Hyderabad"],
    mode: "Hybrid",
    jobType: "Full-time",
    commission: "₹85,000",
    earningModel: "closure",
    badge: "priority",
    openings: 2,
    filledCount: 1,
    sourcingRecruitersCount: 19,
    teamId: "team-cloud",
    reviewerIds: ["emp-rev-rohan"],
    mustHaves: [
      "8+ years designing distributed cloud infrastructure at scale",
      "Deep production expertise in Kubernetes, Go, or C++",
      "Experience leading cross-region reliability & multi-cloud migrations",
    ],
  },
  {
    id: 102,
    company: "Google",
    domain: "google.com",
    role: "Senior Product Manager, Workspace AI",
    pkg: { min: 4500000, max: 6500000 },
    experience: "6–9 yrs",
    locations: ["Bengaluru"],
    mode: "Hybrid",
    jobType: "Full-time",
    commission: "₹75,000",
    earningModel: "closure",
    badge: "closed",
    openings: 1,
    filledCount: 1,
    sourcingRecruitersCount: 11,
    teamId: "team-workspace-ai",
    reviewerIds: ["emp-rev-kabir"],
    mustHaves: [
      "6+ years of B2B SaaS or AI product management experience",
      "Shipped LLM-powered collaboration workflows to enterprise users",
      "Strong technical fluency with evaluation metrics and latency budgets",
    ],
  },
  {
    id: 103,
    company: "Google",
    domain: "google.com",
    role: "Android Systems Engineer",
    pkg: { min: 2800000, max: 4200000 },
    experience: "4–7 yrs",
    locations: ["Bengaluru"],
    mode: "On-site",
    jobType: "Full-time",
    commission: "₹2,500",
    earningModel: "shortlist",
    badge: "paused",
    openings: 2,
    filledCount: 0,
    sourcingRecruitersCount: 7,
    teamId: "team-mobile",
    reviewerIds: [],
    mustHaves: [
      "4+ years with Kotlin, Android SDK, and AOSP internals",
      "Hands-on profiling of memory, battery, and cold-start latency",
    ],
  },
  {
    id: 104,
    company: "Google",
    domain: "google.com",
    role: "Staff ML Engineer, Gemini Inference",
    pkg: { min: 6200000, max: 9000000 },
    experience: "7+ yrs",
    locations: ["Bengaluru", "Hyderabad"],
    mode: "Hybrid",
    jobType: "Full-time",
    commission: "₹95,000",
    earningModel: "closure",
    badge: "priority",
    openings: 4,
    filledCount: 1,
    sourcingRecruitersCount: 24,
    teamId: "team-gemini-core",
    reviewerIds: ["emp-rev-priya"],
    mustHaves: [
      "7+ years building large-scale ML inference or distributed training systems",
      "Deep expertise in CUDA, JAX/PyTorch, and low-latency model serving",
      "Experience optimizing throughput and memory efficiency for LLMs",
    ],
  },
  {
    id: 105,
    company: "Google",
    domain: "google.com",
    role: "Senior Distributed Systems Engineer, Google Pay",
    pkg: { min: 3800000, max: 5600000 },
    experience: "5–8 yrs",
    locations: ["Bengaluru"],
    mode: "Hybrid",
    jobType: "Full-time",
    commission: "₹2,500",
    earningModel: "shortlist",
    openings: 5,
    filledCount: 1,
    sourcingRecruitersCount: 21,
    teamId: "team-payments-pay",
    reviewerIds: ["emp-rev-nikhil"],
    mustHaves: [
      "5+ years in high-throughput distributed backend systems (Go, Java, or C++)",
      "Experience with real-time payments, idempotency, and fault-tolerant ledgers",
      "Notice period of 30 days or less",
    ],
  },
  {
    id: 106,
    company: "Google",
    domain: "google.com",
    role: "Principal Search Ranking Architect",
    pkg: { min: 7000000, max: 9800000 },
    experience: "10+ yrs",
    locations: ["Bengaluru"],
    mode: "On-site",
    jobType: "Full-time",
    commission: "₹1,10,000",
    earningModel: "closure",
    openings: 2,
    filledCount: 1,
    sourcingRecruitersCount: 16,
    teamId: "team-search-ads",
    reviewerIds: ["emp-rev-sneha"],
    mustHaves: [
      "10+ years in large-scale information retrieval, ranking, or ads systems",
      "Proven track record leading multi-team architecture across search pipelines",
    ],
  },
  {
    id: 107,
    company: "Google",
    domain: "google.com",
    role: "Senior Security & Privacy Engineer",
    pkg: { min: 4000000, max: 5800000 },
    experience: "5–9 yrs",
    locations: ["Bengaluru", "Remote"],
    mode: "Hybrid",
    jobType: "Full-time",
    commission: "₹65,000",
    earningModel: "closure",
    badge: "paused",
    openings: 3,
    filledCount: 0,
    sourcingRecruitersCount: 12,
    teamId: "team-cloud",
    reviewerIds: ["emp-rev-rohan"],
    mustHaves: [
      "5+ years in cloud security, zero-trust architecture, or cryptography",
      "Hands-on experience with IAM, container security, and threat modeling",
    ],
  },
  {
    id: 108,
    company: "Google",
    domain: "google.com",
    role: "Staff Data Platform Engineer, Ads",
    pkg: { min: 4600000, max: 6400000 },
    experience: "6–10 yrs",
    locations: ["Hyderabad", "Bengaluru"],
    mode: "Hybrid",
    jobType: "Full-time",
    commission: "₹2,500",
    earningModel: "shortlist",
    openings: 3,
    filledCount: 0,
    sourcingRecruitersCount: 15,
    teamId: "team-search-ads",
    reviewerIds: ["emp-rev-sneha"],
    mustHaves: [
      "6+ years designing petabyte-scale streaming & batch data pipelines",
      "Deep proficiency with Apache Beam, Spark, Flink, or BigQuery",
    ],
  },
  {
    id: 109,
    company: "Google",
    domain: "google.com",
    role: "Senior UX Engineer, Workspace AI",
    pkg: { min: 3400000, max: 4800000 },
    experience: "4–7 yrs",
    locations: ["Bengaluru"],
    mode: "Hybrid",
    jobType: "Full-time",
    commission: "₹6,500",
    earningModel: "shortlist",
    badge: "paused",
    openings: 2,
    filledCount: 0,
    sourcingRecruitersCount: 13,
    teamId: "team-workspace-ai",
    reviewerIds: ["emp-rev-kabir"],
    mustHaves: [
      "4+ years bridging design systems and interactive TypeScript/React prototypes",
      "Experience crafting streaming AI interfaces and rich text editors",
    ],
  },
  {
    id: 110,
    company: "Google",
    domain: "google.com",
    role: "Lead Site Reliability Engineer, Payments",
    pkg: { min: 4800000, max: 6800000 },
    experience: "7+ yrs",
    locations: ["Bengaluru", "Mumbai"],
    mode: "On-site",
    jobType: "Full-time",
    commission: "₹80,000",
    earningModel: "closure",
    badge: "priority",
    openings: 2,
    filledCount: 1,
    sourcingRecruitersCount: 18,
    teamId: "team-payments-pay",
    reviewerIds: ["emp-rev-nikhil"],
    mustHaves: [
      "7+ years leading SRE for tier-1 financial or payments infrastructure",
      "Expertise in multi-region failover, observability, and chaos engineering",
    ],
  },
  { id: 2, company: "Razorpay", domain: "razorpay.com", role: "Senior Backend Engineer, Payments Platform", pkg: { min: 2800000, max: 4200000 }, experience: "5–8 yrs", locations: ["Bengaluru", "Hyderabad", "Pune", "Remote"], mode: "Hybrid", jobType: "Full-time", commission: "₹2,000", earningModel: "shortlist" },
  { id: 3, company: "Stripe", domain: "stripe.com", role: "Staff Software Engineer, Payments Reliability & Developer Experience Platform", pkg: { min: 6000000, max: 8000000 }, experience: "9+ yrs", locations: ["Remote"], mode: "Remote", jobType: "Full-time", commission: "₹90,000", earningModel: "closure", badge: "priority" },
  { id: 4, company: "Atlassian", domain: "atlassian.com", role: "Product Designer, Design Systems & Core Workflows", pkg: { min: 2400000, max: 3600000 }, experience: "3–5 yrs", locations: ["Remote"], mode: "Remote", jobType: "Contract", commission: "₹39,000", earningModel: "closure" },
  { id: 5, company: "Swiggy", domain: "swiggy.com", role: "Engineering Manager, Consumer Growth", pkg: { min: 5500000, max: 7500000 }, experience: "9+ yrs", locations: ["Bengaluru"], mode: "On-site", jobType: "Full-time", commission: "₹2,500", earningModel: "shortlist", badge: "just-in" },
  { id: 6, company: "Zerodha", domain: "zerodha.com", role: "DevOps Engineer", pkg: { min: 2000000, max: 2800000 }, experience: "3–5 yrs", locations: ["Bengaluru", "Remote"], mode: "Hybrid", jobType: "Full-time", commission: "₹2,000", earningModel: "shortlist" },
  { id: 7, company: "Notion", domain: "notion.so", role: "Data Analyst, Core Product", pkg: { min: 1400000, max: 2000000 }, experience: "1–2 yrs", locations: ["Hyderabad"], mode: "On-site", jobType: "Full-time", commission: "₹1,800", earningModel: "shortlist" },
  { id: 8, company: "Figma", domain: "figma.com", role: "Design Systems Engineer", pkg: { min: 3500000, max: 5000000 }, experience: "6–8 yrs", locations: ["Remote"], mode: "Remote", jobType: "Full-time", commission: "₹55,000", earningModel: "closure" },
  { id: 9, company: "Linear", domain: "linear.app", role: "Senior Full-Stack Product Engineer", pkg: { min: 2600000, max: 3800000 }, experience: "3–5 yrs", locations: ["Remote", "Bengaluru"], mode: "Hybrid", jobType: "Full-time", commission: "₹42,000", earningModel: "closure" },
  { id: 10, company: "Freshworks", domain: "freshworks.com", role: "QA Automation Engineer", pkg: { min: 1200000, max: 1800000 }, experience: "1–2 yrs", locations: ["Chennai"], mode: "On-site", jobType: "Full-time", commission: "₹1,500", earningModel: "shortlist" },
  { id: 11, company: "Postman", domain: "postman.com", role: "Developer Advocate", pkg: { min: 2200000, max: 3000000 }, experience: "3–5 yrs", locations: ["Bengaluru", "Remote"], mode: "Hybrid", jobType: "Full-time", commission: "₹2,000", earningModel: "shortlist" },
  { id: 12, company: "Cred", domain: "cred.club", role: "iOS Engineer", pkg: { min: 3000000, max: 4500000 }, experience: "5–8 yrs", locations: ["Bengaluru"], mode: "On-site", jobType: "Full-time", commission: "₹50,000", earningModel: "closure", badge: "priority" },
  { id: 13, company: "Meesho", domain: "meesho.com", role: "Machine Learning Engineer, Recommendations", pkg: { min: 2800000, max: 4200000 }, experience: "4–7 yrs", locations: ["Bengaluru", "Remote"], mode: "Hybrid", jobType: "Full-time", commission: "₹2,000", earningModel: "shortlist", badge: "just-in" },
  { id: 14, company: "Groww", domain: "groww.in", role: "Backend Engineer", pkg: { min: 2400000, max: 3400000 }, experience: "3–5 yrs", locations: ["Bengaluru"], mode: "On-site", jobType: "Full-time", commission: "₹2,000", earningModel: "shortlist" },
  { id: 15, company: "Zomato", domain: "zomato.com", role: "Product Manager", pkg: { min: 4000000, max: 6000000 }, experience: "6–8 yrs", locations: ["Gurugram"], mode: "On-site", jobType: "Full-time", commission: "₹65,000", earningModel: "closure" },
  { id: 16, company: "PhonePe", domain: "phonepe.com", role: "Site Reliability Engineer", pkg: { min: 3200000, max: 4600000 }, experience: "5–8 yrs", locations: ["Bengaluru", "Pune"], mode: "Hybrid", jobType: "Full-time", commission: "₹2,000", earningModel: "shortlist", badge: "paused" },
  { id: 17, company: "Urban Company", domain: "urbancompany.com", role: "Frontend Engineer", pkg: { min: 1600000, max: 2400000 }, experience: "1–2 yrs", locations: ["Remote"], mode: "Remote", jobType: "Contract", commission: "₹1,800", earningModel: "shortlist" },
  { id: 18, company: "BrowserStack", domain: "browserstack.com", role: "Technical Writer", pkg: { min: 1200000, max: 1600000 }, experience: "1–2 yrs", locations: ["Remote"], mode: "Remote", jobType: "Part-time", commission: "₹1,500", earningModel: "shortlist", badge: "closed" },
  { id: 19, company: "Zepto", domain: "zeptonow.com", role: "Senior Backend Engineer, Quick Commerce", pkg: { min: 3000000, max: 4400000 }, experience: "4–7 yrs", locations: ["Bengaluru", "Mumbai"], mode: "On-site", jobType: "Full-time", commission: "₹2,500", earningModel: "shortlist" },
  { id: 20, company: "Flipkart", domain: "flipkart.com", role: "Staff Data Engineer, Supply Chain", pkg: { min: 4500000, max: 6200000 }, experience: "7–10 yrs", locations: ["Bengaluru"], mode: "Hybrid", jobType: "Full-time", commission: "₹60,000", earningModel: "closure", badge: "priority" },
  { id: 21, company: "Nykaa", domain: "nykaa.com", role: "Lead Product Designer, Beauty Commerce", pkg: { min: 3200000, max: 4500000 }, experience: "5–8 yrs", locations: ["Mumbai", "Gurugram"], mode: "Hybrid", jobType: "Full-time", commission: "₹45,000", earningModel: "closure" },
  { id: 22, company: "Urban Company", domain: "urbancompany.com", role: "Android Engineer, Partner App", pkg: { min: 2400000, max: 3600000 }, experience: "3–6 yrs", locations: ["Gurugram"], mode: "On-site", jobType: "Full-time", commission: "₹2,000", earningModel: "shortlist" },
  { id: 23, company: "ShareChat", domain: "sharechat.com", role: "Applied ML Scientist, Feed Ranking", pkg: { min: 3800000, max: 5400000 }, experience: "4–8 yrs", locations: ["Bengaluru", "Remote"], mode: "Hybrid", jobType: "Full-time", commission: "₹55,000", earningModel: "closure" },
  { id: 24, company: "Groww", domain: "groww.in", role: "Platform Security Engineer", pkg: { min: 2600000, max: 3800000 }, experience: "3–6 yrs", locations: ["Bengaluru"], mode: "On-site", jobType: "Full-time", commission: "₹2,000", earningModel: "shortlist" },
  { id: 25, company: "Acko", domain: "acko.com", role: "Principal Frontend Architect", pkg: { min: 4800000, max: 6500000 }, experience: "8+ yrs", locations: ["Bengaluru"], mode: "Hybrid", jobType: "Full-time", commission: "₹70,000", earningModel: "closure" },
  { id: 26, company: "Darwinbox", domain: "darwinbox.com", role: "Senior Full-Stack Engineer", pkg: { min: 2200000, max: 3200000 }, experience: "3–5 yrs", locations: ["Hyderabad", "Remote"], mode: "Hybrid", jobType: "Full-time", commission: "₹2,000", earningModel: "shortlist", badge: "just-in" },
  { id: 27, company: "ClearTax", domain: "cleartax.in", role: "Lead DevOps & Cloud Infrastructure Engineer", pkg: { min: 3000000, max: 4200000 }, experience: "5–8 yrs", locations: ["Bengaluru"], mode: "Hybrid", jobType: "Full-time", commission: "₹40,000", earningModel: "closure" },
];

export function defaultSkillsForRole(role: string): string[] {
  const r = role.toLowerCase();
  if (r.includes("frontend") || r.includes("full-stack") || r.includes("design systems engineer")) {
    return ["React", "TypeScript", "JavaScript", "Frontend Architecture", "Performance Optimization", "Web Accessibility (a11y)", "State Management", "REST / GraphQL", "Design Systems", "Testing & CI/CD"];
  }
  if (r.includes("backend") || r.includes("platform")) {
    return ["Node.js / Go / Java", "Distributed Systems", "PostgreSQL", "Kafka / Event Streaming", "Microservices Architecture", "REST & gRPC APIs", "High Concurrency", "Redis / Caching", "System Design", "Docker & Kubernetes"];
  }
  if (r.includes("cloud") || r.includes("infrastructure") || r.includes("devops") || r.includes("reliability") || r.includes("sre")) {
    return ["Kubernetes", "Go / C++", "Terraform / IaC", "GCP / Multi-Cloud", "Distributed Systems", "Site Reliability (SRE)", "Prometheus & Grafana", "Networking & Security", "Incident Management"];
  }
  if (r.includes("designer") || r.includes("design")) {
    return ["Figma", "Design Systems", "User Research", "Interaction Design", "Rapid Prototyping", "Visual Design", "Wireframing", "Usability Testing"];
  }
  if (r.includes("product manager") || r.includes("pm")) {
    return ["Product Strategy", "LLM / AI Workflows", "Roadmap Planning", "Data Analytics & SQL", "User Research", "A/B Testing", "Cross-Functional Leadership", "Stakeholder Management"];
  }
  if (r.includes("ios") || r.includes("android") || r.includes("mobile")) {
    return ["Kotlin / Swift", "Android SDK / AOSP", "Mobile Architecture", "Performance Profiling", "Coroutines & Concurrency", "Unit & UI Testing"];
  }
  if (r.includes("machine learning") || r.includes("data") || r.includes("ai")) {
    return ["Python", "Machine Learning", "SQL", "Feature Engineering", "Data Modeling", "Apache Spark", "Statistical Analysis"];
  }
  return ["Technical Communication", "System Design", "Problem Solving", "Agile / Scrum", "Code Quality & Testing"];
}

export const GOOGLE_COMPANY_PROFILE: JobDetailCompany = {
  openJobs: "1,200+",
  domain: "Technology, Internet, AI",
  businessModel: "B2C & B2B",
  employees: "150,000+",
  valuation: "~$2.1T USD",
  established: "1998",
  headquarters: "Mountain View, CA",
  website: "google.com",
  about:
    "Google's mission is to organize the world's information and make it universally accessible and useful. We build products used by billions across Search, Maps, Cloud, Android, Workspace, and Gemini AI.",
  culture: [
    "User-first thinking with high agency and curiosity",
    "Open, collaborative culture focused on solving hard scale problems",
    "Strong psychological safety and peer mentorship",
    "High standard for technical craftsmanship and reliability",
  ],
  perks: [
    "Industry-leading compensation and GSUs equity",
    "Comprehensive health & parental benefits",
    "Gourmet meals, barista bars, and micro-kitchens",
    "Generous learning, conference, and wellness budgets",
  ],
};

function companyProfileFor(job: RawSeedJob): JobDetailCompany {
  if (job.company === "Google") return GOOGLE_COMPANY_PROFILE;
  return {
    openJobs: "850+",
    domain: "Technology, SaaS, Internet",
    businessModel: "B2B & B2C",
    employees: "2,500+",
    valuation: "~$4.5B USD",
    established: "2015",
    headquarters:
      job.company === "Atlassian"
        ? "Sydney, Australia"
        : job.company === "Stripe" || job.company === "Figma" || job.company === "Notion"
          ? "San Francisco, CA"
          : "Bengaluru, India",
    website: job.domain,
    about: `${job.company} builds products used by millions of people, with a high-ownership engineering culture and a focus on solving complex problems at scale.`,
    culture: [
      "Data-driven, customer-obsessed decision making",
      "High autonomy with extreme ownership",
      "Fast feedback loops and high speed of iteration",
      "Collaborative, respectful cross-functional teams",
    ],
    perks: [
      "Competitive compensation + equity grants",
      "Comprehensive health & parental insurance",
      "Flexible hybrid work policy",
      "Annual learning, conference & wellness stipend",
    ],
  };
}

function buildSeedJobs(): {
  jobs: MarketplaceJob[];
  companyProfiles: Record<string, JobDetailCompany>;
} {
  const companyProfiles: Record<string, JobDetailCompany> = {
    Google: GOOGLE_COMPANY_PROFILE,
  };

  const jobs: MarketplaceJob[] = RAW_SEED_JOBS.map((raw) => {
    if (!companyProfiles[raw.company]) {
      companyProfiles[raw.company] = companyProfileFor(raw);
    }
    const status: EmployerJobStatus =
      raw.badge === "paused" ? "paused" : raw.badge === "closed" ? "closed" : "active";
    const skills = defaultSkillsForRole(raw.role);
    const mustHaves =
      raw.mustHaves ?? [
        `${raw.experience} of experience in a similar role`,
        `Production experience with ${skills.slice(0, 2).join(" and ")}`,
        `Able to work ${raw.mode.toLowerCase()} in ${formatLocations(raw.locations)}`,
        "Notice period of 30 days or less",
      ];

    const isGoogleFrontend = raw.id === 1;

    return {
      id: raw.id,
      company: raw.company,
      domain: raw.domain,
      companyLogoUrl: logoUrl(raw.domain),
      role: raw.role,
      pkg: raw.pkg,
      packageLabel: formatPackage(raw.pkg),
      commission: raw.commission,
      commissionAmount: parseCommissionAmount(raw.commission),
      earningModel: raw.earningModel,
      badge: raw.badge,
      status,
      jobType: raw.jobType,
      mode: raw.mode,
      locations: raw.locations,
      location: formatLocations(raw.locations),
      locationFull: locationsTitle(raw.locations),
      experience: raw.experience,
      noticePeriod: "Immediate – 30 days",
      openings: raw.openings ?? 2,
      filledCount: raw.filledCount ?? 0,
      sourcingRecruitersCount: raw.sourcingRecruitersCount ?? 8,
      teamId: raw.teamId,
      reviewerIds: raw.reviewerIds ?? [],
      createdByMemberId: raw.company === "Google" ? "emp-sa-arvind" : undefined,
      skills,
      aboutRole: isGoogleFrontend
        ? "We're looking for a Senior Frontend Engineer to help build reliable, high-performance products used by millions of people. You'll work closely with engineering, product, and design teams to turn complex problems into intuitive experiences."
        : `We're looking for a ${raw.role} at ${raw.company} to design, build, and scale core systems. You'll partner with engineering, product, and design to ship reliable, high-impact features used by thousands of customers daily.`,
      responsibilities: isGoogleFrontend
        ? [
            "Lead the development of scalable frontend applications.",
            "Build and maintain reusable UI components and architecture.",
            "Collaborate with product and design teams to deliver new features.",
            "Improve application performance, accessibility, and code quality.",
            "Mentor engineers and contribute to technical decisions.",
          ]
        : [
            `Own and ship core features for the ${raw.role.toLowerCase()} roadmap end to end.`,
            "Collaborate across product, design, and infrastructure teams to scope and sequence work.",
            "Raise the bar on software reliability, testing, documentation, and operational excellence.",
            "Mentor team members and contribute to technical architectural choices.",
          ],
      mustHaves,
      requirements: isGoogleFrontend
        ? [
            "5+ years of experience in frontend development.",
            "Strong proficiency in React, JavaScript, and TypeScript.",
            "Experience building and maintaining production-grade web applications.",
            "Understanding of frontend architecture, testing, and performance optimization.",
            "Strong problem-solving and collaboration skills.",
          ]
        : [
            `${raw.experience} of relevant industry experience.`,
            "Demonstrated proficiency in modern engineering principles and core technologies.",
            "Track record of designing, delivering, and maintaining production systems.",
            "Strong problem-solving, analytical, and cross-functional communication skills.",
          ],
      niceToHave: isGoogleFrontend
        ? [
            "Experience with Node.js.",
            "Familiarity with cloud platforms and CI/CD.",
            "Experience working on large-scale consumer products.",
          ]
        : [
            "Experience working in high-growth B2B SaaS or consumer-scale environments.",
            "Familiarity with distributed systems, modern cloud infrastructure, and CI/CD pipelines.",
          ],
      compensationAndBenefits: [
        `Competitive compensation: ${formatPackage(raw.pkg)}.`,
        raw.earningModel === "closure"
          ? `Closure fee: ${raw.commission} payable after 30-day candidate retention.`
          : `Shortlist fee: ${raw.commission} payable upon employer shortlist.`,
        "Comprehensive health, dental, and life insurance for candidate and family.",
      ],
      companyInfo: companyProfiles[raw.company],
      createdAtIso: "2026-11-10",
      updatedAtIso: "2026-11-24",
    };
  });

  return { jobs, companyProfiles };
}

const GOOGLE_EXTRA_CANDIDATE_ITEMS: CandidateItem[] = [
  {
    id: 1001,
    name: "Aarav Nair",
    initials: "AN",
    company: "Google",
    domain: "google.com",
    role: "Staff Cloud Infrastructure Engineer",
    experience: "9 yrs",
    noticePeriod: "30 days",
    location: "Bengaluru",
    currentCtc: "₹54 LPA",
    expectedCtc: "₹74 LPA",
    status: "employer-review",
    stageName: "Employer Review",
    stageSubtext: "Vetted by SuperHire · Awaiting Google review",
    stageDuration: "Vetted 3h ago",
    commission: "₹85,000",
    commissionLabel: "closure payout on joining + 1 mo",
    earningModel: "closure",
    submitted: "Submitted 1 day ago",
    matchScore: "97% fit",
    topSkills: ["Kubernetes", "Go", "GCP", "Distributed Systems"],
    github: "https://github.com/aaravnair",
  },
  {
    id: 1002,
    name: "Tanya Kapoor",
    initials: "TK",
    company: "Google",
    domain: "google.com",
    role: "Senior Frontend Engineer",
    experience: "6 yrs",
    noticePeriod: "15 days",
    location: "Bengaluru",
    currentCtc: "₹30 LPA",
    expectedCtc: "₹42 LPA",
    status: "employer-review",
    stageName: "Employer Review",
    stageSubtext: "Vetted by SuperHire · Awaiting Google review",
    stageDuration: "Vetted 5h ago",
    commission: "₹6,500",
    commissionLabel: "per shortlist",
    earningModel: "shortlist",
    submitted: "Submitted 1 day ago",
    matchScore: "95% fit",
    topSkills: ["React", "TypeScript", "Design Systems", "Web Vitals"],
    github: "https://github.com/tanyakapoor",
  },
  {
    id: 1003,
    name: "Ishita Chatterjee",
    initials: "IC",
    company: "Google",
    domain: "google.com",
    role: "Senior Product Manager, Workspace AI",
    experience: "7 yrs",
    noticePeriod: "30 days",
    location: "Bengaluru",
    currentCtc: "₹42 LPA",
    expectedCtc: "₹56 LPA",
    status: "shortlisted",
    stageName: "Shortlisted",
    stageSubtext: "Shortlisted by Workspace AI hiring lead",
    stageDuration: "Shortlisted 1d ago",
    commission: "₹75,000",
    commissionLabel: "closure payout on joining + 1 mo",
    earningModel: "closure",
    submitted: "Submitted 5 days ago",
    matchScore: "94% fit",
    topSkills: ["Product Strategy", "LLM Workflows", "SQL", "A/B Testing"],
  },
  {
    id: 1004,
    name: "Siddharth Bose",
    initials: "SB",
    company: "Google",
    domain: "google.com",
    role: "Staff Cloud Infrastructure Engineer",
    experience: "10 yrs",
    noticePeriod: "30 days",
    location: "Hyderabad",
    currentCtc: "₹58 LPA",
    expectedCtc: "₹76 LPA",
    status: "offered",
    stageName: "Offer Extended",
    stageSubtext: "Offer shared · Expected joining 15 Dec 2026",
    stageDuration: "Offered 2d ago",
    commission: "₹85,000",
    commissionLabel: "closure payout on joining + 1 mo",
    earningModel: "closure",
    submitted: "Submitted 16 days ago",
    matchScore: "98% fit",
    topSkills: ["Kubernetes", "C++", "Go", "Multi-Cloud"],
    github: "https://github.com/siddharthbose",
  },
  {
    id: 1005,
    name: "Vikramaditya Rao",
    initials: "VR",
    company: "Google",
    domain: "google.com",
    role: "Staff Cloud Infrastructure Engineer",
    experience: "9 yrs",
    noticePeriod: "Immediate",
    location: "Bengaluru",
    currentCtc: "₹52 LPA",
    expectedCtc: "₹70 LPA",
    status: "joined",
    stageName: "Joined",
    stageSubtext: "Joined 03 Nov · Day 21 of 30 retention",
    stageDuration: "Joined 3w ago",
    commission: "₹85,000",
    commissionLabel: "closure payout on 1 mo",
    earningModel: "closure",
    submitted: "Submitted 35 days ago",
    matchScore: "96% fit",
    topSkills: ["Kubernetes", "Go", "Terraform", "SRE"],
    github: "https://github.com/vikramrao",
  },
  {
    id: 1038,
    name: "Rhea Menon",
    initials: "RM",
    company: "Google",
    domain: "google.com",
    role: "Staff Cloud Infrastructure Engineer",
    experience: "9 yrs",
    noticePeriod: "30 days",
    location: "Bengaluru",
    currentCtc: "₹56 LPA",
    expectedCtc: "₹75 LPA",
    status: "interview",
    stageName: "Panel Interview",
    stageSubtext: "System design round scheduled",
    stageDuration: "In stage 2d",
    commission: "₹85,000",
    commissionLabel: "closure payout on joining + 1 mo",
    earningModel: "closure",
    submitted: "Submitted 12 days ago",
    matchScore: "95% fit",
    topSkills: ["Kubernetes", "Go", "GCP", "SRE"],
    github: "https://github.com/rheamenon",
  },
  {
    id: 1039,
    name: "Kabir Anand",
    initials: "KA",
    company: "Google",
    domain: "google.com",
    role: "Staff Cloud Infrastructure Engineer",
    experience: "11 yrs",
    noticePeriod: "60 days",
    location: "Hyderabad",
    currentCtc: "₹60 LPA",
    expectedCtc: "₹80 LPA",
    status: "interview",
    stageName: "Hiring Manager Round",
    stageSubtext: "Final leadership interview scheduled",
    stageDuration: "In stage 4d",
    commission: "₹85,000",
    commissionLabel: "closure payout on joining + 1 mo",
    earningModel: "closure",
    submitted: "Submitted 18 days ago",
    matchScore: "97% fit",
    topSkills: ["Kubernetes", "C++", "Multi-Cloud", "Distributed Systems"],
    github: "https://github.com/kabiranand",
  },
  {
    id: 1006,
    name: "Meenakshi Sundaram",
    initials: "MS",
    company: "Google",
    domain: "google.com",
    role: "Senior Product Manager, Workspace AI",
    experience: "8 yrs",
    noticePeriod: "Immediate",
    location: "Bengaluru",
    currentCtc: "₹46 LPA",
    expectedCtc: "₹60 LPA",
    status: "joined",
    stageName: "Joined Successfully",
    stageSubtext: "30-day retention verified",
    stageDuration: "Joined 6w ago",
    commission: "₹75,000",
    commissionLabel: "closure commission paid",
    earningModel: "closure",
    submitted: "Submitted 60 days ago",
    matchScore: "99% fit",
    topSkills: ["Product Strategy", "Enterprise SaaS", "Gemini AI", "Metrics"],
  },
  {
    id: 1007,
    name: "Kabir Sengupta",
    initials: "KS",
    company: "Google",
    domain: "google.com",
    role: "Android Systems Engineer",
    experience: "5 yrs",
    noticePeriod: "60 days",
    location: "Bengaluru",
    currentCtc: "₹26 LPA",
    expectedCtc: "₹36 LPA",
    status: "rejected",
    stageName: "Profile Not Moving Forward",
    stageSubtext: "Notice period exceeded 30-day requirement",
    stageDuration: "Closed 4d ago",
    commission: "₹2,500",
    commissionLabel: "unsuccessful",
    earningModel: "shortlist",
    submitted: "Submitted 9 days ago",
    matchScore: "84% fit",
    topSkills: ["Kotlin", "Android SDK", "AOSP", "Performance"],
  },
  {
    id: 1008,
    name: "Neha Kulkarni",
    initials: "NK",
    company: "Google",
    domain: "google.com",
    role: "Senior Frontend Engineer",
    experience: "6 yrs",
    noticePeriod: "30 days",
    location: "Bengaluru",
    currentCtc: "₹32 LPA",
    expectedCtc: "₹42 LPA",
    status: "interview",
    stageName: "Panel Interview",
    stageSubtext: "Frontend architecture round scheduled",
    stageDuration: "In stage 3d",
    commission: "₹6,500",
    commissionLabel: "shortlist fee billed",
    earningModel: "shortlist",
    submitted: "Submitted 34 days ago",
    matchScore: "93% fit",
    topSkills: ["React", "TypeScript", "Design Systems", "Performance"],
  },
  {
    id: 1009,
    name: "Arjun Deshmukh",
    initials: "AD",
    company: "Google",
    domain: "google.com",
    role: "Android Systems Engineer",
    experience: "7 yrs",
    noticePeriod: "30 days",
    location: "Hyderabad",
    currentCtc: "₹35 LPA",
    expectedCtc: "₹46 LPA",
    status: "shortlisted",
    stageName: "Shortlisted",
    stageSubtext: "Shortlisted by Android Systems lead",
    stageDuration: "Shortlisted 2d ago",
    commission: "₹2,500",
    commissionLabel: "shortlist fee invoiced",
    earningModel: "shortlist",
    submitted: "Submitted 8 days ago",
    matchScore: "92% fit",
    topSkills: ["Kotlin", "AOSP", "C++", "HAL"],
  },
  {
    id: 1010,
    name: "Divya Menon",
    initials: "DM",
    company: "Google",
    domain: "google.com",
    role: "Senior Frontend Engineer",
    experience: "8 yrs",
    noticePeriod: "15 days",
    location: "Bengaluru",
    currentCtc: "₹38 LPA",
    expectedCtc: "₹48 LPA",
    status: "offered",
    stageName: "Offer Extended",
    stageSubtext: "Offer under candidate review",
    stageDuration: "Offered 1d ago",
    commission: "₹6,500",
    commissionLabel: "shortlist fee invoiced",
    earningModel: "shortlist",
    submitted: "Submitted 14 days ago",
    matchScore: "95% fit",
    topSkills: ["TypeScript", "Next.js", "Accessibility", "Web Vitals"],
  },
  {
    id: 1011,
    name: "Karthik Subramanian",
    initials: "KS",
    company: "Google",
    domain: "google.com",
    role: "Staff Cloud Infrastructure Engineer",
    experience: "11 yrs",
    noticePeriod: "Immediate",
    location: "Bengaluru",
    currentCtc: "₹56 LPA",
    expectedCtc: "₹74 LPA",
    status: "joined",
    stageName: "Joined Successfully",
    stageSubtext: "30-day retention verified",
    stageDuration: "Joined 8w ago",
    commission: "₹85,000",
    commissionLabel: "closure commission paid",
    earningModel: "closure",
    submitted: "Submitted 75 days ago",
    matchScore: "97% fit",
    topSkills: ["Kubernetes", "Go", "Distributed Systems", "GCP"],
  },
  {
    id: 1012,
    name: "Pranav Joshi",
    initials: "PJ",
    company: "Google",
    domain: "google.com",
    role: "Senior Frontend Engineer",
    experience: "6 yrs",
    noticePeriod: "30 days",
    location: "Bengaluru",
    currentCtc: "₹31 LPA",
    expectedCtc: "₹42 LPA",
    status: "dropped",
    stageName: "Candidate Dropped",
    stageSubtext: "Declined offer after final round",
    stageDuration: "Dropped 2d ago",
    commission: "₹6,500",
    commissionLabel: "shortlist fee",
    earningModel: "shortlist",
    submitted: "Submitted 18 days ago",
    matchScore: "91% fit",
    topSkills: ["React", "TypeScript", "GraphQL", "Performance"],
  },
  {
    id: 1013,
    name: "Aditi Sharma",
    initials: "AS",
    company: "Google",
    domain: "google.com",
    role: "Staff ML Engineer, Gemini Inference",
    experience: "8 yrs",
    noticePeriod: "30 days",
    location: "Bengaluru",
    currentCtc: "₹58 LPA",
    expectedCtc: "₹82 LPA",
    status: "employer-review",
    stageName: "Employer Review",
    stageSubtext: "Vetted by SuperHire · Awaiting Google review",
    stageDuration: "Vetted 1h ago",
    commission: "₹95,000",
    commissionLabel: "closure payout on joining + 1 mo",
    earningModel: "closure",
    submitted: "Submitted today",
    matchScore: "98% fit",
    topSkills: ["CUDA", "JAX", "LLM Inference", "Distributed Systems"],
    github: "https://github.com/aditisharma-ml",
  },
  {
    id: 1014,
    name: "Raghavendra Hegde",
    initials: "RH",
    company: "Google",
    domain: "google.com",
    role: "Senior Distributed Systems Engineer, Google Pay",
    experience: "7 yrs",
    noticePeriod: "15 days",
    location: "Bengaluru",
    currentCtc: "₹38 LPA",
    expectedCtc: "₹50 LPA",
    status: "employer-review",
    stageName: "Employer Review",
    stageSubtext: "Vetted by SuperHire · Awaiting Google review",
    stageDuration: "Vetted 2h ago",
    commission: "₹2,500",
    commissionLabel: "per shortlist",
    earningModel: "shortlist",
    submitted: "Submitted today",
    matchScore: "96% fit",
    topSkills: ["Go", "Kafka", "Distributed Ledgers", "PostgreSQL"],
    github: "https://github.com/raghavhegde",
  },
  {
    id: 1015,
    name: "Meera Venkataraman",
    initials: "MV",
    company: "Google",
    domain: "google.com",
    role: "Principal Search Ranking Architect",
    experience: "12 yrs",
    noticePeriod: "30 days",
    location: "Bengaluru",
    currentCtc: "₹72 LPA",
    expectedCtc: "₹94 LPA",
    status: "employer-review",
    stageName: "Employer Review",
    stageSubtext: "Vetted by SuperHire · Awaiting Google review",
    stageDuration: "Vetted 4h ago",
    commission: "₹1,10,000",
    commissionLabel: "closure payout on joining + 1 mo",
    earningModel: "closure",
    submitted: "Submitted 1 day ago",
    matchScore: "97% fit",
    topSkills: ["Information Retrieval", "C++", "Ranking ML", "Large Scale"],
  },
  {
    id: 1016,
    name: "Devansh Malhotra",
    initials: "DM",
    company: "Google",
    domain: "google.com",
    role: "Senior Security & Privacy Engineer",
    experience: "6 yrs",
    noticePeriod: "30 days",
    location: "Remote",
    currentCtc: "₹36 LPA",
    expectedCtc: "₹48 LPA",
    status: "employer-review",
    stageName: "Employer Review",
    stageSubtext: "Vetted by SuperHire · Awaiting Google review",
    stageDuration: "Vetted 6h ago",
    commission: "₹65,000",
    commissionLabel: "closure payout on joining + 1 mo",
    earningModel: "closure",
    submitted: "Submitted 1 day ago",
    matchScore: "94% fit",
    topSkills: ["Zero-Trust", "IAM", "Kubernetes Security", "Cryptography"],
    github: "https://github.com/devanshsec",
  },
  {
    id: 1017,
    name: "Kritika Bansal",
    initials: "KB",
    company: "Google",
    domain: "google.com",
    role: "Staff Data Platform Engineer, Ads",
    experience: "8 yrs",
    noticePeriod: "15 days",
    location: "Hyderabad",
    currentCtc: "₹44 LPA",
    expectedCtc: "₹58 LPA",
    status: "employer-review",
    stageName: "Employer Review",
    stageSubtext: "Vetted by SuperHire · Awaiting Google review",
    stageDuration: "Vetted 7h ago",
    commission: "₹2,500",
    commissionLabel: "per shortlist",
    earningModel: "shortlist",
    submitted: "Submitted 1 day ago",
    matchScore: "95% fit",
    topSkills: ["Apache Beam", "Flink", "BigQuery", "Scala"],
  },
  {
    id: 1018,
    name: "Varun Tiwari",
    initials: "VT",
    company: "Google",
    domain: "google.com",
    role: "Senior UX Engineer, Workspace AI",
    experience: "5 yrs",
    noticePeriod: "Immediate",
    location: "Bengaluru",
    currentCtc: "₹32 LPA",
    expectedCtc: "₹44 LPA",
    status: "employer-review",
    stageName: "Employer Review",
    stageSubtext: "Vetted by SuperHire · Awaiting Google review",
    stageDuration: "Vetted 9h ago",
    commission: "₹6,500",
    commissionLabel: "per shortlist",
    earningModel: "shortlist",
    submitted: "Submitted 2 days ago",
    matchScore: "93% fit",
    topSkills: ["TypeScript", "React", "Design Systems", "Streaming UI"],
    github: "https://github.com/varuntiwari-ux",
  },
  {
    id: 1019,
    name: "Harshvardhan Patil",
    initials: "HP",
    company: "Google",
    domain: "google.com",
    role: "Staff ML Engineer, Gemini Inference",
    experience: "9 yrs",
    noticePeriod: "30 days",
    location: "Bengaluru",
    currentCtc: "₹60 LPA",
    expectedCtc: "₹84 LPA",
    status: "interview",
    stageName: "Technical Round 2",
    stageSubtext: "Deep dive on KV-cache quantization & tensor parallelism",
    stageDuration: "In stage 2d",
    commission: "₹95,000",
    commissionLabel: "closure payout on joining + 1 mo",
    earningModel: "closure",
    submitted: "Submitted 9 days ago",
    matchScore: "97% fit",
    topSkills: ["PyTorch", "CUDA", "Triton", "Distributed Inference"],
    github: "https://github.com/harshpatil",
  },
  {
    id: 1020,
    name: "Nandini Rajagopal",
    initials: "NR",
    company: "Google",
    domain: "google.com",
    role: "Senior Distributed Systems Engineer, Google Pay",
    experience: "6 yrs",
    noticePeriod: "30 days",
    location: "Bengaluru",
    currentCtc: "₹36 LPA",
    expectedCtc: "₹48 LPA",
    status: "interview",
    stageName: "System Design Round",
    stageSubtext: "Payments ledger consistency round scheduled",
    stageDuration: "In stage 3d",
    commission: "₹2,500",
    commissionLabel: "shortlist fee invoiced",
    earningModel: "shortlist",
    submitted: "Submitted 11 days ago",
    matchScore: "94% fit",
    topSkills: ["Java", "Go", "Spanner", "High Concurrency"],
  },
  {
    id: 1021,
    name: "Sameer Kulkarni",
    initials: "SK",
    company: "Google",
    domain: "google.com",
    role: "Lead Site Reliability Engineer, Payments",
    experience: "9 yrs",
    noticePeriod: "30 days",
    location: "Mumbai",
    currentCtc: "₹46 LPA",
    expectedCtc: "₹62 LPA",
    status: "interview",
    stageName: "Final Bar Raiser",
    stageSubtext: "Multi-region failover architecture review",
    stageDuration: "In stage 1d",
    commission: "₹80,000",
    commissionLabel: "closure payout on joining + 1 mo",
    earningModel: "closure",
    submitted: "Submitted 12 days ago",
    matchScore: "95% fit",
    topSkills: ["Kubernetes", "Terraform", "Observability", "SRE"],
  },
  {
    id: 1022,
    name: "Pooja Deshpande",
    initials: "PD",
    company: "Google",
    domain: "google.com",
    role: "Staff ML Engineer, Gemini Inference",
    experience: "10 yrs",
    noticePeriod: "15 days",
    location: "Hyderabad",
    currentCtc: "₹64 LPA",
    expectedCtc: "₹86 LPA",
    status: "offered",
    stageName: "Offer Extended",
    stageSubtext: "Compensation package shared · Expected joining 22 Dec 2026",
    stageDuration: "Offered 1d ago",
    commission: "₹95,000",
    commissionLabel: "closure payout on joining + 1 mo",
    earningModel: "closure",
    submitted: "Submitted 19 days ago",
    matchScore: "98% fit",
    topSkills: ["JAX", "TPU", "Model Serving", "C++"],
    github: "https://github.com/poojadeshpande",
  },
  {
    id: 1023,
    name: "Rohitashwa Sen",
    initials: "RS",
    company: "Google",
    domain: "google.com",
    role: "Senior Distributed Systems Engineer, Google Pay",
    experience: "7 yrs",
    noticePeriod: "Immediate",
    location: "Bengaluru",
    currentCtc: "₹40 LPA",
    expectedCtc: "₹52 LPA",
    status: "offered",
    stageName: "Offer Extended",
    stageSubtext: "Verbal acceptance received · Paperwork in progress",
    stageDuration: "Offered 2d ago",
    commission: "₹2,500",
    commissionLabel: "shortlist fee invoiced",
    earningModel: "shortlist",
    submitted: "Submitted 17 days ago",
    matchScore: "96% fit",
    topSkills: ["Go", "gRPC", "Microservices", "UPI Scale"],
  },
  {
    id: 1024,
    name: "Shreya Mukherjee",
    initials: "SM",
    company: "Google",
    domain: "google.com",
    role: "Staff ML Engineer, Gemini Inference",
    experience: "9 yrs",
    noticePeriod: "Immediate",
    location: "Bengaluru",
    currentCtc: "₹62 LPA",
    expectedCtc: "₹85 LPA",
    status: "joined",
    stageName: "Joined Successfully",
    stageSubtext: "30-day retention verified",
    stageDuration: "Joined 5w ago",
    commission: "₹95,000",
    commissionLabel: "closure commission paid",
    earningModel: "closure",
    submitted: "Submitted 52 days ago",
    matchScore: "99% fit",
    topSkills: ["CUDA", "PyTorch", "LLM Serving", "Distributed ML"],
  },
  {
    id: 1025,
    name: "Anirudh Menon",
    initials: "AM",
    company: "Google",
    domain: "google.com",
    role: "Principal Search Ranking Architect",
    experience: "13 yrs",
    noticePeriod: "Immediate",
    location: "Bengaluru",
    currentCtc: "₹74 LPA",
    expectedCtc: "₹95 LPA",
    status: "joined",
    stageName: "Joined Successfully",
    stageSubtext: "30-day retention verified",
    stageDuration: "Joined 7w ago",
    commission: "₹1,10,000",
    commissionLabel: "closure commission paid",
    earningModel: "closure",
    submitted: "Submitted 68 days ago",
    matchScore: "98% fit",
    topSkills: ["Search Ranking", "C++", "Distributed Systems", "ML"],
  },
  {
    id: 1026,
    name: "Tejaswini Rao",
    initials: "TR",
    company: "Google",
    domain: "google.com",
    role: "Lead Site Reliability Engineer, Payments",
    experience: "8 yrs",
    noticePeriod: "Immediate",
    location: "Bengaluru",
    currentCtc: "₹48 LPA",
    expectedCtc: "₹64 LPA",
    status: "joined",
    stageName: "Joined",
    stageSubtext: "Joined 18 Nov · Day 20 of 30 retention",
    stageDuration: "Joined 3w ago",
    commission: "₹80,000",
    commissionLabel: "closure payout on 1 mo",
    earningModel: "closure",
    submitted: "Submitted 32 days ago",
    matchScore: "96% fit",
    topSkills: ["Kubernetes", "Go", "Payments SRE", "Multi-Region"],
  },
  {
    id: 1027,
    name: "Gautam Krishnan",
    initials: "GK",
    company: "Google",
    domain: "google.com",
    role: "Senior Distributed Systems Engineer, Google Pay",
    experience: "6 yrs",
    noticePeriod: "Immediate",
    location: "Bengaluru",
    currentCtc: "₹36 LPA",
    expectedCtc: "₹48 LPA",
    status: "joined",
    stageName: "Joined Successfully",
    stageSubtext: "Shortlist fee settled · Joined Google Pay",
    stageDuration: "Joined 4w ago",
    commission: "₹2,500",
    commissionLabel: "shortlist fee paid",
    earningModel: "shortlist",
    submitted: "Submitted 38 days ago",
    matchScore: "95% fit",
    topSkills: ["Go", "Kafka", "Redis", "Payments"],
  },
  {
    id: 1028,
    name: "Kavya Sundar",
    initials: "KS",
    company: "Google",
    domain: "google.com",
    role: "Staff Data Platform Engineer, Ads",
    experience: "7 yrs",
    noticePeriod: "15 days",
    location: "Hyderabad",
    currentCtc: "₹42 LPA",
    expectedCtc: "₹56 LPA",
    status: "shortlisted",
    stageName: "Shortlisted",
    stageSubtext: "Shortlisted by Search & Ads lead",
    stageDuration: "Shortlisted today",
    commission: "₹2,500",
    commissionLabel: "shortlist fee accrued",
    earningModel: "shortlist",
    submitted: "Submitted 4 days ago",
    matchScore: "94% fit",
    topSkills: ["Apache Spark", "Beam", "BigQuery", "Python"],
  },
  {
    id: 1029,
    name: "Siddhant Verma",
    initials: "SV",
    company: "Google",
    domain: "google.com",
    role: "Staff Cloud Infrastructure Engineer",
    experience: "10 yrs",
    noticePeriod: "Immediate",
    location: "Bengaluru",
    currentCtc: "₹56 LPA",
    expectedCtc: "₹74 LPA",
    status: "joined",
    stageName: "Joined Successfully",
    stageSubtext: "30-day retention verified",
    stageDuration: "Joined Feb 2026",
    commission: "₹85,000",
    commissionLabel: "closure commission paid",
    earningModel: "closure",
    submitted: "Submitted Jan 2026",
    matchScore: "97% fit",
    topSkills: ["Kubernetes", "Go", "GCP", "Terraform"],
  },
  {
    id: 1030,
    name: "Niharika Joshi",
    initials: "NJ",
    company: "Google",
    domain: "google.com",
    role: "Senior Product Manager, Workspace AI",
    experience: "8 yrs",
    noticePeriod: "Immediate",
    location: "Bengaluru",
    currentCtc: "₹45 LPA",
    expectedCtc: "₹60 LPA",
    status: "joined",
    stageName: "Joined Successfully",
    stageSubtext: "30-day retention verified",
    stageDuration: "Joined May 2026",
    commission: "₹75,000",
    commissionLabel: "closure commission paid",
    earningModel: "closure",
    submitted: "Submitted Apr 2026",
    matchScore: "96% fit",
    topSkills: ["Product Strategy", "Gemini AI", "Enterprise SaaS", "SQL"],
  },
  {
    id: 1031,
    name: "Abhinav Kulkarni",
    initials: "AK",
    company: "Google",
    domain: "google.com",
    role: "Senior Security & Privacy Engineer",
    experience: "7 yrs",
    noticePeriod: "Immediate",
    location: "Bengaluru",
    currentCtc: "₹40 LPA",
    expectedCtc: "₹54 LPA",
    status: "joined",
    stageName: "Joined Successfully",
    stageSubtext: "30-day retention verified",
    stageDuration: "Joined Jul 2026",
    commission: "₹65,000",
    commissionLabel: "closure commission paid",
    earningModel: "closure",
    submitted: "Submitted Jun 2026",
    matchScore: "95% fit",
    topSkills: ["Zero-Trust", "IAM", "Kubernetes", "Go"],
  },
  {
    id: 1032,
    name: "Pallavi Deshmukh",
    initials: "PD",
    company: "Google",
    domain: "google.com",
    role: "Lead Site Reliability Engineer, Payments",
    experience: "9 yrs",
    noticePeriod: "Immediate",
    location: "Mumbai",
    currentCtc: "₹48 LPA",
    expectedCtc: "₹64 LPA",
    status: "joined",
    stageName: "Joined Successfully",
    stageSubtext: "30-day retention verified",
    stageDuration: "Joined Aug 2026",
    commission: "₹80,000",
    commissionLabel: "closure commission paid",
    earningModel: "closure",
    submitted: "Submitted Jul 2026",
    matchScore: "96% fit",
    topSkills: ["SRE", "Multi-Region", "Kubernetes", "Observability"],
  },
  {
    id: 1033,
    name: "Vikrant Chatterjee",
    initials: "VC",
    company: "Google",
    domain: "google.com",
    role: "Staff ML Engineer, Gemini Inference",
    experience: "9 yrs",
    noticePeriod: "Immediate",
    location: "Bengaluru",
    currentCtc: "₹60 LPA",
    expectedCtc: "₹82 LPA",
    status: "joined",
    stageName: "Joined Successfully",
    stageSubtext: "30-day retention verified",
    stageDuration: "Joined Sep 2026",
    commission: "₹95,000",
    commissionLabel: "closure commission paid",
    earningModel: "closure",
    submitted: "Submitted Aug 2026",
    matchScore: "98% fit",
    topSkills: ["CUDA", "PyTorch", "JAX", "LLM Serving"],
  },
  {
    id: 1034,
    name: "Rhea Nambiar",
    initials: "RN",
    company: "Google",
    domain: "google.com",
    role: "Principal Search Ranking Architect",
    experience: "11 yrs",
    noticePeriod: "Immediate",
    location: "Bengaluru",
    currentCtc: "₹70 LPA",
    expectedCtc: "₹92 LPA",
    status: "joined",
    stageName: "Joined Successfully",
    stageSubtext: "30-day retention verified",
    stageDuration: "Joined Oct 2026",
    commission: "₹1,10,000",
    commissionLabel: "closure commission paid",
    earningModel: "closure",
    submitted: "Submitted Sep 2026",
    matchScore: "98% fit",
    topSkills: ["Search Ranking", "C++", "ML", "Distributed Systems"],
  },
  {
    id: 1035,
    name: "Aarav Deshpande",
    initials: "AD",
    company: "Google",
    domain: "google.com",
    role: "Staff Data Platform Engineer, Ads",
    experience: "8 yrs",
    noticePeriod: "30 days",
    location: "Bengaluru",
    currentCtc: "₹44 LPA",
    expectedCtc: "₹58 LPA",
    status: "shortlisted",
    stageName: "Shortlisted",
    stageSubtext: "Shortlisted by Search & Ads lead",
    stageDuration: "Shortlisted Apr 2026",
    commission: "₹7,500",
    commissionLabel: "shortlist fee paid",
    earningModel: "shortlist",
    submitted: "Submitted Apr 2026",
    matchScore: "95% fit",
    topSkills: ["Apache Spark", "BigQuery", "Flink", "Scala"],
  },
  {
    id: 1036,
    name: "Neha Rajadhyaksha",
    initials: "NR",
    company: "Google",
    domain: "google.com",
    role: "Senior UX Engineer, Workspace AI",
    experience: "6 yrs",
    noticePeriod: "15 days",
    location: "Bengaluru",
    currentCtc: "₹34 LPA",
    expectedCtc: "₹46 LPA",
    status: "interview",
    stageName: "Technical Round 1",
    stageSubtext: "Interactive prototyping round scheduled",
    stageDuration: "In stage 2d",
    commission: "₹6,500",
    commissionLabel: "shortlist fee paid",
    earningModel: "shortlist",
    submitted: "Submitted Jun 2026",
    matchScore: "94% fit",
    topSkills: ["React", "TypeScript", "Design Systems", "Motion"],
  },
  {
    id: 1037,
    name: "Rohan Chakraborty",
    initials: "RC",
    company: "Google",
    domain: "google.com",
    role: "Senior Distributed Systems Engineer, Google Pay",
    experience: "7 yrs",
    noticePeriod: "30 days",
    location: "Bengaluru",
    currentCtc: "₹40 LPA",
    expectedCtc: "₹54 LPA",
    status: "shortlisted",
    stageName: "Shortlisted",
    stageSubtext: "Shortlisted by Google Pay lead",
    stageDuration: "Shortlisted Nov 2026",
    commission: "₹5,000",
    commissionLabel: "shortlist fee accrued",
    earningModel: "shortlist",
    submitted: "Submitted Nov 2026",
    matchScore: "95% fit",
    topSkills: ["Go", "gRPC", "Distributed Ledgers", "Kafka"],
  },
];

function findJobIdForCandidate(
  item: CandidateItem,
  jobs: MarketplaceJob[]
): number {
  const exact = jobs.find(
    (j) =>
      j.company.toLowerCase() === item.company.toLowerCase() &&
      j.role.toLowerCase() === item.role.toLowerCase()
  );
  if (exact) return exact.id;
  const byCompany = jobs.find(
    (j) => j.company.toLowerCase() === item.company.toLowerCase()
  );
  return byCompany ? byCompany.id : jobs[0].id;
}

function buildSeedCandidates(jobs: MarketplaceJob[]): MarketplaceCandidate[] {
  const allItems = [...DUMMY_CANDIDATE_ITEMS, ...GOOGLE_EXTRA_CANDIDATE_ITEMS];

  return allItems.map((item) => {
    const jobId = findJobIdForCandidate(item, jobs);
    const job = jobs.find((j) => j.id === jobId) ?? jobs[0];
    const detail = buildDetail(item);

    const isRetentionVerified =
      item.id === 1006 ||
      item.id === 1011 ||
      item.id === 1024 ||
      item.id === 1025 ||
      item.id === 1027 ||
      item.id === 1029 ||
      item.id === 1030 ||
      item.id === 1031 ||
      item.id === 1032 ||
      item.id === 1033 ||
      item.id === 1034 ||
      item.id === 6 ||
      item.id === 33;
    const isShortlistedOrBeyond =
      item.status === "shortlisted" ||
      item.status === "interview" ||
      item.status === "offered" ||
      item.status === "joined";

    // Adjust Google 1005 (in 30-day retention) so its stage 6 reflects retention pending
    const stages = detail.stages.map((st) => {
      if (item.id === 1005 && st.step === 6) {
        return {
          ...st,
          state: "done" as const,
          date: "3 Nov",
          updateText:
            "Joined Google Cloud Infrastructure team. Day 21 of 30 retention verification.",
        };
      }
      if (item.id === 1006 && st.step === 6) {
        return {
          ...st,
          state: "done" as const,
          date: "10 Oct",
          updateText:
            "Joined Google Workspace AI. 30-day retention verified and invoice settled.",
        };
      }
      return st;
    });

    const isOtherRecruiter = GOOGLE_EXTRA_CANDIDATE_ITEMS.some((g) => g.id === item.id);
    return {
      ...item,
      jobId,
      recruiterId: isOtherRecruiter ? "other-recruiter" : "rec-aisha-01",
      email: detail.email,
      phone: detail.phone,
      designation: detail.designation,
      resumeName: detail.resumeName,
      resumeSize: detail.resumeSize,
      commission:
        item.company === "Google" && (item.earningModel ?? job.earningModel) === "shortlist"
          ? item.id === 1037
            ? "₹5,000"
            : item.id === 1 || item.id === 1008 || item.id === 1010 || item.id === 1036
              ? "₹6,500"
              : "₹7,500"
          : item.commission,
      commissionAmount:
        item.company === "Google" && (item.earningModel ?? job.earningModel) === "shortlist"
          ? item.id === 1037
            ? 5000
            : item.id === 1 || item.id === 1008 || item.id === 1010 || item.id === 1036
              ? 6500
              : 7500
          : parseCommissionAmount(item.commission),
      earningModel: item.earningModel ?? job.earningModel,
      stages,
      activities: detail.activities,
      verifiedRequirements:
        item.id === 1001
          ? (job.mustHaves ?? []).slice(0, 2)
          : (job.mustHaves ?? []),
      missingRequirements:
        item.id === 1001 && (job.mustHaves?.length ?? 0) > 2
          ? (job.mustHaves ?? []).slice(2)
          : undefined,
      superhireFeedback:
        item.id === 1001
          ? "While Aarav hasn't led a formal multi-cloud migration, he architected active-active multi-region failover on GCP for 40M+ DAU and led a 6-engineer reliability team—strong transferable depth for this role."
          : undefined,
      submissionRemarks:
        item.company === "Google"
          ? "Candidate verified on all role must-haves, compensation expectations, and notice period."
          : "",
      recruiterPrivateNotes: detail.recruiterNotes,
      employerPrivateNotes:
        item.company === "Google" && isShortlistedOrBeyond
          ? [
              {
                id: `emp-n-${item.id}`,
                author: "Arvind Rao",
                authorRole: "employer",
                date: "20 Nov",
                text: "Strong architectural depth. Coordinating panel availability directly with candidate.",
              },
            ]
          : [],
      submittedDateIso:
        item.id === 1006
          ? "2026-09-25"
          : item.id === 1005
            ? "2026-10-18"
            : "2026-11-18",
      shortlistedDateIso: isShortlistedOrBeyond
        ? item.id === 1
          ? "2026-11-19"
          : item.id === 1008
            ? "2026-02-18"
            : item.id === 1009
              ? "2026-05-21"
              : item.id === 1010
                ? "2026-07-12"
                : item.id === 1020
                  ? "2026-08-19"
                  : item.id === 1023
                    ? "2026-09-14"
                    : item.id === 1027
                      ? "2026-10-16"
                      : item.id === 1028
                        ? "2026-12-06"
                        : item.id === 1035
                          ? "2026-04-22"
                          : item.id === 1036
                            ? "2026-06-18"
                            : item.id === 1037
                              ? "2026-11-22"
                              : "2026-11-20"
        : undefined,
      shortlistedByName: isShortlistedOrBeyond
        ? item.id === 1
          ? "Kiran Nair"
          : item.id === 1006
            ? "Ananya Verma"
            : "Rohan Kulkarni"
        : undefined,
      shortlistedByRole: isShortlistedOrBeyond
        ? item.id === 1006
          ? "Team Admin"
          : "Reviewer"
        : undefined,
      joinedDateIso:
        item.status === "joined"
          ? item.id === 1006
            ? "2026-03-14"
            : item.id === 1011
              ? "2026-01-05"
              : item.id === 1024
                ? "2026-05-20"
                : item.id === 1025
                  ? "2026-02-16"
                  : item.id === 1026
                    ? "2026-12-01"
                    : item.id === 1027
                      ? "2026-10-16"
                      : item.id === 1029
                        ? "2026-01-18"
                        : item.id === 1030
                          ? "2026-04-12"
                          : item.id === 1031
                            ? "2026-06-15"
                            : item.id === 1032
                              ? "2026-07-18"
                              : item.id === 1033
                                ? "2026-08-20"
                                : item.id === 1034
                                  ? "2026-09-22"
                                  : "2026-11-03"
          : undefined,
      interviewRound: (() => {
        const interviewStage = stages.find((st) => st.key === "interview");
        if (interviewStage?.roundUpdates?.length) {
          return Math.max(...interviewStage.roundUpdates.map((r) => r.round));
        }
        return item.status === "interview"
          ? item.id === 1019
            ? 2
            : item.id === 1021
              ? 3
              : 1
          : undefined;
      })(),
      retentionVerified:
        item.status === "joined" ? isRetentionVerified : undefined,
      retentionVerifiedDateIso: isRetentionVerified
        ? item.id === 1006
          ? "2026-04-14"
          : item.id === 1011
            ? "2026-01-24"
            : item.id === 1024
              ? "2026-06-22"
              : item.id === 1025
                ? "2026-03-18"
                : item.id === 1027
                  ? "2026-11-15"
                  : item.id === 1029
                    ? "2026-02-18"
                    : item.id === 1030
                      ? "2026-05-14"
                      : item.id === 1031
                        ? "2026-07-16"
                        : item.id === 1032
                          ? "2026-08-19"
                          : item.id === 1033
                            ? "2026-09-21"
                            : item.id === 1034
                              ? "2026-10-23"
                              : "2026-11-10"
        : undefined,
      invoiceId:
        item.id === 1006
          ? "INV-2026-1101"
          : item.id === 1008
            ? "INV-2026-1002"
            : item.id === 1009 || item.id === 1010
              ? "INV-2026-1102"
              : item.id === 1011
                ? "INV-2026-1001"
                : item.id === 1024
                  ? "INV-2026-1103"
                  : item.id === 1025
                    ? "INV-2026-1104"
                    : item.id === 1027
                      ? "INV-2026-1105"
                      : item.id === 1020 || item.id === 1023
                        ? "INV-2026-1201"
                        : item.id === 1029
                          ? "INV-2026-0201"
                          : item.id === 1030
                            ? "INV-2026-0501"
                            : item.id === 1031
                              ? "INV-2026-0701"
                              : item.id === 1032
                                ? "INV-2026-0801"
                                : item.id === 1033
                                  ? "INV-2026-0901"
                                  : item.id === 1034
                                    ? "INV-2026-1003"
                                    : undefined,
    };
  });
}

export const GOOGLE_SEED_TEAMS: EmployerTeam[] = [
  {
    id: "team-cloud",
    company: "Google",
    name: "Cloud & Infrastructure",
    description: "Distributed cloud infrastructure, Kubernetes, and site reliability engineering.",
    createdAtIso: "2026-10-01",
  },
  {
    id: "team-frontend",
    company: "Google",
    name: "Core Web & Frontend",
    description: "Web platform architecture, design systems, and consumer web experiences.",
    createdAtIso: "2026-10-01",
  },
  {
    id: "team-workspace-ai",
    company: "Google",
    name: "Workspace & Gemini AI",
    description: "Enterprise AI product management and LLM collaboration workflows.",
    createdAtIso: "2026-10-05",
  },
  {
    id: "team-mobile",
    company: "Google",
    name: "Android & Systems",
    description: "Android OS internals, mobile runtime performance, and system tooling.",
    createdAtIso: "2026-10-12",
  },
  {
    id: "team-gemini-core",
    company: "Google",
    name: "Gemini Core & ML Systems",
    description: "Foundation model inference, distributed training pipelines, and AI serving.",
    createdAtIso: "2026-10-18",
  },
  {
    id: "team-payments-pay",
    company: "Google",
    name: "Google Pay & FinTech",
    description: "UPI scale payment rails, merchant infrastructure, and reliability engineering.",
    createdAtIso: "2026-10-22",
  },
  {
    id: "team-search-ads",
    company: "Google",
    name: "Search & Ads Platform",
    description: "Large-scale ranking, real-time bidding, and petabyte data pipelines.",
    createdAtIso: "2026-11-01",
  },
];

export const GOOGLE_SEED_MEMBERS: EmployerMember[] = [
  {
    id: "emp-sa-arvind",
    company: "Google",
    name: "Arvind Rao",
    initials: "AR",
    email: "arvind.rao@google.com",
    title: "VP of Engineering Hiring",
    role: "super-admin",
    teamIds: [
      "team-cloud",
      "team-frontend",
      "team-workspace-ai",
      "team-mobile",
      "team-gemini-core",
      "team-payments-pay",
      "team-search-ads",
    ],
    status: "active",
    createdAtIso: "2026-10-01",
  },
  {
    id: "emp-ta-meera",
    company: "Google",
    name: "Meera Krishnan",
    initials: "MK",
    email: "meera.krishnan@google.com",
    title: "Engineering Lead, Cloud & Web",
    role: "team-admin",
    teamIds: ["team-cloud", "team-frontend"],
    status: "active",
    invitedByMemberId: "emp-sa-arvind",
    createdAtIso: "2026-10-02",
  },
  {
    id: "emp-ta-siddharth",
    company: "Google",
    name: "Siddharth Menon",
    initials: "SM",
    email: "siddharth.menon@google.com",
    title: "Director, Workspace & Android",
    role: "team-admin",
    teamIds: ["team-workspace-ai", "team-mobile"],
    status: "active",
    invitedByMemberId: "emp-sa-arvind",
    createdAtIso: "2026-10-06",
  },
  {
    id: "emp-rev-rohan",
    company: "Google",
    name: "Rohan Deshmukh",
    initials: "RD",
    email: "rohan.deshmukh@google.com",
    title: "Staff SRE · Cloud Reviewer",
    role: "reviewer",
    teamIds: ["team-cloud"],
    status: "active",
    invitedByMemberId: "emp-ta-meera",
    createdAtIso: "2026-10-10",
  },
  {
    id: "emp-rev-ananya",
    company: "Google",
    name: "Ananya Iyer",
    initials: "AI",
    email: "ananya.iyer@google.com",
    title: "Senior Staff Frontend · Web Reviewer",
    role: "reviewer",
    teamIds: ["team-frontend"],
    status: "active",
    invitedByMemberId: "emp-ta-meera",
    createdAtIso: "2026-10-11",
  },
  {
    id: "emp-rev-kabir",
    company: "Google",
    name: "Kabir Sharma",
    initials: "KS",
    email: "kabir.sharma@google.com",
    title: "Principal PM · Workspace AI Reviewer",
    role: "reviewer",
    teamIds: ["team-workspace-ai"],
    status: "active",
    invitedByMemberId: "emp-ta-siddharth",
    createdAtIso: "2026-10-15",
  },
  {
    id: "emp-ta-devika",
    company: "Google",
    name: "Devika Nair",
    initials: "DN",
    email: "devika.nair@google.com",
    title: "Director, Gemini & Search Engineering",
    role: "team-admin",
    teamIds: ["team-gemini-core", "team-search-ads"],
    status: "active",
    invitedByMemberId: "emp-sa-arvind",
    createdAtIso: "2026-10-19",
  },
  {
    id: "emp-ta-vikram",
    company: "Google",
    name: "Vikramaditya Sen",
    initials: "VS",
    email: "vikram.sen@google.com",
    title: "Engineering Lead, Google Pay",
    role: "team-admin",
    teamIds: ["team-payments-pay"],
    status: "active",
    invitedByMemberId: "emp-sa-arvind",
    createdAtIso: "2026-10-23",
  },
  {
    id: "emp-rev-priya",
    company: "Google",
    name: "Priya Ramanathan",
    initials: "PR",
    email: "priya.ramanathan@google.com",
    title: "Principal ML Scientist · Gemini Reviewer",
    role: "reviewer",
    teamIds: ["team-gemini-core"],
    status: "active",
    invitedByMemberId: "emp-ta-devika",
    createdAtIso: "2026-10-25",
  },
  {
    id: "emp-rev-nikhil",
    company: "Google",
    name: "Nikhil Joshi",
    initials: "NJ",
    email: "nikhil.joshi@google.com",
    title: "Staff Payments Architect · GPay Reviewer",
    role: "reviewer",
    teamIds: ["team-payments-pay"],
    status: "active",
    invitedByMemberId: "emp-ta-vikram",
    createdAtIso: "2026-10-28",
  },
  {
    id: "emp-rev-sneha",
    company: "Google",
    name: "Sneha Kulkarni",
    initials: "SK",
    email: "sneha.kulkarni@google.com",
    title: "Staff Search Engineer · Search Reviewer",
    role: "reviewer",
    teamIds: ["team-search-ads"],
    status: "invited",
    invitedByMemberId: "emp-ta-devika",
    createdAtIso: "2026-11-28",
  },
];

export function createInitialMarketplaceState(): MarketplaceState {
  const { jobs, companyProfiles } = buildSeedJobs();
  const candidates = buildSeedCandidates(jobs);

  return {
    version: 12,
    activeEmployerCompany: "Google",
    activeEmployerContact: {
      name: "Arvind Rao",
      role: "VP of Engineering Hiring",
      email: "arvind.rao@google.com",
    },
    companyProfiles,
    employerBillingProfile: {
      legalEntityName: "Google India Private Limited",
      gstin: "29AABCG1234A1Z5",
      billingAddress: "RMZ Infinity, Tower E, Old Madras Road, Bengaluru 560016",
      billingEmail: "ap-india@google.com",
      paymentTerms: "Net 15 days",
      defaultPaymentMethod: "NEFT / Corporate Wire (HDFC)",
    },
    employerNotificationSettings: {
      notifyNewVetted: true,
      notifyRetentionDue: true,
      notifyInvoiceIssued: true,
      notifyRolePaused: false,
    },
    recruiterSettings: {
      payoutMethod: "bank",
      fullName: "Aisha Khan",
      email: "aisha.khan@superhire.ai",
      phone: "+91 98450 61834",
      recruiterType: "Independent Recruiter",
      accountHolder: "Aisha Khan",
      accountNumber: "50100482910432",
      ifsc: "HDFC0001204",
      bankName: "HDFC Bank",
      upiId: "aishakhan@okhdfcbank",
      pan: "ABCDE1234F",
      gstin: "",
      notifyShortlist: true,
      notifyInterview: true,
      notifyPayout: true,
      notifyPriority: false,
    },
    employerSubscription: {
      planId: "growth-6m",
      status: "active",
      totalCredits: 30,
      usedCredits: 14,
      startDateIso: "2026-10-01",
      expiresDateIso: "2027-03-30",
    },
    employerTeams: GOOGLE_SEED_TEAMS,
    employerMembers: GOOGLE_SEED_MEMBERS,
    activeEmployerMemberId: "emp-sa-arvind",
    employerAccounts: buildSeedEmployerAccounts(),
    recruiterAccounts: INTERNAL_SEED_RECRUITERS,
    recruiterPayoutOverrides: {},
    internalTeamMembers: INTERNAL_SEED_TEAM,
    activeInternalMemberId: "int-sa-ashik",
    internalSettings: {
      autoApproveVettingDemo: false,
      vettingSlaHours: 24,
      stalledReviewDays: 5,
    },
    escalations: buildSeedEscalations(),
    auditLog: INTERNAL_SEED_AUDIT_LOG,
    jobs,
    claimedJobIds: [1, 2, 3, 4, 5, 6, 7, 8, 9, 12, 13, 16, 18, 101, 104, 105, 106, 110],
    candidates,
    invoices: [
      {
        id: "INV-2026-1201",
        reference: "SH-INV-2026-1201",
        billingPeriodLabel: "1–15 Dec 2026",
        issuedDateIso: "2026-12-05",
        issuedDateLabel: "05 Dec 2026",
        dueDateLabel: "20 Dec 2026",
        status: "due",
        subtotalAmount: 5000,
        gstAmount: 900,
        totalAmount: 5900,
        paymentMethod: "NEFT · Awaited",
        lineItemIds: ["BILL-1020", "BILL-1023"],
      },
      {
        id: "INV-2026-1105",
        reference: "SH-INV-2026-1105",
        billingPeriodLabel: "16–30 Nov 2026",
        issuedDateIso: "2026-11-28",
        issuedDateLabel: "28 Nov 2026",
        dueDateLabel: "13 Dec 2026",
        paidDateLabel: "02 Dec 2026",
        status: "paid",
        subtotalAmount: 2500,
        gstAmount: 450,
        totalAmount: 2950,
        paymentMethod: "NEFT · HDFC Corporate",
        lineItemIds: ["BILL-1027"],
      },
      {
        id: "INV-2026-1104",
        reference: "SH-INV-2026-1104",
        billingPeriodLabel: "16–30 Nov 2026",
        issuedDateIso: "2026-11-26",
        issuedDateLabel: "26 Nov 2026",
        dueDateLabel: "11 Dec 2026",
        paidDateLabel: "01 Dec 2026",
        status: "paid",
        subtotalAmount: 110000,
        gstAmount: 19800,
        totalAmount: 129800,
        paymentMethod: "NEFT · HDFC Corporate",
        lineItemIds: ["BILL-1025"],
      },
      {
        id: "INV-2026-1103",
        reference: "SH-INV-2026-1103",
        billingPeriodLabel: "16–30 Nov 2026",
        issuedDateIso: "2026-11-22",
        issuedDateLabel: "22 Nov 2026",
        dueDateLabel: "07 Dec 2026",
        paidDateLabel: "29 Nov 2026",
        status: "paid",
        subtotalAmount: 95000,
        gstAmount: 17100,
        totalAmount: 112100,
        paymentMethod: "NEFT · HDFC Corporate",
        lineItemIds: ["BILL-1024"],
      },
      {
        id: "INV-2026-1102",
        reference: "SH-INV-2026-1102",
        billingPeriodLabel: "16–30 Nov 2026",
        issuedDateIso: "2026-11-25",
        issuedDateLabel: "25 Nov 2026",
        dueDateLabel: "10 Dec 2026",
        status: "due",
        subtotalAmount: 4500,
        gstAmount: 810,
        totalAmount: 5310,
        paymentMethod: "NEFT · Awaited",
        lineItemIds: ["BILL-1009", "BILL-1010"],
      },
      {
        id: "INV-2026-1101",
        reference: "SH-INV-2026-1101",
        billingPeriodLabel: "1–15 Nov 2026",
        issuedDateIso: "2026-11-12",
        issuedDateLabel: "12 Nov 2026",
        dueDateLabel: "27 Nov 2026",
        paidDateLabel: "18 Nov 2026",
        status: "paid",
        subtotalAmount: 75000,
        gstAmount: 13500,
        totalAmount: 88500,
        paymentMethod: "NEFT · HDFC Corporate",
        lineItemIds: ["BILL-1006"],
      },
      {
        id: "INV-2026-1002",
        reference: "SH-INV-2026-1002",
        billingPeriodLabel: "16–31 Oct 2026",
        issuedDateIso: "2026-10-28",
        issuedDateLabel: "28 Oct 2026",
        dueDateLabel: "12 Nov 2026",
        paidDateLabel: "02 Nov 2026",
        status: "paid",
        subtotalAmount: 2000,
        gstAmount: 360,
        totalAmount: 2360,
        paymentMethod: "NEFT · HDFC Corporate",
        lineItemIds: ["BILL-1008"],
      },
      {
        id: "INV-2026-1001",
        reference: "SH-INV-2026-1001",
        billingPeriodLabel: "1–15 Oct 2026",
        issuedDateIso: "2026-10-12",
        issuedDateLabel: "12 Oct 2026",
        dueDateLabel: "27 Oct 2026",
        paidDateLabel: "19 Oct 2026",
        status: "paid",
        subtotalAmount: 85000,
        gstAmount: 15300,
        totalAmount: 100300,
        paymentMethod: "NEFT · HDFC Corporate",
        lineItemIds: ["BILL-1011"],
      },
      {
        id: "INV-2026-1003",
        reference: "SH-INV-2026-1003",
        billingPeriodLabel: "16–31 Oct 2026",
        issuedDateIso: "2026-10-25",
        issuedDateLabel: "25 Oct 2026",
        dueDateLabel: "09 Nov 2026",
        paidDateLabel: "30 Oct 2026",
        status: "paid",
        subtotalAmount: 110000,
        gstAmount: 19800,
        totalAmount: 129800,
        paymentMethod: "NEFT · HDFC Corporate",
        lineItemIds: ["BILL-1034"],
      },
      {
        id: "INV-2026-0901",
        reference: "SH-INV-2026-0901",
        billingPeriodLabel: "16–30 Sep 2026",
        issuedDateIso: "2026-09-24",
        issuedDateLabel: "24 Sep 2026",
        dueDateLabel: "09 Oct 2026",
        paidDateLabel: "01 Oct 2026",
        status: "paid",
        subtotalAmount: 95000,
        gstAmount: 17100,
        totalAmount: 112100,
        paymentMethod: "NEFT · HDFC Corporate",
        lineItemIds: ["BILL-1033"],
      },
      {
        id: "INV-2026-0801",
        reference: "SH-INV-2026-0801",
        billingPeriodLabel: "16–31 Aug 2026",
        issuedDateIso: "2026-08-22",
        issuedDateLabel: "22 Aug 2026",
        dueDateLabel: "06 Sep 2026",
        paidDateLabel: "29 Aug 2026",
        status: "paid",
        subtotalAmount: 80000,
        gstAmount: 14400,
        totalAmount: 94400,
        paymentMethod: "NEFT · HDFC Corporate",
        lineItemIds: ["BILL-1032"],
      },
      {
        id: "INV-2026-0701",
        reference: "SH-INV-2026-0701",
        billingPeriodLabel: "16–31 Jul 2026",
        issuedDateIso: "2026-07-20",
        issuedDateLabel: "20 Jul 2026",
        dueDateLabel: "04 Aug 2026",
        paidDateLabel: "28 Jul 2026",
        status: "paid",
        subtotalAmount: 65000,
        gstAmount: 11700,
        totalAmount: 76700,
        paymentMethod: "NEFT · HDFC Corporate",
        lineItemIds: ["BILL-1031"],
      },
      {
        id: "INV-2026-0501",
        reference: "SH-INV-2026-0501",
        billingPeriodLabel: "1–15 May 2026",
        issuedDateIso: "2026-05-18",
        issuedDateLabel: "18 May 2026",
        dueDateLabel: "02 Jun 2026",
        paidDateLabel: "24 May 2026",
        status: "paid",
        subtotalAmount: 75000,
        gstAmount: 13500,
        totalAmount: 88500,
        paymentMethod: "NEFT · HDFC Corporate",
        lineItemIds: ["BILL-1030"],
      },
      {
        id: "INV-2026-0201",
        reference: "SH-INV-2026-0201",
        billingPeriodLabel: "16–28 Feb 2026",
        issuedDateIso: "2026-02-22",
        issuedDateLabel: "22 Feb 2026",
        dueDateLabel: "09 Mar 2026",
        paidDateLabel: "27 Feb 2026",
        status: "paid",
        subtotalAmount: 85000,
        gstAmount: 15300,
        totalAmount: 100300,
        paymentMethod: "NEFT · HDFC Corporate",
        lineItemIds: ["BILL-1029"],
      },
    ],
    notifications: [
      {
        id: "emp-upd-0",
        portal: "employer",
        title: "Aditi Sharma vetted by SuperHire",
        description: "Staff ML Engineer, Gemini Inference · 98% fit · Ready for review",
        time: "1h ago",
        unread: true,
        candidateId: 1013,
        kind: "candidate",
        avatarInitials: "AS",
      },
      {
        id: "emp-upd-0b",
        portal: "employer",
        title: "Raghavendra Hegde vetted by SuperHire",
        description: "Senior Distributed Systems Engineer, Google Pay · 96% fit · Ready for review",
        time: "2h ago",
        unread: true,
        candidateId: 1014,
        kind: "candidate",
        avatarInitials: "RH",
      },
      {
        id: "emp-upd-1",
        portal: "employer",
        title: "Aarav Nair vetted by SuperHire",
        description: "Staff Cloud Infrastructure Engineer · 97% fit · Ready for review",
        time: "3h ago",
        unread: true,
        candidateId: 1001,
        kind: "candidate",
        avatarInitials: "AN",
      },
      {
        id: "emp-upd-2",
        portal: "employer",
        title: "Tanya Kapoor vetted by SuperHire",
        description: "Senior Frontend Engineer · 95% fit · Ready for review",
        time: "5h ago",
        unread: true,
        candidateId: 1002,
        kind: "candidate",
        avatarInitials: "TK",
      },
      {
        id: "emp-upd-3",
        portal: "employer",
        title: "30-day retention milestone approaching",
        description: "Vikramaditya Rao · Day 21 of 30 · Staff Cloud Infrastructure Engineer",
        time: "1d ago",
        unread: false,
        candidateId: 1005,
        kind: "billing",
        avatarInitials: "VR",
      },
      {
        id: "emp-upd-4",
        portal: "employer",
        title: "Invoice SH-INV-2026-1101 settled (₹88,500)",
        description: "Meenakshi Sundaram · Closure placement + 18% GST",
        time: "6d ago",
        unread: false,
        kind: "billing",
      },
      {
        id: "rec-upd-1",
        portal: "recruiter",
        title: "Rohan Mehta moved to Interview",
        description: "Senior Frontend Engineer · Google",
        time: "18m ago",
        unread: true,
        candidateId: 1,
        kind: "candidate",
        avatarInitials: "RM",
      },
      {
        id: "rec-upd-2",
        portal: "recruiter",
        title: "Commission payout settled (₹1,45,000)",
        description: "Invoice #SH-2041 credited to HDFC Bank",
        time: "2h ago",
        unread: true,
        kind: "billing",
      },
      {
        id: "rec-upd-3",
        portal: "recruiter",
        title: "Priya Nair shortlisted by employer",
        description: "Senior Backend Engineer, Payments Platform · Razorpay",
        time: "5h ago",
        unread: true,
        candidateId: 2,
        kind: "candidate",
        avatarInitials: "PN",
      },
      {
        id: "rec-upd-4",
        portal: "recruiter",
        title: "New priority role posted by Google",
        description: "Staff Cloud Infrastructure Engineer · ₹85,000 closure",
        time: "1d ago",
        unread: false,
        jobId: 101,
        kind: "job",
        avatarUrl: logoUrl("google.com"),
      },
      ...INTERNAL_SEED_NOTIFICATIONS,
    ],
  };
}
