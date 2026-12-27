import { Fragment, useEffect, useMemo, useState } from "react";
import { Alert } from "@/components/shared/Alert";
import { Avatar, getAvatarVariant } from "@/components/shared/Avatar";
import { Badge } from "@/components/shared/Badge";
import { Button } from "@/components/shared/Button";
import { Card } from "@/components/shared/Card";
import {
  formatCandidateStatusLabel,
  STATUS_TAG_VARIANT,
  type CandidateStatus,
} from "@/components/shared/CandidateCard";
import { Divider } from "@/components/shared/Divider";
import { Drawer } from "@/components/shared/Drawer";
import { Dropdown } from "@/components/shared/Dropdown";
import {
  CheckCircle2Icon,
  ExternalLinkIcon,
  FileTextIcon,
  XCircleIcon,
  XIcon,
} from "@/components/shared/Icon";
import { IconButton } from "@/components/shared/IconButton";
import { Input } from "@/components/shared/Input";
import { NotesPrivateScratchpad } from "@/components/shared/NotesPrivateScratchpad";
import { Tab, TabList } from "@/components/shared/Tab";
import { Textarea } from "@/components/shared/Textarea";
import { toast } from "@/components/shared/Toast";
import {
  addPrivateNote,
  adminProxyConfirmRetention,
  adminProxyTransitionCandidate,
  completeInternalVetting,
  deletePrivateNote,
  selectRecruiterAccounts,
  updatePrivateNote,
  type MarketplaceCandidate,
  type MarketplaceJob,
  type MarketplaceState,
} from "@/store";
import s from "../internalShared.module.css";

export interface InternalCandidateDrawerProps {
  store: MarketplaceState;
  candidate: MarketplaceCandidate;
  job?: MarketplaceJob;
  canVet: boolean;
  canProxy: boolean;
  inline?: boolean;
  onClose: () => void;
}

const STAGE_OPTIONS: { value: CandidateStatus; label: string }[] = [
  { value: "employer-review", label: "Employer review" },
  { value: "shortlisted", label: "Shortlisted" },
  { value: "interview", label: "Interview" },
  { value: "offered", label: "Offer extended" },
  { value: "joined", label: "Joined" },
  { value: "on-hold", label: "On hold" },
  { value: "dropped", label: "Dropped" },
  { value: "rejected", label: "Rejected" },
];

export function InternalCandidateDrawer({
  store,
  candidate,
  job,
  canVet,
  canProxy,
  inline = false,
  onClose,
}: InternalCandidateDrawerProps) {
  const isVettingStage =
    candidate.status === "submitted" || candidate.status === "superhire-review";

  const [tab, setTab] = useState<"vetting" | "profile" | "proxy" | "notes">(
    isVettingStage ? "vetting" : "proxy"
  );

  const recruiters = useMemo(() => selectRecruiterAccounts(store), [store]);
  const recruiter = useMemo(
    () => recruiters.find((r) => r.id === (candidate.recruiterId ?? "rec-aisha-01")),
    [recruiters, candidate.recruiterId]
  );

  const allReqs = useMemo(() => {
    const base = job?.mustHaves?.length
      ? job.mustHaves
      : candidate.verifiedRequirements?.length
        ? candidate.verifiedRequirements
        : [
            "Meets core experience and skill requirements",
            "Notice period aligns with role urgency",
            "Expected compensation fits target package",
          ];
    return Array.from(
      new Set([
        ...base,
        ...(candidate.verifiedRequirements ?? []),
        ...(candidate.missingRequirements ?? []),
      ])
    );
  }, [job?.mustHaves, candidate.verifiedRequirements, candidate.missingRequirements]);

  const [reqMap, setReqMap] = useState<Record<string, "verified" | "missing">>({});
  const [fitScore, setFitScore] = useState(candidate.matchScore || "94% fit");
  const [feedback, setFeedback] = useState(candidate.superhireFeedback ?? "");

  const [proxyStage, setProxyStage] = useState<CandidateStatus>(
    isVettingStage ? "shortlisted" : candidate.status
  );
  const [proxyNote, setProxyNote] = useState("");
  const [proxyRound, setProxyRound] = useState(String(candidate.interviewRound ?? 1));
  const [proxyFinalCtc, setProxyFinalCtc] = useState(
    candidate.finalCtcLpa ? String(candidate.finalCtcLpa) : ""
  );

  useEffect(() => {
    const nextMap: Record<string, "verified" | "missing"> = {};
    const missingSet = new Set(candidate.missingRequirements ?? []);
    for (const r of allReqs) {
      nextMap[r] = missingSet.has(r) ? "missing" : "verified";
    }
    setReqMap(nextMap);
    setFitScore(candidate.matchScore || "94% fit");
    setFeedback(candidate.superhireFeedback ?? "");
    setTab(isVettingStage ? "vetting" : "proxy");
    setProxyStage(isVettingStage ? "shortlisted" : candidate.status);
    setProxyRound(String(candidate.interviewRound ?? 1));
    setProxyNote("");
  }, [candidate.id]);

  const handleVettingDecision = (
    decision: "approve" | "request-changes" | "reject"
  ) => {
    const verifiedRequirements = allReqs.filter((r) => reqMap[r] !== "missing");
    const missingRequirements = allReqs.filter((r) => reqMap[r] === "missing");
    const ok = completeInternalVetting({
      candidateId: candidate.id,
      decision,
      verifiedRequirements,
      missingRequirements,
      superhireFeedback: feedback,
      matchScore: fitScore,
    });
    if (!ok) {
      toast.error("Action restricted", {
        description: "Your internal role does not have vetting permission.",
      });
      return;
    }
    if (decision === "approve") {
      toast.success(`Forwarded ${candidate.name} to ${candidate.company}`, {
        description: "Employer & recruiter have been notified in real time.",
      });
    } else if (decision === "request-changes") {
      toast.info(`Requested changes for ${candidate.name}`, {
        description: "Candidate stays hidden from employer until recruiter updates.",
      });
    } else {
      toast(`Rejected ${candidate.name} at SuperHire vetting`);
    }
    onClose();
  };

  const handleProxyTransition = (waiveOrRefundCredit?: "refund" | "consume") => {
    const ok = adminProxyTransitionCandidate({
      candidateId: candidate.id,
      nextStatus: proxyStage,
      note: proxyNote,
      interviewRound:
        proxyStage === "interview" ? Math.max(1, Number(proxyRound) || 1) : undefined,
      finalCtcLpa: proxyFinalCtc ? Number(proxyFinalCtc) : undefined,
      waiveOrRefundCredit,
    });
    if (!ok) {
      toast.error("Permission denied", {
        description: "Only Super Admin or Account Manager can perform proxy transitions.",
      });
      return;
    }
    toast.success(`Updated ${candidate.name} as SuperHire Admin`, {
      description:
        waiveOrRefundCredit === "refund"
          ? "Stage updated and 1 interview credit refunded to employer."
          : "Both Employer and Recruiter portals synced.",
    });
    setProxyNote("");
  };

  const drawerContent = (
    <Drawer aria-label={`Internal review for ${candidate.name}`} elevated={!inline}>
      <Drawer.Header>
        <div className={s.stackMd}>
          <div className={s.rowTop}>
            <div className={s.inlineRow}>
              <Avatar
                initials={candidate.initials}
                size="md"
                variant={getAvatarVariant(candidate.name)}
              />
              <div className={s.stackXs}>
                <div className={s.badgeRow}>
                  <h2 className={`${s.primaryText} text-style-heading-3`}>
                    {candidate.name}
                  </h2>
                  <Badge
                    variant={
                      candidate.vettingDecision === "changes-requested"
                        ? "warning"
                        : STATUS_TAG_VARIANT[candidate.status]
                    }
                    size="sm"
                  >
                    {candidate.vettingDecision === "changes-requested"
                      ? "Changes requested"
                      : formatCandidateStatusLabel(candidate.status)}
                  </Badge>
                </div>
                <p className={`${s.secondaryText} text-style-body-2`}>
                  {candidate.company} · {candidate.role}
                </p>
                <span className={`${s.secondaryText} text-style-caption`}>
                  Sourced by {recruiter?.name ?? "Unknown"} · {candidate.experience} ·{" "}
                  {candidate.noticePeriod} notice · {candidate.currentCtc} →{" "}
                  {candidate.expectedCtc}
                </span>
              </div>
            </div>
            <IconButton
              icon={<XIcon size="sm" />}
              variant="ghost"
              size="sm"
              ariaLabel="Close drawer"
              onClick={onClose}
            />
          </div>

          <TabList ariaLabel="Candidate workspace tabs" className={s.tabBar}>
            <Tab label="Double-vetting" active={tab === "vetting"} onClick={() => setTab("vetting")} />
            <Tab label="Profile & resume" active={tab === "profile"} onClick={() => setTab("profile")} />
            <Tab label="Admin proxy" active={tab === "proxy"} onClick={() => setTab("proxy")} />
            <Tab
              label="Notes & log"
              count={(candidate.internalPrivateNotes?.length ?? 0) + candidate.activities.length}
              active={tab === "notes"}
              onClick={() => setTab("notes")}
            />
          </TabList>
        </div>
      </Drawer.Header>

      <Drawer.Body>
        <div className={s.stackLg}>
          {tab === "vetting" && (
            <>
              {candidate.vettingDecision === "changes-requested" && (
                <Alert
                  variant="warning"
                  size="sm"
                  title="Changes requested from recruiter"
                  description="This candidate remains hidden from the employer until the recruiter updates the profile or you approve it."
                />
              )}

              <Card variant="subtle" padding="md">
                <Card.Header>
                  <div className={s.stackXs}>
                    <span className={`${s.primaryText} text-style-label-2`}>
                      Must-have verification checklist
                    </span>
                    <span className={`${s.secondaryText} text-style-caption`}>
                      Mark each requirement verified or flagged before releasing to {candidate.company}.
                    </span>
                  </div>
                </Card.Header>
                <Card.Body>
                  <div className={s.stackMd}>
                    {allReqs.map((req, idx) => {
                      const status = reqMap[req] ?? "verified";
                      return (
                        <Fragment key={req}>
                          {idx > 0 && <Divider tone="subtle" />}
                          <div className={s.rowBetween}>
                            <span className={`${s.primaryText} text-style-body-2`}>
                              {req}
                            </span>
                            <div className={s.actionsGroup}>
                              <Button
                                size="sm"
                                variant={status === "verified" ? "primary" : "secondary"}
                                leadingIcon={<CheckCircle2Icon size="sm" />}
                                disabled={!canVet}
                                onClick={() =>
                                  setReqMap((prev) => ({ ...prev, [req]: "verified" }))
                                }
                              >
                                Verified
                              </Button>
                              <Button
                                size="sm"
                                variant={status === "missing" ? "danger" : "secondary"}
                                leadingIcon={<XCircleIcon size="sm" />}
                                disabled={!canVet}
                                onClick={() =>
                                  setReqMap((prev) => ({ ...prev, [req]: "missing" }))
                                }
                              >
                                Gap
                              </Button>
                            </div>
                          </div>
                        </Fragment>
                      );
                    })}
                  </div>
                </Card.Body>
              </Card>

              <div className={s.stackMd}>
                <Input
                  label="SuperHire fit score"
                  value={fitScore}
                  onChange={(e) => setFitScore(e.target.value)}
                  disabled={!canVet}
                  placeholder="e.g. 95% fit"
                />
                <Textarea
                  label="SuperHire vetting feedback (visible to Employer & Recruiter)"
                  value={feedback}
                  onChange={(e) => setFeedback(e.target.value)}
                  disabled={!canVet}
                  placeholder="Summarize why this candidate passed or any minor gaps the hiring team should know..."
                />
              </div>
            </>
          )}

          {tab === "profile" && (
            <>
              <Card variant="subtle" padding="md">
                <Card.Header>
                  <span className={`${s.primaryText} text-style-label-2`}>
                    Candidate snapshot
                  </span>
                </Card.Header>
                <Card.Body>
                  <div className={s.metaGrid}>
                    <div className={s.stackXs}>
                      <span className={`${s.secondaryText} text-style-caption`}>Email</span>
                      <span className={`${s.primaryText} text-style-body-2`}>{candidate.email}</span>
                    </div>
                    <div className={s.stackXs}>
                      <span className={`${s.secondaryText} text-style-caption`}>Phone</span>
                      <span className={`${s.primaryText} text-style-body-2`}>{candidate.phone}</span>
                    </div>
                    <div className={s.stackXs}>
                      <span className={`${s.secondaryText} text-style-caption`}>Current CTC</span>
                      <span className={`${s.primaryText} text-style-body-2`}>{candidate.currentCtc}</span>
                    </div>
                    <div className={s.stackXs}>
                      <span className={`${s.secondaryText} text-style-caption`}>Expected CTC</span>
                      <span className={`${s.primaryText} text-style-body-2`}>{candidate.expectedCtc}</span>
                    </div>
                    <div className={s.stackXs}>
                      <span className={`${s.secondaryText} text-style-caption`}>Location</span>
                      <span className={`${s.primaryText} text-style-body-2`}>{candidate.location}</span>
                    </div>
                    <div className={s.stackXs}>
                      <span className={`${s.secondaryText} text-style-caption`}>Notice period</span>
                      <span className={`${s.primaryText} text-style-body-2`}>{candidate.noticePeriod}</span>
                    </div>
                  </div>
                </Card.Body>
              </Card>

              <Card variant="subtle" padding="md">
                <div className={s.rowBetween}>
                  <div className={s.inlineRow}>
                    <FileTextIcon size="md" />
                    <div className={s.stackXs}>
                      <span className={`${s.primaryText} ${s.ellipsis} text-style-label-2`}>
                        {candidate.resumeName}
                      </span>
                      <span className={`${s.secondaryText} text-style-caption`}>
                        {candidate.resumeSize} · Submitted by {recruiter?.name ?? "Recruiter"}
                      </span>
                    </div>
                  </div>
                  {candidate.github && (
                    <Button
                      variant="secondary"
                      size="sm"
                      trailingIcon={<ExternalLinkIcon size="sm" />}
                      onClick={() => window.open(candidate.github, "_blank", "noopener")}
                    >
                      GitHub
                    </Button>
                  )}
                </div>
              </Card>

              <Card variant="subtle" padding="md">
                <Card.Header>
                  <span className={`${s.primaryText} text-style-label-2`}>
                    Recruiter submission remarks
                  </span>
                </Card.Header>
                <Card.Body>
                  <p className={`${s.secondaryText} text-style-body-2`}>
                    {candidate.submissionRemarks || "No additional remarks provided by recruiter."}
                  </p>
                </Card.Body>
              </Card>
            </>
          )}

          {tab === "proxy" && (
            <>
              <Alert
                variant="info"
                size="sm"
                title="Audited admin proxy"
                description="Every stage override taken on behalf of an employer or recruiter is logged in the Admin Audit Log and syncs both portals immediately."
              />

              <Card variant="subtle" padding="md">
                <Card.Header>
                  <span className={`${s.primaryText} text-style-label-2`}>
                    Act on behalf of {candidate.company} / Recruiter
                  </span>
                </Card.Header>
                <Card.Body>
                  <div className={s.stackMd}>
                    <div className={s.formGrid}>
                      <Dropdown
                        label="Target pipeline stage"
                        variant="form"
                        multiple={false}
                        singleShowsValue
                        fullWidth
                        options={STAGE_OPTIONS}
                        selected={[proxyStage]}
                        onChange={(next) =>
                          setProxyStage((next[0] ?? proxyStage) as CandidateStatus)
                        }
                        disabled={!canProxy}
                      />
                      {proxyStage === "interview" ? (
                        <Input
                          label="Interview round"
                          type="number"
                          min={1}
                          value={proxyRound}
                          onChange={(e) => setProxyRound(e.target.value)}
                          disabled={!canProxy}
                        />
                      ) : (
                        <Input
                          label="Final CTC (LPA, closure)"
                          type="number"
                          value={proxyFinalCtc}
                          onChange={(e) => setProxyFinalCtc(e.target.value)}
                          placeholder="Optional"
                          disabled={!canProxy}
                        />
                      )}
                    </div>

                    <Textarea
                      label="Audit note / reason"
                      value={proxyNote}
                      onChange={(e) => setProxyNote(e.target.value)}
                      placeholder="e.g. Updated after call with hiring manager..."
                      disabled={!canProxy}
                    />

                    <div className={s.actionsGroup}>
                      <Button
                        variant="primary"
                        size="sm"
                        disabled={!canProxy}
                        onClick={() => handleProxyTransition()}
                      >
                        Apply stage override
                      </Button>
                      <Button
                        variant="secondary"
                        size="sm"
                        disabled={!canProxy}
                        onClick={() => handleProxyTransition("refund")}
                      >
                        Apply & refund 1 credit
                      </Button>
                    </div>
                  </div>
                </Card.Body>
              </Card>

              <Card variant="subtle" padding="md">
                <Card.Header>
                  <span className={`${s.primaryText} text-style-label-2`}>
                    Closure retention & billing
                  </span>
                </Card.Header>
                <Card.Body>
                  <div className={s.stackMd}>
                    <span className={`${s.secondaryText} text-style-caption`}>
                      Model: {candidate.earningModel} · Commission: {candidate.commission} ·
                      Interview credit consumed: {candidate.creditConsumed ? "Yes" : "No"} ·
                      Retention verified: {candidate.retentionVerified ? "Yes" : "No"}
                    </span>
                    {candidate.status === "joined" &&
                      candidate.earningModel === "closure" &&
                      !candidate.retentionVerified && (
                        <div>
                          <Button
                            variant="secondary"
                            size="sm"
                            disabled={!canProxy}
                            onClick={() => {
                              adminProxyConfirmRetention(candidate.id);
                              toast.success("30-day retention verified", {
                                description: "Closure payout unlocked for recruiter.",
                              });
                            }}
                          >
                            Verify 30-day retention on behalf of employer
                          </Button>
                        </div>
                      )}
                  </div>
                </Card.Body>
              </Card>
            </>
          )}

          {tab === "notes" && (
            <>
              <NotesPrivateScratchpad
                detail={{
                  item: candidate,
                  name: candidate.name,
                  initials: candidate.initials,
                  designation: candidate.designation,
                  experience: candidate.experience,
                  location: candidate.location,
                  resumeName: candidate.resumeName,
                  resumeSize: candidate.resumeSize,
                  company: candidate.company,
                  domain: candidate.domain,
                  jobTitle: candidate.role,
                  commission: candidate.commission,
                  commissionNote: candidate.commissionLabel,
                  earningModel: candidate.earningModel,
                  progressHeadline: candidate.stageName,
                  milestonesReached: candidate.stages.filter((st) => st.state === "done").length,
                  totalMilestones: 6,
                  stages: candidate.stages,
                  latest: {
                    statusLabel: candidate.stageName,
                    waitingDuration: candidate.stageDuration,
                    updateText: candidate.stageSubtext,
                  },
                  activities: candidate.activities,
                  recruiterNotes: [],
                  employerNotes: [],
                  currentCtc: candidate.currentCtc,
                  expectedCtc: candidate.expectedCtc,
                  noticePeriod: candidate.noticePeriod,
                  email: candidate.email,
                  phone: candidate.phone,
                }}
                notes={candidate.internalPrivateNotes ?? []}
                title="Internal ops notes (SuperHire only)"
                description="Strictly internal. Never shown to Employers or Recruiters."
                emptyText="No internal notes yet."
                allowVisibilityToggle={false}
                onAddNote={(text) => addPrivateNote(candidate.id, "internal", text)}
                onUpdateNote={(id, text) => updatePrivateNote(candidate.id, "internal", id, text)}
                onDeleteNote={(id) => deletePrivateNote(candidate.id, "internal", id)}
              />

              <Card variant="subtle" padding="md">
                <Card.Header>
                  <span className={`${s.primaryText} text-style-label-2`}>
                    Activity timeline
                  </span>
                </Card.Header>
                <Card.Body>
                  <div className={s.stackMd}>
                    {candidate.activities.map((act, idx) => (
                      <Fragment key={act.id}>
                        {idx > 0 && <Divider tone="subtle" />}
                        <div className={s.stackXs}>
                          <span className={`${s.primaryText} text-style-label-2`}>
                            {act.title}
                          </span>
                          <span className={`${s.secondaryText} text-style-caption`}>
                            {act.date} · {act.time}
                          </span>
                          {act.detail && (
                            <span className={`${s.secondaryText} text-style-body-2`}>
                              {act.detail}
                            </span>
                          )}
                        </div>
                      </Fragment>
                    ))}
                  </div>
                </Card.Body>
              </Card>
            </>
          )}
        </div>
      </Drawer.Body>

      {tab === "vetting" && canVet && (
        <Drawer.Footer>
          <div className={s.rowBetween}>
            <Button
              variant="danger"
              size="sm"
              onClick={() => handleVettingDecision("reject")}
            >
              Reject at vetting
            </Button>
            <div className={s.actionsGroup}>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => handleVettingDecision("request-changes")}
              >
                Request changes
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={() => handleVettingDecision("approve")}
              >
                Approve & send to {candidate.company}
              </Button>
            </div>
          </div>
        </Drawer.Footer>
      )}
    </Drawer>
  );

  if (inline) {
    return drawerContent;
  }

  return (
    <Drawer.Overlay
      open
      onClose={onClose}
      ariaLabel={`Internal review for ${candidate.name}`}
      className={s.drawerWide}
    >
      {drawerContent}
    </Drawer.Overlay>
  );
}
