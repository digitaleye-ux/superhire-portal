import type { DropdownOption } from "@/components/shared/Dropdown";

export interface CandidateFilterState {
  status: string[];
  company: string[];
}

export interface CandidateSortFilterBarProps {
  /** Active candidate filter selections. */
  filters: CandidateFilterState;
  /** Triggered when filters change. */
  onFiltersChange: (next: CandidateFilterState) => void;
  /** Current selected sort key. */
  sort: string;
  /** Triggered when sort key changes. */
  onSortChange: (value: string) => void;
  /** Optional override for filter option sets (e.g. scoped to available items). */
  filterOptions?: typeof CANDIDATE_FILTER_OPTIONS;
  className?: string;
}

export const CANDIDATE_FILTER_OPTIONS: {
  id: keyof CandidateFilterState;
  label: string;
  options: DropdownOption[];
}[] = [
  {
    id: "status",
    label: "Status",
    options: [
      { value: "submitted", label: "Submitted" },
      { value: "superhire-review", label: "SuperHire review" },
      { value: "employer-review", label: "Employer review" },
      { value: "interview", label: "Interview" },
      { value: "offered", label: "Offer" },
      { value: "joined", label: "Joined" },
      { value: "on-hold", label: "On hold" },
      { value: "dropped", label: "Dropped" },
      { value: "rejected", label: "Rejected" },
    ],
  },
  {
    id: "company",
    label: "Company",
    options: [
      { value: "Google", label: "Google" },
      { value: "Razorpay", label: "Razorpay" },
      { value: "Stripe", label: "Stripe" },
      { value: "Atlassian", label: "Atlassian" },
      { value: "Swiggy", label: "Swiggy" },
      { value: "Figma", label: "Figma" },
      { value: "Notion", label: "Notion" },
      { value: "Cred", label: "Cred" },
      { value: "Zerodha", label: "Zerodha" },
    ],
  },
];

export const CANDIDATE_SORT_OPTIONS: DropdownOption[] = [
  { value: "recent-update", label: "Recently updated" },
  { value: "newest", label: "Recently submitted" },
  { value: "commission-desc", label: "Highest commission" },
  { value: "match-desc", label: "Best match" },
  { value: "name-asc", label: "Name (A–Z)" },
];
