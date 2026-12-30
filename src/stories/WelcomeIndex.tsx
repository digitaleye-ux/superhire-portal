import React, { useMemo, useState } from "react";
import {
  Icon,
  SearchIcon,
  SparklesIcon,
  BellIcon,
  BriefcaseBusinessIcon,
  UsersIcon,
  SettingsIcon,
  UploadIcon,
  ChevronRightIcon,
  MoreVerticalIcon,
} from "@/components/shared/Icon";
import { Button } from "@/components/shared/Button";
import { IconButton } from "@/components/shared/IconButton";
import { LinkButton } from "@/components/shared/LinkButton";
import { Input } from "@/components/shared/Input";
import { Textarea } from "@/components/shared/Textarea";
import { SearchInput } from "@/components/shared/SearchInput";
import { Checkbox } from "@/components/shared/Checkbox";
import { Radio } from "@/components/shared/Radio";
import { Switch } from "@/components/shared/Switch";
import { Badge } from "@/components/shared/Badge";
import { Tag } from "@/components/shared/Tag";
import { Avatar } from "@/components/shared/Avatar";
import { Alert } from "@/components/shared/Alert";
import { ProgressBar } from "@/components/shared/ProgressBar";
import { Skeleton } from "@/components/shared/Skeleton";
import { Spinner } from "@/components/shared/Spinner";
import { RollingNumber } from "@/components/shared/RollingNumber";
import { JobCard } from "@/components/shared/JobCard";
import { CandidateCard } from "@/components/shared/CandidateCard";
import styles from "./WelcomeIndex.module.css";

type Category =
  | "Actions"
  | "Forms"
  | "Navigation"
  | "Containers"
  | "Overlays"
  | "Data & Status"
  | "Patterns";

const CATEGORIES: Category[] = [
  "Actions",
  "Forms",
  "Navigation",
  "Containers",
  "Overlays",
  "Data & Status",
  "Patterns",
];

function slugify(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

function docHref(category: Category, name: string): string {
  if (category === "Patterns") {
    return `?path=/docs/domain-patterns-${slugify(name)}--docs`;
  }
  return `?path=/docs/core-components-${slugify(category)}-${slugify(name)}--docs`;
}

interface FoundationItem {
  name: string;
  tag: string;
  href: string;
  preview: React.ReactNode;
}

const FOUNDATIONS: FoundationItem[] = [
  {
    name: "Colors",
    tag: "Palette & Tokens",
    href: "?path=/story/foundations-colors--colors",
    preview: (
      <div className={styles.miniRow}>
        {["#6D28D9", "#8B5CF6", "#3B82F6", "#10B981", "#F59E0B", "#EF4444"].map((hex) => (
          <div
            key={hex}
            style={{
              width: 28,
              height: 44,
              borderRadius: 8,
              background: hex,
              boxShadow: "inset 0 0 0 1px rgba(15,23,42,0.06)",
            }}
          />
        ))}
      </div>
    ),
  },
  {
    name: "Typography",
    tag: "Type Scale",
    href: "?path=/story/foundations-typography--typography",
    preview: (
      <div className={styles.miniSurface} style={{ display: "flex", alignItems: "baseline", gap: 12 }}>
        <span style={{ fontSize: 38, fontWeight: 700, letterSpacing: "-0.03em", color: "#0F172A", lineHeight: 1 }}>
          Aa
        </span>
        <div className={styles.miniCol} style={{ gap: 2 }}>
          <span style={{ fontSize: 12, fontWeight: 600, color: "#0F172A" }}>Inter</span>
          <span style={{ fontSize: 10, color: "#64748B" }}>40 / 32 / 24 / 14 / 12</span>
        </div>
      </div>
    ),
  },
  {
    name: "Spacing",
    tag: "Scale & Rhythm",
    href: "?path=/story/foundations-spacing--spacing",
    preview: (
      <div className={styles.miniSurface} style={{ display: "flex", flexDirection: "column", gap: 6, width: 170 }}>
        {[24, 48, 72, 108, 138].map((w) => (
          <div key={w} style={{ height: 8, width: w, borderRadius: 4, background: "#8B5CF6", opacity: 0.25 + w / 220 }} />
        ))}
      </div>
    ),
  },
  {
    name: "Icons",
    tag: "Lucide Set",
    href: "?path=/story/foundations-icons--icons",
    preview: (
      <div className={styles.miniSurface} style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12, color: "#334155" }}>
        <SearchIcon size="sm" />
        <SparklesIcon size="sm" />
        <BriefcaseBusinessIcon size="sm" />
        <UsersIcon size="sm" />
        <BellIcon size="sm" />
        <SettingsIcon size="sm" />
      </div>
    ),
  },
  {
    name: "Border Radius",
    tag: "Corners",
    href: "?path=/story/foundations-border-radius--border-radius",
    preview: (
      <div className={styles.miniRow} style={{ gap: 10 }}>
        {[0, 6, 12, 999].map((r) => (
          <div
            key={r}
            style={{
              width: 38,
              height: 38,
              borderRadius: r,
              background: "#FFFFFF",
              border: "1.5px solid #8B5CF6",
            }}
          />
        ))}
      </div>
    ),
  },
  {
    name: "Elevation",
    tag: "Shadows",
    href: "?path=/story/foundations-elevation--elevation",
    preview: (
      <div className={styles.miniRow} style={{ gap: 12 }}>
        {[
          "0 1px 2px rgba(15,23,42,0.06)",
          "0 4px 10px rgba(15,23,42,0.09)",
          "0 10px 22px rgba(15,23,42,0.14)",
        ].map((sh, i) => (
          <div
            key={i}
            style={{
              width: 44,
              height: 44,
              borderRadius: 10,
              background: "#FFFFFF",
              boxShadow: sh,
              border: "1px solid rgba(226,232,240,0.8)",
            }}
          />
        ))}
      </div>
    ),
  },
  {
    name: "Motion",
    tag: "Tokens & Curves",
    href: "?path=/story/foundations-motion--motion",
    preview: (
      <div className={styles.miniRow} style={{ gap: 12 }}>
        <svg
          width={68}
          height={68}
          viewBox="0 0 84 84"
          aria-hidden="true"
          style={{ background: "#FFFFFF", border: "1px solid #E2E8F0", borderRadius: 10 }}
        >
          <line x1="16" y1="68" x2="68" y2="16" stroke="#CBD5E1" strokeWidth="1.2" strokeDasharray="3 3" />
          <path d="M 16 68 C 27.4 16 34.7 16 68 16" fill="none" stroke="#6D28D9" strokeWidth="2.5" />
        </svg>
        <div className={styles.miniCol} style={{ gap: 7 }}>
          <div style={{ width: 42, height: 9, borderRadius: 5, background: "#F5F3FF", border: "1px solid #C4B5FD" }} />
          <div style={{ width: 68, height: 9, borderRadius: 5, background: "#EFF6FF", border: "1px solid #BFDBFE" }} />
          <div style={{ width: 92, height: 9, borderRadius: 5, background: "#ECFDF5", border: "1px solid #A7F3D0" }} />
        </div>
      </div>
    ),
  },
];

interface ComponentEntry {
  name: string;
  category: Category;
}

const COMPONENTS: ComponentEntry[] = [
  // Actions (4)
  { name: "Button", category: "Actions" },
  { name: "IconButton", category: "Actions" },
  { name: "LinkButton", category: "Actions" },
  { name: "ActionMenu", category: "Actions" },
  // Forms (8)
  { name: "Input", category: "Forms" },
  { name: "Textarea", category: "Forms" },
  { name: "SearchInput", category: "Forms" },
  { name: "Dropdown", category: "Forms" },
  { name: "Checkbox", category: "Forms" },
  { name: "Radio", category: "Forms" },
  { name: "Switch", category: "Forms" },
  { name: "FileUpload", category: "Forms" },
  // Navigation (8)
  { name: "SideNavbar", category: "Navigation" },
  { name: "NavItem", category: "Navigation" },
  { name: "PageHeader", category: "Navigation" },
  { name: "Tab", category: "Navigation" },
  { name: "SegmentedControl", category: "Navigation" },
  { name: "PillNav", category: "Navigation" },
  { name: "Breadcrumb", category: "Navigation" },
  { name: "Pagination", category: "Navigation" },
  // Containers (4)
  { name: "Card", category: "Containers" },
  { name: "Drawer", category: "Containers" },
  { name: "Divider", category: "Containers" },
  { name: "EmptyState", category: "Containers" },
  // Overlays (5)
  { name: "Tooltip", category: "Overlays" },
  { name: "Toast", category: "Overlays" },
  { name: "Modal", category: "Overlays" },
  { name: "ConfirmDialog", category: "Overlays" },
  { name: "Popover", category: "Overlays" },
  // Data & Status (15)
  { name: "Badge", category: "Data & Status" },
  { name: "Tag", category: "Data & Status" },
  { name: "Avatar", category: "Data & Status" },
  { name: "Table", category: "Data & Status" },
  { name: "KpiCard", category: "Data & Status" },
  { name: "Milestone", category: "Data & Status" },
  { name: "PipelineFunnel", category: "Data & Status" },
  { name: "DonutChart", category: "Data & Status" },
  { name: "Icon", category: "Data & Status" },
  { name: "Alert", category: "Data & Status" },
  { name: "ProgressBar", category: "Data & Status" },
  { name: "Skeleton", category: "Data & Status" },
  { name: "Spinner", category: "Data & Status" },
  { name: "BarChart", category: "Data & Status" },
  { name: "RollingNumber", category: "Data & Status" },
  // Patterns (12)
  { name: "JobCard", category: "Patterns" },
  { name: "CandidateCard", category: "Patterns" },
  { name: "EmployerJobCard", category: "Patterns" },
  { name: "EmployerCandidateCard", category: "Patterns" },
  { name: "CandidateOverviewHeader", category: "Patterns" },
  { name: "HiringProgressTracker", category: "Patterns" },
  { name: "StageCompactBar", category: "Patterns" },
  { name: "NotesPrivateScratchpad", category: "Patterns" },
  { name: "ProfileHorizontalPills", category: "Patterns" },
  { name: "FilterSortBar", category: "Patterns" },
  { name: "SortFilterBar", category: "Patterns" },
  { name: "CandidateSortFilterBar", category: "Patterns" },
];

function renderPreview(entry: ComponentEntry): React.ReactNode {
  switch (entry.name) {
    case "Button":
      return (
        <div className={styles.livePreview} style={{ gap: 8 }}>
          <Button variant="primary" size="sm">Primary</Button>
          <Button variant="secondary" size="sm">Secondary</Button>
        </div>
      );
    case "IconButton":
      return (
        <div className={styles.livePreview} style={{ gap: 8 }}>
          <IconButton ariaLabel="Search" variant="bordered" size="sm" icon={<SearchIcon size="sm" />} />
          <IconButton ariaLabel="Alerts" variant="bordered" size="sm" icon={<BellIcon size="sm" />} />
          <IconButton ariaLabel="More" variant="bordered" size="sm" icon={<MoreVerticalIcon size="sm" />} />
        </div>
      );
    case "LinkButton":
      return (
        <div className={styles.livePreview}>
          <LinkButton trailingIcon={<ChevronRightIcon size="xs" />}>View details</LinkButton>
        </div>
      );
    case "ActionMenu":
      return (
        <div className={styles.miniSurface} style={{ width: 158, padding: 6, fontSize: 11, color: "#334155" }}>
          <div style={{ padding: "5px 8px", borderRadius: 6, background: "#F5F3FF", color: "#6D28D9", fontWeight: 500 }}>Submit candidate</div>
          <div style={{ padding: "5px 8px" }}>Copy link</div>
          <div style={{ padding: "5px 8px", color: "#B91C1C" }}>Unclaim role</div>
        </div>
      );
    case "Input":
      return (
        <div className={styles.livePreview} style={{ width: 220 }}>
          <Input label="Email address" placeholder="alex@company.com" size="sm" />
        </div>
      );
    case "Textarea":
      return (
        <div className={styles.livePreview} style={{ width: 220, transform: "scale(0.86)" }}>
          <Textarea label="Notes" placeholder="Add screening notes..." rows={2} />
        </div>
      );
    case "SearchInput":
      return (
        <div className={styles.livePreview} style={{ width: 220 }}>
          <SearchInput placeholder="Search roles..." ariaLabel="Search roles" />
        </div>
      );
    case "Dropdown":
      return (
        <div className={styles.miniSurface} style={{ width: 170, padding: "8px 12px", display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 12 }}>
          <span>Select stage</span>
          <span style={{ color: "#94A3B8" }}>▾</span>
        </div>
      );
    case "Checkbox":
      return (
        <div className={styles.livePreview}>
          <Checkbox label="Remote roles only" defaultChecked readOnly />
        </div>
      );
    case "Radio":
      return (
        <div className={styles.livePreview} style={{ flexDirection: "column", alignItems: "flex-start", gap: 8 }}>
          <Radio name="preview-earn" label="Per shortlist" defaultChecked readOnly />
          <Radio name="preview-earn" label="Per closure" readOnly />
        </div>
      );
    case "Switch":
      return (
        <div className={styles.livePreview} style={{ gap: 14 }}>
          <Switch checked={true} onCheckedChange={() => {}} size="sm" />
          <Switch checked={false} onCheckedChange={() => {}} size="sm" />
        </div>
      );
    case "FileUpload":
      return (
        <div style={{ width: 196, padding: 14, borderRadius: 10, border: "1.5px dashed #C4B5FD", background: "#FFFFFF", display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
          <UploadIcon size="sm" color="#6D28D9" />
          <span style={{ fontSize: 11, color: "#475569", fontWeight: 500 }}>Upload resume (PDF)</span>
        </div>
      );
    case "Badge":
      return (
        <div className={styles.livePreview} style={{ gap: 6, flexWrap: "wrap", justifyContent: "center" }}>
          <Badge variant="brand">Priority</Badge>
          <Badge variant="info">Interview</Badge>
          <Badge variant="success">Offer</Badge>
        </div>
      );
    case "Tag":
      return (
        <div className={styles.livePreview} style={{ gap: 6, flexWrap: "wrap", justifyContent: "center" }}>
          <Tag size="sm">React</Tag>
          <Tag size="sm">TypeScript</Tag>
          <Tag size="sm">Remote</Tag>
        </div>
      );
    case "Avatar":
      return (
        <div className={styles.livePreview} style={{ gap: 8 }}>
          <Avatar initials="AR" size="md" />
          <Avatar initials="NK" size="md" />
          <Avatar initials="PM" size="md" />
        </div>
      );
    case "Alert":
      return (
        <div className={styles.livePreview} style={{ width: 250, transform: "scale(0.84)" }}>
          <Alert variant="info" size="sm" title="Profile updated" description="Your changes are saved." />
        </div>
      );
    case "ProgressBar":
      return (
        <div className={styles.livePreview} style={{ width: 210 }}>
          <ProgressBar value={72} label="Profile completion" showValue size="sm" />
        </div>
      );
    case "Skeleton":
      return (
        <div className={styles.livePreview} style={{ width: 200, padding: 12, background: "#fff", borderRadius: 10, border: "1px solid #e2e8f0", gap: 10 }}>
          <Skeleton variant="circle" width={32} height={32} animated={false} />
          <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 6 }}>
            <Skeleton variant="text" width="85%" height={10} animated={false} />
            <Skeleton variant="text" width="55%" height={9} animated={false} />
          </div>
        </div>
      );
    case "Spinner":
      return (
        <div className={styles.livePreview}>
          <Spinner size="md" decorative />
        </div>
      );
    case "RollingNumber":
      return (
        <div className={styles.miniSurface} style={{ fontSize: 22, fontWeight: 700, color: "#0F172A" }}>
          <RollingNumber value="₹12.4L" rollOnMount={false} />
        </div>
      );
    case "Icon":
      return (
        <div className={styles.livePreview} style={{ gap: 12, padding: 12, background: "#fff", borderRadius: 10, border: "1px solid #e2e8f0", color: "#6D28D9" }}>
          <Icon name="sparkles" size="md" />
          <Icon name="search" size="md" />
          <Icon name="briefcase" size="md" />
        </div>
      );
    case "BarChart":
      return (
        <div className={styles.miniSurface} style={{ display: "flex", alignItems: "flex-end", gap: 8, height: 84, padding: "12px 18px" }}>
          {[24, 42, 34, 56, 48].map((h, i) => (
            <div key={i} style={{ width: 14, height: h, borderRadius: "4px 4px 0 0", background: i === 3 ? "#6D28D9" : "#DDD6FE" }} />
          ))}
        </div>
      );
    case "DonutChart":
      return (
        <div style={{ width: 64, height: 64, borderRadius: 999, background: "conic-gradient(#6D28D9 0 58%, #3B82F6 58% 82%, #E2E8F0 82% 100%)", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div style={{ width: 38, height: 38, borderRadius: 999, background: "#F8FAFC" }} />
        </div>
      );
    case "StageCompactBar":
      return (
        <div className={styles.miniSurface} style={{ width: 190, padding: "10px 12px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 10, fontWeight: 600, marginBottom: 6 }}>
            <span>Interview</span>
            <span style={{ color: "#64748B" }}>4/5</span>
          </div>
          <div style={{ display: "flex", gap: 3 }}>
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} style={{ flex: 1, height: 5, borderRadius: 999, background: i <= 4 ? "#6D28D9" : "#E2E8F0" }} />
            ))}
          </div>
        </div>
      );
    case "JobCard":
      return (
        <div className={styles.livePreview} style={{ width: 350, transform: "scale(0.62)" }}>
          <JobCard
            company="Stripe"
            roleTitle="Staff Software Engineer"
            packageLabel="₹65–85 LPA"
            experience="8–12 yrs"
            location="Remote"
            commission="₹50,000"
            earningModel="closure"
            badge="priority"
          />
        </div>
      );
    case "CandidateCard":
      return (
        <div className={styles.livePreview} style={{ width: 350, transform: "scale(0.62)" }}>
          <CandidateCard
            candidateName="Aarav Rao"
            roleTitle="Senior Frontend Engineer"
            company="Razorpay"
            experience="6 yrs"
            ctcRange="32–45 LPA"
            noticePeriod="30 days"
            location="Bengaluru"
            status="interview"
            commission="₹2,000"
            earningModel="shortlist"
          />
        </div>
      );
    case "Modal":
    case "ConfirmDialog":
      return (
        <div className={styles.miniSurface} style={{ width: 196, padding: 12 }}>
          <div style={{ fontSize: 12, fontWeight: 600, marginBottom: 4 }}>
            {entry.name === "ConfirmDialog" ? "Close this role?" : "Edit stage"}
          </div>
          <div style={{ fontSize: 10, color: "#64748B", marginBottom: 10 }}>Update candidate pipeline status.</div>
          <div className={styles.miniRow} style={{ justifyContent: "flex-end", gap: 6 }}>
            <span style={{ padding: "3px 8px", borderRadius: 6, border: "1px solid #E2E8F0", fontSize: 10 }}>Cancel</span>
            <span style={{ padding: "3px 8px", borderRadius: 6, background: entry.name === "ConfirmDialog" ? "#DC2626" : "#6D28D9", color: "#fff", fontSize: 10, fontWeight: 600 }}>
              {entry.name === "ConfirmDialog" ? "Close" : "Save"}
            </span>
          </div>
        </div>
      );
    case "NotesPrivateScratchpad":
      return (
        <div style={{ width: 204, padding: 12, borderRadius: 10, background: "#FFFBEB", border: "1px solid #FDE68A" }}>
          <div style={{ fontSize: 10, fontWeight: 700, color: "#92400E", marginBottom: 4 }}>Private notes</div>
          <div style={{ fontSize: 10, color: "#B45309" }}>Only visible to you</div>
        </div>
      );
    case "BarChart":
      return (
        <div className={styles.miniSurface} style={{ display: "flex", alignItems: "flex-end", gap: 8, height: 84, padding: "12px 18px" }}>
          {[24, 42, 34, 56, 48].map((h, i) => (
            <div key={i} style={{ width: 14, height: h, borderRadius: "4px 4px 0 0", background: i === 3 ? "#6D28D9" : "#DDD6FE" }} />
          ))}
        </div>
      );
    case "DonutChart":
      return (
        <div style={{ width: 64, height: 64, borderRadius: 999, background: "conic-gradient(#6D28D9 0 58%, #3B82F6 58% 82%, #E2E8F0 82% 100%)", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div style={{ width: 38, height: 38, borderRadius: 999, background: "#F8FAFC" }} />
        </div>
      );
    case "StageCompactBar":
      return (
        <div className={styles.miniSurface} style={{ width: 190, padding: "10px 12px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 10, fontWeight: 600, marginBottom: 6 }}>
            <span>Interview</span>
            <span style={{ color: "#64748B" }}>4/5</span>
          </div>
          <div style={{ display: "flex", gap: 3 }}>
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} style={{ flex: 1, height: 5, borderRadius: 999, background: i <= 4 ? "#6D28D9" : "#E2E8F0" }} />
            ))}
          </div>
        </div>
      );
    case "JobCard":
    case "CandidateCard":
    case "EmployerJobCard":
    case "EmployerCandidateCard":
      return (
        <div className={styles.miniSurface} style={{ width: 212, padding: 12 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
            <span style={{ fontSize: 10, fontWeight: 600, color: "#64748B" }}>
              {entry.name.includes("Candidate") ? "Aarav Rao" : "Stripe"}
            </span>
            <span style={{ padding: "2px 6px", borderRadius: 999, background: "#F5F3FF", color: "#6D28D9", fontSize: 9, fontWeight: 600 }}>
              {entry.name.includes("Candidate") ? "Interview" : "Priority"}
            </span>
          </div>
          <div style={{ height: 8, width: "86%", borderRadius: 4, background: "#0F172A", opacity: 0.85, marginBottom: 5 }} />
          <div style={{ height: 6, width: "58%", borderRadius: 4, background: "#CBD5E1" }} />
        </div>
      );
    case "FilterSortBar":
    case "SortFilterBar":
    case "CandidateSortFilterBar":
      return (
        <div className={styles.miniSurface} style={{ width: 224, padding: "8px 10px", display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 10 }}>
          <div className={styles.miniRow} style={{ gap: 4 }}>
            <span style={{ padding: "3px 7px", borderRadius: 6, background: "#F5F3FF", border: "1px solid #C4B5FD", color: "#6D28D9", fontWeight: 600 }}>
              {entry.name === "CandidateSortFilterBar" ? "Status" : "Filter"} ▾
            </span>
            <span style={{ padding: "3px 7px", borderRadius: 6, border: "1px solid #E2E8F0", color: "#475569" }}>More ▾</span>
          </div>
          <span style={{ color: "#64748B" }}>Sort ▾</span>
        </div>
      );
    default:
      return (
        <div className={styles.miniSurface} style={{ minWidth: 140, textAlign: "center" }}>
          <div style={{ fontSize: 12, fontWeight: 600, color: "#0F172A" }}>{entry.name}</div>
          <div style={{ fontSize: 10, color: "#64748B", marginTop: 2 }}>{entry.category}</div>
        </div>
      );
  }
}

export function WelcomeIndex() {
  const [selectedCategory, setSelectedCategory] = useState<Category | "All">("All");

  const counts = useMemo(() => {
    const map = new Map<Category, number>();
    for (const c of COMPONENTS) {
      map.set(c.category, (map.get(c.category) ?? 0) + 1);
    }
    return map;
  }, []);

  const visibleComponents = useMemo(() => {
    if (selectedCategory === "All") return COMPONENTS;
    return COMPONENTS.filter((c) => c.category === selectedCategory);
  }, [selectedCategory]);

  return (
    <div className={styles.root}>
      <header className={styles.hero}>
        <span className={styles.eyebrow}>Bolt Design System  /  Index</span>
        <h1 className={styles.title}>Bolt Design System</h1>
        <p className={styles.subtitle}>
          Interactive documentation for SuperHire Portal — mirroring the exact <strong>7 Foundations</strong> and{" "}
          <strong>56 Components</strong> organized in Figma. Built on a 3-tier token architecture and audited with{" "}
          <code>@storybook/addon-a11y</code>.
        </p>
        <div className={styles.statsRow}>
          <span className={styles.statPill}>7 Foundations</span>
          <span className={styles.statPill}>56 Components</span>
          <span className={styles.statPill}>7 Categories</span>
          <span className={styles.statPill}>1,035 Tokens</span>
        </div>
      </header>

      <section className={styles.section} aria-labelledby="foundations-heading">
        <div className={styles.sectionHeader}>
          <div className={styles.sectionTitleGroup}>
            <h2 id="foundations-heading" className={styles.sectionTitle}>
              Foundations
            </h2>
            <p className={styles.sectionSubtitle}>
              Core design tokens — colors, typography, spacing, icons, radius, elevation, and motion
            </p>
          </div>
        </div>
        <div className={styles.grid}>
          {FOUNDATIONS.map((item) => (
            <a key={item.name} href={item.href} target="_top" className={styles.card}>
              <div className={styles.thumb}>{item.preview}</div>
              <div className={styles.cardBody}>
                <div className={styles.cardTopRow}>
                  <h3 className={styles.cardTitle}>{item.name}</h3>
                  <span className={styles.categoryPill}>{item.tag}</span>
                </div>
                <span className={styles.cardLink}>View Foundation →</span>
              </div>
            </a>
          ))}
        </div>
      </section>

      <section className={styles.section} aria-labelledby="components-heading">
        <div className={styles.sectionHeader}>
          <div className={styles.sectionTitleGroup}>
            <h2 id="components-heading" className={styles.sectionTitle}>
              Components
            </h2>
            <p className={styles.sectionSubtitle}>
              Grouped by the exact 7 Figma categories · All 56 live components linked to Docs
            </p>
          </div>
        </div>

        <div className={styles.filterBar} role="tablist" aria-label="Filter components by category">
          <button
            type="button"
            role="tab"
            aria-selected={selectedCategory === "All"}
            className={`${styles.filterBtn} ${selectedCategory === "All" ? styles.filterBtnActive : ""}`}
            onClick={() => setSelectedCategory("All")}
          >
            All <span className={styles.filterCount}>{COMPONENTS.length}</span>
          </button>
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              role="tab"
              aria-selected={selectedCategory === cat}
              className={`${styles.filterBtn} ${selectedCategory === cat ? styles.filterBtnActive : ""}`}
              onClick={() => setSelectedCategory(cat)}
            >
              {cat} <span className={styles.filterCount}>{counts.get(cat) ?? 0}</span>
            </button>
          ))}
        </div>

        <div className={styles.grid}>
          {visibleComponents.map((entry) => (
            <a key={entry.name} href={docHref(entry.category, entry.name)} target="_top" className={styles.card}>
              <div className={styles.thumb}>{renderPreview(entry)}</div>
              <div className={styles.cardBody}>
                <div className={styles.cardTopRow}>
                  <h3 className={styles.cardTitle}>{entry.name}</h3>
                  <span className={styles.categoryPill}>{entry.category}</span>
                </div>
                <span className={styles.cardLink}>View Component →</span>
              </div>
            </a>
          ))}
        </div>
      </section>

      <footer className={styles.footerNote}>
        <strong>Automated quality gate:</strong> run <code>npm run verify:ds && npm run build</code> before merging UI
        changes. All stories are audited live in the <strong>Accessibility</strong> panel via{" "}
        <code>@storybook/addon-a11y</code>.
      </footer>
    </div>
  );
}
