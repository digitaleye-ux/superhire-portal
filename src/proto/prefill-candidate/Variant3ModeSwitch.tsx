import { useState } from "react";
import { SegmentedControl } from "@/components/shared/SegmentedControl";
import { SearchInput } from "@/components/shared/SearchInput";
import { Tag } from "@/components/shared/Tag";
import type { PrefillVariantProps } from "./PrefillCandidate.types";
import s from "./PrefillCandidate.module.css";

type Mode = "new" | "existing";

/**
 * Variant 3 — Mode Switcher (New candidate | Existing candidate)
 * Axis: Explicit binary mental model before filling the form.
 */
export function Variant3ModeSwitch({
  options,
  selectedCandidateId,
  onSelect,
  onClear,
}: PrefillVariantProps) {
  const [mode, setMode] = useState<Mode>(
    selectedCandidateId !== null ? "existing" : "new",
  );
  const [query, setQuery] = useState("");

  const q = query.trim().toLowerCase();
  const filtered = q
    ? options.filter(
        (o) =>
          o.name.toLowerCase().includes(q) ||
          o.company.toLowerCase().includes(q) ||
          o.currentRole.toLowerCase().includes(q),
      )
    : options;

  const selected = options.find((o) => o.id === selectedCandidateId) ?? null;

  return (
    <div className={s.root}>
      <SegmentedControl<Mode>
        size="sm"
        ariaLabel="Candidate source"
        value={mode}
        onChange={(next) => {
          setMode(next);
          if (next === "new" && selectedCandidateId !== null) {
            onClear();
          }
        }}
        options={[
          { value: "new", label: "New candidate" },
          { value: "existing", label: "Existing candidate", count: options.length },
        ]}
      />

      {mode === "existing" && (
        <div className={s.fieldWrap}>
          {selected ? (
            <div className={s.selectedPill}>
              <span className="text-style-label-2">
                Prefilled from <strong>{selected.name}</strong> ({selected.company})
              </span>
              <button
                type="button"
                className={`${s.clearBtn} text-style-label-3`}
                onClick={onClear}
              >
                Change
              </button>
            </div>
          ) : (
            <>
              <SearchInput
                size="sm"
                placeholder="Filter your submitted candidates"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
              <div className={s.inlineList}>
                {filtered.length === 0 ? (
                  <div className={`${s.emptyText} text-style-label-3`}>
                    No candidates match &ldquo;{query}&rdquo;
                  </div>
                ) : (
                  filtered.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      disabled={opt.alreadySubmittedToCurrentJob}
                      className={s.optionRow}
                      onClick={() => onSelect(opt)}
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
            </>
          )}
        </div>
      )}
    </div>
  );
}
