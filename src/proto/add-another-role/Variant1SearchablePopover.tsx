import { useState } from "react";
import { Badge } from "@/components/shared/Badge";
import { Button } from "@/components/shared/Button";
import { ArrowRightIcon } from "@/components/shared/Icon";
import { SearchInput } from "@/components/shared/SearchInput";
import { Tag } from "@/components/shared/Tag";
import type { AddAnotherRoleVariantProps } from "./AddAnotherRole.types";
import s from "./AddAnotherRole.module.css";

function logoUrl(domain: string) {
  return `https://www.google.com/s2/favicons?domain=${domain}&sz=64`;
}

/**
 * Variant 1 — Searchable Anchored Popover
 * Compact header + pinned search + available roles first.
 */
export function Variant1SearchablePopover({
  candidate,
  options,
  onSelect,
  onExploreJobs,
}: AddAnotherRoleVariantProps) {
  const [query, setQuery] = useState("");
  const [logoErrors, setLogoErrors] = useState<Record<number, boolean>>({});

  const q = query.trim().toLowerCase();
  const filtered = q
    ? options.filter(
        (j) =>
          j.role.toLowerCase().includes(q) ||
          j.company.toLowerCase().includes(q) ||
          j.location.toLowerCase().includes(q),
      )
    : options;

  return (
    <>
      <div className={s.head}>
        <span className={`${s.headTitle} text-style-label-2`}>
          Add {candidate.name} to role
        </span>
      </div>

      {options.length > 0 && (
        <div className={s.searchWrap}>
          <SearchInput
            size="sm"
            placeholder="Search claimed roles..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onClear={() => setQuery("")}
          />
        </div>
      )}

      <div className={s.list} role="listbox" aria-label="Claimed roles">
        {options.length === 0 ? (
          <div className={`${s.empty} text-style-body-3`}>
            <span>No claimed roles yet.</span>
            <Button variant="primary" size="sm" onClick={onExploreJobs}>
              Explore roles
            </Button>
          </div>
        ) : filtered.length === 0 ? (
          <div className={`${s.empty} text-style-body-3`}>
            No matching claimed roles
          </div>
        ) : (
          filtered.map((job) => (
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
                    {job.company} · Earn {job.commission}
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
                  <span className={s.rowArrow} aria-hidden="true">
                    <ArrowRightIcon size="sm" />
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
