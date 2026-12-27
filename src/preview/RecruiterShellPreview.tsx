import { useEffect, useState } from "react";
import {
  ArrowLeftRightIcon,
  BriefcaseBusinessIcon,
  CircleCheckBigIcon,
  CookieIcon,
  HandCoinsIcon,
  LayoutGridIcon,
  LogOutIcon,
  MailIcon,
  SettingsIcon,
  ShieldCheckIcon,
  UsersRoundIcon,
} from "@/components/shared/Icon";
import { toast } from "@/components/shared/Toast";
import { getAvatarVariant } from "@/components/shared/Avatar";
import { SideNavbar } from "@/components/shared/SideNavbar";
import type { NavEntry, SideNavbarUpdateItem } from "@/components/shared/SideNavbar";
import { Button } from "@/components/shared/Button";
import { PageHeader } from "@/components/shared/PageHeader";
import { JobCard } from "@/components/shared/JobCard";
import { JobDetail } from "@/components/recruiter/JobDetail";
import { SubmitCandidate } from "@/components/recruiter/SubmitCandidate";
import type { JobDetailData } from "@/components/recruiter/JobDetail";
import { CandidateCard } from "@/components/shared/CandidateCard";
import {
  CANDIDATE_FILTER_OPTIONS,
  CandidateSortFilterBar,
} from "@/components/shared/CandidateSortFilterBar";
import type { CandidateFilterState } from "@/components/shared/CandidateSortFilterBar";
import { SelectRoleForCandidate } from "@/components/recruiter/SelectRoleForCandidate";
import type { ClaimedRoleItem } from "@/components/recruiter/SelectRoleForCandidate";
import type { CandidateFormValues } from "@/components/recruiter/SubmitCandidate";
import type { CandidateItem } from "@/proto/candidate-cards/data";
import {
  buildCandidateProfile,
} from "@/proto/candidate-profile/profileData";
import { CandidateDetail } from "@/components/recruiter/CandidateDetail";
import type { CandidateDetail as CandidateDetailData } from "@/proto/candidate-panel/data";
import {
  FILTER_OPTIONS,
  SortFilterBar,
} from "@/components/shared/SortFilterBar";
import type { FilterState } from "@/components/shared/SortFilterBar";
import {
  formatPackage,
  formatLocations,
  locationsTitle,
} from "@/lib/format";
import {
  addPrivateNote,
  claimMarketplaceJob,
  deletePrivateNote,
  logoUrl,
  markAllNotificationsRead,
  markNotificationRead,
  restoreMarketplaceCandidate,
  submitMarketplaceCandidate,
  unclaimMarketplaceJob,
  updateMarketplaceCandidateProfile,
  updatePrivateNote,
  updateRecruiterSettings,
  useMarketplaceStore,
  withdrawMarketplaceCandidate,
  type BadgeKind,
  type MarketplaceCandidate,
  type MarketplaceJob,
} from "@/store";
import styles from "./RecruiterShellPreview.module.css";

import logo from "@/components/shared/SideNavbar/assets/logo.svg";
import avatar from "@/components/shared/SideNavbar/assets/avatar-sample.png";
import { RecruiterDashboard } from "@/components/recruiter/RecruiterDashboard";
import { RecruiterEarnings } from "@/components/recruiter/RecruiterEarnings";
import type { EarningsNavigationPreset } from "@/components/recruiter/RecruiterEarnings";
import { RecruiterSettings } from "@/components/recruiter/RecruiterSettings";

const navItems: NavEntry[] = [
  { id: "dashboard", label: "Overview", icon: LayoutGridIcon },
  { id: "explore", label: "Explore", icon: BriefcaseBusinessIcon },
  { id: "claimed", label: "Claimed", icon: CircleCheckBigIcon },
  { id: "track", label: "Track", icon: UsersRoundIcon },
  { id: "earnings", label: "Earnings", icon: HandCoinsIcon },
];

const emptyFilters: FilterState = {
  commission: [],
  experience: [],
  location: [],
};

const emptyCandidateFilters: CandidateFilterState = {
  status: [],
  company: [],
};

function parseExperienceYears(exp: string): number {
  const match = exp.match(/\d+/);
  return match ? parseInt(match[0], 10) : 0;
}

function parseCtcLpa(ctc: string): number {
  const match = ctc.match(/\d+/);
  return match ? parseInt(match[0], 10) : 0;
}

function parseCommissionAmount(comm: string): number {
  const clean = comm.replace(/[^\d]/g, "");
  return clean ? parseInt(clean, 10) : 0;
}

function parseMatchScore(score?: string): number {
  if (!score) return 0;
  const match = score.match(/(\d+)/);
  return match ? parseInt(match[1], 10) : 0;
}

function parseStageDurationMinutes(duration?: string): number {
  if (!duration) return Number.MAX_SAFE_INTEGER;
  const lower = duration.toLowerCase();
  if (lower.includes("just now") || lower.includes("today")) return 0;
  const minMatch = lower.match(/(\d+)\s*m\b/);
  if (minMatch) return parseInt(minMatch[1], 10);
  const hrMatch = lower.match(/(\d+)\s*h/);
  if (hrMatch) return parseInt(hrMatch[1], 10) * 60;
  const dayMatch = lower.match(/(\d+)\s*d/);
  if (dayMatch) return parseInt(dayMatch[1], 10) * 1440;
  const wkMatch = lower.match(/(\d+)\s*w/);
  if (wkMatch) return parseInt(wkMatch[1], 10) * 10080;
  return Number.MAX_SAFE_INTEGER;
}

function parseSubmittedDays(sub: string): number {
  const lower = sub.toLowerCase();
  if (lower.includes("today") || lower.includes("hour") || lower.includes("h ago")) return 0;
  if (lower.includes("yesterday")) return 1;
  const daysMatch = lower.match(/(\d+)\s*d/);
  if (daysMatch) return parseInt(daysMatch[1], 10);
  const weeksMatch = lower.match(/(\d+)\s*w/);
  if (weeksMatch) return parseInt(weeksMatch[1], 10) * 7;
  return 999;
}

function toRecruiterDetail(c: MarketplaceCandidate): CandidateDetailData {
  const doneCount = c.stages.filter((st) => st.state === "done").length;
  return {
    item: c,
    name: c.name,
    initials: c.initials,
    designation: c.designation,
    experience: c.experience,
    location: c.location,
    resumeName: c.resumeName,
    resumeSize: c.resumeSize,
    company: c.company,
    domain: c.domain,
    jobTitle: c.role,
    commission: c.commission,
    commissionNote: c.commissionLabel,
    earningModel: c.earningModel,
    progressHeadline: `${doneCount} of 6 milestones reached`,
    milestonesReached: doneCount,
    totalMilestones: 6,
    stages: c.stages,
    latest: {
      statusLabel: c.stageName,
      waitingDuration: c.stageDuration,
      updateText: c.stageSubtext,
    },
    activities: c.activities,
    recruiterNotes: c.recruiterPrivateNotes,
    employerNotes: [],
    currentCtc: c.currentCtc,
    expectedCtc: c.expectedCtc,
    noticePeriod: c.noticePeriod,
    email: c.email,
    phone: c.phone,
  };
}

function buildInitialCandidateValues(c: CandidateItem): Partial<CandidateFormValues> {
  const detail = toRecruiterDetail(c as MarketplaceCandidate);
  const profile = buildCandidateProfile(detail);
  const expMatch = c.experience.match(/[\d.]+/);
  const curCtcMatch = c.currentCtc.match(/[\d.]+/);
  const expCtcMatch = c.expectedCtc.match(/[\d.]+/);
  const mockResume =
    typeof File !== "undefined"
      ? new File(
        ["Candidate resume on file"],
        profile.resumeFileName || detail.resumeName || `${c.name.replace(/\s+/g, "_")}_Resume.pdf`,
        { type: "application/pdf" }
      )
      : null;

  const portfolioLink = profile.links.find((l) => l.label.toLowerCase() === "portfolio");

  return {
    name: c.name,
    email: detail.email || `${c.name.toLowerCase().replace(/\s+/g, ".")}@gmail.com`,
    phoneCode: "+91",
    phone: detail.phone.replace(/[^\d]/g, "").slice(-10) || "9845061834",
    location: profile.location || `${c.location}, India`,
    workModePreference: profile.workModePreference || "Any",
    experience: expMatch ? expMatch[0] : "5",
    working: "Yes",
    company: detail.designation.includes(" at ") ? detail.designation.split(" at ")[1] : "Zeta",
    currentCtc: curCtcMatch ? curCtcMatch[0] : "32",
    expectedCtc: expCtcMatch ? expCtcMatch[0] : "45",
    expectedCtcNegotiable: "No",
    notice: c.noticePeriod || "30 days",
    noticeNegotiable: "Yes",
    education: "BE/B.Tech from Tier 1 College (IIT, BITS, NIT, DTU etc)",
    educationList: profile.education.map((edu) => {
      const [startYear = "2016", endYear = "2020"] = edu.duration.split(/\s*[–-]\s*/);
      return {
        id: edu.id,
        degree: edu.degree,
        institution: edu.institution,
        startYear: startYear.trim(),
        endYear: endYear.trim(),
        location: edu.location,
        grade: edu.grade,
      };
    }),
    workExperienceList: profile.workExperience.map((exp) => {
      const [startDate = "Jan 2022", endDate = "Present"] = exp.duration.split(/\s*[–-]\s*/);
      return {
        id: exp.id,
        role: exp.role,
        company: exp.company,
        startDate: startDate.trim(),
        endDate: endDate.trim(),
        location: exp.location,
        workMode: "Hybrid",
        isCurrent: Boolean(exp.current) || endDate.trim().toLowerCase() === "present",
        highlightsText: exp.highlights.join("\n"),
      };
    }),
    projectsList: profile.projects.map((proj) => ({
      id: proj.id,
      title: proj.title,
      subtitle: proj.subtitle,
      description: proj.description,
    })),
    certificationsList: profile.certifications.map((cert) => ({
      id: cert.id,
      name: cert.name,
      issuer: cert.issuer,
      issuedDate: cert.issuedDate,
      credentialId: cert.credentialId,
    })),
    skillsList: profile.skills,
    linkedin: `linkedin.com/in/${c.name.toLowerCase().replace(/\s+/g, "-")}`,
    github: c.github ? c.github.replace(/^https?:\/\//, "") : `github.com/${c.name.toLowerCase().replace(/\s+/g, "-")}`,
    portfolio: portfolioLink ? portfolioLink.handle : `${c.name.toLowerCase().replace(/\s+/g, "-")}.dev`,
    resume: mockResume,
    verifiedRequirements: (c as MarketplaceCandidate).verifiedRequirements ?? [],
    remarks: (c as MarketplaceCandidate).submissionRemarks ?? "",
  };
}

export function RecruiterShellPreview({
  initialTab,
}: {
  initialTab?:
  | "dashboard"
  | "overview"
  | "explore"
  | "claimed"
  | "track"
  | "earnings"
  | "settings";
} = {}) {
  const store = useMarketplaceStore();
  const DUMMY_JOBS = store.jobs;
  const candidates = store.candidates.filter((c) => c.recruiterId !== "other-recruiter");
  const claimedJobIds = store.claimedJobIds;
  const detailFor = (job: MarketplaceJob): JobDetailData => job;

  const [addRoleCandidate, setAddRoleCandidate] = useState<MarketplaceCandidate | null>(null);
  const [addRoleJob, setAddRoleJob] = useState<MarketplaceJob | null>(null);
  const [editingCandidate, setEditingCandidate] = useState<MarketplaceCandidate | null>(null);
  const [earningsPreset, setEarningsPreset] =
    useState<EarningsNavigationPreset | null>(null);
  const [active, setActive] = useState<string>(() => {
    if (initialTab) return initialTab === "overview" ? "dashboard" : initialTab;
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const tab = params.get("tab") || params.get("page");
      if (
        tab === "dashboard" ||
        tab === "overview" ||
        tab === "claimed" ||
        tab === "explore" ||
        tab === "track" ||
        tab === "earnings" ||
        tab === "settings"
      )
        return tab === "overview" ? "dashboard" : tab;
    }
    return "dashboard";
  });
  const [query, setQuery] = useState("");
  const [filters, setFilters] = useState<FilterState>(emptyFilters);
  const [sort, setSort] = useState("recommended");
  const [candidateFilters, setCandidateFilters] = useState<CandidateFilterState>(emptyCandidateFilters);
  const [candidateSort, setCandidateSort] = useState("recent-update");
  const [selectedId, setSelectedId] = useState<number | null>(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const raw = params.get("job") || params.get("candidate");
      if (raw) {
        const parsed = Number(raw);
        if (Number.isFinite(parsed) && parsed > 0) return parsed;
      }
    }
    return null;
  });
  const [panelMode, setPanelMode] = useState<"detail" | "submit">("detail");

  useEffect(() => {
    if (typeof window === "undefined") return;
    const url = new URL(window.location.href);
    url.searchParams.delete("job");
    url.searchParams.delete("candidate");
    if (selectedId !== null) {
      if (active === "track") {
        url.searchParams.set("candidate", String(selectedId));
      } else if (active === "explore" || active === "claimed") {
        url.searchParams.set("job", String(selectedId));
      }
    }
    window.history.replaceState({}, "", url.toString());
  }, [active, selectedId]);

  useEffect(() => {
    if (selectedId === null) return;
    const rafId = window.requestAnimationFrame(() => {
      const el = document.querySelector(`.${styles.cardSelected}`);
      if (el instanceof HTMLElement) {
        el.scrollIntoView({ block: "nearest", behavior: "smooth" });
      }
    });
    return () => window.cancelAnimationFrame(rafId);
  }, [selectedId, active]);

  // Close Add Another Role overlay on Escape
  useEffect(() => {
    if (!addRoleCandidate) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setAddRoleCandidate(null);
        setAddRoleJob(null);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [addRoleCandidate]);

  const isDashboard = active === "dashboard";
  const isEarnings = active === "earnings";
  const isSettings = active === "settings";
  const isClaimed = active === "claimed";
  const isTrack = active === "track";

  const pageTitle = isTrack ? "Track candidates" : isClaimed ? "Claimed roles" : "Explore roles";
  const actionLabel = isClaimed ? "Submit candidate" : "Claim role";

  const handleNavSelect = (id: string) => {
    setActive(id);
    setSelectedId(null);
    setAddRoleCandidate(null);
    setAddRoleJob(null);
    setEditingCandidate(null);
    setPanelMode("detail");
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      url.searchParams.set("tab", id);
      window.history.replaceState({}, "", url.toString());
    }
  };

  const navigateToEarnings = (preset?: EarningsNavigationPreset) => {
    setEarningsPreset(preset ?? null);
    setActive("earnings");
    setSelectedId(null);
    setAddRoleCandidate(null);
    setAddRoleJob(null);
    setEditingCandidate(null);
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      url.searchParams.set("tab", "earnings");
      window.history.replaceState({}, "", url.toString());
    }
  };

  /** Never open side panel on overview; always route directly to relevant section */
  const navigateToCandidate = (
    candidateId: number,
    editCand: MarketplaceCandidate | null = null
  ) => {
    setActive("track");
    setSelectedId(candidateId);
    setEditingCandidate(editCand);
    setAddRoleCandidate(null);
    setAddRoleJob(null);
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      url.searchParams.set("tab", "track");
      window.history.replaceState({}, "", url.toString());
    }
  };

  const navigateToJob = (jobId: number) => {
    const targetTab = claimedJobIds.includes(jobId) ? "claimed" : "explore";
    setActive(targetTab);
    setSelectedId(jobId);
    setPanelMode("detail");
    setEditingCandidate(null);
    setAddRoleCandidate(null);
    setAddRoleJob(null);
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      url.searchParams.set("tab", targetTab);
      window.history.replaceState({}, "", url.toString());
    }
  };

  function findJobForCandidate(candidate: MarketplaceCandidate): MarketplaceJob {
    const byId = DUMMY_JOBS.find((j) => j.id === candidate.jobId);
    if (byId) return byId;
    const byExact = DUMMY_JOBS.find(
      (j) =>
        j.company.toLowerCase() === candidate.company.toLowerCase() &&
        j.role.toLowerCase() === candidate.role.toLowerCase()
    );
    if (byExact) return byExact;
    const byCompany = DUMMY_JOBS.find(
      (j) => j.company.toLowerCase() === candidate.company.toLowerCase()
    );
    if (byCompany) return byCompany;
    return DUMMY_JOBS[0];
  }

  const handleEditCandidate = (c: MarketplaceCandidate) => {
    setEditingCandidate(c);
    setSelectedId(c.id);
    setAddRoleCandidate(null);
    setAddRoleJob(null);
  };

  const handleUpdateCandidate = (
    candidateId: number,
    values: CandidateFormValues
  ) => {
    const candidateName = values.name?.trim() || "Candidate";
    updateMarketplaceCandidateProfile(candidateId, values);
    toast.success(`Candidate details updated`, {
      description: `Saved changes to ${candidateName}'s profile.`,
    });
  };

  const isSplit = !isDashboard && !isEarnings && !isSettings && selectedId !== null;
  const selectedJob =
    !isDashboard && !isEarnings && !isSettings && !isTrack
      ? DUMMY_JOBS.find((j) => j.id === selectedId) ?? null
      : null;
  const selectedCandidate =
    !isDashboard && !isEarnings && !isSettings && isTrack
      ? candidates.find((c) => c.id === selectedId) ?? null
      : null;

  // In "claimed" mode, filter to only show jobs that have been claimed
  const claimedJobsList: ClaimedRoleItem[] = DUMMY_JOBS
    .filter((j) => claimedJobIds.includes(j.id))
    .map((j) => ({
      id: j.id,
      company: j.company,
      domain: j.domain,
      role: j.role,
      packageLabel: formatPackage(j.pkg),
      experience: j.experience,
      location: formatLocations(j.locations),
      mode: j.mode,
      jobType: j.jobType,
      commission: j.commission,
      earningModel: j.earningModel,
      badge: j.badge,
      mustHaves: detailFor(j).mustHaves,
    }));

  const handleCreateCandidateSubmission = (
    values: CandidateFormValues,
    sourceCandidate: MarketplaceCandidate | null,
    targetJob: MarketplaceJob
  ) => {
    const newCandidate = submitMarketplaceCandidate(values, sourceCandidate, targetJob);

    if (sourceCandidate) {
      toast.success(`Candidate submitted for ${targetJob.role}`, {
        description: `Forwarded ${newCandidate.name} to ${targetJob.company} for review.`,
      });
      setAddRoleCandidate(null);
      setAddRoleJob(null);
      setSelectedId(newCandidate.id);
    } else {
      toast.success(`Submitted ${newCandidate.name} for ${targetJob.company}`, {
        description: `Forwarded to ${targetJob.company} for review — track progress on Track page.`,
      });
    }
  };

  const visibleJobs = DUMMY_JOBS.filter((job) => {
    if (isClaimed) {
      // Only show jobs in the claimed list
      if (!claimedJobIds.includes(job.id)) return false;
    } else {
      // In explore mode, exclude jobs that have already been claimed or are closed/paused/filled
      if (claimedJobIds.includes(job.id)) return false;
      const isFilled = job.openings > 0 && job.filledCount >= job.openings;
      if (
        job.status === "closed" ||
        job.status === "paused" ||
        job.badge === "closed" ||
        job.badge === "paused" ||
        isFilled
      ) {
        return false;
      }
    }

    if (query.trim()) {
      const q = query.toLowerCase();
      const matches =
        job.role.toLowerCase().includes(q) ||
        job.company.toLowerCase().includes(q) ||
        job.locations.some((l) => l.toLowerCase().includes(q)) ||
        job.mode.toLowerCase().includes(q);
      if (!matches) return false;
    }

    // Commission filter: empty = all models; "shortlist" or "closure" isolates model
    if (filters.commission.length > 0) {
      const wantShortlist = filters.commission.includes("shortlist");
      const wantClosure = filters.commission.includes("closure");
      const model = job.earningModel || "shortlist";
      if (wantShortlist && model !== "shortlist") return false;
      if (wantClosure && model !== "closure") return false;
    }

    // Experience filter
    if (filters.experience.length > 0) {
      const expYears = parseExperienceYears(job.experience);
      const matchesExp = filters.experience.some((range) => {
        if (range === "0") return expYears === 0;
        if (range === "1-2") return expYears >= 1 && expYears <= 2;
        if (range === "3-5") return expYears >= 3 && expYears <= 5;
        if (range === "6-8") return expYears >= 6 && expYears <= 8;
        if (range === "9+") return expYears >= 9;
        return true;
      });
      if (!matchesExp) return false;
    }

    // Location filter
    if (filters.location.length > 0) {
      const matchesLoc = filters.location.some((loc) => {
        if (loc === "remote") {
          return (
            job.mode.toLowerCase() === "remote" ||
            job.locations.some((l) => l.toLowerCase() === "remote")
          );
        }
        return job.locations.some((l) => l.toLowerCase().includes(loc));
      });
      if (!matchesLoc) return false;
    }

    return true;
  }).sort((a, b) => {
    switch (sort) {
      case "newest":
        return b.id - a.id;
      case "oldest":
        return a.id - b.id;
      case "highest-commission":
        return parseCommissionAmount(b.commission) - parseCommissionAmount(a.commission);
      case "highest-salary":
        return b.pkg.max - a.pkg.max;
      case "recommended":
      default: {
        const tier = (badge?: BadgeKind) => {
          if (badge === "priority") return 0;
          if (badge === "just-in") return 1;
          if (badge === "paused") return 3;
          if (badge === "closed") return 4;
          return 2;
        };
        const tierDiff = tier(a.badge) - tier(b.badge);
        if (tierDiff !== 0) return tierDiff;
        const commDiff =
          parseCommissionAmount(b.commission) - parseCommissionAmount(a.commission);
        return commDiff !== 0 ? commDiff : a.id - b.id;
      }
    }
  });

  const tabJobs = DUMMY_JOBS.filter((job) =>
    isClaimed ? claimedJobIds.includes(job.id) : !claimedJobIds.includes(job.id),
  );

  const jobFilterOptions = FILTER_OPTIONS.map((group) => {
    if (group.id === "commission") {
      return {
        ...group,
        options: group.options.filter((opt) =>
          tabJobs.some((j) => j.earningModel === opt.value),
        ),
      };
    }
    if (group.id === "experience") {
      return {
        ...group,
        options: group.options.filter((opt) =>
          tabJobs.some((j) => {
            const expYears = parseExperienceYears(j.experience);
            if (opt.value === "0") return expYears === 0;
            if (opt.value === "1-2") return expYears >= 1 && expYears <= 2;
            if (opt.value === "3-5") return expYears >= 3 && expYears <= 5;
            if (opt.value === "6-8") return expYears >= 6 && expYears <= 8;
            if (opt.value === "9+") return expYears >= 9;
            return true;
          }),
        ),
      };
    }
    if (group.id === "location") {
      return {
        ...group,
        options: group.options.filter((opt) =>
          tabJobs.some((j) => {
            if (opt.value === "remote") {
              return (
                j.mode.toLowerCase() === "remote" ||
                j.locations.some((l) => l.toLowerCase() === "remote")
              );
            }
            return j.locations.some((l) =>
              l.toLowerCase().includes(opt.value),
            );
          }),
        ),
      };
    }
    return group;
  }).filter((group) => group.options.length > 0);

  const trackFilterOptions = CANDIDATE_FILTER_OPTIONS.map((group) => {
    if (group.id === "status") {
      const presentStatuses = new Set(candidates.map((c) => c.status));
      return {
        ...group,
        options: group.options.filter((opt) =>
          presentStatuses.has(opt.value as CandidateItem["status"]),
        ),
      };
    }
    if (group.id === "company") {
      const uniqueCompanies = Array.from(
        new Set(candidates.map((c) => c.company)),
      ).sort((a, b) => a.localeCompare(b));
      return {
        ...group,
        options: uniqueCompanies.map((company) => ({
          value: company,
          label: company,
        })),
      };
    }
    return group;
  }).filter((group) => group.options.length > 0);

  // Visible candidates filtered by query and candidateFilters, sorted by candidateSort
  const visibleCandidates = candidates.filter((c) => {
    // 1. Search query
    const q = query.trim().toLowerCase();
    if (q) {
      const matchesSearch =
        c.name.toLowerCase().includes(q) ||
        c.company.toLowerCase().includes(q) ||
        c.role.toLowerCase().includes(q) ||
        c.location.toLowerCase().includes(q) ||
        c.status.toLowerCase().includes(q) ||
        c.topSkills.some((s) => s.toLowerCase().includes(q));
      if (!matchesSearch) return false;
    }

    // 2. Status filter
    if (candidateFilters.status.length > 0) {
      const match = candidateFilters.status.some((st) => {
        if (st === "employer-review" && (c.status === "employer-review" || c.status === "under-review")) return true;
        return c.status === st;
      });
      if (!match) return false;
    }

    // 3. Company filter
    if (candidateFilters.company.length > 0) {
      if (!candidateFilters.company.includes(c.company)) return false;
    }

    return true;
  }).sort((a, b) => {
    switch (candidateSort) {
      case "recent-update":
        return (
          parseStageDurationMinutes(a.stageDuration) -
          parseStageDurationMinutes(b.stageDuration)
        );
      case "newest":
        return parseSubmittedDays(a.submitted) - parseSubmittedDays(b.submitted);
      case "oldest":
        return parseSubmittedDays(b.submitted) - parseSubmittedDays(a.submitted);
      case "name-asc":
        return a.name.localeCompare(b.name);
      case "name-desc":
        return b.name.localeCompare(a.name);
      case "ctc-desc":
        return parseCtcLpa(b.expectedCtc) - parseCtcLpa(a.expectedCtc);
      case "ctc-asc":
        return parseCtcLpa(a.expectedCtc) - parseCtcLpa(b.expectedCtc);
      case "exp-desc":
        return parseExperienceYears(b.experience) - parseExperienceYears(a.experience);
      case "commission-desc":
        return parseCommissionAmount(b.commission) - parseCommissionAmount(a.commission);
      case "match-desc":
        return parseMatchScore(b.matchScore) - parseMatchScore(a.matchScore);
      default:
        return 0;
    }
  });

  // Claim or unclaim a job
  const claimJob = (job: MarketplaceJob) => {
    if (!claimedJobIds.includes(job.id)) {
      claimMarketplaceJob(job.id);
      toast.success("Claimed role", {
        description: `${job.role} at ${job.company}`,
        action: {
          label: "Undo",
          onClick: () => {
            unclaimMarketplaceJob(job.id);
            if (selectedId === job.id) setSelectedId(null);
          },
        },
      });
    } else {
      unclaimMarketplaceJob(job.id);
      toast.error("Unclaimed role", {
        description: `${job.role} at ${job.company}`,
      });
    }
  };

  const unclaimJob = (job: MarketplaceJob) => {
    unclaimMarketplaceJob(job.id);
    if (selectedId === job.id) setSelectedId(null);
    toast.error("Unclaimed role", {
      description: `${job.role} at ${job.company}`,
      action: {
        label: "Undo",
        onClick: () => {
          claimMarketplaceJob(job.id);
        },
      },
    });
  };

  const copyJobLink = (job: MarketplaceJob) => {
    const origin = typeof window !== "undefined" ? window.location.origin : "https://superhire.com";
    const path = typeof window !== "undefined" ? window.location.pathname : "";
    const url = `${origin}${path}?tab=explore&job=${job.id}`;
    if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(url).catch(() => { });
    }
    toast.success("Job link copied", {
      description: `${job.role} at ${job.company} link copied to clipboard.`,
    });
  };

  const downloadJobDescription = (job: MarketplaceJob) => {
    const detail = detailFor(job);
    const content = [
      `JOB DESCRIPTION: ${detail.role}`,
      `Company: ${detail.company}`,
      `Package: ${detail.packageLabel}`,
      `Experience: ${detail.experience}`,
      `Location: ${detail.locationFull || detail.location} (${detail.mode})`,
      `Openings: ${detail.openings}`,
      "",
      ...(detail.skills && detail.skills.length > 0
        ? ["SKILLS:", ...detail.skills.map((s) => `• ${s}`), ""]
        : []),
      "ABOUT THE ROLE:",
      detail.aboutRole || detail.overview || "",
      "",
      "WHAT YOU'LL DO:",
      ...(detail.responsibilities || []).map((r) => `• ${r}`),
      "",
      "WHAT WE'RE LOOKING FOR:",
      ...(detail.requirements || []).map((req) => `• ${req}`),
      "",
      "ROLE EXPECTATIONS:",
      `• Experience: ${detail.experience}`,
      `• Employment: ${detail.jobType}`,
      `• Work mode: ${detail.mode}`,
      `• Location: ${detail.locationFull || detail.location}`,
      `• Openings: ${detail.openings}`,
      ...(detail.disclaimer ? ["", detail.disclaimer] : []),
    ].join("\n").trim();

    if (typeof window !== "undefined") {
      const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
      const link = document.createElement("a");
      link.href = URL.createObjectURL(blob);
      link.download = `${job.company.replace(/[^a-z0-9]/gi, "_")}_${job.role.replace(/[^a-z0-9]/gi, "_")}_JD.txt`;
      link.click();
      URL.revokeObjectURL(link.href);
    }

    toast.success("Job details downloaded", {
      description: `${job.company} - ${job.role} saved.`,
    });
  };

  // Close the detail panel on Escape.
  useEffect(() => {
    if (!isSplit) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelectedId(null);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [isSplit]);

  const updateItems: SideNavbarUpdateItem[] = store.notifications
    .filter((n) => n.portal === "recruiter")
    .map((n) => ({
      id: n.id,
      title: n.title,
      description: n.description,
      time: n.time,
      unread: n.unread,
      initials: n.avatarInitials,
      avatarVariant: n.avatarInitials ? getAvatarVariant(n.title) : undefined,
      avatarUrl: n.avatarUrl,
      icon: n.kind === "billing" ? HandCoinsIcon : BriefcaseBusinessIcon,
      iconTone: n.kind === "billing" ? "success" : "brand",
      onClick: () => {
        markNotificationRead(n.id);
        if (n.candidateId) {
          navigateToCandidate(n.candidateId);
        } else if (n.jobId) {
          navigateToJob(n.jobId);
        } else if (n.kind === "billing") {
          navigateToEarnings({ scrollToSection: "payouts" });
        }
      },
    }));

  return (
    <div className={styles.shell}>
      <SideNavbar
        logo={logo}
        items={navItems}
        activeId={active}
        onSelect={handleNavSelect}
        updates={{
          label: "Updates",
          items: updateItems,
          onMarkAllRead: () => markAllNotificationsRead("recruiter"),
        }}
        user={{
          avatarUrl: avatar,
          name: store.recruiterSettings?.fullName ?? "Aisha Khan",
          email: store.recruiterSettings?.email ?? "aisha.khan@superhire.ai",
          menuItems: [
            {
              id: "switch-portal",
              label: "Switch to Employer Portal",
              icon: ArrowLeftRightIcon,
              onClick: () => {
                if (typeof window !== "undefined") {
                  window.location.assign("/employer");
                }
              },
            },
            {
              id: "switch-internal",
              label: "Switch to Internal Admin",
              icon: ShieldCheckIcon,
              onClick: () => {
                if (typeof window !== "undefined") {
                  window.location.assign("/internal");
                }
              },
            },
            {
              id: "support",
              label: "Help & support",
              icon: MailIcon,
              onClick: () => toast.info("Help & support", { description: "Opening recruiter help center" }),
            },
            {
              id: "privacy",
              label: "Privacy and cookies",
              icon: CookieIcon,
              onClick: () => toast("Privacy and cookies"),
            },
            {
              id: "settings",
              label: "Settings",
              icon: SettingsIcon,
              onClick: () => handleNavSelect("settings"),
            },
            {
              id: "sign-out",
              label: "Sign out",
              icon: LogOutIcon,
              tone: "danger",
              onClick: () => toast("Signed out"),
            },
          ],
        }}
      />

      <main className={`${styles.content} ${isSplit ? styles.contentSplit : ""}`}>
        {/* Left column: header + filter bar + card list. In split view this
            column narrows; the detail panel sits beside it at full height. */}
        <div className={styles.leftCol}>
          {isSettings ? (
            <RecruiterSettings
              initialSettings={store.recruiterSettings}
              onSaveSettings={updateRecruiterSettings}
            />
          ) : isDashboard ? (
            <RecruiterDashboard
              liveCandidates={candidates}
              claimedJobs={claimedJobsList}
              selectedCandidateId={null}
              onNavigateToCandidates={(statuses, label) => {
                setCandidateFilters({
                  status: statuses ?? [],
                  company: [],
                });
                handleNavSelect("track");
                if (label) {
                  toast.info(`Filtered candidate list: ${label}`);
                }
              }}
              onSelectCandidate={(candidateId) => {
                navigateToCandidate(candidateId);
              }}
              onEditCandidate={(candidateId, reason) => {
                const cand =
                  candidates.find((c) => c.id === candidateId) ?? candidates[0];
                navigateToCandidate(cand.id, cand);
                if (reason) {
                  toast.info(`Editing ${cand.name}`, {
                    description: reason,
                  });
                }
              }}
              onSelectRole={(jobId) => {
                navigateToJob(jobId);
              }}
              onExploreJobs={() => {
                handleNavSelect("explore");
              }}
              onNavigateToEarnings={(preset) => {
                navigateToEarnings(preset);
              }}
            />
          ) : isEarnings ? (
            <RecruiterEarnings
              liveCandidates={candidates}
              initialPreset={earningsPreset}
              onConsumePreset={() => setEarningsPreset(null)}
              onNavigateToCandidate={(candidateId) => {
                navigateToCandidate(candidateId);
              }}
              onNavigateToJob={(jobId) => {
                navigateToJob(jobId);
              }}
            />
          ) : (
            <>
              <PageHeader
                title={pageTitle}
                search={{
                  placeholder: isTrack
                    ? "Search by candidate, role, or company"
                    : "Search by role, company, or keyword",
                  value: query,
                  onChange: setQuery,
                }}
              />

              {isTrack ? (
                <CandidateSortFilterBar
                  filters={candidateFilters}
                  onFiltersChange={setCandidateFilters}
                  sort={candidateSort}
                  onSortChange={setCandidateSort}
                  filterOptions={trackFilterOptions}
                />
              ) : (
                <SortFilterBar
                  filters={filters}
                  onFiltersChange={setFilters}
                  sort={sort}
                  onSortChange={setSort}
                  filterOptions={jobFilterOptions}
                />
              )}

              <div className={styles.body}>
                {isTrack ? (
                  visibleCandidates.length === 0 ? (
                    <div className={styles.emptyState}>
                      <p className={styles.emptyTitle}>No candidates found</p>
                      <p className={styles.emptyBody}>
                        Try adjusting your filters or search query to find candidates.
                      </p>
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => {
                          setCandidateFilters(emptyCandidateFilters);
                          setQuery("");
                        }}
                      >
                        Clear all filters
                      </Button>
                    </div>
                  ) : (
                    <section className={`${styles.cards} ${isSplit ? styles.cardsColumn : ""}`}>
                      {visibleCandidates.map((c) => (
                        <CandidateCard
                          key={c.id}
                          className={c.id === selectedId ? styles.cardSelected : undefined}
                          candidateName={c.name}
                          roleTitle={c.role}
                          company={c.company}
                          initials={c.initials}
                          location={c.location}
                          experience={c.experience}
                          currentCtc={c.currentCtc}
                          expectedCtc={c.expectedCtc}
                          ctcRange={c.ctcRange}
                          noticePeriod={c.noticePeriod}
                          status={c.status}
                          rejectedAtStage={c.rejectedAtStage}
                          rejectedAtRound={c.rejectedAtRound}
                          droppedAtStage={c.droppedAtStage}
                          droppedAtRound={c.droppedAtRound}
                          commission={c.commission}
                          earningModel={c.earningModel}
                          linkedinUrl={`https://linkedin.com/in/${c.name.toLowerCase().replace(/\s+/g, "")}`}
                          githubUrl={c.github}
                          resumeUrl="#"
                          onViewLinkedin={() => {
                            toast.info(`LinkedIn: ${c.name}`, {
                              description: `Opening LinkedIn profile for ${c.name}.`,
                            });
                          }}
                          onViewGithub={
                            c.github
                              ? () => {
                                toast.info(`GitHub: ${c.name}`, {
                                  description: `Opening GitHub profile for ${c.name}.`,
                                });
                              }
                              : undefined
                          }
                          onViewResume={() => {
                            toast.info(`Resume: ${c.name}`, {
                              description: `Viewing submitted resume for ${c.role}.`,
                            });
                          }}
                          onEditCandidate={() => handleEditCandidate(c)}
                          onWithdraw={() => {
                            const removed = withdrawMarketplaceCandidate(c.id);
                            if (selectedId === c.id) setSelectedId(null);
                            if (removed) {
                              toast.error("Candidate withdrawn", {
                                description: `${c.name} (${c.role})`,
                                action: {
                                  label: "Undo",
                                  onClick: () => restoreMarketplaceCandidate(removed),
                                },
                              });
                            } else {
                              toast.info("Candidate marked as withdrawn", {
                                description: `${c.name} (${c.role}) · Employer notified.`,
                              });
                            }
                          }}
                          onClick={() => {
                            setSelectedId(c.id);
                            setEditingCandidate(null);
                            setAddRoleCandidate(null);
                            setAddRoleJob(null);
                          }}
                          actionLabel="Add another role"
                          onAction={
                            c.status !== "joined"
                              ? () => {
                                setSelectedId(c.id);
                                setEditingCandidate(null);
                                setAddRoleCandidate(c);
                                setAddRoleJob(null);
                              }
                              : undefined
                          }
                        />
                      ))}
                    </section>
                  )
                ) : visibleJobs.length === 0 ? (
                  <div className={styles.emptyState}>
                    <p className={styles.emptyTitle}>
                      {isClaimed ? "No claimed roles yet" : "No roles found"}
                    </p>
                    <p className={styles.emptyBody}>
                      {isClaimed
                        ? "Claim roles from the Explore page to start submitting candidates and earning commissions."
                        : "Try adjusting your search keywords or filters to find openings."}
                    </p>
                    {isClaimed && (
                      <Button
                        variant="primary"
                        size="md"
                        onClick={() => handleNavSelect("explore")}
                      >
                        Explore open roles
                      </Button>
                    )}
                  </div>
                ) : (
                  <section
                    className={`${styles.cards} ${isSplit ? styles.cardsColumn : ""}`}
                  >
                    {visibleJobs.map((job) => {
                      const isFilled = job.openings > 0 && job.filledCount >= job.openings;
                      const isJobUnavailable =
                        job.status === "closed" ||
                        job.status === "paused" ||
                        job.badge === "closed" ||
                        job.badge === "paused" ||
                        isFilled;
                      return (
                      <JobCard
                        key={job.id}
                        className={
                          job.id === selectedId ? styles.cardSelected : undefined
                        }
                        company={job.company}
                        companyLogoUrl={logoUrl(job.domain)}
                        roleTitle={job.role}
                        packageLabel={formatPackage(job.pkg)}
                        experience={job.experience}
                        location={formatLocations(job.locations)}
                        locationFull={locationsTitle(job.locations)}
                        mode={job.mode}
                        jobType={job.jobType}
                        commission={job.commission}
                        earningModel={job.earningModel}
                        badge={
                          job.status === "closed" || isFilled
                            ? "closed"
                            : job.status === "paused"
                              ? "paused"
                              : job.badge === "priority" || job.badge === "just-in"
                                ? job.badge
                                : isClaimed &&
                                    (job.badge === "closed" || job.badge === "paused")
                                  ? job.badge
                                  : undefined
                        }
                        actionLabel={actionLabel}
                        isClaimed={isClaimed}
                        onClaim={!isClaimed && !isJobUnavailable ? () => claimJob(job) : undefined}
                        onSubmitCandidate={isClaimed && !isJobUnavailable ? () => { setSelectedId(job.id); setPanelMode("submit"); } : undefined}
                        onUnclaim={isClaimed ? () => unclaimJob(job) : undefined}
                        onCopyLink={() => copyJobLink(job)}
                        onDownloadJd={() => downloadJobDescription(job)}
                        onClick={() => {
                          setSelectedId(job.id);
                          setPanelMode("detail");
                        }}
                        onAction={
                          isJobUnavailable
                            ? () => {
                                toast.info(
                                  job.status === "paused"
                                    ? "Role is paused"
                                    : "Role is closed",
                                  {
                                    description:
                                      "New candidate submissions are disabled while this role is not active.",
                                  }
                                );
                              }
                            : isClaimed
                              ? () => { setSelectedId(job.id); setPanelMode("submit"); }
                              : () => claimJob(job)
                        }
                      />
                      );
                    })}
                  </section>
                )}
              </div>
            </>
          )}
        </div>

        {isSplit && selectedCandidate && (
          <aside className={styles.detail}>
            {addRoleCandidate && addRoleCandidate.id === selectedCandidate.id ? (
              addRoleJob ? (
                <SubmitCandidate
                  key={`${addRoleCandidate.id}-${addRoleJob.id}`}
                  job={detailFor(addRoleJob)}
                  initialValues={buildInitialCandidateValues(addRoleCandidate)}
                  prefillSourceLabel={`Prefilled from ${addRoleCandidate.name}'s ${addRoleCandidate.role} application. Confirm must-have requirements before submitting.`}
                  onBack={() => setAddRoleJob(null)}
                  onClose={() => {
                    setAddRoleCandidate(null);
                    setAddRoleJob(null);
                    setSelectedId(null);
                  }}
                  onSubmit={async (values) => {
                    handleCreateCandidateSubmission(values, addRoleCandidate, addRoleJob);
                    setAddRoleCandidate(null);
                    setAddRoleJob(null);
                  }}
                />
              ) : (
                <SelectRoleForCandidate
                  candidate={addRoleCandidate}
                  claimedJobs={claimedJobsList}
                  existingSubmissions={candidates
                    .filter((item) => item.name.toLowerCase() === addRoleCandidate.name.toLowerCase())
                    .map((item) => ({ company: item.company, role: item.role }))}
                  onSelectJob={(roleItem) => {
                    const fullJob = DUMMY_JOBS.find((j) => j.id === roleItem.id);
                    if (fullJob) setAddRoleJob(fullJob);
                  }}
                  onExploreJobs={() => {
                    setAddRoleCandidate(null);
                    setAddRoleJob(null);
                    handleNavSelect("explore");
                  }}
                  onClose={() => {
                    setAddRoleCandidate(null);
                    setAddRoleJob(null);
                    setSelectedId(null);
                  }}
                />
              )
            ) : editingCandidate && editingCandidate.id === selectedCandidate.id ? (
              <SubmitCandidate
                key={`edit-${editingCandidate.id}`}
                job={detailFor(findJobForCandidate(editingCandidate))}
                initialValues={buildInitialCandidateValues(editingCandidate)}
                submitLabel="Edit candidate"
                onClose={() => {
                  setEditingCandidate(null);
                  setSelectedId(null);
                }}
                onSubmit={async (values) => {
                  handleUpdateCandidate(editingCandidate.id, values);
                  setEditingCandidate(null);
                }}
              />
            ) : (
              <CandidateDetail
                key={selectedCandidate.id}
                detail={toRecruiterDetail(selectedCandidate)}
                onAddNote={(text, visibility, topic) => {
                  addPrivateNote(selectedCandidate.id, "recruiter", text, {
                    visibility,
                    topic,
                  });
                  toast.success(
                    visibility === "private"
                      ? "Private note added"
                      : "Note shared with SuperHire"
                  );
                }}
                onUpdateNote={(noteId, text, visibility, topic) => {
                  updatePrivateNote(selectedCandidate.id, "recruiter", noteId, text, {
                    visibility,
                    topic,
                  });
                  toast.success("Note updated");
                }}
                onDeleteNote={(noteId) => {
                  deletePrivateNote(selectedCandidate.id, "recruiter", noteId);
                  toast("Note deleted");
                }}
                onClose={() => {
                  setSelectedId(null);
                  setEditingCandidate(null);
                }}
              />
            )}
          </aside>
        )}

        {isSplit && selectedJob && (
          <aside className={styles.detail}>
            {panelMode === "submit" ? (
              <SubmitCandidate
                key={selectedJob.id}
                job={detailFor(selectedJob)}
                existingCandidates={candidates}
                getExistingCandidateValues={buildInitialCandidateValues}
                onClose={() => setSelectedId(null)}
                onSubmit={(values) => {
                  handleCreateCandidateSubmission(values, null, selectedJob);
                }}
              />
            ) : (() => {
              const selectedJobClaimed = claimedJobIds.includes(selectedJob.id);
              const selectedJobFilled =
                selectedJob.openings > 0 && selectedJob.filledCount >= selectedJob.openings;
              const selectedJobUnavailable =
                selectedJob.status === "paused" ||
                selectedJob.status === "closed" ||
                selectedJob.badge === "paused" ||
                selectedJob.badge === "closed" ||
                selectedJobFilled;
              return (
                <JobDetail
                  job={detailFor(selectedJob)}
                  actionLabel={selectedJobClaimed ? "Submit candidate" : "Claim role"}
                  onClose={() => setSelectedId(null)}
                  unclaimLabel="Unclaim role"
                  onUnclaim={selectedJobClaimed ? () => unclaimJob(selectedJob) : undefined}
                  onClaim={() => {
                    if (selectedJobUnavailable) {
                      toast.info(
                        selectedJob.status === "paused" ? "Role is paused" : "Role is closed",
                        {
                          description:
                            "New candidate submissions are disabled while this role is not active.",
                        }
                      );
                      return;
                    }
                    if (selectedJobClaimed) {
                      setPanelMode("submit");
                    } else {
                      claimJob(selectedJob);
                      setSelectedId(null);
                      setPanelMode("detail");
                    }
                  }}
                  onCopyLink={() => copyJobLink(selectedJob)}
                  onDownloadJd={() => downloadJobDescription(selectedJob)}
                />
              );
            })()}
          </aside>
        )}
      </main>
    </div>
  );
}

export default RecruiterShellPreview;
