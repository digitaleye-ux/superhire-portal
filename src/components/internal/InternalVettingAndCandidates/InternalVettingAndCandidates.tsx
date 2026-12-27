import { useMemo, useState } from "react";
import { Dropdown } from "@/components/shared/Dropdown";
import { EmployerCandidateCard } from "@/components/shared/EmployerCandidateCard";
import { EmptyState } from "@/components/shared/EmptyState";
import { SearchInput } from "@/components/shared/SearchInput";
import { SegmentedControl } from "@/components/shared/SegmentedControl";
import {
  selectPendingSuperHireVetting,
  type MarketplaceState,
} from "@/store";
import s from "../internalShared.module.css";

export interface InternalVettingAndCandidatesProps {
  store: MarketplaceState;
  selectedCandidateId: number | null;
  onSelectCandidate: (candidateId: number) => void;
}

export function InternalVettingAndCandidates({
  store,
  selectedCandidateId,
  onSelectCandidate,
}: InternalVettingAndCandidatesProps) {
  const [mode, setMode] = useState<"queue" | "all">("queue");
  const [query, setQuery] = useState("");
  const [companyFilter, setCompanyFilter] = useState("all");
  const [stageFilter, setStageFilter] = useState("all");

  const pendingQueue = useMemo(() => selectPendingSuperHireVetting(store), [store]);

  const companyOptions = useMemo(() => {
    const names = Array.from(new Set(store.candidates.map((c) => c.company))).sort();
    return [
      { value: "all", label: "All employers" },
      ...names.map((n) => ({ value: n, label: n })),
    ];
  }, [store.candidates]);

  const stageOptions = [
    { value: "all", label: "All stages" },
    { value: "superhire-review", label: "SuperHire review" },
    { value: "employer-review", label: "Employer review" },
    { value: "shortlisted", label: "Shortlisted" },
    { value: "interview", label: "Interview" },
    { value: "offered", label: "Offer" },
    { value: "joined", label: "Joined" },
    { value: "on-hold", label: "On hold" },
    { value: "dropped", label: "Dropped" },
    { value: "rejected", label: "Rejected" },
  ];

  const candidates = useMemo(() => {
    const source = mode === "queue" ? pendingQueue : store.candidates;
    const q = query.trim().toLowerCase();
    return source.filter((c) => {
      if (companyFilter !== "all" && c.company !== companyFilter) return false;
      if (mode === "all" && stageFilter !== "all" && c.status !== stageFilter) {
        return false;
      }
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        c.role.toLowerCase().includes(q) ||
        c.company.toLowerCase().includes(q)
      );
    });
  }, [mode, pendingQueue, store.candidates, companyFilter, stageFilter, query]);

  const isSplit = selectedCandidateId !== null;

  return (
    <div className={s.page}>
      <div className={s.toolbar}>
        <div className={s.toolbarGroup}>
          <SegmentedControl
            value={mode}
            onChange={(v) => setMode(v as "queue" | "all")}
            options={[
              { value: "queue", label: "Vetting queue", count: pendingQueue.length },
              { value: "all", label: "All candidates", count: store.candidates.length },
            ]}
          />
          <div className={s.searchWrap}>
            <SearchInput
              ariaLabel="Search candidates"
              placeholder="Search candidate, role, or company..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onClear={() => setQuery("")}
            />
          </div>
        </div>
        <div className={s.toolbarGroup}>
          <div className={s.filterSelect}>
            <Dropdown
              label="Employer"
              variant="filter"
              multiple={false}
              singleShowsValue
              defaultValue="all"
              options={companyOptions}
              selected={[companyFilter]}
              onChange={(next) => setCompanyFilter(next[0] ?? "all")}
            />
          </div>
          {mode === "all" && (
            <div className={s.filterSelect}>
              <Dropdown
                label="Stage"
                variant="filter"
                multiple={false}
                singleShowsValue
                defaultValue="all"
                options={stageOptions}
                selected={[stageFilter]}
                onChange={(next) => setStageFilter(next[0] ?? "all")}
              />
            </div>
          )}
        </div>
      </div>

      {candidates.length === 0 ? (
        <EmptyState
          title={
            mode === "queue"
              ? "Double-vetting queue is clear"
              : "No candidates match your filters"
          }
          description={
            mode === "queue"
              ? "New submissions from the Recruiter Portal will automatically appear here."
              : "Try clearing search or changing employer/stage filters."
          }
        />
      ) : (
        <div className={isSplit ? s.cardsColumn : s.cardsGrid}>
          {candidates.map((c) => (
            <EmployerCandidateCard
              key={c.id}
              candidate={c}
              isSelected={selectedCandidateId === c.id}
              onSelect={() => onSelectCandidate(c.id)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
