import { useCallback, useEffect, useState } from "react";
import { Picker } from "@/proto/hiring-progress/Picker";
import { StageCompactBar } from "./StageCompactBar";
import { StageSegmentedRail } from "./StageSegmentedRail";
import { StageSplitCommand } from "./StageSplitCommand";
import type { StagePrototypeProps } from "./types";

export const STAGE_PROTOTYPE_VARIANTS = [
  {
    name: "Compact Action Bar",
    axis: "Contextual Next-Step CTA + Progressive Note",
    Comp: StageCompactBar,
  },
  {
    name: "Pipeline Rail",
    axis: "Clickable 4-Step Rail + Confirmation Bar",
    Comp: StageSegmentedRail,
  },
  {
    name: "Split Command + Chips",
    axis: "Refined Stage Dropdown + 1-Click Note Chips",
    Comp: StageSplitCommand,
  },
];

const getInitialVariant = () => {
  if (typeof window === "undefined") return 0;
  const p = new URLSearchParams(window.location.search).get("sd");
  const val = p ? parseInt(p, 10) : 1;
  return val >= 1 && val <= STAGE_PROTOTYPE_VARIANTS.length ? val - 1 : 0;
};

export function ShortlistDecisionHarness(props: StagePrototypeProps) {
  const [currentIdx, setCurrentIdx] = useState(getInitialVariant);

  const setVariant = useCallback((index: number) => {
    setCurrentIdx(index);
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      url.searchParams.set("sd", String(index + 1));
      window.history.replaceState(null, "", url.toString());
    }
  }, []);

  useEffect(() => {
    const handlePopState = () => setCurrentIdx(getInitialVariant());
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  const ActiveComp = STAGE_PROTOTYPE_VARIANTS[currentIdx].Comp;

  return (
    <>
      <ActiveComp {...props} />
      <Picker
        variants={STAGE_PROTOTYPE_VARIANTS}
        current={currentIdx}
        onChange={setVariant}
      />
    </>
  );
}
