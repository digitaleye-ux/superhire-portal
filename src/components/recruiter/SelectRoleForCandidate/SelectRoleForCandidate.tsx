import { Fragment, useMemo, useState } from "react";
import { Avatar, getAvatarVariant } from "@/components/shared/Avatar";
import { Badge } from "@/components/shared/Badge";
import { Button } from "@/components/shared/Button";
import { IconButton } from "@/components/shared/IconButton";
import { SearchInput } from "@/components/shared/SearchInput";
import {
  ArrowRightIcon,
  BriefcaseBusinessIcon,
  IndianRupeeIcon,
  MapPinIcon,
  XIcon,
} from "@/components/shared/Icon";
import { formatCandidateCtc } from "@/components/recruiter/CandidateCard";
import type { ClaimedRoleItem, SelectRoleForCandidateProps } from "./SelectRoleForCandidate.types";
import styles from "./SelectRoleForCandidate.module.css";

function logoUrl(domain: string): string {
  return `https://www.google.com/s2/favicons?domain=${domain}&sz=64`;
}

export function SelectRoleForCandidate({
  candidate,
  claimedJobs,
  existingSubmissions = [],
  onSelectJob,
  onExploreJobs,
  onClose,
  className,
}: SelectRoleForCandidateProps) {
  const [logoErrors, setLogoErrors] = useState<Record<number, boolean>>({});
  const [searchQuery, setSearchQuery] = useState("");

  const isAlreadySubmitted = (job: ClaimedRoleItem) =>
    existingSubmissions.some(
      (s) =>
        s.company.toLowerCase() === job.company.toLowerCase() &&
        s.role.toLowerCase() === job.role.toLowerCase()
    );

  const filteredJobs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = q
      ? claimedJobs.filter(
        (job) =>
          job.role.toLowerCase().includes(q) ||
          job.company.toLowerCase().includes(q) ||
          job.location.toLowerCase().includes(q)
      )
      : claimedJobs;

    return [...list].sort((a, b) => {
      const aDisabled = isAlreadySubmitted(a) || a.badge === "closed";
      const bDisabled = isAlreadySubmitted(b) || b.badge === "closed";
      if (aDisabled === bDisabled) return 0;
      return aDisabled ? 1 : -1;
    });
  }, [claimedJobs, existingSubmissions, searchQuery]);

  const initials =
    candidate.initials ||
    candidate.name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? "")
      .join("");

  const ctcText = formatCandidateCtc(
    candidate.ctcRange,
    candidate.currentCtc,
    candidate.expectedCtc
  );
  const noticeText = candidate.noticePeriod?.trim()
    ? candidate.noticePeriod.toLowerCase().includes("notice")
      ? candidate.noticePeriod.trim()
      : `${candidate.noticePeriod.trim()} notice`
    : "";

  const candidateMetaItems = [
    ctcText ? { key: "ctc", icon: IndianRupeeIcon, text: ctcText } : null,
    candidate.experience?.trim()
      ? { key: "exp", icon: BriefcaseBusinessIcon, text: candidate.experience.trim() }
      : null,
    noticeText ? { key: "notice", text: noticeText } : null,
    candidate.location?.trim()
      ? { key: "loc", icon: MapPinIcon, text: candidate.location.trim() }
      : null,
  ].filter(Boolean) as { key: string; icon?: typeof IndianRupeeIcon; text: string }[];

  return (
    <section
      className={[styles.panel, className].filter(Boolean).join(" ")}
      aria-label={`Add ${candidate.name} to another role`}
    >
      {/* Candidate Header */}
      <header className={styles.header}>
        <div className={styles.panelTopRow}>
          <div className={styles.candidateRow}>
            <Avatar
              initials={initials}
              size="md"
              variant={getAvatarVariant(candidate.name)}
            />
            <span className={styles.candidateName} title={candidate.name}>
              {candidate.name}
            </span>
          </div>

          <IconButton
            icon={<XIcon size="md" />}
            size="md"
            onClick={onClose}
            ariaLabel="Close add another role"
          />
        </div>

        <div className={styles.headTitle}>
          <p
            className={styles.roleAndCompany}
            title={`Applied for ${candidate.role} at ${candidate.company}`}
          >
            <span className={styles.conjunction}>for </span>
            <span className={styles.entityText}>{candidate.role}</span>{" "}
            <span className={styles.companyLine}>
              <span className={styles.conjunction}>at </span>
              <span className={styles.entityText}>{candidate.company}</span>
            </span>
          </p>

          {candidateMetaItems.length > 0 && (
            <div
              className={styles.candidateMeta}
              title={candidateMetaItems.map((m) => m.text).join(" · ")}
            >
              {candidateMetaItems.map((m, i) => (
                <Fragment key={m.key}>
                  {i > 0 && (
                    <span className={styles.metaSeparator} aria-hidden="true">
                      ·
                    </span>
                  )}
                  <span className={styles.metaItem}>
                    {m.icon && <m.icon size="sm" className={styles.metaIcon} />}
                    <span className={styles.metaText}>{m.text}</span>
                  </span>
                </Fragment>
              ))}
            </div>
          )}
        </div>
      </header>

      {/* Toolbar: Claimed roles + Counter on the left, compact Search on the right */}
      {claimedJobs.length > 0 && (
        <div className={styles.rolesToolbar}>
          <div className={styles.countGroup}>
            <h3 className={styles.sectionTitle}>Add another role</h3>
            <span className={styles.counter} aria-label={`${filteredJobs.length} claimed roles`}>
              {filteredJobs.length}
            </span>
          </div>
          <SearchInput
            className={styles.searchInput}
            size="sm"
            placeholder="Search claimed roles"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onClear={() => setSearchQuery("")}
          />
        </div>
      )}

      {/* Claimed Job Cards Column */}
      <div className={styles.scroll}>
        {claimedJobs.length === 0 ? (
          <div className={styles.emptyState}>
            <p className={`${styles.emptyTitle} text-style-label-2`}>
              No claimed roles yet
            </p>
            <p className={`${styles.emptyText} text-style-body-3`}>
              Claim roles from Explore to submit {candidate.name} to new openings.
            </p>
            <Button variant="primary" size="sm" onClick={onExploreJobs}>
              Explore roles
            </Button>
          </div>
        ) : filteredJobs.length === 0 ? (
          <div className={styles.emptyState}>
            <p className={`${styles.emptyTitle} text-style-label-2`}>
              No matching roles
            </p>
            <p className={`${styles.emptyText} text-style-body-3`}>
              Try another keyword or clear your search.
            </p>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setSearchQuery("")}
            >
              Clear search
            </Button>
          </div>
        ) : (
          <div className={styles.list} role="listbox" aria-label="Claimed roles">
            {filteredJobs.map((job) => {
              const submitted = isAlreadySubmitted(job);
              const closed = job.badge === "closed" || job.badge === "paused";
              const disabled = submitted || closed;
              const unit =
                job.earningModel === "closure" ? "per closure" : "per shortlist";
              const locationText = job.location?.trim() ?? "";
              const modeText = job.mode?.trim() ?? "";
              const modeDuplicatesLocation =
                locationText.toLowerCase() === modeText.toLowerCase();

              const metaEntries = [
                {
                  key: "package",
                  icon: IndianRupeeIcon,
                  text: (job.packageLabel?.trim() ?? "").replace(/^₹\s*/, ""),
                },
                {
                  key: "experience",
                  icon: BriefcaseBusinessIcon,
                  text: job.experience?.trim() ?? "",
                },
                {
                  key: "location",
                  icon: MapPinIcon,
                  text: locationText,
                },
                {
                  key: "mode",
                  text: modeDuplicatesLocation ? "" : modeText,
                },
              ].filter((entry) => entry.text.length > 0);

              return (
                <button
                  key={job.id}
                  type="button"
                  role="option"
                  aria-selected={false}
                  disabled={disabled}
                  className={styles.roleRow}
                  onClick={() => onSelectJob(job)}
                >
                  <div className={styles.rowLeft}>
                    <div className={styles.companyRow}>
                      <span className={styles.logoAnchor} aria-hidden="true">
                        {!logoErrors[job.id] ? (
                          <img
                            src={logoUrl(job.domain)}
                            alt=""
                            className={styles.logo}
                            onError={() =>
                              setLogoErrors((prev) => ({ ...prev, [job.id]: true }))
                            }
                          />
                        ) : (
                          <span className={styles.logoFallback} />
                        )}
                      </span>
                      <span className={styles.companyName}>
                        {job.company}
                      </span>
                    </div>

                    <div className={styles.roleMain}>
                      <span className={styles.roleTitle}>
                        {job.role}
                      </span>

                      {metaEntries.length > 0 && (
                        <div className={styles.roleMeta}>
                          {metaEntries.map((entry, i) => (
                            <Fragment key={entry.key}>
                              {i > 0 && (
                                <span
                                  className={styles.metaSeparator}
                                  aria-hidden="true"
                                >
                                  ·
                                </span>
                              )}
                              <span className={styles.metaItem}>
                                {entry.icon && (
                                  <entry.icon
                                    size="sm"
                                    className={styles.metaIcon}
                                  />
                                )}
                                <span className={styles.metaText}>
                                  {entry.text}
                                </span>
                              </span>
                            </Fragment>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  <div
                    className={
                      submitted || closed ? styles.rowRightPlain : styles.rowRight
                    }
                  >
                    {submitted ? (
                      <Badge variant="neutral" size="md">
                        Submitted
                      </Badge>
                    ) : closed ? (
                      <Badge variant="danger" size="md">
                        Closed
                      </Badge>
                    ) : (
                      <>
                        <div className={styles.commissionBlock}>
                          <span className={styles.commissionValue}>
                            {job.commission}
                          </span>
                          <span className={styles.commissionUnit}>
                            {unit}
                          </span>
                        </div>
                        <span className={styles.rowArrow} aria-hidden="true">
                          <ArrowRightIcon size="sm" />
                        </span>
                      </>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}

export default SelectRoleForCandidate;
