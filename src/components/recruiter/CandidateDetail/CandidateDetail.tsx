import { useState } from "react";
import type {
  CandidateDetail as CandidateDetailData,
  NoteVisibility,
} from "@/proto/candidate-panel/data";
import { CandidateOverviewHeader, type CandidatePanelTab } from "@/proto/candidate-panel/shared";
import { HiringProgressTracker } from "@/proto/hiring-progress/HiringProgressTracker";
import { NotesPrivateScratchpad } from "@/proto/recruiter-notes/NotesPrivateScratchpad";
import { ProfileHorizontalPills } from "@/proto/candidate-profile/ProfileHorizontalPills";
import { Divider } from "@/components/shared/Divider";
import { Drawer } from "@/components/shared/Drawer";
import {
  CheckCircle2Icon,
  ShieldCheckIcon,
  XCircleIcon,
} from "@/components/shared/Icon";
import type { MarketplaceCandidate } from "@/store";
import s from "./CandidateDetail.module.css";

export interface CandidateDetailProps {
  detail: CandidateDetailData;
  onClose: () => void;
  onAddNote?: (text: string, visibility?: NoteVisibility, topic?: string) => void;
  onUpdateNote?: (
    noteId: string,
    text: string,
    visibility?: NoteVisibility,
    topic?: string
  ) => void;
  onDeleteNote?: (noteId: string) => void;
}

export function CandidateDetail({
  detail,
  onClose,
  onAddNote,
  onUpdateNote,
  onDeleteNote,
}: CandidateDetailProps) {
  const [activeTab, setActiveTab] = useState<CandidatePanelTab>("status");

  const mpCandidate = detail.item as Partial<MarketplaceCandidate> | undefined;
  const verifiedReqs = mpCandidate?.verifiedRequirements ?? [];
  const missingReqs = mpCandidate?.missingRequirements ?? [];
  const superhireFeedback = mpCandidate?.superhireFeedback?.trim() ?? "";
  const hasVettingProof =
    verifiedReqs.length > 0 || missingReqs.length > 0 || Boolean(superhireFeedback);

  const vettingNav = hasVettingProof
    ? { id: "vetting", label: "Vetting", icon: <ShieldCheckIcon size="sm" /> }
    : undefined;

  const vettingSection = hasVettingProof ? (
    <section
      className={s.vettingSection}
      aria-label="SuperHire vetting and must-have verification"
    >
      <div className={s.vettingHeader}>
        <h3 className={`${s.vettingTitle} text-style-heading-4`}>
          SuperHire vetting
        </h3>
      </div>
      {(verifiedReqs.length > 0 || missingReqs.length > 0) && (
        <ul className={s.mustHaveList}>
          {verifiedReqs.map((req) => (
            <li key={req} className={`${s.mustHaveItem} text-style-body-2`}>
              <CheckCircle2Icon size="sm" className={s.mustHaveIcon} aria-hidden="true" />
              <span>{req}</span>
            </li>
          ))}
          {missingReqs.map((req, idx) => (
            <li key={req} className={s.gapBlock}>
              <div className={`${s.mustHaveItem} text-style-body-2`}>
                <XCircleIcon size="sm" className={s.missingIcon} aria-hidden="true" />
                <span>{req}</span>
              </div>
              {superhireFeedback && idx === missingReqs.length - 1 && (
                <div className={s.gapRationale}>
                  <p className={`${s.gapRationaleText} text-style-body-2`}>
                    {superhireFeedback}
                  </p>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
      {superhireFeedback && missingReqs.length === 0 && (
        <div className={s.gapRationaleStandalone}>
          <p className={`${s.gapRationaleText} text-style-body-2`}>
            {superhireFeedback}
          </p>
        </div>
      )}
    </section>
  ) : undefined;

  return (
    <Drawer aria-label={`Candidate details for ${detail.name}`}>
      <CandidateOverviewHeader
        detail={detail}
        onClose={onClose}
        activeTab={activeTab}
        onTabChange={setActiveTab}
      />

      {activeTab === "status" ? (
        <Drawer.Body role="tabpanel" aria-label="Candidate status">
          <section className={s.section} aria-label="Hiring progress">
            <HiringProgressTracker detail={detail} />
          </section>

          <Divider tone="subtle" />

          <section className={s.section} aria-label="Recruiter notes">
            <NotesPrivateScratchpad
              detail={detail}
              allowVisibilityToggle
              notes={onAddNote ? detail.recruiterNotes : undefined}
              onAddNote={onAddNote}
              onUpdateNote={onUpdateNote}
              onDeleteNote={onDeleteNote}
            />
          </section>
        </Drawer.Body>
      ) : (
        <div
          className={s.profileTabPanel}
          role="tabpanel"
          aria-label="Candidate profile"
        >
          <ProfileHorizontalPills
            detail={detail}
            beforeSections={vettingSection}
            beforeSectionNav={vettingNav}
          />
        </div>
      )}
    </Drawer>
  );
}

export default CandidateDetail;
