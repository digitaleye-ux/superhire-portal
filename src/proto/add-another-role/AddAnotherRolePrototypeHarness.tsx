import { useEffect, useMemo, useRef, useState } from "react";
import type { ClaimedRoleItem } from "@/components/recruiter/SelectRoleForCandidate";
import type { CandidateItem } from "@/proto/candidate-cards/data";
import type { RoleOption } from "./AddAnotherRole.types";
import { Variant1SearchablePopover } from "./Variant1SearchablePopover";
import { Variant2QuickList } from "./Variant2QuickList";
import { Variant3GroupedPopover } from "./Variant3GroupedPopover";
import s from "./AddAnotherRole.module.css";

const VARIANTS = [
  { id: 1, name: "Searchable" },
  { id: 2, name: "Quick list" },
  { id: 3, name: "Grouped" },
];

export interface AddAnotherRolePrototypeHarnessProps {
  candidate: CandidateItem;
  anchorRect: DOMRect;
  claimedJobs: ClaimedRoleItem[];
  existingSubmissions: { company: string; role: string }[];
  onSelectJob: (job: ClaimedRoleItem) => void;
  onExploreJobs: () => void;
  onClose: () => void;
}

export function AddAnotherRolePrototypeHarness({
  candidate,
  anchorRect,
  claimedJobs,
  existingSubmissions,
  onSelectJob,
  onExploreJobs,
  onClose,
}: AddAnotherRolePrototypeHarnessProps) {
  const popoverRef = useRef<HTMLDivElement>(null);
  const pickerRef = useRef<HTMLDivElement>(null);

  const [variantIdx, setVariantIdx] = useState<number>(() => {
    if (typeof window === "undefined") return 0;
    const param = new URLSearchParams(window.location.search).get("addRole");
    const parsed = param ? parseInt(param, 10) - 1 : 0;
    return parsed >= 0 && parsed < VARIANTS.length ? parsed : 0;
  });

  const handleVariantChange = (idx: number) => {
    setVariantIdx(idx);
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      url.searchParams.set("addRole", String(idx + 1));
      window.history.replaceState({}, "", url.toString());
    }
  };

  useEffect(() => {
    const onDown = (e: PointerEvent) => {
      const target = e.target as Node;
      if (
        popoverRef.current?.contains(target) ||
        pickerRef.current?.contains(target)
      ) {
        return;
      }
      onClose();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
        return;
      }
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
    document.addEventListener("pointerdown", onDown);
    window.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  const options = useMemo<RoleOption[]>(() => {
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

  // Position anchored to trigger button, flipping upward if near bottom of viewport
  const popWidth = 336;
  const estHeight = 360;
  const vw = typeof window !== "undefined" ? window.innerWidth : 1200;
  const vh = typeof window !== "undefined" ? window.innerHeight : 800;
  const openUpward = anchorRect.bottom + estHeight > vh - 16 && anchorRect.top > estHeight;
  const left = Math.min(
    Math.max(12, anchorRect.right - popWidth),
    vw - popWidth - 12,
  );
  const style = openUpward
    ? { left, bottom: vh - anchorRect.top + 8 }
    : { left, top: anchorRect.bottom + 8 };

  const sharedProps = {
    candidate,
    options,
    onSelect: onSelectJob,
    onExploreJobs,
    onClose,
  };

  return (
    <>
      <div ref={popoverRef} className={s.popover} style={style}>
        {variantIdx === 0 && <Variant1SearchablePopover {...sharedProps} />}
        {variantIdx === 1 && <Variant2QuickList {...sharedProps} />}
        {variantIdx === 2 && <Variant3GroupedPopover {...sharedProps} />}
      </div>

      <div
        ref={pickerRef}
        className={s.picker}
        role="toolbar"
        aria-label="Add another role prototype variants"
      >
        <span className={`${s.pickerLabel} text-style-label-3`}>
          Add role UI
        </span>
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
