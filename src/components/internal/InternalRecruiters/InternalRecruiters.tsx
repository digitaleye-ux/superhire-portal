import { Fragment, useMemo, useState } from "react";
import { Avatar, getAvatarVariant } from "@/components/shared/Avatar";
import { Badge } from "@/components/shared/Badge";
import { Button } from "@/components/shared/Button";
import { Card } from "@/components/shared/Card";
import { Divider } from "@/components/shared/Divider";
import { Drawer } from "@/components/shared/Drawer";
import { EmptyState } from "@/components/shared/EmptyState";
import { XIcon } from "@/components/shared/Icon";
import { IconButton } from "@/components/shared/IconButton";
import { SearchInput } from "@/components/shared/SearchInput";
import { Table, type TableColumn } from "@/components/shared/Table";
import { Tag } from "@/components/shared/Tag";
import { toast } from "@/components/shared/Toast";
import {
  adminUpdateRecruiterKyc,
  formatInr,
  selectRecruiterAccounts,
  selectRecruiterPayouts,
  type MarketplaceState,
  type RecruiterAccount,
} from "@/store";
import s from "../internalShared.module.css";

export interface InternalRecruitersProps {
  store: MarketplaceState;
  canManageRecruiters: boolean;
  onOpenCandidate: (candidateId: number) => void;
}

export function InternalRecruiters({
  store,
  canManageRecruiters,
  onOpenCandidate,
}: InternalRecruitersProps) {
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const recruiters = useMemo(() => selectRecruiterAccounts(store), [store]);
  const payouts = useMemo(() => selectRecruiterPayouts(store), [store]);

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return recruiters;
    return recruiters.filter(
      (r) =>
        r.name.toLowerCase().includes(q) ||
        r.email.toLowerCase().includes(q) ||
        r.location.toLowerCase().includes(q)
    );
  }, [recruiters, query]);

  const selected = useMemo(
    () => recruiters.find((r) => r.id === selectedId) ?? null,
    [recruiters, selectedId]
  );

  const kycVariant = (status: RecruiterAccount["kycStatus"]) => {
    if (status === "verified") return "success" as const;
    if (status === "pending") return "warning" as const;
    return "danger" as const;
  };

  const columns: TableColumn<RecruiterAccount>[] = [
    {
      key: "recruiter",
      header: "Recruiter",
      render: (r) => (
        <div className={s.inlineRow}>
          <Avatar
            initials={r.initials}
            size="sm"
            variant={getAvatarVariant(r.name)}
          />
          <div className={s.stackXs}>
            <span className={`${s.primaryText} ${s.ellipsis} text-style-label-2`}>{r.name}</span>
            <span className={`${s.secondaryText} ${s.ellipsis} text-style-caption`}>
              {r.recruiterType} · {r.location}
            </span>
          </div>
        </div>
      ),
    },
    {
      key: "kyc",
      header: "KYC status",
      render: (r) => (
        <Badge variant={kycVariant(r.kycStatus)} size="sm">
          {r.kycStatus}
        </Badge>
      ),
    },
    {
      key: "submissions",
      header: "Submitted",
      render: (r) => {
        const count = store.candidates.filter(
          (c) => (c.recruiterId ?? "rec-aisha-01") === r.id
        ).length;
        return <span className={`${s.primaryText} text-style-body-2`}>{count}</span>;
      },
    },
    {
      key: "passRate",
      header: "Vetting pass %",
      render: (r) => {
        const mine = store.candidates.filter(
          (c) => (c.recruiterId ?? "rec-aisha-01") === r.id
        );
        if (mine.length === 0) return <span className={s.secondaryText}>—</span>;
        const passed = mine.filter(
          (c) =>
            c.status !== "submitted" &&
            c.status !== "superhire-review" &&
            c.rejectedAtStage !== "superhire-review"
        ).length;
        return (
          <span className={`${s.primaryText} text-style-body-2`}>
            {Math.round((passed / mine.length) * 100)}%
          </span>
        );
      },
    },
    {
      key: "payouts",
      header: "Earned / ready",
      render: (r) => {
        const total = payouts
          .filter((p) => p.recruiterId === r.id)
          .reduce((sum, p) => sum + p.amount, 0);
        return (
          <span className={`${s.primaryText} text-style-body-2`}>
            {formatInr(total)}
          </span>
        );
      },
    },
    {
      key: "action",
      header: "",
      align: "right",
      render: (r) => (
        <Button
          size="sm"
          variant="secondary"
          onClick={(e) => {
            e.stopPropagation();
            setSelectedId(r.id);
          }}
        >
          Manage
        </Button>
      ),
    },
  ];

  const selectedCandidates = selected
    ? store.candidates.filter(
        (c) => (c.recruiterId ?? "rec-aisha-01") === selected.id
      )
    : [];

  return (
    <div className={s.page}>
      <div className={s.toolbar}>
        <div className={s.searchWrap}>
          <SearchInput
            ariaLabel="Search recruiters"
            placeholder="Search recruiter by name, email, or city..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onClear={() => setQuery("")}
          />
        </div>
      </div>

      <Table
        columns={columns}
        data={rows}
        getRowKey={(r) => r.id}
        onRowClick={(r) => setSelectedId(r.id)}
        ariaLabel="Recruiter network directory"
        emptyState={
          <EmptyState
            title="No recruiters found"
            description="Try a different search query."
          />
        }
      />

      <Drawer.Overlay
        open={Boolean(selected)}
        onClose={() => setSelectedId(null)}
        ariaLabel={selected ? `Manage recruiter ${selected.name}` : "Manage recruiter"}
        className={s.drawerStandard}
      >
        {selected && (
          <Drawer elevated>
            <Drawer.Header>
              <div className={s.rowTop}>
                <div className={s.inlineRow}>
                  <Avatar
                    initials={selected.initials}
                    size="md"
                    variant={getAvatarVariant(selected.name)}
                  />
                  <div className={s.stackXs}>
                    <div className={s.badgeRow}>
                      <h2 className={`${s.primaryText} text-style-heading-3`}>
                        {selected.name}
                      </h2>
                      <Badge variant={kycVariant(selected.kycStatus)} size="sm">
                        {selected.kycStatus}
                      </Badge>
                    </div>
                    <span className={`${s.secondaryText} text-style-caption`}>
                      {selected.email} · {selected.phone}
                    </span>
                    <div className={s.badgeRow}>
                      <Tag variant="neutral" size="sm">
                        {selected.recruiterType}
                      </Tag>
                    </div>
                  </div>
                </div>
                <IconButton
                  icon={<XIcon size="sm" />}
                  variant="ghost"
                  size="sm"
                  ariaLabel="Close drawer"
                  onClick={() => setSelectedId(null)}
                />
              </div>
            </Drawer.Header>

            <Drawer.Body>
              <div className={s.stackLg}>
                <Card variant="subtle" padding="md">
                  <Card.Header>
                    <span className={`${s.primaryText} text-style-label-2`}>
                      KYC & payout details
                    </span>
                  </Card.Header>
                  <Card.Body>
                    <div className={s.stackMd}>
                      <div className={s.metaGrid}>
                        <div className={s.stackXs}>
                          <span className={`${s.secondaryText} text-style-caption`}>PAN</span>
                          <span className={`${s.primaryText} text-style-mono`}>{selected.pan}</span>
                        </div>
                        <div className={s.stackXs}>
                          <span className={`${s.secondaryText} text-style-caption`}>GSTIN</span>
                          <span className={`${s.primaryText} text-style-mono`}>
                            {selected.gstin || "Not registered"}
                          </span>
                        </div>
                        <div className={s.stackXs}>
                          <span className={`${s.secondaryText} text-style-caption`}>Payout method</span>
                          <span className={`${s.primaryText} text-style-body-2`}>
                            {selected.payoutMethod === "bank"
                              ? selected.bankSummary || "Bank transfer"
                              : selected.upiId || "UPI"}
                          </span>
                        </div>
                        <div className={s.stackXs}>
                          <span className={`${s.secondaryText} text-style-caption`}>Joined</span>
                          <span className={`${s.primaryText} text-style-body-2`}>
                            {selected.joinedDateIso}
                          </span>
                        </div>
                      </div>
                      <div className={s.actionsGroup}>
                        <Button
                          size="sm"
                          variant="primary"
                          disabled={!canManageRecruiters || selected.kycStatus === "verified"}
                          onClick={() => {
                            adminUpdateRecruiterKyc(selected.id, "verified");
                            toast.success(`Verified KYC for ${selected.name}`);
                          }}
                        >
                          Verify KYC
                        </Button>
                        <Button
                          size="sm"
                          variant="danger"
                          disabled={!canManageRecruiters || selected.kycStatus === "suspended"}
                          onClick={() => {
                            adminUpdateRecruiterKyc(selected.id, "suspended");
                            toast(`Suspended ${selected.name}`);
                          }}
                        >
                          Suspend account
                        </Button>
                      </div>
                    </div>
                  </Card.Body>
                </Card>

                <Card variant="subtle" padding="md">
                  <Card.Header>
                    <span className={`${s.primaryText} text-style-label-2`}>
                      Submissions ({selectedCandidates.length})
                    </span>
                  </Card.Header>
                  <Card.Body>
                    {selectedCandidates.length === 0 ? (
                      <span className={`${s.secondaryText} text-style-caption`}>
                        No candidates submitted yet.
                      </span>
                    ) : (
                      <div className={s.stackMd}>
                        {selectedCandidates.slice(0, 8).map((c, idx) => (
                          <Fragment key={c.id}>
                            {idx > 0 && <Divider tone="subtle" />}
                            <div className={s.rowBetween}>
                              <div className={s.stackXs}>
                                <span className={`${s.primaryText} ${s.ellipsis} text-style-label-2`}>
                                  {c.name}
                                </span>
                                <span className={`${s.secondaryText} ${s.ellipsis} text-style-caption`}>
                                  {c.company} · {c.role}
                                </span>
                              </div>
                              <Button
                                size="sm"
                                variant="secondary"
                                onClick={() => {
                                  setSelectedId(null);
                                  onOpenCandidate(c.id);
                                }}
                              >
                                Open
                              </Button>
                            </div>
                          </Fragment>
                        ))}
                      </div>
                    )}
                  </Card.Body>
                </Card>
              </div>
            </Drawer.Body>
          </Drawer>
        )}
      </Drawer.Overlay>
    </div>
  );
}
