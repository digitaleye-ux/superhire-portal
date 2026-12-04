import { useEffect, useMemo, useRef, useState } from "react";
import { Badge } from "@/components/shared/Badge";
import { Button } from "@/components/shared/Button";
import { ArrowRightIcon } from "@/components/shared/Icon";
import { SearchInput } from "@/components/shared/SearchInput";
import { Tag } from "@/components/shared/Tag";
import type { AddAnotherRolePopoverProps } from "./AddAnotherRolePopover.types";
import s from "./AddAnotherRolePopover.module.css";

function logoUrl(domain: string) {
  return `https://www.google.com/s2/favicons?domain=${domain}&sz=64`;
}

/**
 * Lightweight anchored popover for picking a claimed role directly from
 * "Add another role" without an intermediate modal dialog.
 */
export function AddAnotherRolePopover({
  candidate,
  anchorRect,
  claimedJobs,
  existingSubmissions,
  onSelectJob,
  onExploreJobs,
  onClose,
  className,
}: AddAnotherRolePopoverProps) {
  const popoverRef = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState("");
  const [logoErrors, setLogoErrors] = useState<Record<number, boolean>>({});

  useEffect(() => {
    const onDown = (e: PointerEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) {
        onClose();
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };
    document.addEventListener("pointerdown", onDown);
    window.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  const options = useMemo(() => {
    const mapped = claimedJobs.map((job) => {
      const alreadySubmitted = existingSubmissions.some(
        (sub) =>
          sub.company.toLowerCase() === job.company.toLowerCase() &&
          sub.role.toLowerCase() === job.role.toLowerCase(),
      );
      const closed = job.badge === "closed";
      return {
        ...job,
        alreadySubmitted,
        closed,
        disabled: alreadySubmitted || closed,
      };
    });
    return mapped.sort((a, b) => {
      if (a.disabled === b.disabled) return 0;
      return a.disabled ? 1 : -1;
    });
  }, [claimedJobs, existingSubmissions]);

  const q = query.trim().toLowerCase();
  const filtered = q
    ? options.filter(
        (j) =>
          j.role.toLowerCase().includes(q) ||
          j.company.toLowerCase().includes(q) ||
          j.location.toLowerCase().includes(q),
      )
    : options;

  const popWidth = 400;
  const estHeight = 400;
  const vw = typeof window !== "undefined" ? window.innerWidth : 1200;
  const vh = typeof window !== "undefined" ? window.innerHeight : 800;
  const openUpward =
    anchorRect.bottom + estHeight > vh - 16 && anchorRect.top > estHeight;
  const left = Math.min(
    Math.max(12, anchorRect.right - popWidth),
    vw - popWidth - 12,
  );
  const style = openUpward
    ? { left, bottom: vh - anchorRect.top + 8 }
    : { left, top: anchorRect.bottom + 8 };

  return (
    <div
      ref={popoverRef}
      role="dialog"
      aria-label={`Add ${candidate.name} to role`}
      className={[s.popover, className].filter(Boolean).join(" ")}
      style={style}
    >
      <div className={[s.head, options.length === 0 ? s.headSolo : ""].filter(Boolean).join(" ")}>
        <div className={s.headText}>
          <span className={`${s.headTitle} text-style-body-1`}>
            Add to role
          </span>
          <span className={`${s.headSubtitle} text-style-body-3`}>
            {candidate.name}
          </span>
        </div>
      </div>

      {options.length > 0 && (
        <div className={s.searchWrap}>
          <SearchInput
            className={s.searchInput}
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
          <div className={`${s.empty} text-style-body-2`}>
            <span>No claimed roles yet.</span>
            <Button variant="primary" size="sm" onClick={onExploreJobs}>
              Explore roles
            </Button>
          </div>
        ) : filtered.length === 0 ? (
          <div className={`${s.empty} text-style-body-2`}>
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
              onClick={() => onSelectJob(job)}
            >
              <div className={s.rowLeft}>
                <span className={s.rowAnchor} aria-hidden="true">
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
                    <span className={s.logoFallback} />
                  )}
                </span>
                <div className={s.rowText}>
                  <span className={`${s.rowTitle} text-style-body-2`}>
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
    </div>
  );
}

export default AddAnotherRolePopover;
