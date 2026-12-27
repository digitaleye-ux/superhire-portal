/* Employer cover-reel isolated slide harness (dev-only; not shipped).
 *
 * Sibling of src/proto/cover-reel (the recruiter reel). Renders the REAL
 * employer components (Button, PostJobDrawer, Toast, EmployerJobCard,
 * EmployerJobDetail, EmployerCandidateDetail) floating on the shared mesh
 * ground. Data comes from the real marketplace store, and stage changes go
 * through the real store mutations. Nothing here is a redrawn design; this
 * file only isolates and places the production components.
 *
 * Route: /?ereel=<slide>[&bg=<mesh>]
 * Filmed by employer-cover-reel/reel.mjs. */
import { useEffect, useRef, useState } from "react";
import base from "../cover-reel/ReelSlides.module.css";
import s from "./EmployerReel.module.css";

import { Button } from "@/components/shared/Button";
import { PlusIcon } from "@/components/shared/Icon";
import { Toaster, toast } from "@/components/shared/Toast";
import { EmployerJobCard } from "@/components/shared/EmployerJobCard";
import { PostJobDrawer } from "@/components/employer/PostJobDrawer";
import { EmployerJobDetail } from "@/components/employer/EmployerJobDetail";
import { EmployerCandidateDetail } from "@/components/employer/EmployerCandidateDetail";
import {
  addPrivateNote,
  resetDemoMarketplace,
  selectEmployerVettedCandidates,
  transitionCandidateStage,
  useMarketplaceStore,
  type MarketplaceJob,
} from "@/store";
import type { CandidateStatus } from "@/components/shared/CandidateCard";

// The reel's role + candidate (real seed records).
const JOB_ID = 1; // Google · Senior Frontend Engineer · Core Web & Frontend
const CANDIDATE_ID = 1002; // Tanya Kapoor · employer-review for job 1

// Every page load starts from the pristine seed so each slide is deterministic
// (the store persists to localStorage; filming runs in a fresh browser too).
resetDemoMarketplace();

// The film script ticks state into window.__reelState and calls __reelRender.
function useReelState() {
  const [, force] = useState(0);
  useEffect(() => {
    const w = window as unknown as { __reelRender?: () => void };
    w.__reelRender = () => force((n) => n + 1);
    return () => {
      delete w.__reelRender;
    };
  }, []);
  return (window as unknown as { __reelState?: Record<string, unknown> }).__reelState ?? {};
}

const BG_CLASS: Record<string, string | undefined> = {
  default: undefined,
  "mesh-ocean": base.bgMeshOcean,
  "mesh-sunset": base.bgMeshSunset,
  "mesh-aurora": base.bgMeshAurora,
  "mesh-forest": base.bgMeshForest,
  "mesh-candy": base.bgMeshCandy,
  mesh: base.bgMesh,
  violet: base.bgViolet,
};

const noop = () => {};

export default function EmployerReel() {
  const state = useReelState();
  const params = new URLSearchParams(location.search);
  const slide = params.get("ereel") ?? "post-cta";
  const bgClass = BG_CLASS[params.get("bg") ?? "mesh-forest"];
  const confetti = Number((state as { confetti?: number }).confetti ?? 0);

  return (
    <div className={bgClass ? `${base.ground} ${bgClass}` : base.ground}>
      {slide === "post-cta" && <SlidePostCta />}
      {slide === "post-drawer" && <SlidePostDrawer />}
      {slide === "posted-toast" && <SlidePostedToast />}
      {slide === "jobcard" && <SlideJobCard />}
      {slide === "jobdetail" && <SlideJobDetail />}
      {slide === "screening" && <SlideScreening />}
      {slide === "milestone" && <SlideMilestone />}
      {slide === "milestone" && confetti > 0 && <ConfettiBurst progress={confetti} />}
    </div>
  );
}

// Shared store-derived props (same wiring as EmployerShellPreview).
function useEmployerData() {
  const store = useMarketplaceStore();
  const company = store.activeEmployerCompany;
  const members = store.employerMembers.filter(
    (m) => m.company.toLowerCase() === company.toLowerCase()
  );
  const teams = store.employerTeams.filter(
    (t) => t.company.toLowerCase() === company.toLowerCase()
  );
  const teamAdmins = members.filter((m) => m.role === "team-admin");
  const reviewers = members.filter((m) => m.role === "reviewer");
  const seedJob = store.jobs.find((j) => j.id === JOB_ID)!;
  // The posting slide marks the role Priority, so the live card shows it too.
  const job: MarketplaceJob = { ...seedJob, badge: "priority" };
  const vetted = selectEmployerVettedCandidates(store).filter((c) => c.jobId === JOB_ID);
  const count = (...st: CandidateStatus[]) => vetted.filter((c) => st.includes(c.status)).length;
  const candidate = store.candidates.find((c) => c.id === CANDIDATE_ID)!;
  const teamName = teams.find((t) => t.id === job.teamId)?.name;
  return { store, company, teams, teamAdmins, reviewers, job, count, candidate, teamName };
}

// 1 — the real primary "Post a role" button, alone in the center.
function SlidePostCta() {
  return (
    <div className={s.ctaTarget} id="reel-target">
      <Button variant="primary" size="lg" leadingIcon={<PlusIcon size="sm" />}>
        Post a role
      </Button>
    </div>
  );
}

// 2 — the real PostJobDrawer. The film script fills every field through the
//     real inputs/dropdowns/radios/switch and clicks "Publish role".
function SlidePostDrawer() {
  const { store, company, teams, teamAdmins, reviewers } = useEmployerData();
  const activeJobs = store.jobs.filter(
    (j) => j.company.toLowerCase() === company.toLowerCase() && j.status === "active"
  );
  return (
    <div className={`${base.surface} ${base.drawerSurface}`} id="reel-target">
      <PostJobDrawer
        companyName={company}
        teams={teams}
        teamAdmins={teamAdmins}
        reviewers={reviewers}
        canAssignTeamAdmins
        subscription={store.employerSubscription}
        activeJobsCount={activeJobs.length}
        // Keep Priority slots available so the reel can toggle "Mark as Priority role" ON.
        activePriorityJobsCount={0}
        onClose={noop}
        onSave={(input) => {
          (window as unknown as { __posted?: unknown }).__posted = input;
        }}
      />
    </div>
  );
}

// 3 — the real Toast (Sonner + Bolt styling) with the production copy from
//     EmployerShellPreview.handleSaveRole, centered on the stage.
function SlidePostedToast() {
  const fired = useRef(false);
  useEffect(() => {
    if (fired.current) return;
    fired.current = true;
    toast.success("Role published", {
      description: "Senior Frontend Engineer is now live for recruiters to claim.",
      duration: Infinity,
    });
  }, []);
  return (
    <div className={s.toastStage} id="reel-toast-stage">
      <Toaster position="top-center" closeButton={false} />
    </div>
  );
}

// 4 — the real EmployerJobCard for the now-live role.
function SlideJobCard() {
  const { job, count, teamName } = useEmployerData();
  return (
    <div className={s.jobCardSurface} id="reel-target">
      <EmployerJobCard
        job={job}
        teamName={teamName}
        canManageJob
        needsReviewCount={count("employer-review", "under-review")}
        activePipelineCount={count("shortlisted", "interview", "offered")}
        onSelect={noop}
        onViewCandidates={noop}
        onEdit={noop}
        onTogglePause={noop}
        onCloseRole={noop}
      />
    </div>
  );
}

// 5 — the real EmployerJobDetail drawer (pipeline snapshot, owner chips,
//     description, footer "View candidates"). Local state lets the reel click
//     Reviewers "+ Add" and actually add a reviewer chip in place.
function SlideJobDetail() {
  const { job, count, teamName, teamAdmins, reviewers } = useEmployerData();
  const [reviewerIds, setReviewerIds] = useState<string[]>(job.reviewerIds ?? []);
  const defaultAdminIds =
    job.teamAdminIds && job.teamAdminIds.length > 0
      ? job.teamAdminIds
      : teamAdmins
          .filter((a) => job.teamId && a.teamIds.includes(job.teamId))
          .slice(0, 1)
          .map((a) => a.id);
  const [adminIds, setAdminIds] = useState<string[]>(defaultAdminIds);
  // Ensure at least one extra reviewer is scoped to this role's team so "+ Add" renders.
  const reelReviewers = reviewers.map((r) =>
    r.id === "emp-rev-kabir" && job.teamId && !r.teamIds.includes(job.teamId)
      ? { ...r, teamIds: [...r.teamIds, job.teamId] }
      : r
  );
  const liveJob: MarketplaceJob = {
    ...job,
    reviewerIds,
    teamAdminIds: adminIds,
  };
  return (
    <div className={`${base.surface} ${base.drawerSurface}`} id="reel-target">
      <EmployerJobDetail
        job={liveJob}
        teamName={teamName}
        teamAdmins={teamAdmins}
        teamReviewers={reelReviewers}
        canManageJob
        canAssignReviewers
        canViewFeeAmounts
        needsReviewCount={count("employer-review", "under-review")}
        interviewingCount={count("interview")}
        offeredCount={count("offered")}
        onClose={noop}
        onEdit={noop}
        onTogglePause={noop}
        onUpdateTeamAdmins={setAdminIds}
        onUpdateReviewers={setReviewerIds}
        onViewCandidates={noop}
      />
    </div>
  );
}

const MILESTONE_COPY: Record<string, string> = {
  "employer-review": "Shortlisted by Arvind Rao",
  interview: "Technical panel cleared with Core Web team.",
  offered: "Offer extended (₹42 LPA) and accepted.",
  joined: "Joined Google as Senior Frontend Engineer.",
};

function CandidateDrawer({ milestoneMode = false }: { milestoneMode?: boolean }) {
  const { candidate } = useEmployerData();
  // In milestone mode, backfill every employer stage's description so it stays
  // visible once reached, while upcoming stages render an empty placeholder
  // (visibility hidden in CSS) to guarantee zero layout shift.
  const effectiveCandidate = milestoneMode
    ? {
        ...candidate,
        stages: candidate.stages.map((st) => {
          const text = MILESTONE_COPY[st.key];
          if (!text) return st;
          const reached = st.state === "done" || st.state === "current";
          return {
            ...st,
            roundUpdates: undefined,
            outcome: reached ? text : "\u00A0",
            updateText: reached ? text : "\u00A0",
          };
        }),
      }
    : candidate;

  return (
    <div
      className={`${base.surface} ${base.drawerSurface} ${milestoneMode ? s.milestoneLock : ""}`}
      id="reel-target"
    >
      <EmployerCandidateDetail
        candidate={effectiveCandidate}
        alwaysShowMilestoneDescriptions={milestoneMode}
        onClose={noop}
        onTransitionStage={(nextStatus, note, interviewRound, finalCtcLpa) =>
          transitionCandidateStage({
            candidateId: candidate.id,
            nextStatus,
            note,
            interviewRound,
            finalCtcLpa,
          })
        }
        onConfirmRetention={noop}
        onAddNote={noop}
        onUpdateNote={noop}
        onDeleteNote={noop}
      />
    </div>
  );
}

// 6 — the real candidate drawer in Needs Review: SuperHire vetting block and
//     the StageCompactBar "Shortlist candidate" (a real store transition).
//     Uses milestoneMode + the same hiring note so once Shortlist is clicked
//     it matches Frame 0 of SlideMilestone pixel-for-pixel (zero jerk).
function SlideScreening() {
  useState(() => {
    addPrivateNote(
      CANDIDATE_ID,
      "employer",
      "Strong React depth and crisp communication. Ready for final round."
    );
    return true;
  });
  return <CandidateDrawer milestoneMode />;
}

// 7 — the same drawer after shortlisting (Candidate status tab). The film
//     script walks the candidate through the real store transitions:
//     Shortlisted → Interviews → Offered → Joined, with a real hiring note.
type AdvanceWindow = { __advance?: (to: string) => boolean };
function SlideMilestone() {
  const [ready] = useState(() => {
    transitionCandidateStage({ candidateId: CANDIDATE_ID, nextStatus: "shortlisted" });
    addPrivateNote(
      CANDIDATE_ID,
      "employer",
      "Strong React depth and crisp communication. Ready for final round."
    );
    return true;
  });
  useEffect(() => {
    const w = window as unknown as AdvanceWindow;
    w.__advance = (to) => {
      if (to === "interview") {
        return transitionCandidateStage({
          candidateId: CANDIDATE_ID,
          nextStatus: "interview",
          interviewRound: 1,
          note: "Technical round with the Core Web panel.",
        });
      }
      if (to === "offered") {
        return transitionCandidateStage({
          candidateId: CANDIDATE_ID,
          nextStatus: "offered",
          finalCtcLpa: 42,
        });
      }
      return transitionCandidateStage({
        candidateId: CANDIDATE_ID,
        nextStatus: to as CandidateStatus,
      });
    };
    return () => {
      delete w.__advance;
    };
  }, []);
  return ready ? <CandidateDrawer milestoneMode /> : null;
}

// ---- celebration confetti (same deterministic burst as the recruiter reel) --
const CONFETTI_COLORS = ["#16A34A", "#22C55E", "#4ADE80", "#6938EF", "#A78BFA", "#FBBF24"];
const CONFETTI_COUNT = 140;
type Particle = { ox: number; oy: number; vx: number; vy: number; rot: number; vr: number; w: number; h: number; color: string; sides: number };

function buildParticles(): Particle[] {
  let seed = 20260117;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 0xffffffff;
  };
  const ps: Particle[] = [];
  for (let n = 0; n < CONFETTI_COUNT; n++) {
    const fromLeft = n % 2 === 0;
    const spread = (rand() - 0.5) * 1.1;
    const power = 0.85 + rand() * 0.5;
    ps.push({
      ox: fromLeft ? 0.08 : 0.92,
      oy: 1.02,
      vx: (fromLeft ? 1 : -1) * (0.35 + rand() * 0.4) + spread * 0.25,
      vy: -(1.25 + rand() * 0.55) * power,
      rot: rand() * Math.PI * 2,
      vr: (rand() - 0.5) * 0.4,
      w: 6 + rand() * 8,
      h: 9 + rand() * 12,
      color: CONFETTI_COLORS[Math.floor(rand() * CONFETTI_COLORS.length)],
      sides: rand() > 0.5 ? 4 : 0,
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
    const alpha = t < 0.7 ? 1 : 1 - (t - 0.7) / 0.3;
    const gravity = 1.9;
    const time = t * 1.35;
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
      if (p.sides === 4) ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      else {
        const flutter = 0.4 + 0.6 * Math.abs(Math.cos(rot));
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w * flutter, p.h);
      }
      ctx.restore();
    }
  }, [progress, particles]);
  return <canvas ref={ref} className={base.confetti} aria-hidden />;
}
