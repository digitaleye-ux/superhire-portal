import { useMemo, useState } from "react";
import { Avatar } from "@/components/shared/Avatar";
import { Badge } from "@/components/shared/Badge";
import { Button } from "@/components/shared/Button";
import { IconButton } from "@/components/shared/IconButton";
import { SearchInput } from "@/components/shared/SearchInput";
import { Tag } from "@/components/shared/Tag";
import { ArrowRightIcon, XIcon } from "@/components/shared/Icon";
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

  const contextMeta = [candidate.name, candidate.experience, candidate.location]
    .filter(Boolean)
    .join(" · ");

  return (
    <section
      className={[styles.panel, className].filter(Boolean).join(" ")}
      aria-label={`Add ${candidate.name} to another role`}
    >
      {/* Compact Header */}
      <header className={styles.header}>
        <div className={styles.identity}>
          <Avatar
            initials={candidate.initials || candidate.name.slice(0, 2).toUpperCase()}
            size="sm"
          />
          <div className={styles.titleBlock}>
            <h2 className={`${styles.title} text-style-heading-4`}>
              Add to another role
            </h2>
            <p className={`${styles.subtitle} text-style-body-3`}>
              {contextMeta}
            </p>
          </div>
        </div>
        <IconButton
          icon={<XIcon size="md" />}
          size="sm"
          onClick={onClose}
          ariaLabel="Close add to another role"
        />
      </header>

      {/* Search */}
      {claimedJobs.length > 0 && (
        <div className={styles.searchBar}>
          <SearchInput
            size="sm"
            placeholder="Search claimed roles..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onClear={() => setSearchQuery("")}
          />
        </div>
      )}

      {/* Lightweight Role List */}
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
          <div className={styles.list}>
            {filteredJobs.map((job) => {
              const submitted = isAlreadySubmitted(job);
              const closed = job.badge === "closed";
              const disabled = submitted || closed;
              const unit =
                job.earningModel === "closure" ? "per closure" : "per shortlist";

              return (
                <button
                  key={job.id}
                  type="button"
                  disabled={disabled}
                  className={styles.roleRow}
                  onClick={() => onSelectJob(job)}
                >
                  <div className={styles.rowLeft}>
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
                      <span className={styles.logoFallback} aria-hidden="true" />
                    )}

                    <div className={styles.rowText}>
                      <span className={`${styles.roleTitle} text-style-label-2`}>
                        {job.role}
                      </span>
                      <span className={`${styles.roleMeta} text-style-body-3`}>
                        {job.company} · {job.location} · Earn {job.commission} {unit}
                      </span>
                    </div>
                  </div>

                  <div className={styles.rowRight}>
                    {submitted ? (
                      <Tag variant="neutral" size="sm">
                        Submitted
                      </Tag>
                    ) : closed ? (
                      <Badge type="closed" />
                    ) : (
                      <span className={styles.rowArrow} aria-hidden="true">
                        <ArrowRightIcon size="sm" />
                      </span>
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
