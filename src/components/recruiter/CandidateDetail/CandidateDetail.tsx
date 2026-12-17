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
          <ProfileHorizontalPills detail={detail} />
        </div>
      )}
    </Drawer>
  );
}

export default CandidateDetail;
