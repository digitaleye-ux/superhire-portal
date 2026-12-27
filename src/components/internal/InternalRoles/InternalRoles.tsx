import { useMemo, useState } from "react";
import { Button } from "@/components/shared/Button";
import { Dropdown } from "@/components/shared/Dropdown";
import { EmployerJobCard } from "@/components/shared/EmployerJobCard";
import { EmptyState } from "@/components/shared/EmptyState";
import { PlusIcon } from "@/components/shared/Icon";
import { SearchInput } from "@/components/shared/SearchInput";
import { toast } from "@/components/shared/Toast";
import {
  adminSetJobStatus,
  type MarketplaceState,
} from "@/store";
import s from "../internalShared.module.css";

export interface InternalRolesProps {
  store: MarketplaceState;
  canManageRoles: boolean;
  onPostRole: () => void;
  onOpenEmployer: (company: string) => void;
  onViewCandidates: () => void;
}

export function InternalRoles({
  store,
  canManageRoles,
  onPostRole,
  onOpenEmployer,
  onViewCandidates,
}: InternalRolesProps) {
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [modelFilter, setModelFilter] = useState("all");

  const jobs = useMemo(() => {
    const q = query.trim().toLowerCase();
    return store.jobs.filter((j) => {
      if (statusFilter !== "all" && j.status !== statusFilter) return false;
      if (modelFilter !== "all" && j.earningModel !== modelFilter) return false;
      if (!q) return true;
      return (
        j.role.toLowerCase().includes(q) ||
        j.company.toLowerCase().includes(q)
      );
    });
  }, [store.jobs, query, statusFilter, modelFilter]);

  return (
    <div className={s.page}>
      <div className={s.toolbar}>
        <div className={s.toolbarGroup}>
          <div className={s.searchWrap}>
            <SearchInput
              ariaLabel="Search roles"
              placeholder="Search roles or employers..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onClear={() => setQuery("")}
            />
          </div>
          <div className={s.filterSelect}>
            <Dropdown
              label="Status"
              variant="filter"
              multiple={false}
              singleShowsValue
              defaultValue="all"
              selected={[statusFilter]}
              onChange={(next) => setStatusFilter(next[0] ?? "all")}
              options={[
                { value: "all", label: "All statuses" },
                { value: "active", label: "Active" },
                { value: "paused", label: "Paused" },
                { value: "closed", label: "Closed" },
              ]}
            />
          </div>
          <div className={s.filterSelect}>
            <Dropdown
              label="Model"
              variant="filter"
              multiple={false}
              singleShowsValue
              defaultValue="all"
              selected={[modelFilter]}
              onChange={(next) => setModelFilter(next[0] ?? "all")}
              options={[
                { value: "all", label: "All models" },
                { value: "shortlist", label: "Pay per shortlist" },
                { value: "closure", label: "Pay per closure" },
              ]}
            />
          </div>
        </div>
        <Button
          variant="primary"
          size="sm"
          leadingIcon={<PlusIcon size="sm" />}
          disabled={!canManageRoles}
          onClick={onPostRole}
        >
          Post role for employer
        </Button>
      </div>

      {jobs.length === 0 ? (
        <EmptyState
          title="No roles match filters"
          description="Try clearing search or filter criteria."
        />
      ) : (
        <div className={s.cardsGrid}>
          {jobs.map((job) => {
            const jobCandidates = store.candidates.filter((c) => c.jobId === job.id);
            const needsReviewCount = jobCandidates.filter(
              (c) =>
                c.status === "submitted" ||
                c.status === "superhire-review" ||
                c.status === "employer-review" ||
                c.status === "under-review"
            ).length;
            const activePipelineCount = jobCandidates.filter(
              (c) =>
                c.status === "shortlisted" ||
                c.status === "interview" ||
                c.status === "offered"
            ).length;

            return (
              <EmployerJobCard
                key={job.id}
                job={job}
                teamName={job.company}
                canManageJob={canManageRoles}
                needsReviewCount={needsReviewCount}
                activePipelineCount={activePipelineCount}
                onSelect={() => onOpenEmployer(job.company)}
                onViewCandidates={onViewCandidates}
                onEdit={() => onOpenEmployer(job.company)}
                onTogglePause={() => {
                  const next = job.status === "active" ? "paused" : "active";
                  adminSetJobStatus(job.id, next);
                  toast(`Set ${job.role} to ${next}`);
                }}
                onCloseRole={() => {
                  adminSetJobStatus(job.id, "closed");
                  toast(`Closed ${job.role}`);
                }}
                onReopenRole={() => {
                  adminSetJobStatus(job.id, "active");
                  toast(`Reopened ${job.role}`);
                }}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}
