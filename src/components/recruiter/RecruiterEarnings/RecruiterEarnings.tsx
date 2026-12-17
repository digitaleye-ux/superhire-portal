import { useEffect, useId, useMemo, useState } from "react";
import { toast } from "@/components/shared/Toast";
import { Avatar, getAvatarVariant } from "@/components/shared/Avatar";
import { Badge, type BadgeSize, type BadgeVariant } from "@/components/shared/Badge";
import { Button } from "@/components/shared/Button";
import { Dropdown } from "@/components/shared/Dropdown";
import { IconButton } from "@/components/shared/IconButton";
import { KpiCard } from "@/components/shared/KpiCard";
import { LinkButton } from "@/components/shared/LinkButton";
import { PageHeader } from "@/components/shared/PageHeader";
import { SearchInput } from "@/components/shared/SearchInput";
import { Table } from "@/components/shared/Table";
import { Tag, type TagVariant } from "@/components/shared/Tag";
import { Tooltip } from "@/components/shared/Tooltip";
import {
  ArrowRightIcon,
  CheckIcon,
  ChevronDownIcon,
  CopyIcon,
  DownloadIcon,
} from "@/components/shared/Icon";
import {
  BASE_PAYOUT_RECORDS,
  CURRENT_MONTH_PREFIX,
  buildCommissionRecords,
  buildEarningsChartSeries,
  companyLogoUrl,
  computeEarningsSummary,
  formatCompactInrAxis,
  formatInr,
  isDateInSelectedRange,
} from "./RecruiterEarnings.data";
import type {
  ChartGranularity,
  CommissionPaymentStatus,
  CommissionRecord,
  EarningsCommissionModel,
  EarningsDateRangePreset,
  PayoutRecord,
  PayoutRecordStatus,
  RecruiterEarningsProps,
} from "./RecruiterEarnings.types";
import s from "./RecruiterEarnings.module.css";

/* -------------------------------------------------------------------------- */
/* Distinct Status Badges (Never combine Earning & Payment dimensions)        */
/* Reuses standard Bolt Design System <Badge> component with semantic tokens  */
/* -------------------------------------------------------------------------- */

const PAYMENT_STATUS_LABELS: Record<CommissionPaymentStatus, string> = {
  "not-payable": "Not payable yet",
  pending: "Pending",
  processing: "Processing",
  paid: "Paid",
  failed: "Failed",
};

const PAYOUT_STATUS_LABELS: Record<PayoutRecordStatus, string> = {
  scheduled: "Scheduled",
  processing: "Processing",
  paid: "Paid",
  failed: "Failed",
  reversed: "Reversed",
};

const HIRING_STAGE_TAG_VARIANT: Record<string, TagVariant> = {
  Submitted: "neutral",
  "SuperHire review": "brand",
  "Employer review": "info",
  Shortlisted: "info",
  Interview: "info",
  Offer: "success",
  Joined: "success",
  "On hold": "warning",
  Rejected: "danger",
};

function PaymentStatusBadge({
  status,
  size = "md",
}: {
  status: CommissionPaymentStatus;
  size?: BadgeSize;
}) {
  const variant: BadgeVariant =
    status === "paid"
      ? "success"
      : status === "processing"
        ? "warning"
        : status === "failed"
          ? "danger"
          : "neutral";

  return (
    <Badge variant={variant} size={size}>
      {PAYMENT_STATUS_LABELS[status]}
    </Badge>
  );
}

function PayoutStatusBadge({
  status,
  size = "md",
}: {
  status: PayoutRecordStatus;
  size?: BadgeSize;
}) {
  const variant: BadgeVariant =
    status === "paid"
      ? "success"
      : status === "scheduled"
        ? "info"
        : status === "processing"
          ? "warning"
          : "danger";

  return (
    <Badge variant={variant} size={size}>
      {PAYOUT_STATUS_LABELS[status]}
    </Badge>
  );
}

/* -------------------------------------------------------------------------- */
/* Filter Option Definitions                                                  */
/* -------------------------------------------------------------------------- */

type ChartPeriodOption = EarningsDateRangePreset | "quarterly";

const DATE_RANGE_OPTIONS: { value: ChartPeriodOption; label: string }[] = [
  { value: "this-year", label: "This year" },
  { value: "quarterly", label: "Quarterly" },
  { value: "this-month", label: "This month" },
  { value: "last-month", label: "Last month" },
  { value: "all-time", label: "All time" },
  { value: "custom", label: "Custom range" },
];

const MODEL_FILTER_OPTIONS = [
  { value: "all", label: "All models" },
  { value: "shortlist", label: "Earn per shortlist" },
  { value: "closure", label: "Earn per closure" },
];

const LEDGER_PAYMENT_OPTIONS = [
  { value: "all", label: "All status" },
  { value: "paid", label: "Paid" },
  { value: "pending", label: "Pending" },
  { value: "processing", label: "Processing" },
  { value: "failed", label: "Failed" },
];

const LEDGER_MODEL_OPTIONS = [
  { value: "all", label: "All models" },
  { value: "shortlist", label: "Earn per shortlist" },
  { value: "closure", label: "Earn per closure" },
];

/* -------------------------------------------------------------------------- */
/* Payout Accordion Panel (Inline Row Expansion)                              */
/* -------------------------------------------------------------------------- */

function PayoutAccordionPanel({
  payout,
  allCommissions,
  onSelectCommission,
}: {
  payout: PayoutRecord;
  allCommissions: CommissionRecord[];
  onSelectCommission: (commissionId: string) => void;
}) {
  const [copiedRef, setCopiedRef] = useState(false);
  const [showAllEntries, setShowAllEntries] = useState(false);

  useEffect(() => {
    setCopiedRef(false);
    setShowAllEntries(false);
  }, [payout.id]);

  const handleCopyRef = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!payout.transactionReference) return;
    navigator.clipboard?.writeText(payout.transactionReference).catch(() => { });
    setCopiedRef(true);
    window.setTimeout(() => setCopiedRef(false), 2000);
  };

  const includedEntries = useMemo(
    () =>
      payout.includedCommissionIds
        .map((id) => allCommissions.find((c) => c.id === id))
        .filter((c): c is CommissionRecord => Boolean(c)),
    [payout.includedCommissionIds, allCommissions]
  );

  const visibleEntries =
    includedEntries.length > 3 && !showAllEntries
      ? includedEntries.slice(0, 3)
      : includedEntries;

  return (
    <div className={s.payoutAccordion}>
      {/* 2-Column Borderless Layout: Commission Details (Left) + Commissions Included (Right) */}
      <div className={s.payoutAccordionGrid}>
        {/* Left Column: Spec-Sheet Commission Details */}
        <div className={s.payoutAccordionCol}>
          <section className={s.drawerSection} aria-label="Commission details">
            <div className={s.specColumn}>
              {payout.paymentMethod && (
                <div className={s.specRow}>
                  <span className={`${s.specLabel} text-style-label-2`}>
                    Destination
                  </span>
                  <span
                    className={`${s.specValue} text-style-label-2`}
                    title={payout.paymentMethod}
                  >
                    {payout.paymentMethod}
                  </span>
                </div>
              )}

              {payout.initiatedDateLabel && (
                <div className={s.specRow}>
                  <span className={`${s.specLabel} text-style-label-2`}>
                    Initiated
                  </span>
                  <span className={`${s.specValue} text-style-label-2`}>
                    {payout.initiatedDateLabel}
                  </span>
                </div>
              )}

              {payout.paidDateTimeLabel && (
                <div className={s.specRow}>
                  <span className={`${s.specLabel} text-style-label-2`}>
                    Settled at
                  </span>
                  <span className={`${s.specValue} text-style-label-2`}>
                    {payout.paidDateTimeLabel}
                  </span>
                </div>
              )}

              <div className={s.specRow}>
                <span className={`${s.specLabel} text-style-label-2`}>
                  Statement descriptor
                </span>
                <span className={`${s.specValue} text-style-label-2`}>
                  SuperHire Payouts
                </span>
              </div>

              <div className={s.specRow}>
                <span className={`${s.specLabel} text-style-label-2`}>
                  Transaction reference (UTR)
                </span>
                {payout.transactionReference ? (
                  <span className={s.copyRefWrap}>
                    <span
                      className={`${s.specValue} ${s.monoText} text-style-label-2`}
                    >
                      {payout.transactionReference}
                    </span>
                    <IconButton
                      icon={
                        <span
                          key={copiedRef ? "check" : "copy"}
                          className={s.copyIconPop}
                        >
                          {copiedRef ? (
                            <CheckIcon size="xs" />
                          ) : (
                            <CopyIcon size="xs" />
                          )}
                        </span>
                      }
                      size="sm"
                      onClick={handleCopyRef}
                      ariaLabel={
                        copiedRef
                          ? "Transaction reference copied"
                          : "Copy transaction reference"
                      }
                      title={copiedRef ? "Copied" : "Copy UTR"}
                    />
                  </span>
                ) : (
                  <span className={`${s.specValue} text-style-label-2`}>
                    Assigned upon settlement
                  </span>
                )}
              </div>
            </div>
          </section>
        </div>

        {/* Right Column: Commissions Included */}
        <div className={s.payoutAccordionCol}>
          <section
            className={s.drawerSection}
            aria-label="Included commission entries"
          >
            <div className={s.inlineCommissionsList}>
              {visibleEntries.map((entry) => (
                <button
                  key={entry.id}
                  type="button"
                  className={s.inlineCommissionRow}
                  onClick={() => onSelectCommission(entry.id)}
                >
                  <div className={s.includedLeft}>
                    <span className={`${s.includedCandidate} text-style-label-2`}>
                      {entry.candidateName}
                    </span>
                    <span className={`${s.includedRole} text-style-label-3`}>
                      {entry.roleTitle} · {entry.employer}
                    </span>
                  </div>
                  <span className={s.inlineCommissionRight}>
                    <span className={`${s.includedAmount} text-style-label-2`}>
                      {formatInr(entry.commissionAmount)}
                    </span>
                    <ArrowRightIcon size="sm" className={s.includedArrow} />
                  </span>
                </button>
              ))}
            </div>
            {includedEntries.length > 3 && (
              <div>
                <LinkButton
                  size="sm"
                  onClick={() => setShowAllEntries((prev) => !prev)}
                >
                  {showAllEntries
                    ? "Show fewer"
                    : `Show all ${includedEntries.length}`}
                </LinkButton>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Main Recruiter Earnings Workspace (PRD §1–§21)                             */
/* -------------------------------------------------------------------------- */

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

export function RecruiterEarnings({
  liveCandidates,
  initialPreset,
  onConsumePreset,
  onNavigateToCandidate,
}: RecruiterEarningsProps) {
  const customStartId = useId();
  const customEndId = useId();
  const chartTitleId = useId();

  // Chart & period state (PRD §7.1, §7.3, §8.3)
  const [datePreset, setDatePreset] =
    useState<EarningsDateRangePreset>("this-year");
  const [customStart, setCustomStart] = useState("2026-09-01");
  const [customEnd, setCustomEnd] = useState("2026-11-30");
  const [granularity, setGranularity] = useState<ChartGranularity>("monthly");
  const [chartModel, setChartModel] = useState<
    EarningsCommissionModel | "all"
  >("all");
  const [hoveredBucketKey, setHoveredBucketKey] = useState<string | null>(null);

  // Ledger filter & search state (Commission Ledger displays Earned commissions only)
  const [ledgerPaymentFilter, setLedgerPaymentFilter] = useState<
    CommissionPaymentStatus[]
  >([]);
  const [ledgerModelFilter, setLedgerModelFilter] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [applyDateToLedger, setApplyDateToLedger] = useState(false);

  // Payout history filter state (for "Paid this month" card interaction)
  const [payoutMonthOnly, setPayoutMonthOnly] = useState(false);

  // Right-side Payout Detail drawer state
  const [activePayoutId, setActivePayoutId] = useState<string | null>(null);

  const records = useMemo(
    () => buildCommissionRecords(liveCandidates),
    [liveCandidates]
  );
  const payouts = BASE_PAYOUT_RECORDS;

  const summary = useMemo(
    () => computeEarningsSummary(records, payouts),
    [records, payouts]
  );

  // Apply cross-navigation preset when arriving from Overview
  useEffect(() => {
    if (!initialPreset) return;
    if (initialPreset.paymentStatus) {
      setLedgerPaymentFilter(initialPreset.paymentStatus);
    }
    if (initialPreset.model && initialPreset.model !== "all") {
      setLedgerModelFilter([initialPreset.model]);
    } else if (initialPreset.model === "all") {
      setLedgerModelFilter([]);
    }
    if (initialPreset.openPayoutId) {
      setActivePayoutId(initialPreset.openPayoutId);
    } else if (initialPreset.openCommissionId) {
      const rec = records.find((r) => r.id === initialPreset.openCommissionId);
      if (rec?.payoutId) {
        setActivePayoutId(rec.payoutId);
      }
    }
    if (initialPreset.scrollToSection) {
      const targetId =
        initialPreset.scrollToSection === "payouts"
          ? "er-payouts-heading"
          : "er-ledger-heading";
      requestAnimationFrame(() => {
        document
          .getElementById(targetId)
          ?.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    }
    onConsumePreset?.();
  }, [initialPreset, onConsumePreset, records]);

  // Close drawer on Escape
  useEffect(() => {
    if (!activePayoutId) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setActivePayoutId(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activePayoutId]);

  // Chart buckets & selected-period earned total (strictly earnedDateIso, excludes potential)
  const chartBuckets = useMemo(
    () =>
      buildEarningsChartSeries(
        records,
        datePreset,
        granularity,
        chartModel,
        customStart,
        customEnd
      ),
    [records, datePreset, granularity, chartModel, customStart, customEnd]
  );

  const earnedInSelectedPeriod = useMemo(
    () => chartBuckets.reduce((sum, b) => sum + b.earnedAmount, 0),
    [chartBuckets]
  );

  const earnedCountInSelectedPeriod = useMemo(
    () => chartBuckets.reduce((sum, b) => sum + b.earnedCount, 0),
    [chartBuckets]
  );

  const { max: niceMaxBucket, ticks: earningsYAxisTicks } = useMemo(() => {
    const rawMax = Math.max(0, ...chartBuckets.map((b) => b.earnedAmount));
    return computeNiceAxis(rawMax > 0 ? rawMax : 60000);
  }, [chartBuckets]);

  // Earned commission records only for the Commission Ledger
  const earnedRecords = useMemo(
    () => records.filter((r) => r.earningStatus === "earned"),
    [records]
  );

  // Filtered Commission Ledger rows (Earned commissions only)
  const filteredLedgerRows = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return earnedRecords.filter((r) => {
      if (
        ledgerPaymentFilter.length > 0 &&
        !ledgerPaymentFilter.includes(r.paymentStatus)
      ) {
        return false;
      }
      if (
        ledgerModelFilter.length > 0 &&
        !ledgerModelFilter.includes(r.commissionModel)
      ) {
        return false;
      }
      if (applyDateToLedger && datePreset !== "all-time") {
        const basisDate = r.earnedDateIso ?? r.updatedDateIso;
        if (
          !isDateInSelectedRange(basisDate, datePreset, customStart, customEnd)
        ) {
          return false;
        }
      }
      if (q) {
        const hay =
          `${r.candidateName} ${r.roleTitle} ${r.employer} ${r.id}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [
    earnedRecords,
    ledgerPaymentFilter,
    ledgerModelFilter,
    applyDateToLedger,
    datePreset,
    customStart,
    customEnd,
    searchQuery,
  ]);

  const clearAllLedgerFilters = () => {
    setLedgerPaymentFilter([]);
    setLedgerModelFilter([]);
    setApplyDateToLedger(false);
    setSearchQuery("");
  };

  // Filtered Payout History rows
  const visiblePayouts = useMemo(() => {
    if (!payoutMonthOnly) return payouts;
    return payouts.filter(
      (p) =>
        p.status === "paid" && p.paidDateIso?.startsWith(CURRENT_MONTH_PREFIX)
    );
  }, [payouts, payoutMonthOnly]);

  const activePeriodOption: ChartPeriodOption =
    datePreset === "this-year" && granularity === "quarterly"
      ? "quarterly"
      : datePreset;

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleDownloadReport = () => {
    const rows = filteredLedgerRows.length > 0 ? filteredLedgerRows : earnedRecords;
    const escapeCsv = (val: string | number) => {
      const str = String(val ?? "");
      return /[",\n]/.test(str) ? `"${str.replace(/"/g, '""')}"` : str;
    };
    const headers = [
      "Candidate",
      "Role",
      "Company",
      "Commission Model",
      "Amount (INR)",
      "Earning Status",
      "Payment Status",
      "Hiring Stage",
      "Submitted Date",
    ];
    const csvLines = [
      headers.join(","),
      ...rows.map((r) =>
        [
          r.candidateName,
          r.roleTitle,
          r.employer,
          r.commissionModel === "shortlist" ? "Per shortlist" : "Per closure",
          r.commissionAmount,
          r.earningStatus,
          PAYMENT_STATUS_LABELS[r.paymentStatus],
          r.hiringStageLabel,
          r.submittedDateIso,
        ]
          .map(escapeCsv)
          .join(","),
      ),
    ];

    const blob = new Blob([csvLines.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "superhire-earnings-report.csv";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    toast.success("Earnings report downloaded", {
      description: `${rows.length} commission ${rows.length === 1 ? "record" : "records"} exported to CSV.`,
    });
  };

  return (
    <div className={s.workspaceSplit}>
      {/* Left Main Financial Workspace */}
      <div className={s.pageScroll}>
        <PageHeader
          title="Earnings"
          actions={
            <Button
              variant="secondary"
              size="md"
              leadingIcon={<DownloadIcon size="sm" />}
              onClick={handleDownloadReport}
            >
              Download report
            </Button>
          }
        />
        <div className={s.container}>
          {/* ================================================================
              2. Earnings Summary KPI Cards
             ================================================================ */}
          <section aria-label="Earnings summary" className={s.section}>
            <div className={s.summaryGrid}>
              {(() => {
                const shortlistModel = summary.models.find(
                  (m) => m.model === "shortlist"
                );
                const closureModel = summary.models.find(
                  (m) => m.model === "closure"
                );
                const isShortlistSelected =
                  ledgerModelFilter.length === 1 &&
                  ledgerModelFilter[0] === "shortlist";
                const isClosureSelected =
                  ledgerModelFilter.length === 1 &&
                  ledgerModelFilter[0] === "closure";

                const totalEarningsBreakdown = [
                  `${formatInr(summary.lifetimePaid)} paid`,
                  ...(summary.paymentProcessing > 0
                    ? [`${formatInr(summary.paymentProcessing)} processing`]
                    : []),
                  ...(summary.paymentPending > 0
                    ? [`${formatInr(summary.paymentPending)} pending`]
                    : []),
                  ...(summary.paymentFailed > 0
                    ? [`${formatInr(summary.paymentFailed)} failed`]
                    : []),
                ].join(" · ");

                return (
                  <>
                    {/* 1. Total earnings */}
                    <KpiCard
                      label="Total earnings"
                      value={formatInr(summary.lifetimeEarned)}
                      subtext={(() => {
                        const count = summary.models.reduce(
                          (sum, m) => sum + m.earnedCount,
                          0
                        );
                        return `${count} ${count === 1 ? "commission" : "commissions"}`;
                      })()}
                      title={totalEarningsBreakdown}
                      onClick={() => {
                        clearAllLedgerFilters();
                        scrollToSection("er-sec-ledger");
                      }}
                    />

                    {/* 2. Earn per shortlist */}
                    <KpiCard
                      label="Earn per shortlist"
                      value={formatInr(shortlistModel?.earnedAmount ?? 0)}
                      subtext={`${shortlistModel?.earnedCount ?? 0} ${(shortlistModel?.earnedCount ?? 0) === 1
                        ? "submission"
                        : "submissions"
                        }`}
                      title={shortlistModel?.conditionText}
                      isSelected={isShortlistSelected}
                      onClick={() => {
                        if (isShortlistSelected) {
                          setLedgerModelFilter([]);
                        } else {
                          setLedgerModelFilter(["shortlist"]);
                          scrollToSection("er-sec-ledger");
                        }
                      }}
                    />

                    {/* 3. Earn per closure */}
                    <KpiCard
                      label="Earn per closure"
                      value={formatInr(closureModel?.earnedAmount ?? 0)}
                      subtext={`${closureModel?.earnedCount ?? 0} ${(closureModel?.earnedCount ?? 0) === 1
                        ? "submission"
                        : "submissions"
                        }`}
                      title={closureModel?.conditionText}
                      isSelected={isClosureSelected}
                      onClick={() => {
                        if (isClosureSelected) {
                          setLedgerModelFilter([]);
                        } else {
                          setLedgerModelFilter(["closure"]);
                          scrollToSection("er-sec-ledger");
                        }
                      }}
                    />

                    {/* 4. Next payout */}
                    {summary.nextScheduledPayout ? (
                      <KpiCard
                        label="Next payout"
                        value={formatInr(summary.nextScheduledPayout.amount)}
                        badge={
                          <PayoutStatusBadge
                            status={summary.nextScheduledPayout.status}
                            size="md"
                          />
                        }
                        subtext={`Expected ${summary.nextScheduledPayout.scheduledDateLabel}`}
                        title={`Expected ${summary.nextScheduledPayout.scheduledDateLabel} · ${summary.nextScheduledPayout.reference}`}
                        isSelected={
                          activePayoutId === summary.nextScheduledPayout.id
                        }
                        onClick={() => {
                          setActivePayoutId(summary.nextScheduledPayout!.id);
                          scrollToSection("er-sec-payouts");
                        }}
                      />
                    ) : (
                      <KpiCard
                        label="Next payout"
                        value="—"
                        subtext="No payout scheduled"
                        title="Scheduled once pending commissions are batched"
                      />
                    )}
                  </>
                );
              })()}
            </div>
          </section>

          {/* ================================================================
              3. Earnings Over Time Chart (PRD §6.3, §7.3, §8.3)
             ================================================================ */}
          <section className={s.section} aria-labelledby={chartTitleId}>
            <div className={s.surfaceCard}>
              <div className={s.chartHeader}>
                <div className={s.chartTitleGroup}>
                  <h2 id={chartTitleId} className={s.sectionTitle}>
                    Earnings over time
                  </h2>
                  <div className={s.periodTotalRow}>
                    <strong className={`${s.periodTotalValue} text-style-heading-2`}>
                      {formatInr(earnedInSelectedPeriod)}
                    </strong>
                    <span className={`${s.periodTotalLabel} text-style-label-3`}>
                      Earned in selected period
                      {earnedCountInSelectedPeriod > 0
                        ? ` · ${earnedCountInSelectedPeriod} ${earnedCountInSelectedPeriod === 1
                          ? "commission"
                          : "commissions"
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
                    options={MODEL_FILTER_OPTIONS}
                    selected={[chartModel]}
                    multiple={false}
                    singleShowsValue
                    defaultValue="all"
                    align="right"
                    onChange={(vals) => {
                      const next =
                        (vals[0] as EarningsCommissionModel | "all") || "all";
                      setChartModel(next);
                    }}
                  />

                  <Dropdown
                    variant="filter"
                    size="sm"
                    label="Period"
                    options={DATE_RANGE_OPTIONS}
                    selected={[activePeriodOption]}
                    multiple={false}
                    singleShowsValue
                    defaultValue="all-time"
                    align="right"
                    onChange={(vals) => {
                      const next = (vals[0] as ChartPeriodOption) || "this-year";
                      if (next === "quarterly") {
                        setDatePreset("this-year");
                        setGranularity("quarterly");
                        setApplyDateToLedger(false);
                      } else {
                        setGranularity("monthly");
                        setDatePreset(next);
                        setApplyDateToLedger(
                          next !== "this-year" && next !== "all-time"
                        );
                      }
                    }}
                  />
                </div>
              </div>

              {datePreset === "custom" && (
                <div className={s.customDateBar}>
                  <div className={s.dateFieldGroup}>
                    <label htmlFor={customStartId} className={s.dateLabel}>
                      From
                    </label>
                    <input
                      id={customStartId}
                      type="date"
                      className={s.dateInput}
                      value={customStart}
                      onChange={(e) => {
                        setCustomStart(e.target.value);
                        setApplyDateToLedger(true);
                      }}
                    />
                  </div>
                  <div className={s.dateFieldGroup}>
                    <label htmlFor={customEndId} className={s.dateLabel}>
                      To
                    </label>
                    <input
                      id={customEndId}
                      type="date"
                      className={s.dateInput}
                      value={customEnd}
                      onChange={(e) => {
                        setCustomEnd(e.target.value);
                        setApplyDateToLedger(true);
                      }}
                    />
                  </div>
                </div>
              )}

              {earnedInSelectedPeriod === 0 ? (
                <div className={s.emptyChartState}>
                  <p className={s.emptyStateTitle}>
                    No commission became earned in this period
                  </p>
                  <p className={s.emptyStateBody}>
                    Only commissions whose earning condition has been verified
                    appear here.
                  </p>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => {
                      setDatePreset("this-year");
                      setChartModel("all");
                      setApplyDateToLedger(false);
                    }}
                  >
                    Reset to This year (All models)
                  </Button>
                </div>
              ) : (
                <figure className={s.chartFigure}>
                  <div className={s.chartPlotGrid}>
                    {/* Y-axis ticks */}
                    <div className={s.yAxisCol} aria-hidden="true">
                      {earningsYAxisTicks.map((tick) => {
                        const topPct = ((niceMaxBucket - tick) / niceMaxBucket) * 100;
                        return (
                          <span
                            key={tick}
                            className={s.yAxisTick}
                            style={{ top: `${topPct}%` }}
                          >
                            {formatCompactInrAxis(tick)}
                          </span>
                        );
                      })}
                    </div>

                    {/* Discrete Bar Columns (Zero interpolation across ₹0 periods) */}
                    <div className={s.barsArea}>
                      <div className={s.gridOverlay} aria-hidden="true">
                        {earningsYAxisTicks.map((tick) => {
                          const topPct = ((niceMaxBucket - tick) / niceMaxBucket) * 100;
                          return (
                            <div
                              key={tick}
                              className={`${s.gridLine} ${tick === 0 ? s.gridLineBase : ""}`}
                              style={{ top: `${topPct}%` }}
                            />
                          );
                        })}
                      </div>

                      <div
                        className={s.barsColumns}
                        style={{
                          gridTemplateColumns: `repeat(${chartBuckets.length}, minmax(0, 1fr))`,
                        }}
                      >
                        {chartBuckets.map((bucket) => {
                          const heightPct =
                            bucket.earnedAmount > 0
                              ? Math.max(
                                4,
                                Math.round(
                                  (bucket.earnedAmount / niceMaxBucket) *
                                  100
                                )
                              )
                              : 0;
                          const isHovered = hoveredBucketKey === bucket.key;

                          return (
                            <button
                              key={bucket.key}
                              type="button"
                              className={`${s.barColumnBtn} ${isHovered ? s.barColumnActive : ""
                                }`}
                              onMouseEnter={() =>
                                setHoveredBucketKey(bucket.key)
                              }
                              onMouseLeave={() => setHoveredBucketKey(null)}
                              onFocus={() => setHoveredBucketKey(bucket.key)}
                              onBlur={() => setHoveredBucketKey(null)}
                              onClick={() => {
                                scrollToSection("er-sec-ledger");
                              }}
                              aria-label={`${bucket.label}: ${formatInr(
                                bucket.earnedAmount
                              )} earned (${bucket.earnedCount} ${bucket.earnedCount === 1
                                ? "commission"
                                : "commissions"
                                })`}
                            >
                              <div className={s.barTrack}>
                                <Tooltip
                                  open={isHovered}
                                  className={s.barTooltipWrap}
                                  style={{
                                    height:
                                      bucket.earnedAmount > 0
                                        ? `${heightPct}%`
                                        : "2px",
                                  }}
                                  content={
                                    <div className={s.barTooltipContent}>
                                      <span className={`${s.barTooltipTitle} text-style-label-3`}>
                                        {bucket.label}
                                      </span>
                                      <span className={`${s.barTooltipValue} text-style-label-2`}>
                                        {formatInr(bucket.earnedAmount)}
                                      </span>
                                    </div>
                                  }
                                >
                                  {bucket.earnedAmount > 0 ? (
                                    <div
                                      className={s.barFill}
                                      style={{ height: "100%" }}
                                    />
                                  ) : (
                                    <div className={s.barZeroTick} />
                                  )}
                                </Tooltip>
                              </div>
                              <span className={s.xAxisLabel}>
                                {bucket.shortLabel}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  {/* Screen-reader data table alternative (modern-web-guidance accessibility §6) */}
                  <table className={s.visuallyHidden}>
                    <caption>
                      Earned commission by period in selected date range
                    </caption>
                    <thead>
                      <tr>
                        <th scope="col">Period</th>
                        <th scope="col">Earned amount</th>
                        <th scope="col">Earned commissions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {chartBuckets.map((b) => (
                        <tr key={b.key}>
                          <th scope="row">{b.label}</th>
                          <td>{formatInr(b.earnedAmount)}</td>
                          <td>{b.earnedCount}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </figure>
              )}
            </div>
          </section>

          {/* ================================================================
              4. Commission Ledger (PRD §6.3, §7.5, §8.5, §12)
             ================================================================ */}
          <section
            id="er-sec-ledger"
            className={s.section}
            aria-labelledby="er-ledger-heading"
          >
            <div className={s.surfaceCard}>
              {/* Compact Ledger Title, Filter & Search Bar */}
              <div className={s.ledgerToolbar}>
                <h2 id="er-ledger-heading" className={s.sectionTitle}>
                  Commission ledger
                </h2>

                <div className={s.ledgerRightControls}>
                  <Dropdown
                    variant="filter"
                    size="sm"
                    label="All status"
                    options={LEDGER_PAYMENT_OPTIONS}
                    selected={[ledgerPaymentFilter[0] ?? "all"]}
                    multiple={false}
                    singleShowsValue
                    allowDeselect
                    defaultValue="all"
                    align="right"
                    onChange={(vals) => {
                      const next = vals[0];
                      setLedgerPaymentFilter(
                        !next || next === "all"
                          ? []
                          : [next as CommissionPaymentStatus]
                      );
                    }}
                  />

                  <Dropdown
                    variant="filter"
                    size="sm"
                    label="All models"
                    options={LEDGER_MODEL_OPTIONS}
                    selected={[ledgerModelFilter[0] ?? "all"]}
                    multiple={false}
                    singleShowsValue
                    allowDeselect
                    defaultValue="all"
                    align="right"
                    onChange={(vals) => {
                      const next = vals[0];
                      setLedgerModelFilter(!next || next === "all" ? [] : [next]);
                    }}
                  />

                  <SearchInput
                    className={s.ledgerSearch}
                    placeholder="Search candidate, role, or employer"
                    ariaLabel="Search commission ledger"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onClear={() => setSearchQuery("")}
                  />
                </div>
              </div>

              {filteredLedgerRows.length === 0 ? (
                <div className={s.emptyTableState}>
                  <p className={s.emptyStateTitle}>
                    No commission records match your current filters
                  </p>
                  <p className={s.emptyStateBody}>
                    Try clearing one or more filters or broadening your search
                    query.
                  </p>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={clearAllLedgerFilters}
                  >
                    Clear all filters
                  </Button>
                </div>
              ) : (
                <Table<CommissionRecord>
                  embedded
                  ariaLabel="Candidate-job submission commission records"
                  minWidth="1060px"
                  data={filteredLedgerRows}
                  getRowKey={(row) => row.id}
                  columns={[
                    {
                      key: "candidate",
                      header: "Candidate",
                      width: "256px",
                      render: (row) => (
                        <div className={s.candidateCell}>
                          <Avatar
                            initials={row.initials}
                            size="sm"
                            variant={getAvatarVariant(row.candidateName)}
                          />
                          <span
                            className={`${s.candidateNameText} text-style-label-2`}
                            title={row.candidateName}
                          >
                            {row.candidateName}
                          </span>
                        </div>
                      ),
                    },
                    {
                      key: "role",
                      header: "Role",
                      render: (row) => (
                        <div className={s.roleCell}>
                          <img
                            src={companyLogoUrl(row.domain)}
                            alt=""
                            className={s.companyLogoMd}
                          />
                          <div className={s.candidateTextStack}>
                            <span
                              className={`${s.roleTitleTruncate} text-style-label-2`}
                              title={row.roleTitle}
                            >
                              {row.roleTitle}
                            </span>
                            <span
                              className={`${s.stageHintText} text-style-label-3`}
                              title={row.employer}
                            >
                              {row.employer}
                            </span>
                          </div>
                        </div>
                      ),
                    },
                    {
                      key: "hiringProgress",
                      header: "Hiring progress",
                      width: "152px",
                      align: "right",
                      render: (row) => (
                        <Badge
                          variant={
                            HIRING_STAGE_TAG_VARIANT[row.hiringStageLabel] ??
                            "neutral"
                          }
                          size="md"
                        >
                          {row.hiringStageLabel}
                        </Badge>
                      ),
                    },
                    {
                      key: "model",
                      header: "Commission model",
                      width: "168px",
                      align: "right",
                      render: (row) => (
                        <Tag variant="neutral" size="md">
                          {row.commissionModel === "closure"
                            ? "Earn per closure"
                            : "Earn per shortlist"}
                        </Tag>
                      ),
                    },
                    {
                      key: "amount",
                      header: "Commission",
                      width: "116px",
                      numeric: true,
                      render: (row) => (
                        <span className={`${s.amountCellText} text-style-label-2`}>
                          {formatInr(row.commissionAmount)}
                        </span>
                      ),
                    },
                    {
                      key: "paymentStatus",
                      header: "Payment status",
                      width: "148px",
                      align: "right",
                      render: (row) => (
                        <PaymentStatusBadge status={row.paymentStatus} />
                      ),
                    },
                    {
                      key: "updated",
                      header: "Updated",
                      width: "120px",
                      align: "right",
                      numeric: true,
                      render: (row) => (
                        <span className={`${s.updatedText} text-style-label-2`}>
                          {row.paymentStatus === "paid"
                            ? row.paidDateLabel ?? row.updatedDateLabel
                            : row.updatedDateLabel}
                        </span>
                      ),
                    },
                  ]}
                />
              )}
            </div>
          </section>

          {/* ================================================================
              6. Payout History (PRD §6.3, §7.7, §8.7)
             ================================================================ */}
          <section
            id="er-sec-payouts"
            className={s.section}
            aria-labelledby="er-payouts-heading"
          >
            <div className={s.sectionHeader}>
              <div className={s.headingWithCount}>
                <h2 id="er-payouts-heading" className={s.sectionTitle}>
                  Payout history
                </h2>
                {payoutMonthOnly && (
                  <span className={s.countChip}>Nov 2026 only</span>
                )}
              </div>

              {payoutMonthOnly && (
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setPayoutMonthOnly(false)}
                >
                  Show all payouts
                </Button>
              )}
            </div>

            {visiblePayouts.length === 0 ? (
              <div className={s.surfaceCard}>
                <div className={s.emptyTableState}>
                  <p className={s.emptyStateTitle}>No payout records found</p>
                  <p className={s.emptyStateBody}>
                    Completed and scheduled disbursements will appear here once
                    commissions are batched.
                  </p>
                </div>
              </div>
            ) : (
              <Table<PayoutRecord>
                ariaLabel="Scheduled and completed recruiter payouts"
                minWidth="680px"
                data={visiblePayouts}
                getRowKey={(po) => po.id}
                expandedRowKey={activePayoutId}
                onRowClick={(po) =>
                  setActivePayoutId((prev) => (prev === po.id ? null : po.id))
                }
                renderExpandedRow={(po) => (
                  <PayoutAccordionPanel
                    payout={po}
                    allCommissions={records}
                    onSelectCommission={(commissionId) => {
                      const entry = records.find((r) => r.id === commissionId);
                      if (entry) {
                        onNavigateToCandidate(entry.candidateId);
                      }
                    }}
                  />
                )}
                columns={[
                  {
                    key: "date",
                    header: "Payout date",
                    width: "26%",
                    render: (po) => {
                      const isExpanded = activePayoutId === po.id;
                      return (
                        <span className={s.payoutDateCell}>
                          <ChevronDownIcon
                            size="sm"
                            className={`${s.payoutChevron} ${isExpanded ? s.payoutChevronOpen : ""
                              }`}
                          />
                          <span className={`${s.rowPrimaryBtn} text-style-label-2`}>
                            {po.paidDateLabel ?? po.scheduledDateLabel}
                          </span>
                        </span>
                      );
                    },
                  },
                  {
                    key: "reference",
                    header: "Payout reference",
                    width: "24%",
                    render: (po) => (
                      <span className={`${s.monoRefText} text-style-label-2`}>
                        {po.reference}
                      </span>
                    ),
                  },
                  {
                    key: "count",
                    header: "Commissions included",
                    width: "20%",
                    render: (po) => {
                      const count = po.includedCommissionIds.length;
                      return (
                        <span className={`${s.countInlineText} text-style-label-2`}>
                          {count}{" "}
                          {count === 1 ? "commission" : "commissions"}
                        </span>
                      );
                    },
                  },
                  {
                    key: "amount",
                    header: "Amount",
                    width: "16%",
                    numeric: true,
                    render: (po) => (
                      <span className={`${s.amountCellText} text-style-label-2`}>
                        {formatInr(po.amount)}
                      </span>
                    ),
                  },
                  {
                    key: "status",
                    header: "Status",
                    width: "14%",
                    align: "right",
                    render: (po) => <PayoutStatusBadge status={po.status} />,
                  },
                ]}
              />
            )}
          </section>
        </div>
      </div>
    </div>
  );
}

export default RecruiterEarnings;
