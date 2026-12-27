import { useMemo, useState } from "react";
import { Badge } from "@/components/shared/Badge";
import { Button } from "@/components/shared/Button";
import { Card } from "@/components/shared/Card";
import { Drawer } from "@/components/shared/Drawer";
import { Dropdown } from "@/components/shared/Dropdown";
import { EmptyState } from "@/components/shared/EmptyState";
import { PlusIcon, XIcon } from "@/components/shared/Icon";
import { IconButton } from "@/components/shared/IconButton";
import { Input } from "@/components/shared/Input";
import { SegmentedControl } from "@/components/shared/SegmentedControl";
import { Table, type TableColumn } from "@/components/shared/Table";
import { Tag } from "@/components/shared/Tag";
import { Textarea } from "@/components/shared/Textarea";
import { toast } from "@/components/shared/Toast";
import {
  adminProxyConfirmRetention,
  adminUpdateEmployerPlanAndCredits,
  createEscalationTicket,
  resolveEscalationTicket,
  type EscalationCategory,
  type EscalationSeverity,
  type EscalationStatus,
  type EscalationTicket,
  type MarketplaceState,
} from "@/store";
import s from "../internalShared.module.css";

export interface InternalEscalationsProps {
  store: MarketplaceState;
  canResolve: boolean;
  selectedEscalationId: string | null;
  onSelectEscalation: (id: string | null) => void;
  onOpenCandidate: (candidateId: number) => void;
  onOpenEmployer: (company: string) => void;
}

const CATEGORY_LABEL: Record<EscalationCategory, string> = {
  "credit-dispute": "Credit dispute",
  "stalled-review": "Stalled review",
  "retention-due": "Retention due",
  "plan-override": "Plan override",
  "profile-issue": "Profile / KYC",
  "bypass-alert": "Bypass alert",
};

export function InternalEscalations({
  store,
  canResolve,
  selectedEscalationId,
  onSelectEscalation,
  onOpenCandidate,
  onOpenEmployer,
}: InternalEscalationsProps) {
  const [statusTab, setStatusTab] = useState<EscalationStatus>("open");
  const [resolutionNote, setResolutionNote] = useState("");
  const [createOpen, setCreateOpen] = useState(false);

  const [newTitle, setNewTitle] = useState("");
  const [newDesc, setNewDesc] = useState("");
  const [newCategory, setNewCategory] = useState<EscalationCategory>("credit-dispute");
  const [newSeverity, setNewSeverity] = useState<EscalationSeverity>("high");
  const [newCompany, setNewCompany] = useState("Google");

  const allTickets = store.escalations ?? [];
  const filtered = useMemo(
    () => allTickets.filter((t) => t.status === statusTab),
    [allTickets, statusTab]
  );

  const selected = useMemo(
    () => allTickets.find((t) => t.id === selectedEscalationId) ?? null,
    [allTickets, selectedEscalationId]
  );

  const severityVariant = (sev: EscalationSeverity) => {
    if (sev === "critical") return "danger" as const;
    if (sev === "high") return "warning" as const;
    return "neutral" as const;
  };

  const handleResolve = (
    ticket: EscalationTicket,
    quickAction?: "refund-credit" | "verify-retention" | "bonus-credit"
  ) => {
    if (quickAction === "refund-credit" && ticket.company) {
      adminUpdateEmployerPlanAndCredits({
        company: ticket.company,
        refundCredits: 1,
        reason: `Escalation ${ticket.id} credit refund`,
      });
    } else if (quickAction === "verify-retention" && ticket.candidateId) {
      adminProxyConfirmRetention(ticket.candidateId);
    } else if (quickAction === "bonus-credit" && ticket.company) {
      adminUpdateEmployerPlanAndCredits({
        company: ticket.company,
        bonusCreditsDelta: 1,
        reason: `Escalation ${ticket.id} goodwill override`,
      });
    }

    const note =
      resolutionNote.trim() ||
      (quickAction === "refund-credit"
        ? "Verified R1 no-show and refunded 1 interview credit to employer."
        : quickAction === "verify-retention"
          ? "Confirmed 30-day retention and unlocked closure payout."
          : quickAction === "bonus-credit"
            ? "Granted override adjustment."
            : "Resolved by SuperHire Admin.");

    resolveEscalationTicket(ticket.id, note);
    toast.success(`Resolved ${ticket.id}`, { description: note });
    setResolutionNote("");
    onSelectEscalation(null);
  };

  const handleCreate = () => {
    if (!newTitle.trim()) return;
    createEscalationTicket({
      title: newTitle,
      description: newDesc || newTitle,
      category: newCategory,
      severity: newSeverity,
      company: newCompany,
      reportedBy: "employer",
    });
    toast.success("Escalation logged");
    setCreateOpen(false);
    setNewTitle("");
    setNewDesc("");
    setStatusTab("open");
  };

  const columns: TableColumn<EscalationTicket>[] = [
    {
      key: "ticket",
      header: "Escalation",
      render: (t) => (
        <div className={s.stackXs}>
          <span className={`${s.primaryText} ${s.ellipsis} text-style-label-2`}>{t.title}</span>
          <span className={`${s.secondaryText} ${s.ellipsis} text-style-caption`}>
            {t.id} · {t.createdAtLabel}
            {t.company ? ` · ${t.company}` : ""}
          </span>
        </div>
      ),
    },
    {
      key: "category",
      header: "Category",
      render: (t) => (
        <Tag variant="neutral" size="sm">
          {CATEGORY_LABEL[t.category]}
        </Tag>
      ),
    },
    {
      key: "severity",
      header: "Severity",
      render: (t) => (
        <Badge variant={severityVariant(t.severity)} size="sm">
          {t.severity}
        </Badge>
      ),
    },
    {
      key: "reportedBy",
      header: "Source",
      render: (t) => (
        <span className={`${s.secondaryText} text-style-caption`}>
          {t.reportedBy}
        </span>
      ),
    },
    {
      key: "action",
      header: "",
      align: "right",
      render: (t) => (
        <Button
          size="sm"
          variant={t.status === "resolved" ? "secondary" : "primary"}
          onClick={(e) => {
            e.stopPropagation();
            onSelectEscalation(t.id);
          }}
        >
          {t.status === "resolved" ? "View" : "Resolve"}
        </Button>
      ),
    },
  ];

  return (
    <div className={s.page}>
      <div className={s.toolbar}>
        <SegmentedControl
          value={statusTab}
          onChange={(v) => setStatusTab(v as EscalationStatus)}
          options={[
            {
              value: "open",
              label: "Open",
              count: allTickets.filter((t) => t.status === "open").length,
            },
            {
              value: "in-progress",
              label: "In progress",
              count: allTickets.filter((t) => t.status === "in-progress").length,
            },
            {
              value: "resolved",
              label: "Resolved",
              count: allTickets.filter((t) => t.status === "resolved").length,
            },
          ]}
        />
        <Button
          variant="primary"
          size="sm"
          leadingIcon={<PlusIcon size="sm" />}
          onClick={() => setCreateOpen(true)}
        >
          Log escalation
        </Button>
      </div>

      <Table
        columns={columns}
        data={filtered}
        getRowKey={(t) => t.id}
        onRowClick={(t) => onSelectEscalation(t.id)}
        ariaLabel="Escalations triage queue"
        emptyState={
          <EmptyState
            title={`No ${statusTab} escalations`}
            description="New disputes and automated SLA flags will appear here."
          />
        }
      />

      <Drawer.Overlay
        open={Boolean(selected)}
        onClose={() => onSelectEscalation(null)}
        ariaLabel={selected ? `Escalation ${selected.id}` : "Escalation"}
        className={s.drawerStandard}
      >
        {selected && (
          <Drawer elevated>
            <Drawer.Header>
              <div className={s.rowTop}>
                <div className={s.stackXs}>
                  <div className={s.badgeRow}>
                    <Badge variant={severityVariant(selected.severity)} size="sm">
                      {selected.severity}
                    </Badge>
                    <Tag variant="neutral" size="sm">
                      {CATEGORY_LABEL[selected.category]}
                    </Tag>
                  </div>
                  <h2 className={`${s.primaryText} text-style-heading-3`}>
                    {selected.title}
                  </h2>
                  <span className={`${s.secondaryText} text-style-caption`}>
                    {selected.id} · Reported by {selected.reportedBy} · {selected.createdAtLabel}
                  </span>
                </div>
                <IconButton
                  icon={<XIcon size="sm" />}
                  variant="ghost"
                  size="sm"
                  ariaLabel="Close drawer"
                  onClick={() => onSelectEscalation(null)}
                />
              </div>
            </Drawer.Header>

            <Drawer.Body>
              <div className={s.stackLg}>
                <Card variant="subtle" padding="md">
                  <Card.Header>
                    <span className={`${s.primaryText} text-style-label-2`}>
                      Context
                    </span>
                  </Card.Header>
                  <Card.Body>
                    <div className={s.stackMd}>
                      <p className={`${s.secondaryText} text-style-body-2`}>
                        {selected.description}
                      </p>
                      <div className={s.actionsGroup}>
                        {selected.candidateId && (
                          <Button
                            size="sm"
                            variant="secondary"
                            onClick={() => {
                              onSelectEscalation(null);
                              onOpenCandidate(selected.candidateId!);
                            }}
                          >
                            Open candidate
                          </Button>
                        )}
                        {selected.company && (
                          <Button
                            size="sm"
                            variant="secondary"
                            onClick={() => {
                              onSelectEscalation(null);
                              onOpenEmployer(selected.company!);
                            }}
                          >
                            Open {selected.company}
                          </Button>
                        )}
                      </div>
                    </div>
                  </Card.Body>
                </Card>

                {selected.status === "resolved" ? (
                  <Card variant="subtle" padding="md">
                    <Card.Header>
                      <span className={`${s.primaryText} text-style-label-2`}>
                        Resolution
                      </span>
                    </Card.Header>
                    <Card.Body>
                      <div className={s.stackXs}>
                        <p className={`${s.secondaryText} text-style-body-2`}>
                          {selected.resolutionNote}
                        </p>
                        <span className={`${s.secondaryText} text-style-caption`}>
                          Resolved by {selected.resolvedByAdminName} on {selected.resolvedAtLabel}
                        </span>
                      </div>
                    </Card.Body>
                  </Card>
                ) : (
                  <Card variant="subtle" padding="md">
                    <Card.Header>
                      <span className={`${s.primaryText} text-style-label-2`}>
                        Resolve escalation
                      </span>
                    </Card.Header>
                    <Card.Body>
                      <div className={s.stackMd}>
                        <Textarea
                          label="Resolution note (logged to audit trail)"
                          value={resolutionNote}
                          onChange={(e) => setResolutionNote(e.target.value)}
                          placeholder="Describe the decision and any action taken..."
                          disabled={!canResolve}
                        />
                        <div className={s.actionsGroup}>
                          {selected.category === "credit-dispute" && selected.company && (
                            <Button
                              size="sm"
                              variant="primary"
                              disabled={!canResolve}
                              onClick={() => handleResolve(selected, "refund-credit")}
                            >
                              Refund 1 credit & resolve
                            </Button>
                          )}
                          {selected.category === "retention-due" && selected.candidateId && (
                            <Button
                              size="sm"
                              variant="primary"
                              disabled={!canResolve}
                              onClick={() => handleResolve(selected, "verify-retention")}
                            >
                              Verify retention & resolve
                            </Button>
                          )}
                          {selected.category === "plan-override" && selected.company && (
                            <Button
                              size="sm"
                              variant="primary"
                              disabled={!canResolve}
                              onClick={() => handleResolve(selected, "bonus-credit")}
                            >
                              Grant override & resolve
                            </Button>
                          )}
                          <Button
                            size="sm"
                            variant="secondary"
                            disabled={!canResolve}
                            onClick={() => handleResolve(selected)}
                          >
                            Mark resolved
                          </Button>
                        </div>
                      </div>
                    </Card.Body>
                  </Card>
                )}
              </div>
            </Drawer.Body>
          </Drawer>
        )}
      </Drawer.Overlay>

      <Drawer.Overlay
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        ariaLabel="Log new escalation"
        className={s.drawerStandard}
      >
        <Drawer elevated>
        <Drawer.Header>
          <div className={s.rowBetween}>
            <h2 className={`${s.primaryText} text-style-heading-3`}>Log escalation</h2>
            <IconButton
              icon={<XIcon size="sm" />}
              variant="ghost"
              size="sm"
              ariaLabel="Close"
              onClick={() => setCreateOpen(false)}
            />
          </div>
        </Drawer.Header>
        <Drawer.Body>
          <div className={s.stackMd}>
            <Input
              label="Title"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="e.g. Disputed Round 1 credit deduction"
            />
            <Dropdown
              label="Category"
              variant="form"
              multiple={false}
              singleShowsValue
              fullWidth
              selected={[newCategory]}
              onChange={(next) =>
                setNewCategory((next[0] ?? "credit-dispute") as EscalationCategory)
              }
              options={Object.entries(CATEGORY_LABEL).map(([value, label]) => ({
                value,
                label,
              }))}
            />
            <div className={s.formGrid}>
              <Dropdown
                label="Severity"
                variant="form"
                multiple={false}
                singleShowsValue
                fullWidth
                selected={[newSeverity]}
                onChange={(next) =>
                  setNewSeverity((next[0] ?? "high") as EscalationSeverity)
                }
                options={[
                  { value: "critical", label: "Critical" },
                  { value: "high", label: "High" },
                  { value: "normal", label: "Normal" },
                ]}
              />
              <Input
                label="Company"
                value={newCompany}
                onChange={(e) => setNewCompany(e.target.value)}
              />
            </div>
            <Textarea
              label="Description"
              value={newDesc}
              onChange={(e) => setNewDesc(e.target.value)}
            />
          </div>
        </Drawer.Body>
        <Drawer.Footer>
          <div className={s.rowBetween}>
            <Button variant="secondary" size="sm" onClick={() => setCreateOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" size="sm" onClick={handleCreate}>
              Create ticket
            </Button>
          </div>
        </Drawer.Footer>
        </Drawer>
      </Drawer.Overlay>
    </div>
  );
}
