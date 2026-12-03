import { useEffect, useRef, useState } from "react";
import { SearchInput } from "@/components/shared/SearchInput";
import { Tag } from "@/components/shared/Tag";
import type { PrefillVariantProps } from "./PrefillCandidate.types";
import s from "./PrefillCandidate.module.css";

/**
 * Variant 1 — Inline Searchable Combobox
 * Axis: Zero-detour search right above Resume upload.
 */
export function Variant1Combobox({
  options,
  selectedCandidateId,
  onSelect,
  onClear,
}: PrefillVariantProps) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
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
          o.currentRole.toLowerCase().includes(q) ||
          o.skills.some((sk) => sk.toLowerCase().includes(q)),
      )
    : options;

  return (
    <div className={s.root} ref={wrapRef}>
      <div className={s.fieldWrap}>
        <div className={s.headerRow}>
          <span className={`${s.label} text-style-label-2`}>
            Prefill from existing candidate
          </span>
          {selected && (
            <button
              type="button"
              className={`${s.clearBtn} text-style-label-3`}
              onClick={() => {
                setQuery("");
                onClear();
              }}
            >
              Clear
            </button>
          )}
        </div>

        <div onFocus={() => setOpen(true)}>
          <SearchInput
            size="sm"
            placeholder="Search previously submitted candidates by name, role, or skill"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setOpen(true);
            }}
          />
        </div>

        {open && (
          <div className={s.popover} role="listbox" aria-label="Existing candidates">
            {filtered.length === 0 ? (
              <div className={`${s.emptyText} text-style-label-3`}>
                No matching candidates found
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
                    setQuery(opt.name);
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
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}
