import { useMemo, useState } from "react";
import { Badge } from "@/components/shared/Badge";
import { Button } from "@/components/shared/Button";
import { Drawer } from "@/components/shared/Drawer";
import { Dropdown } from "@/components/shared/Dropdown";
import { EmptyState } from "@/components/shared/EmptyState";
import { PlusIcon, XIcon } from "@/components/shared/Icon";
import { IconButton } from "@/components/shared/IconButton";
import { Input } from "@/components/shared/Input";
import { ProgressBar } from "@/components/shared/ProgressBar";
import { SearchInput } from "@/components/shared/SearchInput";
import { Table, type TableColumn } from "@/components/shared/Table";
import { toast } from "@/components/shared/Toast";
import {
  adminOnboardEmployer,
  getSubscriptionPlanConfig,
  logoUrl,
  selectEmployerAccounts,
  type EmployerAccountRecord,
  type EmployerSubscriptionPlanId,
  type MarketplaceState,
} from "@/store";
import s from "../internalShared.module.css";

export interface InternalEmployersProps {
  store: MarketplaceState;
  canManageEmployers: boolean;
  onSelectEmployer: (company: string) => void;
}

const PLAN_OPTIONS: { value: EmployerSubscriptionPlanId; label: string }[] = [
  { value: "sprint-1m", label: "Sprint · 1M" },
  { value: "quarterly-3m", label: "Quarterly · 3M" },
  { value: "growth-6m", label: "Growth · 6M" },
  { value: "enterprise-1y", label: "Enterprise · 1Y" },
];

export function InternalEmployers({
  store,
  canManageEmployers,
  onSelectEmployer,
}: InternalEmployersProps) {
  const [query, setQuery] = useState("");
  const [onboardingOpen, setOnboardingOpen] = useState(false);
  const [newCompany, setNewCompany] = useState("");
  const [newDomain, setNewDomain] = useState("");
  const [newContactName, setNewContactName] = useState("");
  const [newContactEmail, setNewContactEmail] = useState("");
  const [newPlanId, setNewPlanId] = useState<EmployerSubscriptionPlanId>("growth-6m");

  const accounts = useMemo(() => selectEmployerAccounts(store), [store]);

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return accounts;
    return accounts.filter(
      (a) =>
        a.company.toLowerCase().includes(q) ||
        a.primaryContact.name.toLowerCase().includes(q) ||
        a.primaryContact.email.toLowerCase().includes(q)
    );
  }, [accounts, query]);

  const handleOnboard = () => {
    if (!newCompany.trim() || !newContactName.trim() || !newContactEmail.trim()) {
      toast.error("Please fill required employer fields");
      return;
    }
    const created = adminOnboardEmployer({
      company: newCompany,
      domain: newDomain,
      contactName: newContactName,
      contactEmail: newContactEmail,
      planId: newPlanId,
    });
    if (created) {
      toast.success(`Onboarded ${created.company}`);
      setOnboardingOpen(false);
      setNewCompany("");
      setNewDomain("");
      setNewContactName("");
      setNewContactEmail("");
    }
  };

  const columns: TableColumn<EmployerAccountRecord>[] = [
    {
      key: "company",
      header: "Employer",
      render: (acc) => {
        const domain =
          store.companyProfiles[acc.company]?.website ||
          `${acc.company.toLowerCase()}.com`;
        return (
          <div className={s.inlineRow}>
            <img src={logoUrl(domain)} alt="" className={s.companyLogo} />
            <div className={s.stackXs}>
              <span className={`${s.primaryText} ${s.ellipsis} text-style-label-2`}>
                {acc.company}
              </span>
              <span className={`${s.secondaryText} ${s.ellipsis} text-style-caption`}>
                {acc.primaryContact.name} · {acc.primaryContact.email}
              </span>
            </div>
          </div>
        );
      },
    },
    {
      key: "plan",
      header: "Plan",
      render: (acc) => (
        <Badge variant="brand" size="sm">
          {getSubscriptionPlanConfig(acc.subscription).shortLabel}
        </Badge>
      ),
    },
    {
      key: "credits",
      header: "Interview credits",
      render: (acc) => {
        const pct =
          acc.subscription.totalCredits > 0
            ? Math.round(
                (acc.subscription.usedCredits / acc.subscription.totalCredits) * 100
              )
            : 0;
        return (
          <div className={s.meterWrap}>
            <span className={`${s.secondaryText} text-style-caption`}>
              {acc.subscription.usedCredits} / {acc.subscription.totalCredits} used
            </span>
            <ProgressBar value={pct} max={100} />
          </div>
        );
      },
    },
    {
      key: "roles",
      header: "Active roles",
      render: (acc) => {
        const active = store.jobs.filter(
          (j) =>
            j.company.toLowerCase() === acc.company.toLowerCase() &&
            j.status === "active"
        ).length;
        const cap = getSubscriptionPlanConfig(acc.subscription).maxActiveJobs;
        return (
          <span className={`${s.primaryText} text-style-body-2`}>
            {active} / {cap ?? "∞"}
          </span>
        );
      },
    },
    {
      key: "pipeline",
      header: "Pipeline",
      render: (acc) => {
        const toReview = store.candidates.filter(
          (c) =>
            c.company.toLowerCase() === acc.company.toLowerCase() &&
            c.status === "employer-review"
        ).length;
        const total = store.candidates.filter(
          (c) => c.company.toLowerCase() === acc.company.toLowerCase()
        ).length;
        return (
          <span className={`${s.secondaryText} text-style-caption`}>
            {toReview} to review · {total} total
          </span>
        );
      },
    },
    {
      key: "status",
      header: "Status",
      render: (acc) => (
        <Badge variant={acc.status === "active" ? "success" : "warning"} size="sm">
          {acc.status}
        </Badge>
      ),
    },
    {
      key: "action",
      header: "",
      align: "right",
      render: (acc) => (
        <Button
          size="sm"
          variant="secondary"
          onClick={(e) => {
            e.stopPropagation();
            onSelectEmployer(acc.company);
          }}
        >
          Manage
        </Button>
      ),
    },
  ];

  return (
    <div className={s.page}>
      <div className={s.toolbar}>
        <div className={s.searchWrap}>
          <SearchInput
            ariaLabel="Search employers"
            placeholder="Search employer or primary contact..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onClear={() => setQuery("")}
          />
        </div>
        <Button
          variant="primary"
          size="sm"
          leadingIcon={<PlusIcon size="sm" />}
          disabled={!canManageEmployers}
          onClick={() => setOnboardingOpen(true)}
        >
          Onboard employer
        </Button>
      </div>

      <Table
        columns={columns}
        data={rows}
        getRowKey={(a) => a.company}
        onRowClick={(a) => onSelectEmployer(a.company)}
        ariaLabel="Employer accounts directory"
        emptyState={
          <EmptyState
            title="No employers found"
            description="Adjust your search or onboard a new employer."
          />
        }
      />

      <Drawer.Overlay
        open={onboardingOpen}
        onClose={() => setOnboardingOpen(false)}
        ariaLabel="Onboard new employer"
        className={s.drawerStandard}
      >
        <Drawer elevated>
        <Drawer.Header>
          <div className={s.rowBetween}>
            <h2 className={`${s.primaryText} text-style-heading-3`}>
              Onboard employer
            </h2>
            <IconButton
              icon={<XIcon size="sm" />}
              variant="ghost"
              size="sm"
              ariaLabel="Close drawer"
              onClick={() => setOnboardingOpen(false)}
            />
          </div>
        </Drawer.Header>
        <Drawer.Body>
          <div className={s.stackMd}>
            <Input
              label="Company name"
              value={newCompany}
              onChange={(e) => setNewCompany(e.target.value)}
              placeholder="e.g. Zepto"
            />
            <Input
              label="Company domain"
              value={newDomain}
              onChange={(e) => setNewDomain(e.target.value)}
              placeholder="e.g. zeptonow.com"
            />
            <Input
              label="Primary Super Admin name"
              value={newContactName}
              onChange={(e) => setNewContactName(e.target.value)}
            />
            <Input
              label="Primary Super Admin email"
              value={newContactEmail}
              onChange={(e) => setNewContactEmail(e.target.value)}
            />
            <Dropdown
              label="Initial subscription plan"
              variant="form"
              multiple={false}
              singleShowsValue
              fullWidth
              options={PLAN_OPTIONS}
              selected={[newPlanId]}
              onChange={(next) =>
                setNewPlanId((next[0] ?? "growth-6m") as EmployerSubscriptionPlanId)
              }
            />
          </div>
        </Drawer.Body>
        <Drawer.Footer>
          <div className={s.rowBetween}>
            <Button variant="secondary" size="sm" onClick={() => setOnboardingOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" size="sm" onClick={handleOnboard}>
              Create employer workspace
            </Button>
          </div>
        </Drawer.Footer>
        </Drawer>
      </Drawer.Overlay>
    </div>
  );
}
