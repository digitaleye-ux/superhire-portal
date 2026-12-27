/* Cover-reel isolated slide harness (dev-only; not shipped with the product).
 *
 * Renders the REAL Bolt/recruiter components (JobCard, JobDetail,
 * SubmitCandidate, HiringProgressTracker, DonutChart) floating on a shared
 * gradient ground for the connected cover-reel montage. The film script
 * (cover-reel/reel.mjs) sets window.__reelState to step each slide and drives
 * real DOM (hover, click, drop, scroll, check). NOTHING here is a re-created
 * design: each component is the production one fed real data. This file only
 * isolates and places it. */
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import s from "./ReelSlides.module.css";

import { JobCard } from "@/components/shared/JobCard";
import { JobDetail, type JobDetailData } from "@/components/recruiter/JobDetail";
import { SubmitCandidate } from "@/components/recruiter/SubmitCandidate";
import { DonutChart } from "@/components/shared/DonutChart";
import { HiringProgressTracker } from "@/components/shared/HiringProgressTracker";
import { CandidateOverviewHeader } from "@/components/shared/CandidateOverviewHeader";
import { buildDetail, PANEL_CANDIDATES } from "@/proto/candidate-panel/data";
import type { CandidateDetail, TimelineStage } from "@/proto/candidate-panel/data";
import type { CandidateItem } from "@/proto/candidate-cards/data";

// ---- real job (claimed role) ---------------------------------------------
const JOB: JobDetailData = {
  id: 1,
  company: "Google",
  companyLogoUrl: "https://www.google.com/s2/favicons?domain=google.com&sz=64",
  role: "Senior Frontend Engineer",
  packageLabel: "₹32–48 L",
  commission: "₹2,000",
  earningModel: "shortlist",
  jobType: "Full-time",
  mode: "On-site",
  location: "Bengaluru",
  experience: "5–8 yrs",
  noticePeriod: "Immediate – 30 days",
  openings: 3,
  aboutRole:
    "Google is hiring a Senior Frontend Engineer to ship high-ownership web experiences used at scale by billions of people. You'll shape the core web surface end to end.",
  responsibilities: [
    "Own and ship features end to end across the web surface.",
    "Partner with product and design on the core experience.",
    "Raise the bar on performance, accessibility and craft.",
    "Mentor engineers and set front-end direction.",
  ],
  requirements: [
    "5+ years building high-throughput product interfaces.",
    "Deep React and TypeScript expertise.",
    "Experience at a product company.",
  ],
  mustHaves: [
    "5+ years of frontend engineering experience",
    "Expert in React and TypeScript",
    "Shipped products used at scale",
  ],
  skills: ["React", "TypeScript", "Node.js", "System Design"],
  niceToHave: ["Design systems experience", "Open-source contributions"],
  roleExpectations: {
    experience: "5–8 yrs",
    employment: "Full-time",
    workMode: "On-site",
    location: "Bengaluru",
    openings: 3,
    noticePeriod: "Immediate – 30 days",
  },
  compensationAndBenefits: ["Health insurance", "Hybrid work", "Annual learning budget"],
  companyInfo: {
    openJobs: "1,000+",
    domain: "Technology",
    businessModel: "B2B & B2C",
    employees: "10,000+",
    valuation: "$2T+",
    established: "1998",
    headquarters: "Mountain View, CA",
    website: "google.com",
    about: "Google builds products used by billions.",
    culture: ["Engineering excellence", "Scale and impact"],
    perks: ["Health insurance", "Hybrid work", "Learning budget"],
  },
};

// real interview-stage candidate detail -> hiring tracker
const INTERVIEW_CAND = PANEL_CANDIDATES.find((c) => c.status === "interview") ?? PANEL_CANDIDATES[0];
const BASE_DETAIL: CandidateDetail = buildDetail(INTERVIEW_CAND);

// The real tracker only renders a description for a stage once it is reached
// (done stages show `outcome`, the current stage shows `updateText`). The
// interview-candidate data ships text for steps 1–4 but leaves Offer and
// Joined blank. For the reel we want EVERY stage to carry a one-line
// description so the tracker reads complete at any point in the walk-up, so we
// backfill outcome text for all six stages here (data only; no component
// change). The height then stays constant because every row is the same size.
const STAGE_OUTCOMES: Record<number, string> = {
  1: "Profile and verified resume submitted.",
  2: `Vetted by SuperHire and forwarded to ${JOB.company}.`,
  3: `Shortlisted by ${JOB.company} hiring team.`,
  // Interviews: one short, generic line — no per-round ("Round 1 / Round 2")
  // breakdown in the reel.
  4: `Interviews cleared with the ${JOB.company} panel.`,
  5: `Offer extended by ${JOB.company} and accepted.`,
  6: `Joined ${JOB.company} as ${JOB.role}.`,
};
// Each stage's date, keyed by step. A stage's date is only attached once the
// stage is reached (see advanceStages) so dates appear as the journey
// progresses rather than all at once.
const STAGE_DATES: Record<number, string> = {
  1: "14 Nov",
  2: "14 Nov",
  3: "15 Nov",
  4: "22 Nov",
  5: "26 Nov",
  6: "2 Dec",
};
const DETAIL: CandidateDetail = {
  ...BASE_DETAIL,
  stages: BASE_DETAIL.stages.map((st) => ({
    ...st,
    // Drop the real per-round interview breakdown so the Interviews stage
    // shows a single generic description in the reel.
    roundUpdates: undefined,
    // Dates are applied per-step in advanceStages, not here, so a stage shows
    // its date only when triggered. Start every stage dateless.
    date: undefined,
    outcome: STAGE_OUTCOMES[st.step] ?? st.outcome,
    updateText: STAGE_OUTCOMES[st.step] ?? st.updateText,
  })),
};

// real earnings split — matches the overview-page donut (green palette,
// "Earnings split by model", submission-count detail, no repeated total)
const EARNINGS = [
  {
    label: "Closure",
    legendLabel: "Earn per closure",
    value: 279000,
    detail: "4 submissions",
    color: "var(--color-fg-success-accent)",
  },
  {
    label: "Shortlist",
    legendLabel: "Earn per shortlist",
    value: 55800,
    detail: "6 submissions",
    color: "var(--color-border-success-subtle)",
  },
];
const inr = (n: number) => "₹" + n.toLocaleString("en-IN");

// Candidate pool for the SubmitCandidate prefill split (real recruiter data).
// Selecting one prefills the form from the candidate's detail record. We drop
// candidates already submitted to THIS job's company so the resume-drop flow
// never trips the real duplicate-submission banner during filming.
const POOL: CandidateItem[] = PANEL_CANDIDATES.filter(
  (c) => c.company.toLowerCase() !== JOB.company.toLowerCase()
);
function prefillValues(c: CandidateItem) {
  const d = buildDetail(c);
  return {
    name: c.name,
    email: d.email || `${c.name.toLowerCase().replace(/\s+/g, ".")}@gmail.com`,
    phone: d.phone?.replace(/[^\d]/g, "").slice(-10) || "",
    location: c.location,
    company: c.company,
  };
}

// ---- reel state (driven by the film script) --------------------------------
function useReelState() {
  const [, force] = useState(0);
  useEffect(() => {
    (window as unknown as { __reelRender?: () => void }).__reelRender = () => force((n) => n + 1);
    return () => { delete (window as unknown as { __reelRender?: () => void }).__reelRender; };
  }, []);
  return (window as unknown as { __reelState?: Record<string, unknown> }).__reelState ?? {};
}

// Map the current timeline step to the candidate's top-level status so the
// Track-panel header tag advances with the stages (Interview → Offer → Joined).
const STEP_STATUS: Record<number, CandidateItem["status"]> = {
  1: "submitted",
  2: "superhire-review",
  3: "employer-review",
  4: "interview",
  5: "offered",
  6: "joined",
};

function advanceStages(detail: CandidateDetail, toStep: number): CandidateDetail {
  if (!toStep) return detail;
  const stages = detail.stages.map((x) => ({ ...x }));
  for (let i = 0; i < stages.length; i++) {
    // A stage's date is revealed only once it is reached (done or current);
    // upcoming stages stay dateless so dates appear as the walk-up advances.
    const reached = i <= toStep - 1;
    const date = reached ? STAGE_DATES[stages[i].step] : undefined;
    if (i < toStep - 1) stages[i] = { ...stages[i], state: "done", date } as TimelineStage;
    else if (i === toStep - 1) stages[i] = { ...stages[i], state: "current", date } as TimelineStage;
    else stages[i] = { ...stages[i], state: "upcoming", date } as TimelineStage;
  }
  const status = STEP_STATUS[toStep] ?? detail.item.status;
  return { ...detail, stages, item: { ...detail.item, status } };
}

// Background options for the ground. Default keeps the shipped look; the rest
// are selectable via ?bg=<name> on the harness for review stills.
const BG_CLASS: Record<string, string | undefined> = {
  default: undefined,
  violet: s.bgViolet,
  mesh: s.bgMesh,
  "mesh-sunset": s.bgMeshSunset,
  "mesh-ocean": s.bgMeshOcean,
  "mesh-candy": s.bgMeshCandy,
  "mesh-forest": s.bgMeshForest,
  "mesh-aurora": s.bgMeshAurora,
  dark: s.bgDark,
  grid: s.bgGrid,
};

export default function ReelSlides() {
  const state = useReelState();
  const slide = String((state as { slide?: string }).slide ?? new URLSearchParams(location.search).get("reel") ?? "jobcard");
  // Background for the reel. mesh-sunset is the locked-in look for the final
  // render; override per-view with ?bg=<name> (e.g. ?bg=default) to compare.
  const bg = new URLSearchParams(location.search).get("bg") ?? "mesh-sunset";
  const bgClass = BG_CLASS[bg];

  // Confetti progress (0 → 1) is ticked frame-by-frame by the film script on
  // celebration beats (candidate Joined, earnings payoff). CSS animation is
  // force-disabled during filming, so the burst is drawn deterministically
  // per frame from `confetti` rather than animated by the browser.
  const confetti = Number((state as { confetti?: number }).confetti ?? 0);

  return (
    <div className={bgClass ? `${s.ground} ${bgClass}` : s.ground}>
      {slide === "jobcard" && <SlideJobCard />}
      {slide === "panel" && <SlidePanel />}
      {(slide === "form" || slide === "submit" || slide === "autofill" || slide === "requirements") && <SlideForm />}
      {slide === "milestone" && <SlideMilestone state={state} />}
      {slide === "donut" && <SlideDonut state={state} />}
      {/* Confetti only celebrates the hire (milestone → Joined). */}
      {slide === "milestone" && confetti > 0 && <ConfettiBurst progress={confetti} />}
    </div>
  );
}

// ---- celebration confetti --------------------------------------------------
// A deterministic particle burst. `progress` goes 0 → 1 across the beat; the
// film script advances it one frame at a time so the same frame always renders
// identically. Particles launch upward from two lower corners, arc under
// gravity, spin, and fade as the beat ends. Drawn on a full-bleed canvas above
// the floating surface. Palette is the product's success/brand set.
const CONFETTI_COLORS = ["#16A34A", "#22C55E", "#4ADE80", "#6938EF", "#A78BFA", "#FBBF24"];
const CONFETTI_COUNT = 140;

type Particle = { ox: number; oy: number; vx: number; vy: number; rot: number; vr: number; w: number; h: number; color: string; sides: number };

function buildParticles(): Particle[] {
  // Seeded PRNG so the burst is identical every render/film pass.
  let seed = 20260117;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 0xffffffff;
  };
  const ps: Particle[] = [];
  for (let n = 0; n < CONFETTI_COUNT; n++) {
    const fromLeft = n % 2 === 0;
    const spread = (rand() - 0.5) * 1.1; // horizontal launch angle
    const power = 0.85 + rand() * 0.5;
    ps.push({
      ox: fromLeft ? 0.08 : 0.92, // launch from lower corners (fraction of width)
      oy: 1.02,
      vx: (fromLeft ? 1 : -1) * (0.35 + rand() * 0.4) + spread * 0.25,
      vy: -(1.25 + rand() * 0.55) * power,
      rot: rand() * Math.PI * 2,
      vr: (rand() - 0.5) * 0.4,
      w: 6 + rand() * 8,
      h: 9 + rand() * 12,
      color: CONFETTI_COLORS[Math.floor(rand() * CONFETTI_COLORS.length)],
      sides: rand() > 0.5 ? 4 : 0, // rectangle vs. ribbon
    });
  }
  return ps;
}

function ConfettiBurst({ progress }: { progress: number }) {
  const [particles] = useState(buildParticles);
  const ref = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const dpr = window.devicePixelRatio || 1;
    const W = window.innerWidth;
    const H = window.innerHeight;
    node.width = W * dpr;
    node.height = H * dpr;
    const ctx = node.getContext("2d");
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);

    const t = Math.min(1, Math.max(0, progress));
    // Fade out over the last 30% of the beat.
    const alpha = t < 0.7 ? 1 : 1 - (t - 0.7) / 0.3;
    const gravity = 1.9; // in screen-height units per unit² of t
    const time = t * 1.35; // scale so particles travel a full arc across the beat

    for (const p of particles) {
      const x = (p.ox + p.vx * time * 0.45) * W;
      const y = (p.oy + (p.vy * time + 0.5 * gravity * time * time)) * H;
      if (y > H + 40) continue;
      const rot = p.rot + p.vr * time * 12;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;
      if (p.sides === 4) {
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      } else {
        // thin ribbon that flutters (width eases with rotation)
        const flutter = 0.4 + 0.6 * Math.abs(Math.cos(rot));
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w * flutter, p.h);
      }
      ctx.restore();
    }
  }, [progress, particles]);

  return <canvas ref={ref} className={s.confetti} aria-hidden />;
}

// 1 — real JobCard (claimed; hover reveal is its own behavior, driven by the
//     film script moving a real pointer over it)
function SlideJobCard() {
  // No outer surface wrapper — the JobCard renders its own bordered card, so
  // we show it directly on the gradient ground (no extra white backing card).
  // The reel wrapper bumps the card's corner radius (see .jobCardSurface) and
  // the card carries the metallic "Priority" badge.
  return (
    <div className={s.jobCardSurface} id="reel-target">
      <JobCard
        variant="claimed"
        company={JOB.company}
        companyLogoUrl={JOB.companyLogoUrl}
        roleTitle={JOB.role}
        packageLabel={JOB.packageLabel}
        experience={JOB.experience}
        location={JOB.location}
        mode={JOB.mode}
        commission={JOB.commission}
        earningModel="shortlist"
        badge="priority"
        actionLabel="Submit candidate"
        onClick={() => {}}
        onAction={() => {}}
      />
    </div>
  );
}

// 2 — real JobDetail panel/drawer with the real sticky footer (Submit +
//     Unclaim role). The film script scrolls it and clicks the footer.
function SlidePanel() {
  return (
    <div className={`${s.surface} ${s.drawerSurface}`} id="reel-target">
      <JobDetail
        job={JOB}
        onClose={() => {}}
        onUnclaim={() => {}}
        onClaim={() => {}}
        actionLabel="Submit candidate"
        unclaimLabel="Unclaim role"
      />
    </div>
  );
}

// 3–5 — the REAL SubmitCandidate form (dropzone, autofill, pill TOC,
//     must-have requirements, footer submit). One mounted component; the film
//     script drops a resume, scrolls, checks requirements, submits.
function SlideForm() {
  return (
    <div className={`${s.surface} ${s.drawerSurface}`} id="reel-target">
      <SubmitCandidate
        job={JOB}
        onClose={() => {}}
        onSubmit={() => {}}
        existingCandidates={POOL}
        getExistingCandidateValues={prefillValues}
        // Must-have requirements are checked by default for the reel — we scroll
        // down to show them already verified rather than animating each click.
        initialValues={{ verifiedRequirements: JOB.mustHaves ?? [] }}
      />
    </div>
  );
}

// 6 — real Track-panel header + HiringProgressTracker. The film script steps
//     `advance` 1 → 6 (Submitted → Joined); the Joined landing fires confetti.
//     The tracker body is wrapped with the header's horizontal padding so the
//     "Hiring progress" title and timeline line up with the header content.
function SlideMilestone({ state }: { state: Record<string, unknown> }) {
  // walk the whole journey: advance 1 = Submitted ... 6 = Joined.
  const advance = Number((state as { advance?: number }).advance ?? 1);
  const toStep = Math.min(DETAIL.stages.length, Math.max(1, advance));
  const detail = advanceStages(DETAIL, toStep);
  // Staggered row reveal (0 → 1), driven frame-by-frame by the film script.
  // Each timeline row fades + lifts into place in sequence as the slide opens.
  // CSS transitions are force-disabled during filming, so we compute each
  // row's opacity/offset here per frame and write them inline. `revealRows`
  // undefined (or >= 1) means fully revealed (production / end of reveal).
  const revealRows = (state as { revealRows?: number }).revealRows;
  const bodyRef = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const root = bodyRef.current;
    if (!root) return;
    // Cascade only the timeline rows. The card chrome (header, "Hiring
    // progress" title) stays fully visible from the first frame so the slide
    // is never an empty card while the incoming transition plays over it.
    const rows = Array.from(root.querySelectorAll("li")) as HTMLElement[];
    const rv = revealRows === undefined ? 1 : Math.min(1, Math.max(0, revealRows));
    const n = rows.length;
    // Each row gets a window of the reveal; windows overlap so it reads as a
    // smooth cascade rather than discrete pops. `span` is each row's share.
    const span = 0.55;
    rows.forEach((el, idx) => {
      const start = n > 1 ? (idx / (n - 1)) * (1 - span) : 0;
      const local = Math.min(1, Math.max(0, (rv - start) / span));
      const eased = 1 - Math.pow(1 - local, 3); // easeOut
      el.style.opacity = String(eased);
      el.style.transform = `translateY(${(1 - eased) * 14}px)`;
      el.style.willChange = rv < 1 ? "opacity, transform" : "";
    });
    return () => {
      // Clear inline styles once fully revealed so nothing lingers.
      if (rv >= 1) rows.forEach((el) => { el.style.opacity = ""; el.style.transform = ""; el.style.willChange = ""; });
    };
  });
  return (
    <div className={`${s.surface} ${s.trackerSurface}`} id="reel-target">
      <CandidateOverviewHeader detail={detail} onClose={() => {}} showJobInline />
      <div className={s.trackerBody} ref={bodyRef}>
        <HiringProgressTracker detail={detail} alwaysExpanded />
      </div>
    </div>
  );
}

// 7 — real DonutChart (hero). The ring reveals with the same clockwise
//     top-start sweep as the overview earnings card: the arc starts at 12
//     o'clock and fills clockwise to a full ring. The film script ticks
//     `sweep` 0 → 1 frame-by-frame; data stays at final values throughout so
//     only the reveal animates (the total/overline/legend stay upright).
function SlideDonut({ state }: { state: Record<string, unknown> }) {
  const sweep = Number((state as { sweep?: number }).sweep ?? 1);
  // Count the center total up in step with the ring sweep so it lands on the
  // final value exactly as the arc completes. Slice geometry stays at final
  // proportions (driven by `sweep`, not slice values); only the displayed
  // number animates.
  const finalTotal = EARNINGS.reduce((sum, d) => sum + d.value, 0);
  const totalValueOverride = Math.round(finalTotal * Math.min(1, Math.max(0, sweep)));
  // Hero donut on a square white card: the large ring is the hero, no legend.
  // The square card gives it a solid backing; the reel CSS enlarges the center
  // readout text so it reads at the ring's bigger size.
  return (
    <div className={`${s.surface} ${s.donutSurface}`} id="reel-target">
      <DonutChart
        title="Earnings split by model"
        data={EARNINGS}
        size={400}
        thickness={40}
        hero
        legend={false}
        totalOverline="Total earnings"
        formatValue={inr}
        sweep={sweep}
        totalValueOverride={totalValueOverride}
      />
    </div>
  );
}
