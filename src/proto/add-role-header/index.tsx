import { useState } from "react";
import { IconButton } from "@/components/shared/IconButton";
import { SearchInput } from "@/components/shared/SearchInput";
import { SegmentedControl } from "@/components/shared/SegmentedControl";
import { Tag } from "@/components/shared/Tag";
import {
  ArrowRightIcon,
  BriefcaseBusinessIcon,
  IndianRupeeIcon,
  MapPinIcon,
  XIcon,
} from "@/components/shared/Icon";
import s from "./headerVariants.module.css";

interface SampleRole {
  id: number;
  company: string;
  role: string;
  commission: string;
  model: "shortlist" | "closure";
  submitted?: boolean;
}

const SAMPLE_ROLES: SampleRole[] = [
  {
    id: 1,
    company: "Stripe",
    role: "Staff Software Engineer, Payments Reliability",
    commission: "₹90,000",
    model: "closure",
  },
  {
    id: 2,
    company: "Groww",
    role: "Backend Engineer",
    commission: "₹2,000",
    model: "shortlist",
  },
  {
    id: 3,
    company: "Zomato",
    role: "Product Manager",
    commission: "₹65,000",
    model: "closure",
    submitted: true,
  },
];

function TopProgressBar() {
  return (
    <div className={s.milestoneBar}>
      <ol className={s.segments}>
        <li className={s.segment}>
          <div className={`${s.track} ${s.trackFilled}`} />
          <span className={`${s.segmentLabel} ${s.segmentLabelActive}`}>
            1. Add another role
          </span>
        </li>
        <li className={s.segment}>
          <div className={s.track} />
          <span className={s.segmentLabel}>2. Confirm &amp; submit</span>
        </li>
      </ol>
      <IconButton icon={<XIcon size="md" />} size="md" ariaLabel="Close" />
    </div>
  );
}

function CandidateContext() {
  return (
    <header className={s.candHeader}>
      <div className={s.candRow}>
        <span className={s.avatar}>SJ</span>
        <h2 className={s.candName}>Saurabh Joshi</h2>
      </div>
      <div className={s.meta}>
        <span className={s.metaItem}>
          <IndianRupeeIcon size="sm" className={s.metaIcon} />
          <span className={s.metaText}>58 LPA</span>
        </span>
        <span className={s.metaSeparator}>·</span>
        <span className={s.metaItem}>
          <BriefcaseBusinessIcon size="sm" className={s.metaIcon} />
          <span className={s.metaText}>8 yrs</span>
        </span>
        <span className={s.metaSeparator}>·</span>
        <span className={s.metaItem}>
          <span className={s.metaText}>30 days notice</span>
        </span>
        <span className={s.metaSeparator}>·</span>
        <span className={s.metaItem}>
          <MapPinIcon size="sm" className={s.metaIcon} />
          <span className={s.metaText}>Bengaluru</span>
        </span>
      </div>
    </header>
  );
}

function RoleList({ items }: { items: SampleRole[] }) {
  if (items.length === 0) {
    return <div className={s.emptyRow}>No matching claimed roles</div>;
  }
  return (
    <div className={s.list}>
      {items.map((r) => (
        <div key={r.id} className={s.row}>
          <div className={s.rowLeft}>
            <span className={s.rowCompany}>{r.company}</span>
            <span className={s.rowRole}>{r.role}</span>
          </div>
          {r.submitted ? (
            <Tag variant="neutral" size="md">
              Submitted
            </Tag>
          ) : (
            <div className={s.rowRight}>
              <div className={s.comm}>
                <span className={s.commVal}>{r.commission}</span>
                <span className={s.commUnit}>
                  {r.model === "closure" ? "per closure" : "per shortlist"}
                </span>
              </div>
              <ArrowRightIcon size="sm" />
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

export default function AddRoleHeaderPrototype() {
  const [q1, setQ1] = useState("");
  const [q2, setQ2] = useState("");
  const [modelFilter, setModelFilter] = useState<"all" | "shortlist" | "closure">("all");

  const filterRoles = (query: string, model: "all" | "shortlist" | "closure" = "all") => {
    const q = query.trim().toLowerCase();
    return SAMPLE_ROLES.filter((r) => {
      if (model !== "all" && r.model !== model) return false;
      if (!q) return true;
      return r.role.toLowerCase().includes(q) || r.company.toLowerCase().includes(q);
    });
  };

  const list1 = filterRoles(q1);
  const list2 = filterRoles(q2, modelFilter);

  return (
    <div className={s.page}>
      <div className={s.topBar}>
        <h1 className={s.pageTitle}>
          Header Redesign — Compact Search Below Segmented Progress
        </h1>
        <p className={s.pageSubtitle}>
          Compare Option 1 (Claimed roles count + Search) vs Option 2 (Model filter + Search) (?proto=role-header)
        </p>
      </div>

      <div className={s.grid}>
        {/* Option 1: Claimed roles · count + Compact Search */}
        <div className={s.cardWrap}>
          <div className={s.variantMeta}>
            <span className={s.variantLabel}>
              Option 1 — "Claimed roles · 3" Left + Compact Search Right
            </span>
            <span className={s.variantNote}>
              Clean label + live count anchors the 220px search box without repeating "Add another role".
            </span>
          </div>
          <div className={s.panelFrame}>
            <TopProgressBar />
            <CandidateContext />
            <div className={s.toolbar}>
              <div className={s.countGroup}>
                <h3 className={s.sectionTitle}>Claimed roles</h3>
                <span className={s.countText}>· {list1.length}</span>
              </div>
              <SearchInput
                className={s.compactSearch}
                size="sm"
                placeholder="Search claimed roles"
                value={q1}
                onChange={(e) => setQ1(e.target.value)}
                onClear={() => setQ1("")}
              />
            </div>
            <RoleList items={list1} />
          </div>
        </div>

        {/* Option 2: Quick Filter SegmentedControl + Compact Search */}
        <div className={s.cardWrap}>
          <div className={s.variantMeta}>
            <span className={s.variantLabel}>
              Option 2 — Earning Model Filter Left + Compact Search Right
            </span>
            <span className={s.variantNote}>
              Uses SegmentedControl (All / Shortlist / Closure) to turn the row into a functional filter bar.
            </span>
          </div>
          <div className={s.panelFrame}>
            <TopProgressBar />
            <CandidateContext />
            <div className={s.toolbar}>
              <SegmentedControl
                size="sm"
                ariaLabel="Filter by earning model"
                value={modelFilter}
                onChange={setModelFilter}
                options={[
                  { value: "all", label: "All" },
                  { value: "shortlist", label: "Shortlist" },
                  { value: "closure", label: "Closure" },
                ]}
              />
              <SearchInput
                className={s.compactSearch}
                size="sm"
                placeholder="Search claimed roles"
                value={q2}
                onChange={(e) => setQ2(e.target.value)}
                onClear={() => setQ2("")}
              />
            </div>
            <RoleList items={list2} />
          </div>
        </div>
      </div>
    </div>
  );
}
