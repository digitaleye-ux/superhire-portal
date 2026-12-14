import { useMemo, useState } from "react";
import { Avatar, getAvatarVariant } from "@/components/shared/Avatar";
import { Badge, type BadgeVariant } from "@/components/shared/Badge";
import { Button } from "@/components/shared/Button";
import { DonutChart } from "@/components/shared/DonutChart";
import { Dropdown } from "@/components/shared/Dropdown";
import { EmptyState } from "@/components/shared/EmptyState";
import {
  ArrowRightIcon,
  ChevronDownIcon,
  DownloadIcon,
  ReceiptTextIcon,
} from "@/components/shared/Icon";
import { KpiCard } from "@/components/shared/KpiCard";
import { PageHeader } from "@/components/shared/PageHeader";
import { SearchInput } from "@/components/shared/SearchInput";
import { Table } from "@/components/shared/Table";
import { Tag } from "@/components/shared/Tag";
import { toast } from "@/components/shared/Toast";
import {
  EMPLOYER_SUBSCRIPTION_PLANS,
  formatInr,
  type EmployerBillableRecord,
  type EmployerBillableStatus,
  type EmployerBillingProfile,
  type EmployerInvoiceRecord,
  type EmployerSubscription,
} from "@/store";
import s from "./EmployerBilling.module.css";

export interface EmployerBillingProps {
  companyName: string;
  subscription?: EmployerSubscription;
  activeRolesCount?: number;
  priorityRolesCount?: number;
  billingProfile: EmployerBillingProfile;
  billables: EmployerBillableRecord[];
  invoices: EmployerInvoiceRecord[];
  totalBilledSpend: number;
  paidSpend: number;
  unbilledAccruals: number;
  inRetentionAmount: number;
  inRetentionCount: number;
  shortlistSpend: number;
  closureSpend: number;
  onSelectCandidate: (candidateId: number) => void;
  onOpenSettings?: () => void;
}

const BILLABLE_STATUS_LABELS: Record<EmployerBillableStatus, string> = {
  "in-retention": "In 30d retention",
  unbilled: "Unbilled accrual",
  invoiced: "Invoiced",
  paid: "Paid",
};

const BILLABLE_STATUS_VARIANTS: Record<EmployerBillableStatus, BadgeVariant> = {
  "in-retention": "warning",
  unbilled: "info",
  invoiced: "brand",
  paid: "success",
};

export function EmployerBilling({
  companyName,
  subscription,
  activeRolesCount = 0,
  priorityRolesCount = 0,
  billingProfile,
  billables,
  invoices,
  totalBilledSpend,
  paidSpend,
  unbilledAccruals,
  inRetentionAmount,
  inRetentionCount,
  shortlistSpend,
  closureSpend,
  onSelectCandidate,
}: EmployerBillingProps) {
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [search, setSearch] = useState("");
  const [expandedInvoiceId, setExpandedInvoiceId] = useState<string | null>(
    null
  );

  const shortlistCount = billables.filter(
    (b) => b.commissionModel === "shortlist"
  ).length;
  const closureCount = billables.filter(
    (b) => b.commissionModel === "closure"
  ).length;

  const plan = subscription
    ? EMPLOYER_SUBSCRIPTION_PLANS[subscription.planId]
    : undefined;
  const planTitle = plan ? plan.name.replace(/\s*\([^)]*\)$/, "") : "";
  const creditsLeft = subscription
    ? Math.max(0, subscription.totalCredits - subscription.usedCredits)
    : 0;
  const daysLeft = subscription
    ? Math.max(
        0,
        Math.ceil(
          (new Date(subscription.expiresDateIso).getTime() - Date.now()) /
            (1000 * 60 * 60 * 24)
        )
      )
    : 0;
  const formattedEndDate = subscription
    ? new Date(subscription.expiresDateIso).toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "";

  const filteredBillables = useMemo(() => {
    return billables.filter((b) => {
      if (statusFilter !== "all" && b.status !== statusFilter) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          b.candidateName.toLowerCase().includes(q) ||
          b.roleTitle.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [billables, statusFilter, search]);

  const exportCsv = () => {
    const header = "ID,Candidate,Role,Model,FeeINR,GST18,TotalINR,Status,Date\n";
    const rows = filteredBillables
      .map(
        (b) =>
          `"${b.id}","${b.candidateName}","${b.roleTitle}","${b.commissionModel}",${b.amount},${b.gstAmount},${b.totalAmount},"${b.status}","${b.triggeredDateLabel}"`
      )
      .join("\n");
    if (typeof window !== "undefined") {
      const blob = new Blob([header + rows], { type: "text/csv;charset=utf-8" });
      const link = document.createElement("a");
      link.href = URL.createObjectURL(blob);
      link.download = `${companyName.toLowerCase()}-superhire-billing.csv`;
      link.click();
      URL.revokeObjectURL(link.href);
    }
    toast.success("Billing ledger exported", {
      description: `${filteredBillables.length} billable entries downloaded as CSV.`,
    });
  };

  return (
    <div className={s.page}>
      <PageHeader
        title="Billing & Invoices"
        actions={
          <Button
            variant="secondary"
            size="md"
            leadingIcon={<DownloadIcon size="sm" />}
            onClick={exportCsv}
          >
            Export CSV
          </Button>
        }
      />

      <div className={s.body}>
        {subscription && plan && (
          <section className={s.surfaceCard} aria-label="Subscription plan and quotas">
            <div className={s.planHeader}>
              <div className={s.planTitleRow}>
                <h2 className={`${s.sectionTitle} text-style-heading-4`}>
                  {planTitle}
                </h2>
                <Badge
                  variant={subscription.status === "active" ? "success" : "danger"}
                  size="md"
                >
                  {subscription.status === "active" ? "Active" : "Expired"}
                </Badge>
                <span className={`${s.planMeta} text-style-caption`}>
                  {daysLeft > 0
                    ? `${daysLeft} ${daysLeft === 1 ? "day" : "days"} remaining`
                    : "Plan expired"}{" "}
                  · Ends {formattedEndDate}
                </span>
              </div>

              <Button
                variant="secondary"
                size="sm"
                onClick={() =>
                  toast.info("Plan renewal & upgrades", {
                    description:
                      "Contact your SuperHire account manager to adjust credits or priority slots.",
                  })
                }
              >
                Manage plan
              </Button>
            </div>

            <div className={s.planQuotas}>
              <div className={s.quotaCell}>
                <span className={`${s.quotaLabel} text-style-overline`}>
                  Interview credits
                </span>
                <div className={s.quotaFigure}>
                  <span className={`${s.quotaPrimary} text-style-heading-2`}>
                    {creditsLeft}
                  </span>
                  <span className={`${s.quotaUnit} text-style-body-2`}>
                    / {subscription.totalCredits} remaining
                  </span>
                </div>
              </div>

              <div className={s.quotaCell}>
                <span className={`${s.quotaLabel} text-style-overline`}>
                  Active roles
                </span>
                <div className={s.quotaFigure}>
                  <span className={`${s.quotaPrimary} text-style-heading-2`}>
                    {activeRolesCount}
                  </span>
                  <span className={`${s.quotaUnit} text-style-body-2`}>
                    {plan.maxActiveJobs === null
                      ? "active"
                      : `/ ${plan.maxActiveJobs} slots`}
                  </span>
                </div>
              </div>

              <div className={s.quotaCell}>
                <span className={`${s.quotaLabel} text-style-overline`}>
                  Priority slots
                </span>
                <div className={s.quotaFigure}>
                  <span className={`${s.quotaPrimary} text-style-heading-2`}>
                    {priorityRolesCount}
                  </span>
                  <span className={`${s.quotaUnit} text-style-body-2`}>
                    / {plan.prioritySlots} used
                  </span>
                </div>
              </div>
            </div>
          </section>
        )}

        <section className={s.kpiGrid} aria-label="Billing summary">
          <KpiCard
            label="Total billed spend"
            value={formatInr(totalBilledSpend)}
            subtext={`${formatInr(paidSpend)} paid`}
          />
          <KpiCard
            label="Unbilled accruals"
            value={formatInr(unbilledAccruals)}
            subtext="Next monthly invoice"
          />
          <KpiCard
            label="Paid invoices"
            value={formatInr(paidSpend)}
            subtext={`${invoices.filter((i) => i.status === "paid").length} settled`}
          />
          <KpiCard
            label="In 30-day retention"
            value={formatInr(inRetentionAmount)}
            subtext={`${inRetentionCount} closure ${inRetentionCount === 1 ? "hire" : "hires"} verifying`}
          />
        </section>

        <div className={s.splitRow}>
          <section className={s.section} aria-labelledby="emp-spend-heading">
            <div className={s.sectionHeader}>
              <h2 id="emp-spend-heading" className={`${s.sectionTitle} text-style-heading-4`}>
                Spend by hiring model
              </h2>
            </div>
            <div className={`${s.surfaceCard} ${s.donutPad}`}>
              <DonutChart
                title="Spend by hiring model"
                hero
                legendDetail
                size={220}
                thickness={24}
                totalOverline="Total billed spend"
                formatValue={formatInr}
                data={[
                  {
                    label: "Closure",
                    legendLabel: "Pay per closure",
                    value: closureSpend,
                    detail: `${closureCount} ${closureCount === 1 ? "hire" : "hires"}`,
                    color: "var(--color-fg-success-accent)",
                  },
                  {
                    label: "Shortlist",
                    legendLabel: "Pay per shortlist",
                    value: shortlistSpend,
                    detail: `${shortlistCount} ${shortlistCount === 1 ? "shortlist" : "shortlists"}`,
                    color: "var(--color-border-success-subtle)",
                  },
                ]}
              />
            </div>
          </section>

          <section className={s.section} aria-labelledby="emp-invoices-heading">
            <div className={s.sectionHeader}>
              <h2 id="emp-invoices-heading" className={`${s.sectionTitle} text-style-heading-4`}>
                GST invoices
              </h2>
            </div>

            <Table<EmployerInvoiceRecord>
              data={invoices}
              getRowKey={(inv) => inv.id}
              expandedRowKey={expandedInvoiceId}
              onRowClick={(inv) =>
                setExpandedInvoiceId((prev) => (prev === inv.id ? null : inv.id))
              }
              renderExpandedRow={(inv) => {
                const lineItems = billables.filter((b) =>
                  inv.lineItemIds.includes(b.id)
                );
                return (
                  <div className={s.invoiceAccordion}>
                    <div className={s.invoiceAccordionGrid}>
                      <div className={s.invoiceAccordionCol}>
                        <div className={s.specColumn}>
                          <div className={s.specRow}>
                            <span className={`${s.specLabel} text-style-label-2`}>
                              Billing entity
                            </span>
                            <span className={`${s.specValue} text-style-label-2`}>
                              {billingProfile.legalEntityName}
                            </span>
                          </div>
                          <div className={s.specRow}>
                            <span className={`${s.specLabel} text-style-label-2`}>
                              GSTIN
                            </span>
                            <span className={`${s.specValue} text-style-label-2`}>
                              {billingProfile.gstin}
                            </span>
                          </div>
                          <div className={s.specRow}>
                            <span className={`${s.specLabel} text-style-label-2`}>
                              Subtotal (excl. GST)
                            </span>
                            <span className={`${s.specValue} text-style-label-2`}>
                              {formatInr(inv.subtotalAmount)}
                            </span>
                          </div>
                          <div className={s.specRow}>
                            <span className={`${s.specLabel} text-style-label-2`}>
                              GST (18%)
                            </span>
                            <span className={`${s.specValue} text-style-label-2`}>
                              {formatInr(inv.gstAmount)}
                            </span>
                          </div>
                          <div className={s.specRow}>
                            <span className={`${s.specLabel} text-style-label-2`}>
                              Payment
                            </span>
                            <span className={`${s.specValue} text-style-label-2`}>
                              {inv.paymentMethod}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className={s.invoiceAccordionCol}>
                        <div className={s.inlineLineItemsList}>
                          {lineItems.map((item) => (
                            <button
                              key={item.id}
                              type="button"
                              className={s.inlineLineItemRow}
                              onClick={() => onSelectCandidate(item.candidateId)}
                            >
                              <div className={s.inlineLineItemLeft}>
                                <span
                                  className={`${s.inlineLineItemName} text-style-label-2`}
                                >
                                  {item.candidateName}
                                </span>
                                <span
                                  className={`${s.inlineLineItemRole} text-style-label-3`}
                                >
                                  {item.roleTitle}
                                </span>
                              </div>
                              <span className={s.inlineLineItemRight}>
                                <span className="text-style-label-2">
                                  {formatInr(item.amount)}
                                </span>
                                <ArrowRightIcon
                                  size="xs"
                                  className={s.inlineLineItemArrow}
                                />
                              </span>
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              }}
              emptyState={
                <EmptyState
                  icon={<ReceiptTextIcon size="md" />}
                  title="No invoices issued yet"
                  description="Unbilled accruals are consolidated at the end of the billing cycle."
                />
              }
              columns={[
                {
                  key: "ref",
                  header: "Invoice",
                  width: "40%",
                  render: (inv) => {
                    const isExpanded = expandedInvoiceId === inv.id;
                    return (
                      <span className={s.invoiceRefCell}>
                        <ChevronDownIcon
                          size="sm"
                          className={`${s.invoiceChevron} ${
                            isExpanded ? s.invoiceChevronOpen : ""
                          }`}
                        />
                        <span className={`${s.cellPrimary} text-style-label-2`}>
                          {inv.reference}
                        </span>
                      </span>
                    );
                  },
                },
                {
                  key: "issued",
                  header: "Issued",
                  width: "18%",
                  render: (inv) => (
                    <span className={`${s.cellSecondary} text-style-label-3`}>
                      {inv.issuedDateLabel}
                    </span>
                  ),
                },
                {
                  key: "total",
                  header: "Total (incl. GST)",
                  width: "26%",
                  align: "right",
                  numeric: true,
                  render: (inv) => (
                    <span className={`${s.cellPrimary} text-style-label-2`}>
                      {formatInr(inv.totalAmount)}
                    </span>
                  ),
                },
                {
                  key: "status",
                  header: "Status",
                  width: "16%",
                  render: (inv) => (
                    <Badge
                      variant={
                        inv.status === "paid"
                          ? "success"
                          : inv.status === "processing"
                            ? "warning"
                            : "info"
                      }
                      size="md"
                    >
                      {inv.status === "paid"
                        ? "Paid"
                        : inv.status === "processing"
                          ? "Processing"
                          : "Due"}
                    </Badge>
                  ),
                },
              ]}
            />
          </section>
        </div>

        <section className={s.surfaceCard} aria-labelledby="emp-ledger-heading">
          <div className={s.ledgerToolbar}>
            <h2 id="emp-ledger-heading" className={`${s.sectionTitle} text-style-heading-4`}>
              Billable events
            </h2>
            <div className={s.ledgerRightControls}>
              <Dropdown
                variant="filter"
                size="sm"
                label="All statuses"
                options={[
                  { value: "all", label: "All statuses" },
                  { value: "unbilled", label: "Unbilled" },
                  { value: "in-retention", label: "In retention" },
                  { value: "paid", label: "Paid" },
                ]}
                selected={[statusFilter]}
                multiple={false}
                singleShowsValue
                allowDeselect
                defaultValue="all"
                align="right"
                onChange={(vals) => setStatusFilter(vals[0] || "all")}
              />
              <SearchInput
                className={s.ledgerSearch}
                placeholder="Search candidate or role"
                ariaLabel="Search billable events"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                onClear={() => setSearch("")}
              />
            </div>
          </div>

          <Table<EmployerBillableRecord>
            embedded
            data={filteredBillables}
            getRowKey={(b) => b.id}
            onRowClick={(b) => onSelectCandidate(b.candidateId)}
            emptyState={
              <EmptyState
                icon={<ReceiptTextIcon size="md" />}
                title="No billable events found"
                description="Try clearing filters or shortlisting vetted candidates."
              />
            }
            columns={[
              {
                key: "candidate",
                header: "Candidate & Role",
                render: (b) => (
                  <div className={s.candidateCell}>
                    <Avatar
                      initials={b.initials}
                      size="sm"
                      variant={getAvatarVariant(b.candidateName)}
                    />
                    <div className={s.cellStack}>
                      <span className={`${s.cellPrimary} text-style-label-2`}>
                        {b.candidateName}
                      </span>
                      <span className={`${s.cellSecondary} text-style-label-3`}>
                        {b.roleTitle}
                      </span>
                    </div>
                  </div>
                ),
              },
              {
                key: "model",
                header: "Model",
                render: (b) => (
                  <Tag variant="neutral" size="md">
                    {b.commissionModel === "closure" ? "Closure" : "Shortlist"}
                  </Tag>
                ),
              },
              {
                key: "trigger",
                header: "Trigger",
                render: (b) => (
                  <div className={s.cellStack}>
                    <span className="text-style-label-2">{b.triggerLabel}</span>
                    <span className={`${s.cellSecondary} text-style-label-3`}>
                      {b.triggeredDateLabel}
                    </span>
                  </div>
                ),
              },
              {
                key: "amount",
                header: "Fee (excl. GST)",
                align: "right",
                numeric: true,
                render: (b) => (
                  <span className={`${s.cellPrimary} text-style-label-2`}>
                    {formatInr(b.amount)}
                  </span>
                ),
              },
              {
                key: "status",
                header: "Status",
                render: (b) => (
                  <Badge variant={BILLABLE_STATUS_VARIANTS[b.status]} size="md">
                    {BILLABLE_STATUS_LABELS[b.status]}
                  </Badge>
                ),
              },
            ]}
          />
        </section>
      </div>
    </div>
  );
}

export default EmployerBilling;
