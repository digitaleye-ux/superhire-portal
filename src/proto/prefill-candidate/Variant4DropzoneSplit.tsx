import { useEffect, useRef, useState } from "react";
import { ChevronDownIcon, UsersIcon } from "@/components/shared/Icon";
import { SearchInput } from "@/components/shared/SearchInput";
import { Tag } from "@/components/shared/Tag";
import type { PrefillVariantProps } from "./PrefillCandidate.types";
import s from "./PrefillCandidate.module.css";

/**
 * Variant 4 — Two Side-by-Side Options (Upload Resume | Prefill from Existing)
 * Axis: Equal visual weight; recruiter chooses between uploading a new resume or reusing an existing candidate.
 */
export function Variant4DropzoneSplit({
  options,
  selectedCandidateId,
  onSelect,
  onClear,
  children,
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

  const selected = options.find((o) => o.id === selectedCandidateId) ?? null;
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
    <div className={s.splitGrid} ref={wrapRef}>
      <div className={`${s.splitCol} ${s.splitColDrop}`}>{children}</div>

      <div className={s.splitOr} aria-hidden="true">
        <span className={s.splitOrLine} />
        <span className="text-style-label-3">or</span>
        <span className={s.splitOrLine} />
      </div>

      <div className={s.splitCol}>
        <div
          className={[s.splitCardWrap, selected ? s.splitCardWrapActive : ""]
            .filter(Boolean)
            .join(" ")}
        >
          <button
            type="button"
            className={s.splitCardBtn}
            onClick={() => setOpen((prev) => !prev)}
            aria-expanded={open}
          >
            <span className={s.splitIcon} aria-hidden="true">
              <UsersIcon size="sm" />
            </span>
            <span className={s.splitText}>
              <span className={s.splitTitle}>
                {selected ? selected.name : "Prefill from existing"}
              </span>
              <span className={s.splitHelp}>
                {selected
                  ? `${selected.currentRole} · ${selected.company}`
                  : "Select a past candidate"}
              </span>
            </span>
            {!selected && (
              <span
                className={[s.splitTrailing, open ? s.splitTrailingOpen : ""]
                  .filter(Boolean)
                  .join(" ")}
                aria-hidden="true"
              >
                <ChevronDownIcon size="sm" />
              </span>
            )}
          </button>
          {selected && (
            <button
              type="button"
              className={`${s.clearBtn} ${s.splitClearBtn} text-style-label-3`}
              onClick={onClear}
            >
              Clear
            </button>
          )}
        </div>

        {open && (
          <div className={s.popover}>
            <div className={s.popoverSearch}>
              <SearchInput
                size="sm"
                placeholder="Search candidates"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
            <div className={s.popoverList}>
              {filtered.length === 0 ? (
                <div className={`${s.emptyText} text-style-body-3`}>
                  No matching candidates
                </div>
              ) : (
                filtered.map((opt) => (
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
                          {opt.company} · {opt.currentRole}
                        </span>
                      </div>
                    </div>
                    {opt.alreadySubmittedToCurrentJob && (
                      <Tag variant="neutral" size="sm">
                        Submitted
                      </Tag>
                    )}
                  </button>
                ))
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
