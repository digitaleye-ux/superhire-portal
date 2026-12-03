import { useState } from "react";
import { Badge } from "@/components/shared/Badge";
import { Button } from "@/components/shared/Button";
import { Tag } from "@/components/shared/Tag";
import type { AddAnotherRoleVariantProps } from "./AddAnotherRole.types";
import s from "./AddAnotherRole.module.css";

function logoUrl(domain: string) {
  return `https://www.google.com/s2/favicons?domain=${domain}&sz=64`;
}

/**
 * Variant 2 — Ultra-Minimal Quick List
 * No search box; fastest 1-click scan when claimed roles are few.
 */
export function Variant2QuickList({
  options,
  onSelect,
  onExploreJobs,
}: AddAnotherRoleVariantProps) {
  const [logoErrors, setLogoErrors] = useState<Record<number, boolean>>({});

  return (
    <>
      <div className={s.head}>
        <span className={`${s.headTitle} text-style-label-2`}>
          Select claimed role
        </span>
        <span className={`${s.headSub} text-style-label-3`}>
          {options.filter((o) => !o.disabled).length} open
        </span>
      </div>

      <div className={s.list} role="listbox" aria-label="Claimed roles">
        {options.length === 0 ? (
          <div className={`${s.empty} text-style-body-3`}>
            <span>No claimed roles yet.</span>
            <Button variant="primary" size="sm" onClick={onExploreJobs}>
              Explore roles
            </Button>
          </div>
        ) : (
          options.map((job) => (
            <button
              key={job.id}
              type="button"
              role="option"
              aria-selected={false}
              disabled={job.disabled}
              className={s.row}
              onClick={() => onSelect(job)}
            >
              <div className={s.rowLeft}>
                {!logoErrors[job.id] ? (
                  <img
                    src={logoUrl(job.domain)}
                    alt=""
                    className={s.logo}
                    onError={() =>
                      setLogoErrors((prev) => ({ ...prev, [job.id]: true }))
                    }
                  />
                ) : (
                  <span className={s.logoFallback} aria-hidden="true" />
                )}
                <div className={s.rowText}>
                  <span className={`${s.rowTitle} text-style-label-2`}>
                    {job.role}
                  </span>
                  <span className={`${s.rowMeta} text-style-body-3`}>
                    {job.company} · {job.location}
                  </span>
                </div>
              </div>
              <div className={s.rowRight}>
                {job.alreadySubmitted ? (
                  <Tag variant="neutral" size="sm">
                    Submitted
                  </Tag>
                ) : job.closed ? (
                  <Badge type="closed" />
                ) : (
                  <span className={`${s.earnChip} text-style-label-3`}>
                    {job.commission}
                  </span>
                )}
              </div>
            </button>
          ))
        )}
      </div>
    </>
  );
}
