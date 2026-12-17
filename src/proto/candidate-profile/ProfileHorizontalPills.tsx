import type { ReactNode } from "react";
import { PillNav } from "@/components/shared/PillNav";
import type { CandidateDetail } from "@/proto/candidate-panel/data";
import {
  buildCandidateProfile,
  PROFILE_TOC_SECTIONS,
} from "./profileData";
import {
  CandidateProfileSections,
  TocSectionIcon,
  useProfileScrollSpy,
} from "./ProfileShared";
import s from "./CandidateProfile.module.css";

/**
 * Variant 1 — Horizontal Pill TOC
 * Axis: Space-Saving Sticky Top Pill Bar + Full-Width Editorial Dossier
 *
 * Preserves 100% of the side panel's horizontal width while giving recruiters
 * 1-click jump navigation and live scroll-spy across all 8 resume sections.
 */
export interface ProfileSectionNavItem {
  id: string;
  label: string;
  icon: ReactNode;
}

export function ProfileHorizontalPills({
  detail,
  beforeSections,
  beforeSectionNav,
  afterSections,
}: {
  detail: CandidateDetail;
  beforeSections?: ReactNode;
  beforeSectionNav?: ProfileSectionNavItem;
  afterSections?: ReactNode;
}) {
  const profile = buildCandidateProfile(detail);
  const {
    activeSection,
    scrollContainerRef,
    registerSection,
    scrollToSection,
  } = useProfileScrollSpy(beforeSectionNav?.id);

  const navItems = [
    ...(beforeSectionNav ? [beforeSectionNav] : []),
    ...PROFILE_TOC_SECTIONS.map((sec) => ({
      id: sec.id,
      label: sec.label,
      icon: <TocSectionIcon id={sec.id} />,
    })),
  ];

  return (
    <div className={s.profileRoot}>
      <PillNav
        ariaLabel="Candidate profile sections"
        size="sm"
        activeId={activeSection}
        onSelect={(id) => scrollToSection(id)}
        items={navItems}
      />

      <div ref={scrollContainerRef} className={s.tocScrollArea}>
        {beforeSections && beforeSectionNav ? (
          <div ref={registerSection(beforeSectionNav.id)}>
            {beforeSections}
          </div>
        ) : (
          beforeSections
        )}
        <CandidateProfileSections
          profile={profile}
          registerSection={registerSection}
          variant="editorial"
        />
        {afterSections}
      </div>
    </div>
  );
}
