import { useMemo, useState } from "react";
import { Badge } from "@/components/shared/Badge";
import { Button } from "@/components/shared/Button";
import { EmptyState } from "@/components/shared/EmptyState";
import { KpiCard } from "@/components/shared/KpiCard";
import { SegmentedControl } from "@/components/shared/SegmentedControl";
import { Table, type TableColumn } from "@/components/shared/Table";
import { toast } from "@/components/shared/Toast";
import {
  adminMarkInvoicePaid,
  adminSettleRecruiterPayout,
  formatInr,
  selectRecruiterPayouts,
  type EmployerInvoiceRecord,
  type MarketplaceState,
  type RecruiterPayoutRecord,
} from "@/store";
import s from "../internalShared.module.css";

export interface InternalFinanceProps {
  store: MarketplaceState;
  canManageFinance: boolean;
}

export function InternalFinance({
  store,
  canManageFinance,
}: InternalFinanceProps) {
  const [tab, setTab] = useState<"invoices" | "payouts">("invoices");
  const payouts = useMemo(() => selectRecruiterPayouts(store), [store]);

  const invoicesPaid = store.invoices
    .filter((i) => i.status === "paid")
    .reduce((sum, i) => sum + i.totalAmount, 0);
  const invoicesDue = store.invoices
    .filter((i) => i.status !== "paid")
    .reduce((sum, i) => sum + i.totalAmount, 0);
  const payoutsReady = payouts
    .filter((p) => p.status === "ready")
    .reduce((sum, p) => sum + p.amount, 0);
  const payoutsInRetention = payouts
    .filter((p) => p.status === "in-retention")
    .reduce((sum, p) => sum + p.amount, 0);

  const invoiceColumns: TableColumn<EmployerInvoiceRecord>[] = [
    {
      key: "ref",
      header: "Invoice",
      render: (inv) => (
        <div className={s.stackXs}>
          <span className={`${s.primaryText} text-style-mono`}>{inv.reference}</span>
          <span className={`${s.secondaryText} text-style-caption`}>
            {inv.billingPeriodLabel} · Due {inv.dueDateLabel}
          </span>
        </div>
      ),
    },
    {
      key: "amount",
      header: "Total (incl. GST)",
      numeric: true,
      render: (inv) => (
        <span className={`${s.primaryText} text-style-label-2`}>
          {formatInr(inv.totalAmount)}
        </span>
      ),
    },
    {
      key: "method",
      header: "Method",
      render: (inv) => (
        <span className={`${s.secondaryText} text-style-caption`}>
          {inv.paymentMethod}
        </span>
      ),
    },
    {
      key: "status",
      header: "Status",
      render: (inv) => (
        <Badge
          variant={inv.status === "paid" ? "success" : "warning"}
          size="sm"
        >
          {inv.status}
        </Badge>
      ),
    },
    {
      key: "action",
      header: "",
      align: "right",
      render: (inv) =>
        inv.status !== "paid" ? (
          <Button
            size="sm"
            variant="primary"
            disabled={!canManageFinance}
            onClick={() => {
              adminMarkInvoicePaid(inv.id);
              toast.success(`Marked ${inv.reference} as paid`);
            }}
          >
            Mark paid
          </Button>
        ) : (
          <span className={`${s.secondaryText} text-style-caption`}>
            {inv.paidDateLabel || "Settled"}
          </span>
        ),
    },
  ];

  const payoutColumns: TableColumn<RecruiterPayoutRecord>[] = [
    {
      key: "recruiter",
      header: "Recruiter",
      render: (p) => (
        <div className={s.stackXs}>
          <span className={`${s.primaryText} text-style-label-2`}>
            {p.recruiterName}
          </span>
          <span className={`${s.secondaryText} text-style-caption`}>
            {p.candidateName} · {p.company}
          </span>
        </div>
      ),
    },
    {
      key: "model",
      header: "Trigger",
      render: (p) => (
        <div className={s.stackXs}>
          <span className={`${s.primaryText} text-style-body-2`}>
            {p.earningModel === "closure" ? "Closure fee" : "Shortlist fee"}
          </span>
          <span className={`${s.secondaryText} text-style-caption`}>
            {p.triggerLabel}
          </span>
        </div>
      ),
    },
    {
      key: "amount",
      header: "Amount",
      numeric: true,
      render: (p) => (
        <span className={`${s.primaryText} text-style-label-2`}>
          {formatInr(p.amount)}
        </span>
      ),
    },
    {
      key: "status",
      header: "Status",
      render: (p) => (
        <Badge
          variant={
            p.status === "paid"
              ? "success"
              : p.status === "ready"
                ? "brand"
                : "warning"
          }
          size="sm"
        >
          {p.status}
        </Badge>
      ),
    },
    {
      key: "action",
      header: "",
      align: "right",
      render: (p) =>
        p.status === "ready" ? (
          <Button
            size="sm"
            variant="primary"
            disabled={!canManageFinance}
            onClick={() => {
              const utr = `UTR${Date.now().toString().slice(-8)}`;
              adminSettleRecruiterPayout(p.id, utr);
              toast.success(`Disbursed ${formatInr(p.amount)} to ${p.recruiterName}`, {
                description: `UTR recorded: ${utr}`,
              });
            }}
          >
            Disburse
          </Button>
        ) : (
          <span className={`${s.secondaryText} text-style-caption`}>
            {p.utrReference || p.paidDateLabel || "Locked"}
          </span>
        ),
    },
  ];

  return (
    <div className={s.page}>
      <div className={s.kpiGrid}>
        <KpiCard label="Invoices settled" value={formatInr(invoicesPaid)} />
        <KpiCard label="Invoices due" value={formatInr(invoicesDue)} />
        <KpiCard label="Payouts ready" value={formatInr(payoutsReady)} />
        <KpiCard label="Held in 30d retention" value={formatInr(payoutsInRetention)} />
      </div>

      <div className={s.toolbar}>
        <SegmentedControl
          value={tab}
          onChange={(v) => setTab(v as "invoices" | "payouts")}
          options={[
            { value: "invoices", label: "Employer invoices", count: store.invoices.length },
            { value: "payouts", label: "Recruiter payouts", count: payouts.length },
          ]}
        />
      </div>

      {tab === "invoices" ? (
        <Table
          columns={invoiceColumns}
          data={store.invoices}
          getRowKey={(i) => i.id}
          ariaLabel="Employer GST invoices"
          emptyState={<EmptyState title="No invoices yet" description="Invoices will appear here." />}
        />
      ) : (
        <Table
          columns={payoutColumns}
          data={payouts}
          getRowKey={(p) => p.id}
          ariaLabel="Recruiter commission payouts"
          emptyState={<EmptyState title="No payouts yet" description="Triggered commissions appear here." />}
        />
      )}
    </div>
  );
}
