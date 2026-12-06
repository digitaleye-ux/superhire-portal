import { useEffect, useMemo, useRef, useState } from "react";
import { Avatar, getAvatarVariant } from "@/components/shared/Avatar";
import { Badge } from "@/components/shared/Badge";
import { ChevronDownIcon, UserIcon } from "@/components/shared/Icon";
import { SearchInput } from "@/components/shared/SearchInput";
import type {
  CandidatePrefillSplitProps,
  UniqueCandidateOption,
} from "./CandidatePrefillSplit.types";
import s from "./CandidatePrefillSplit.module.css";

/**
 * Side-by-side entry selector pairing a resume dropzone (left) with an
 * existing-candidate prefill picker (right), separated by an `or` divider.
 */
export function CandidatePrefillSplit({
  existingCandidates,
  currentJobCompany,
  currentJobRole,
  selectedCandidateId,
  onSelectCandidate,
  onClearCandidate,
  children,
  className,
}: CandidatePrefillSplitProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const wrapRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const options = useMemo<UniqueCandidateOption[]>(() => {
    const byPerson = new Map<string, UniqueCandidateOption>();
    existingCandidates.forEach((c) => {
      const email =
        c.email?.trim() ||
        `${c.name.trim().toLowerCase().replace(/\s+/g, ".")}@gmail.com`;
      const key = email.toLowerCase();
      const isSubmittedHere =
        c.company.trim().toLowerCase() === currentJobCompany.trim().toLowerCase() &&
        c.role.trim().toLowerCase() === currentJobRole.trim().toLowerCase();
      const existing = byPerson.get(key);
      if (existing) {
        if (isSubmittedHere) {
          existing.alreadySubmittedToCurrentJob = true;
        }
        return;
      }
      byPerson.set(key, {
        id: c.id,
        name: c.name,
        email,
        initials: c.initials,
        currentRole: c.role,
        company: c.company,
        skills: c.topSkills ?? [],
        alreadySubmittedToCurrentJob: isSubmittedHere,
        candidate: c,
      });
    });
    return Array.from(byPerson.values()).sort((a, b) => {
      if (a.alreadySubmittedToCurrentJob === b.alreadySubmittedToCurrentJob) {
        return 0;
      }
      return a.alreadySubmittedToCurrentJob ? -1 : 1;
    });
  }, [existingCandidates, currentJobCompany, currentJobRole]);

  const selected = options.find((o) => o.id === selectedCandidateId) ?? null;
  const q = query.trim().toLowerCase();
  const filtered = q
    ? options.filter(
      (o) =>
        o.name.toLowerCase().includes(q) ||
        o.email.toLowerCase().includes(q),
    )
    : options;

  return (
    <div
      className={[s.splitGrid, className].filter(Boolean).join(" ")}
      ref={wrapRef}
    >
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
            ref={triggerRef}
            type="button"
            className={s.splitCardBtn}
            onClick={() => setOpen((prev) => !prev)}
            aria-expanded={open}
            aria-haspopup="listbox"
          >
            <span className={s.splitIcon} aria-hidden="true">
              <UserIcon size="sm" />
            </span>
            <span className={s.splitText}>
              <span className={s.splitTitle}>
                {selected ? selected.name : "Prefill candidate details"}
              </span>
              <span className={`${s.splitHelp} text-style-caption`}>
                {selected ? selected.email : "Select from talent pool"}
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
              className={`${s.clearBtn} text-style-label-3`}
              onClick={onClearCandidate}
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
            <div className={s.popoverList} role="listbox" aria-label="Past candidates">
              {filtered.length === 0 ? (
                <div className={`${s.emptyText} text-style-caption`}>
                  No matching candidates
                </div>
              ) : (
                filtered.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    role="option"
                    aria-selected={opt.id === selectedCandidateId}
                    disabled={opt.alreadySubmittedToCurrentJob}
                    className={[
                      s.optionRow,
                      opt.id === selectedCandidateId ? s.optionRowSelected : "",
                    ]
                      .filter(Boolean)
                      .join(" ")}
                    onClick={() => {
                      onSelectCandidate(opt.candidate);
                      setOpen(false);
                    }}
                  >
                    <div className={s.optionLeft}>
                      <Avatar
                        initials={opt.initials}
                        size="sm"
                        variant={getAvatarVariant(opt.name)}
                      />
                      <div className={s.optionText}>
                        <span className={`${s.optionName} text-style-label-2`}>
                          {opt.name}
                        </span>
                        <span className={`${s.optionMeta} text-style-caption`}>
                          {opt.email}
                        </span>
                      </div>
                    </div>
                    {opt.alreadySubmittedToCurrentJob && (
                      <Badge variant="neutral" size="sm">
                        Submitted
                      </Badge>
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

export default CandidatePrefillSplit;
