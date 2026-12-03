import { useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import type { CandidateItem } from "@/proto/candidate-cards/data";
import type { UniqueCandidateOption } from "./PrefillCandidate.types";
import { Variant1Combobox } from "./Variant1Combobox";
import { Variant2QuickChips } from "./Variant2QuickChips";
import { Variant3ModeSwitch } from "./Variant3ModeSwitch";
import { Variant4DropzoneSplit } from "./Variant4DropzoneSplit";
import s from "./PrefillCandidate.module.css";

const VARIANTS = [
  { id: 1, name: "Combobox" },
  { id: 2, name: "Quick chips" },
  { id: 3, name: "Mode switch" },
  { id: 4, name: "Side-by-side" },
];

export interface PrefillCandidatePrototypeHarnessProps {
  existingCandidates: CandidateItem[];
  currentJobCompany: string;
  currentJobRole: string;
  selectedCandidateId: number | null;
  onSelectCandidate: (candidate: CandidateItem) => void;
  onClearCandidate: () => void;
  children?: ReactNode;
}

export function PrefillCandidatePrototypeHarness({
  existingCandidates,
  currentJobCompany,
  currentJobRole,
  selectedCandidateId,
  onSelectCandidate,
  onClearCandidate,
  children,
}: PrefillCandidatePrototypeHarnessProps) {
  const [variantIdx, setVariantIdx] = useState<number>(() => {
    if (typeof window === "undefined") return 3;
    const param = new URLSearchParams(window.location.search).get("prefill");
    const parsed = param ? parseInt(param, 10) - 1 : 3;
    return parsed >= 0 && parsed < VARIANTS.length ? parsed : 3;
  });

  const handleVariantChange = (idx: number) => {
    setVariantIdx(idx);
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      url.searchParams.set("prefill", String(idx + 1));
      window.history.replaceState({}, "", url.toString());
    }
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return;
      }
      const n = parseInt(e.key, 10);
      if (n >= 1 && n <= VARIANTS.length) {
        handleVariantChange(n - 1);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const options = useMemo<UniqueCandidateOption[]>(() => {
    const byPerson = new Map<string, UniqueCandidateOption>();
    existingCandidates.forEach((c) => {
      const key = c.name.trim().toLowerCase();
      const isSubmittedHere =
        c.company.toLowerCase() === currentJobCompany.toLowerCase() &&
        c.role.toLowerCase() === currentJobRole.toLowerCase();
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
        initials: c.initials,
        currentRole: c.role,
        company: c.company,
        skills: c.topSkills ?? [],
        alreadySubmittedToCurrentJob: isSubmittedHere,
        candidate: c,
      });
    });
    return Array.from(byPerson.values());
  }, [existingCandidates, currentJobCompany, currentJobRole]);

  const sharedProps = {
    options,
    selectedCandidateId,
    onSelect: (opt: UniqueCandidateOption) => onSelectCandidate(opt.candidate),
    onClear: onClearCandidate,
  };

  return (
    <>
      {variantIdx === 0 && (
        <>
          <Variant1Combobox {...sharedProps} />
          {children}
        </>
      )}
      {variantIdx === 1 && (
        <>
          <Variant2QuickChips {...sharedProps} />
          {children}
        </>
      )}
      {variantIdx === 2 && (
        <>
          <Variant3ModeSwitch {...sharedProps} />
          {children}
        </>
      )}
      {variantIdx === 3 && (
        <Variant4DropzoneSplit {...sharedProps}>{children}</Variant4DropzoneSplit>
      )}

      <div className={s.picker} role="toolbar" aria-label="Prefill prototype variants">
        <span className={`${s.pickerLabel} text-style-label-3`}>Prefill UI</span>
        {VARIANTS.map((v, idx) => (
          <button
            key={v.id}
            type="button"
            className={[
              s.pickerBtn,
              "text-style-label-3",
              variantIdx === idx ? s.pickerBtnActive : "",
            ]
              .filter(Boolean)
              .join(" ")}
            onClick={() => handleVariantChange(idx)}
          >
            {v.id}. {v.name}
          </button>
        ))}
      </div>
    </>
  );
}
