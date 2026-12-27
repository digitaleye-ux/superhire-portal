import { useId, useMemo, useState } from "react";
import { Avatar, getAvatarVariant } from "@/components/shared/Avatar";
import { Badge, type BadgeVariant } from "@/components/shared/Badge";
import { BarChart } from "@/components/shared/BarChart";
import { Button } from "@/components/shared/Button";
import { Drawer } from "@/components/shared/Drawer";
import { Dropdown } from "@/components/shared/Dropdown";
import { EmptyState } from "@/components/shared/EmptyState";
import {
  ArrowRightIcon,
  CheckIcon,
  ChevronDownIcon,
  DownloadIcon,
  ReceiptTextIcon,
  XIcon,
} from "@/components/shared/Icon";
import { IconButton } from "@/components/shared/IconButton";
import { Input } from "@/components/shared/Input";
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
  type EmployerSubscriptionPlanId,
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
  onChangePlan?: (planId: EmployerSubscriptionPlanId) => void;
  onOpenSettings?: () => void;
}

type BillingDatePreset =
  | "this-year"
  | "this-month"
  | "last-month"
  | "all-time"
  | "custom";
type BillingChartPeriodOption = BillingDatePreset | "quarterly";

const BILLING_DATE_RANGE_OPTIONS: {
  value: BillingChartPeriodOption;
  label: string;
}[] = [
  { value: "this-year", label: "This year" },
  { value: "quarterly", label: "Quarterly" },
  { value: "this-month", label: "This month" },
  { value: "last-month", label: "Last month" },
  { value: "all-time", label: "All time" },
  { value: "custom", label: "Custom range" },
];

const MONTH_SHORT_LABELS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

function formatCompactInrAxis(amount: number): string {
  if (amount <= 0) return "₹0";
  if (amount >= 100000) {
    const lakhs = amount / 100000;
    return `₹${Number.isInteger(lakhs) ? lakhs : lakhs.toFixed(1)}L`;
  }
  if (amount >= 1000) {
    const thousands = Math.round(amount / 1000);
    return `₹${thousands}k`;
  }
  return formatInr(amount);
}

function computeNiceAxis(rawMax: number): { max: number; ticks: number[] } {
  const safeMax = Math.max(1000, rawMax);
  const targetIntervals = 3;
  const roughStep = safeMax / targetIntervals;
  const magnitude = Math.pow(10, Math.floor(Math.log10(roughStep)));
  const residual = roughStep / magnitude;
  const niceMultiplier =
    residual <= 1 ? 1 : residual <= 2 ? 2 : residual <= 2.5 ? 2.5 : residual <= 5 ? 5 : 10;
  const step = niceMultiplier * magnitude;
  const max = Math.ceil(safeMax / step) * step;
  const ticks: number[] = [];
  for (let v = max; v >= 0; v -= step) {
    ticks.push(Math.round(v));
  }
  if (ticks[ticks.length - 1] !== 0) ticks.push(0);
  return { max, ticks };
}

const BILLABLE_STATUS_LABELS: Record<EmployerBillableStatus, string> = {
  "in-retention": "Retention pending",
  unbilled: "Next invoice",
  invoiced: "Invoice due",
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
  inRetentionAmount: _inRetentionAmount,
  inRetentionCount: _inRetentionCount,
  shortlistSpend,
  closureSpend,
  onSelectCandidate,
  onChangePlan,
}: EmployerBillingProps) {
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [search, setSearch] = useState("");
  const [chartModel, setChartModel] = useState<"all" | "closure" | "shortlist">("all");
  const [datePreset, setDatePreset] =
    useState<BillingDatePreset>("this-year");
  const [granularity, setGranularity] = useState<"monthly" | "quarterly">(
    "monthly"
  );
  const [customStart, setCustomStart] = useState<string>("2026-01-01");
  const [customEnd, setCustomEnd] = useState<string>("2026-12-31");
  const customStartId = useId();
  const customEndId = useId();
  const [expandedInvoiceId, setExpandedInvoiceId] = useState<string | null>(
    null
  );
  const [planDrawerOpen, setPlanDrawerOpen] = useState(false);

  const activePeriodOption: BillingChartPeriodOption =
    datePreset === "this-year" && granularity === "quarterly"
      ? "quarterly"
      : datePreset;

  const chartYear = useMemo(() => {
    const years = billables
      .map((b) => new Date(b.triggeredDateIso).getFullYear())
      .filter((y) => Number.isFinite(y));
    return years.length > 0 ? Math.max(...years) : new Date().getFullYear();
  }, [billables]);

  const spendChartBuckets = useMemo(() => {
    const scoped = billables.filter((b) => {
      if (b.status === "in-retention") return false;
      if (chartModel !== "all" && b.commissionModel !== chartModel) return false;
      const iso = b.triggeredDateIso;
      if (!iso) return false;
      if (datePreset === "this-year") return iso.startsWith(`${chartYear}-`);
      if (datePreset === "this-month") return iso.startsWith(`${chartYear}-12`);
      if (datePreset === "last-month") return iso.startsWith(`${chartYear}-11`);
      if (datePreset === "custom") {
        if (customStart && iso < customStart) return false;
        if (customEnd && iso > customEnd) return false;
        return true;
      }
      return true;
    });

    if (datePreset === "this-month" || datePreset === "last-month") {
      const monthLabel = datePreset === "this-month" ? "Dec" : "Nov";
      const endDay = datePreset === "this-month" ? 31 : 30;
      const weekDefs = [
        { key: "w1", label: `01–07 ${monthLabel} ${chartYear}`, shortLabel: `1–7 ${monthLabel}`, min: 1, max: 7 },
        { key: "w2", label: `08–14 ${monthLabel} ${chartYear}`, shortLabel: `8–14 ${monthLabel}`, min: 8, max: 14 },
        { key: "w3", label: `15–21 ${monthLabel} ${chartYear}`, shortLabel: `15–21 ${monthLabel}`, min: 15, max: 21 },
        { key: "w4", label: `22–${endDay} ${monthLabel} ${chartYear}`, shortLabel: `22–${endDay} ${monthLabel}`, min: 22, max: 31 },
      ];
      return weekDefs.map((w) => {
        const weekItems = scoped.filter((b) => {
          const day = parseInt(b.triggeredDateIso.slice(8, 10), 10);
          return day >= w.min && day <= w.max;
        });
        return {
          key: w.key,
          shortLabel: w.shortLabel,
          label: w.label,
          amount: weekItems.reduce((sum, b) => sum + b.amount, 0),
          count: weekItems.length,
        };
      });
    }

    if (granularity === "quarterly") {
      const quarters = [
        { key: `${chartYear}-Q1`, label: "Q1 (Jan–Mar)", shortLabel: "Q1", months: ["01", "02", "03"] },
        { key: `${chartYear}-Q2`, label: "Q2 (Apr–Jun)", shortLabel: "Q2", months: ["04", "05", "06"] },
        { key: `${chartYear}-Q3`, label: "Q3 (Jul–Sep)", shortLabel: "Q3", months: ["07", "08", "09"] },
        { key: `${chartYear}-Q4`, label: "Q4 (Oct–Dec)", shortLabel: "Q4", months: ["10", "11", "12"] },
      ];
      return quarters.map((q) => {
        const qItems = scoped.filter((b) =>
          q.months.includes(b.triggeredDateIso.slice(5, 7))
        );
        return {
          key: q.key,
          shortLabel: q.shortLabel,
          label: q.label,
          amount: qItems.reduce((sum, b) => sum + b.amount, 0),
          count: qItems.length,
        };
      });
    }

    return MONTH_SHORT_LABELS.map((shortLabel, monthIdx) => {
      const monthItems = scoped.filter(
        (b) => new Date(b.triggeredDateIso).getMonth() === monthIdx
      );
      const amount = monthItems.reduce((sum, b) => sum + b.amount, 0);
      return {
        key: `${chartYear}-${monthIdx}`,
        shortLabel,
        label: `${shortLabel} ${chartYear}`,
        amount,
        count: monthItems.length,
      };
    });
  }, [billables, chartModel, chartYear, datePreset, granularity, customStart, customEnd]);

  const periodCaption =
    activePeriodOption === "quarterly"
      ? `Spent in ${chartYear} (quarterly)`
      : datePreset === "this-month"
        ? `Spent in Dec ${chartYear}`
        : datePreset === "last-month"
          ? `Spent in Nov ${chartYear}`
          : datePreset === "all-time"
            ? "Spent all time"
            : datePreset === "custom"
              ? "Spent in selected range"
              : `Spent in ${chartYear}`;

  const spendInChartPeriod = useMemo(
    () => spendChartBuckets.reduce((sum, b) => sum + b.amount, 0),
    [spendChartBuckets]
  );
  const spendCountInChartPeriod = useMemo(
    () => spendChartBuckets.reduce((sum, b) => sum + b.count, 0),
    [spendChartBuckets]
  );
  const maxSpendBucket = useMemo(
    () => Math.max(1000, ...spendChartBuckets.map((b) => b.amount)),
    [spendChartBuckets]
  );

  const { max: niceMaxSpend, ticks: spendYAxisTicks } = useMemo(
    () => computeNiceAxis(maxSpendBucket),
    [maxSpendBucket]
  );

  const dueInvoices = invoices.filter((inv) => inv.status === "due");
  const nextPayoutAmount =
    dueInvoices.length > 0
      ? dueInvoices.reduce((sum, inv) => sum + inv.totalAmount, 0)
      : unbilledAccruals;
  const nextPayoutSubtext =
    dueInvoices.length > 0
      ? `Due ${dueInvoices[0].dueDateLabel}`
      : "Next monthly invoice";

  const shortlistCount = billables.filter(
    (b) => b.commissionModel === "shortlist" && b.status !== "in-retention"
  ).length;
  const closureCount = billables.filter(
    (b) => b.commissionModel === "closure" && b.status !== "in-retention"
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

  const sortedInvoices = useMemo(() => {
    const statusOrder: Record<EmployerInvoiceRecord["status"], number> = {
      due: 0,
      processing: 1,
      paid: 2,
    };
    return [...invoices].sort((a, b) => {
      const sDiff = statusOrder[a.status] - statusOrder[b.status];
      if (sDiff !== 0) return sDiff;
      return b.issuedDateIso.localeCompare(a.issuedDateIso);
    });
  }, [invoices]);

  const filteredBillables = useMemo(() => {
    return billables
      .filter((b) => {
        if (statusFilter !== "all" && b.status !== statusFilter) return false;
        if (search.trim()) {
          const q = search.toLowerCase();
          return (
            b.candidateName.toLowerCase().includes(q) ||
            b.roleTitle.toLowerCase().includes(q)
          );
        }
        return true;
      })
      // Most recent event first; stable tiebreak on id so the order is
      // deterministic rather than following raw source-array order.
      .sort((a, b) => {
        const dateDiff =
          new Date(b.triggeredDateIso).getTime() -
          new Date(a.triggeredDateIso).getTime();
        if (dateDiff !== 0) return dateDiff;
        return a.id.localeCompare(b.id);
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
            Download report
          </Button>
        }
      />

      <div className={s.body}>
        {subscription && plan && (
          <section
            className={`${s.surfaceCard} ${s.planCard}`}
            aria-label="Subscription plan and quotas"
          >
            <div className={s.planHeader}>
              <div className={s.planTitleGroup}>
                <span className={s.planOverline}>Current plan</span>
                <div className={s.planTitleRow}>
                  <h2 className={`${s.planName} text-style-heading-4`}>
                    {planTitle}
                  </h2>
                  {subscription.status !== "active" && (
                    <Badge variant="danger" size="md">
                      Expired
                    </Badge>
                  )}
                </div>
              </div>

              <button
                type="button"
                className={s.planManageBtn}
                onClick={() => {
                  if (onChangePlan) {
                    setPlanDrawerOpen(true);
                  } else {
                    toast.info("Plan renewal & upgrades", {
                      description:
                        "Contact your SuperHire account manager to adjust credits or priority slots.",
                    });
                  }
                }}
              >
                Manage plan
              </button>
            </div>

            <div className={s.planQuotas}>
              <div className={s.quotaCell}>
                <span className={s.quotaLabel}>
                  Interview credits
                </span>
                <div className={s.quotaFigure}>
                  <span className={s.quotaPrimary}>
                    {creditsLeft}
                  </span>
                  <span className={s.quotaUnit}>
                    / {subscription.totalCredits} remaining
                  </span>
                </div>
              </div>

              <div className={s.quotaCell}>
                <span className={s.quotaLabel}>
                  Active roles
                </span>
                <div className={s.quotaFigure}>
                  <span className={s.quotaPrimary}>
                    {activeRolesCount}
                  </span>
                  <span className={s.quotaUnit}>
                    {plan.maxActiveJobs === null
                      ? "active"
                      : `/ ${plan.maxActiveJobs} used`}
                  </span>
                </div>
              </div>

              <div className={s.quotaCell}>
                <span className={s.quotaLabel}>
                  Priority slots
                </span>
                <div className={s.quotaFigure}>
                  <span className={s.quotaPrimary}>
                    {priorityRolesCount}
                  </span>
                  <span className={s.quotaUnit}>
                    / {plan.prioritySlots} used
                  </span>
                </div>
              </div>

              <div className={s.quotaCell}>
                <span className={s.quotaLabel}>
                  Days remaining
                </span>
                <div className={s.quotaFigure}>
                  <span className={s.quotaPrimary}>
                    {Math.max(0, daysLeft)}
                  </span>
                  <span className={s.quotaUnit}>
                    {daysLeft > 0
                      ? `${daysLeft === 1 ? "day" : "days"} left`
                      : "expired"}
                  </span>
                </div>
              </div>
            </div>
          </section>
        )}

        <section className={s.section} aria-label="Spend summary">
          <div className={s.kpiGrid}>
            <KpiCard
              label="Total billed spend"
              value={formatInr(totalBilledSpend)}
              subtext={`${formatInr(paidSpend)} paid`}
            />
            <KpiCard
              label="Pay per closure"
              value={formatInr(closureSpend)}
              subtext={`${closureCount} ${closureCount === 1 ? "hire" : "hires"}`}
            />
            <KpiCard
              label="Pay per shortlist"
              value={formatInr(shortlistSpend)}
              subtext={`${shortlistCount} ${shortlistCount === 1 ? "shortlist" : "shortlists"}`}
            />
            <KpiCard
              label={dueInvoices.length > 0 ? "Amount due" : "Next invoice"}
              value={formatInr(nextPayoutAmount)}
              subtext={nextPayoutSubtext}
            />
          </div>
        </section>

        <section className={s.section} aria-labelledby="emp-spend-chart-heading">
          <div className={s.surfaceCard}>
            <div className={s.chartHeader}>
              <div className={s.chartTitleGroup}>
                <h2
                  id="emp-spend-chart-heading"
                  className={`${s.sectionTitle} text-style-heading-4`}
                >
                  Spend over time
                </h2>
                <div className={s.periodTotalRow}>
                  <strong className={`${s.periodTotalValue} text-style-heading-2`}>
                    {formatInr(spendInChartPeriod)}
                  </strong>
                  <span className={`${s.periodTotalLabel} text-style-label-3`}>
                    {periodCaption}
                    {spendCountInChartPeriod > 0
                      ? ` · ${spendCountInChartPeriod} ${spendCountInChartPeriod === 1 ? "hire" : "hires"
                      }`
                      : ""}
                  </span>
                </div>
              </div>

              <div className={s.chartControls}>
                <Dropdown
                  variant="filter"
                  size="sm"
                  label="Model"
                  options={[
                    { value: "all", label: "All models" },
                    { value: "closure", label: "Pay per closure" },
                    { value: "shortlist", label: "Pay per shortlist" },
                  ]}
                  selected={[chartModel]}
                  multiple={false}
                  singleShowsValue
                  defaultValue="all"
                  align="right"
                  onChange={(vals) =>
                    setChartModel(
                      (vals[0] as "all" | "closure" | "shortlist") || "all"
                    )
                  }
                />

                <Dropdown
                  variant="filter"
                  size="sm"
                  label="Period"
                  options={BILLING_DATE_RANGE_OPTIONS}
                  selected={[activePeriodOption]}
                  multiple={false}
                  singleShowsValue
                  defaultValue="all-time"
                  align="right"
                  onChange={(vals) => {
                    const next =
                      (vals[0] as BillingChartPeriodOption) || "this-year";
                    if (next === "quarterly") {
                      setDatePreset("this-year");
                      setGranularity("quarterly");
                    } else {
                      setGranularity("monthly");
                      setDatePreset(next);
                    }
                  }}
                />
              </div>
            </div>

            {datePreset === "custom" && (
              <div className={s.customDateBar}>
                <Input
                  id={customStartId}
                  type="date"
                  size="sm"
                  label="From"
                  value={customStart}
                  onChange={(e) => setCustomStart(e.target.value)}
                />
                <Input
                  id={customEndId}
                  type="date"
                  size="sm"
                  label="To"
                  value={customEnd}
                  onChange={(e) => setCustomEnd(e.target.value)}
                />
              </div>
            )}

            <BarChart
              items={spendChartBuckets.map((bucket) => ({
                key: bucket.key,
                label: bucket.label,
                shortLabel: bucket.shortLabel,
                value: bucket.amount,
                count: bucket.count,
                ariaLabel: `${bucket.label}: ${formatInr(bucket.amount)} (${bucket.count} ${bucket.count === 1 ? "event" : "events"})`,
              }))}
              yAxisTicks={spendYAxisTicks}
              maxValue={niceMaxSpend}
              formatAxisTick={formatCompactInrAxis}
              formatTooltipValue={formatInr}
              srCaption="Hiring spend by period in selected date range"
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
            data={sortedInvoices}
            minWidth="980px"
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
                        <div className={s.spacerTopSm}>
                          <Button
                            variant="secondary"
                            size="sm"
                            leadingIcon={<DownloadIcon size="xs" />}
                            onClick={() =>
                              toast.success(`Downloading ${inv.reference}.pdf`, {
                                description: `${formatInr(inv.totalAmount)} · ${inv.billingPeriodLabel}`,
                              })
                            }
                          >
                            Download PDF
                          </Button>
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
                width: "190px",
                render: (inv) => {
                  const isExpanded = expandedInvoiceId === inv.id;
                  return (
                    <span className={s.invoiceRefCell}>
                      <ChevronDownIcon
                        size="sm"
                        className={`${s.invoiceChevron} ${isExpanded ? s.invoiceChevronOpen : ""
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
                key: "period",
                header: "Billing period",
                width: "160px",
                render: (inv) => (
                  <span className="text-style-label-2">
                    {inv.billingPeriodLabel}
                  </span>
                ),
              },
              {
                key: "items",
                header: "Items",
                width: "110px",
                render: (inv) => {
                  const count = inv.lineItemIds.length;
                  return (
                    <span className="text-style-label-2">
                      {count} {count === 1 ? "candidate" : "candidates"}
                    </span>
                  );
                },
              },
              {
                key: "issued",
                header: "Issued",
                width: "120px",
                render: (inv) => (
                  <span className={`${s.cellSecondary} text-style-label-2`}>
                    {inv.issuedDateLabel}
                  </span>
                ),
              },
              {
                key: "dueDate",
                header: "Due date",
                width: "120px",
                render: (inv) => (
                  <span className={`${s.cellSecondary} text-style-label-2`}>
                    {inv.dueDateLabel}
                  </span>
                ),
              },
              {
                key: "total",
                header: "Total (incl. GST)",
                width: "145px",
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
                width: "80px",
                align: "right",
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
                  { value: "unbilled", label: "Next invoice" },
                  { value: "invoiced", label: "Invoice due" },
                  { value: "in-retention", label: "Retention pending" },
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
            minWidth="980px"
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
                header: "Candidate",
                width: "220px",
                render: (b) => (
                  <div className={s.candidateCell}>
                    <Avatar
                      initials={b.initials}
                      size="sm"
                      variant={getAvatarVariant(b.candidateName)}
                    />
                    <span className={`${s.cellPrimary} text-style-label-2`}>
                      {b.candidateName}
                    </span>
                  </div>
                ),
              },
              {
                key: "role",
                header: "Role",
                width: "220px",
                render: (b) => (
                  <span className="text-style-label-2">{b.roleTitle}</span>
                ),
              },
              {
                key: "model",
                header: "Fee model",
                width: "100px",
                render: (b) => (
                  <Tag variant="neutral" size="md">
                    {b.commissionModel === "closure"
                      ? "Pay per closure"
                      : "Pay per shortlist"}
                  </Tag>
                ),
              },
              {
                key: "eventDate",
                header: "Event date",
                width: "100px",
                align: "right",
                numeric: true,
                render: (b) => (
                  <span className={`${s.cellSecondary} text-style-label-2`}>
                    {b.triggeredDateLabel}
                  </span>
                ),
              },
              {
                key: "totalAmount",
                header: "Total (incl. GST)",
                width: "100px",
                align: "right",
                numeric: true,
                render: (b) => (
                  <span className={`${s.cellPrimary} text-style-label-2`}>
                    {formatInr(b.totalAmount)}
                  </span>
                ),
              },
              {
                key: "status",
                header: "Status",
                width: "150px",
                align: "right",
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

      {subscription && onChangePlan && (
        <Drawer.Overlay
          open={planDrawerOpen}
          onClose={() => setPlanDrawerOpen(false)}
          ariaLabel="Manage subscription plan"
          className={s.planDrawerWrap}
        >
            <Drawer aria-label="Manage subscription plan" elevated>
              <Drawer.Header className={s.planDrawerHeader}>
                <div className={s.planDrawerTitleRow}>
                  <div>
                    <h2 className={`${s.planDrawerTitle} text-style-heading-3`}>
                      Manage subscription plan
                    </h2>
                    <p className={`${s.planDrawerSub} text-style-caption`}>
                      Switch plans to adjust interview credits, active role caps, and priority slots.
                    </p>
                  </div>
                  <IconButton
                    icon={<XIcon size="md" />}
                    ariaLabel="Close plan drawer"
                    size="md"
                    onClick={() => setPlanDrawerOpen(false)}
                  />
                </div>
              </Drawer.Header>

              <Drawer.Body>
                <div className={s.planList}>
                  {(
                    Object.values(EMPLOYER_SUBSCRIPTION_PLANS) as (typeof EMPLOYER_SUBSCRIPTION_PLANS)[EmployerSubscriptionPlanId][]
                  ).map((p) => {
                    const isCurrent = p.id === subscription.planId;
                    return (
                      <div
                        key={p.id}
                        className={`${s.planOptionCard} ${isCurrent ? s.planOptionActive : ""}`}
                      >
                        <div className={s.planOptionTop}>
                          <div className={s.planOptionHeading}>
                            <span className={`${s.planOptionName} text-style-heading-4`}>
                              {p.name}
                            </span>
                            <span className={`${s.planOptionDuration} text-style-caption`}>
                              {p.durationLabel} · {p.totalCredits} interview credits
                            </span>
                          </div>
                          {isCurrent && (
                            <Badge variant="brand" size="sm">
                              Current
                            </Badge>
                          )}
                        </div>
                        <div className={`${s.planOptionMeta} text-style-caption`}>
                          <span>
                            {p.maxActiveJobs === null
                              ? "Unlimited active roles"
                              : `Up to ${p.maxActiveJobs} active roles`}
                          </span>
                          <span>·</span>
                          <span>{p.prioritySlots} priority slots</span>
                          <span>·</span>
                          <span>
                            {p.allowsClosure
                              ? p.closureMinCtcLpa
                                ? `Closure (≥ ₹${p.closureMinCtcLpa}L)`
                                : "Shortlist + Closure"
                              : "Shortlist only"}
                          </span>
                        </div>
                        <div className={s.planOptionAction}>
                          <Button
                            variant={isCurrent ? "secondary" : "primary"}
                            size="sm"
                            disabled={isCurrent}
                            leadingIcon={isCurrent ? <CheckIcon size="xs" /> : undefined}
                            onClick={() => {
                              onChangePlan(p.id);
                              setPlanDrawerOpen(false);
                            }}
                          >
                            {isCurrent ? "Active plan" : `Switch to ${p.shortLabel}`}
                          </Button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </Drawer.Body>
            </Drawer>
        </Drawer.Overlay>
      )}
    </div>
  );
}

export default EmployerBilling;
