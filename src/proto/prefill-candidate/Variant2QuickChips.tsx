import { useEffect, useRef, useState } from "react";
import { ChevronDownIcon } from "@/components/shared/Icon";
import { SearchInput } from "@/components/shared/SearchInput";
import { Tag } from "@/components/shared/Tag";
import type { PrefillVariantProps } from "./PrefillCandidate.types";
import s from "./PrefillCandidate.module.css";

/**
 * Variant 2 — Quick-Pick Chips + Search Popover
 * Axis: 1-click speed for recent/top candidates, with "All (N)" fallback.
 */
export function Variant2QuickChips({
  options,
  selectedCandidateId,
  onSelect,
  onClear,
}: PrefillVariantProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [open]);

  const quickChips = options.slice(0, 3);
  const q = query.trim().toLowerCase();
  const filtered = q
    ? options.filter(
        (o) =>
          o.name.toLowerCase().includes(q) ||
          o.company.toLowerCase().includes(q) ||
          o.currentRole.toLowerCase().includes(q),
      )
    : options;

  return (
    <div className={s.root} ref={wrapRef}>
      <div className={s.fieldWrap}>
        <div className={s.headerRow}>
          <span className={`${s.label} text-style-label-2`}>
            Quick-fill from existing candidates
          </span>
          {selectedCandidateId !== null && (
            <button
              type="button"
              className={`${s.clearBtn} text-style-label-3`}
              onClick={onClear}
            >
              Reset
            </button>
          )}
        </div>

        <div className={s.chipsRow}>
          {quickChips.map((opt) => {
            const isActive = opt.id === selectedCandidateId;
            return (
              <button
                key={opt.id}
                type="button"
                disabled={opt.alreadySubmittedToCurrentJob}
                title={
                  opt.alreadySubmittedToCurrentJob
                    ? `${opt.name} is already submitted to this role`
                    : `${opt.name} · ${opt.currentRole}`
                }
                className={[s.chip, isActive ? s.chipActive : ""]
                  .filter(Boolean)
                  .join(" ")}
                onClick={() => (isActive ? onClear() : onSelect(opt))}
              >
                <span className={s.avatar} aria-hidden="true">
                  {opt.initials}
                </span>
                <span className="text-style-label-2">{opt.name}</span>
              </button>
            );
          })}

          <button
            type="button"
            className={`${s.moreChip} text-style-label-2`}
            onClick={() => setOpen((prev) => !prev)}
          >
            <span>All ({options.length})</span>
            <ChevronDownIcon size="sm" />
          </button>
        </div>

        {open && (
          <div className={s.popover}>
            <SearchInput
              size="sm"
              placeholder="Search all candidates"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            {filtered.map((opt) => (
              <button
                key={opt.id}
                type="button"
                disabled={opt.alreadySubmittedToCurrentJob}
                className={[
                  s.optionRow,
                  opt.id === selectedCandidateId ? s.optionRowSelected : "",
                ]
                  .filter(Boolean)
                  .join(" ")}
                onClick={() => {
                  onSelect(opt);
                  setOpen(false);
                }}
              >
                <div className={s.optionLeft}>
                  <span className={s.avatar} aria-hidden="true">
                    {opt.initials}
                  </span>
                  <div className={s.optionText}>
                    <span className={`${s.optionName} text-style-label-2`}>
                      {opt.name}
                    </span>
                    <span className={`${s.optionMeta} text-style-label-3`}>
                      {opt.currentRole} · {opt.company}
                    </span>
                  </div>
                </div>
                {opt.alreadySubmittedToCurrentJob && (
                  <Tag variant="neutral" size="sm">
                    Submitted
                  </Tag>
                )}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
