import { useState } from "react";
import { Stage, type Act } from "@/stageshow-kit";
import { toast } from "@/components/shared/Toast";
import { SideNavbar } from "@/components/shared/SideNavbar";
import type { NavEntry } from "@/components/shared/SideNavbar";
import {
  BriefcaseBusinessIcon,
  CircleCheckBigIcon,
  HandCoinsIcon,
  LayoutGridIcon,
  UsersRoundIcon,
} from "@/components/shared/Icon";
import { PageHeader } from "@/components/shared/PageHeader";
import { SortFilterBar } from "@/components/recruiter/SortFilterBar";
import type { FilterState } from "@/components/recruiter/SortFilterBar";
import { JobCard } from "@/components/recruiter/JobCard";
import { logoUrl } from "@/store";
import { formatPackage, formatLocations, locationsTitle } from "@/lib/format";
import logo from "@/components/shared/SideNavbar/assets/logo.svg";
import "./walkthrough.css";

const navItems: NavEntry[] = [
  { id: "dashboard", label: "Overview", icon: LayoutGridIcon },
  { id: "explore", label: "Explore", icon: BriefcaseBusinessIcon },
  { id: "claimed", label: "Claimed", icon: CircleCheckBigIcon },
  { id: "track", label: "Track", icon: UsersRoundIcon },
  { id: "earnings", label: "Earnings", icon: HandCoinsIcon },
];

// Real seed jobs shown on the Explore screen (unclaimed, not closed/paused).
type Job = {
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
  earningModel: "shortlist" | "closure";
  badge?: "priority" | "just-in";
};

const JOBS: Job[] = [
  {
    id: 2,
    company: "Razorpay",
    domain: "razorpay.com",
    role: "Senior Backend Engineer, Payments Platform",
    pkg: { min: 2800000, max: 4200000 },
    experience: "5–8 yrs",
    locations: ["Bengaluru", "Hyderabad", "Pune", "Remote"],
    mode: "Hybrid",
    jobType: "Full-time",
    commission: "₹2,000",
    earningModel: "shortlist",
  },
  {
    id: 3,
    company: "Stripe",
    domain: "stripe.com",
    role: "Staff Software Engineer, Payments Reliability",
    pkg: { min: 6000000, max: 8000000 },
    experience: "9+ yrs",
    locations: ["Remote"],
    mode: "Remote",
    jobType: "Full-time",
    commission: "₹90,000",
    earningModel: "closure",
    badge: "priority",
  },
  {
    id: 5,
    company: "Swiggy",
    domain: "swiggy.com",
    role: "Engineering Manager, Consumer Growth",
    pkg: { min: 5500000, max: 7500000 },
    experience: "9+ yrs",
    locations: ["Bengaluru"],
    mode: "On-site",
    jobType: "Full-time",
    commission: "₹2,500",
    earningModel: "shortlist",
    badge: "just-in",
  },
];

const FOCAL = 2; // Razorpay card is the one we claim.

type S = {
  claimed: number[];
};

const initial: S = { claimed: [] };
// Poster: focal card showing Claim role, the real toast confirming.
const POSTER: S = { claimed: [FOCAL] };

export function ClaimToSubmit() {
  async function script(a: Act<S>) {
    // Wait for Inter to load before any beat, so the webfont swap (and the
    // one-frame reflow it causes) happens before the animation starts.
    if (typeof document !== "undefined" && "fonts" in document) {
      await document.fonts.ready;
    }
    // Mark the point where fonts are settled and the layout is stable, so the
    // rehearsal gate judges from here, past the one-frame webfont reflow.
    await a.mark("ready");
    await a.wait(700);

    // Beat: travel to the focal card's Claim role button, which the card
    // keeps revealed, and press it.
    await a.move({ at: "claim-2", x: 0.86, y: 0.9 });
    await a.wait(300);
    await a.click();

    // The claim lands and the real toast fires, with a bounded lifetime so it
    // dismisses before the loop restarts (no toast lingering across the seam).
    await a.set({ claimed: [FOCAL] });
    const toastId = toast.success("Claimed role", {
      description: "Senior Backend Engineer, Payments Platform at Razorpay",
      duration: 3200,
    });
    await a.mark("claimed");

    // Hold the confirmed state so it reads.
    await a.wait(3200);

    // Reset for a seamless loop: dismiss the toast and clear the claimed
    // state, return the cursor to rest, then a clean opening beat.
    toast.dismiss(toastId);
    await a.set({ claimed: [] });
    await a.move({ x: 520, y: 300 });
    await a.wait(900);
  }

  return (
    <Stage<S>
      width={1040}
      height={468}
      initial={initial}
      poster={POSTER}
      script={script}
      cursor={{ at: { x: 520, y: 320 } }}
      className="wt"
    >
      {(s, _rect) => <ExploreScreen claimed={s.claimed} />}
    </Stage>
  );
}

function ExploreScreen({ claimed }: { claimed: number[] }) {
  const [filters, setFilters] = useState<FilterState>({
    commission: [],
    experience: [],
    location: [],
  });
  const [sort, setSort] = useState("recommended");

  return (
    <div className="wt-shell">
      <SideNavbar
        logo={logo}
        items={navItems}
        activeId="explore"
        onSelect={() => {}}
      />
      <main className="wt-content">
        <div className="wt-leftcol">
          <PageHeader
            title="Explore roles"
            search={{
              placeholder: "Search by role, company, or keyword",
              value: "",
              onChange: () => {},
            }}
          />
          <SortFilterBar
            filters={filters}
            onFiltersChange={setFilters}
            sort={sort}
            onSortChange={setSort}
          />
          <div className="wt-body">
            <section className="wt-cards">
              {JOBS.map((job) => {
                const isFocal = job.id === FOCAL;
                const isClaimed = claimed.includes(job.id);
                return (
                  <div key={job.id} data-target={`claim-${job.id}`} className="wt-card-slot">
                    <JobCard
                      isSelected={isClaimed}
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
                      badge={job.badge}
                      actionLabel="Claim role"
                      revealActions={isFocal}
                      onClaim={() => {}}
                      onAction={() => {}}
                    />
                  </div>
                );
              })}
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}

export default ClaimToSubmit;
