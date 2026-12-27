import { Fragment } from "react";
import { Avatar, getAvatarVariant } from "@/components/shared/Avatar";
import { Badge } from "@/components/shared/Badge";
import { Card } from "@/components/shared/Card";
import { Divider } from "@/components/shared/Divider";
import { EmptyState } from "@/components/shared/EmptyState";
import { Switch } from "@/components/shared/Switch";
import { Table, type TableColumn } from "@/components/shared/Table";
import { Tag } from "@/components/shared/Tag";
import { toast } from "@/components/shared/Toast";
import {
  INTERNAL_ROLE_LABEL,
  updateInternalSettings,
  type AdminAuditEntry,
  type MarketplaceState,
} from "@/store";
import s from "../internalShared.module.css";

export interface InternalTeamAndAuditProps {
  store: MarketplaceState;
}

export function InternalTeamAndAudit({ store }: InternalTeamAndAuditProps) {
  const team = store.internalTeamMembers ?? [];
  const auditLog = store.auditLog ?? [];
  const settings = store.internalSettings ?? {
    autoApproveVettingDemo: false,
    vettingSlaHours: 24,
    stalledReviewDays: 5,
  };

  const columns: TableColumn<AdminAuditEntry>[] = [
    {
      key: "time",
      header: "When",
      render: (a) => (
        <span className={`${s.secondaryText} text-style-caption`}>
          {a.timeLabel}
        </span>
      ),
    },
    {
      key: "admin",
      header: "Admin",
      render: (a) => (
        <div className={s.stackXs}>
          <span className={`${s.primaryText} text-style-label-2`}>
            {a.adminName}
          </span>
          <span className={`${s.secondaryText} text-style-caption`}>
            {INTERNAL_ROLE_LABEL[a.adminRole]}
          </span>
        </div>
      ),
    },
    {
      key: "action",
      header: "Action",
      render: (a) => (
        <Tag variant="neutral" size="sm">
          {a.action}
        </Tag>
      ),
    },
    {
      key: "target",
      header: "Target",
      render: (a) => (
        <span className={`${s.primaryText} text-style-body-2`}>
          {a.targetLabel}
        </span>
      ),
    },
    {
      key: "detail",
      header: "Details",
      render: (a) => (
        <span className={`${s.secondaryText} text-style-caption`}>
          {a.detail}
        </span>
      ),
    },
  ];

  return (
    <div className={s.page}>
      <div className={s.splitGrid}>
        <Card padding="lg" aria-label="SuperHire internal team">
          <Card.Header>
            <div className={s.stackXs}>
              <h2 className={`${s.primaryText} text-style-heading-4`}>
                Internal operations team
              </h2>
              <p className={`${s.secondaryText} text-style-caption`}>
                Role-scoped access for vetting, account management, and finance
              </p>
            </div>
          </Card.Header>
          <Card.Body>
            <div className={s.stackMd}>
              {team.map((m, idx) => (
                <Fragment key={m.id}>
                  {idx > 0 && <Divider tone="subtle" />}
                  <div className={s.rowBetween}>
                    <div className={s.inlineRow}>
                      <Avatar
                        initials={m.initials}
                        size="sm"
                        variant={getAvatarVariant(m.name)}
                      />
                      <div className={s.stackXs}>
                        <span className={`${s.primaryText} ${s.ellipsis} text-style-label-2`}>
                          {m.name}
                        </span>
                        <span className={`${s.secondaryText} ${s.ellipsis} text-style-caption`}>
                          {m.title} · {m.email}
                        </span>
                      </div>
                    </div>
                    <Badge variant="brand" size="sm">
                      {INTERNAL_ROLE_LABEL[m.role]}
                    </Badge>
                  </div>
                </Fragment>
              ))}
            </div>
          </Card.Body>
        </Card>

        <Card padding="lg" aria-label="Double-vetting controls">
          <Card.Header>
            <div className={s.stackXs}>
              <h2 className={`${s.primaryText} text-style-heading-4`}>
                Workflow & demo settings
              </h2>
              <p className={`${s.secondaryText} text-style-caption`}>
                Control the live double-vetting gate across all three portals
              </p>
            </div>
          </Card.Header>
          <Card.Body>
            <div className={s.stackMd}>
              <Switch
                checked={settings.autoApproveVettingDemo}
                onCheckedChange={(checked) => {
                  updateInternalSettings({ autoApproveVettingDemo: checked });
                  toast(
                    checked
                      ? "Auto-approve demo shortcut enabled"
                      : "True double-vetting gate active"
                  );
                }}
                label="Auto-approve vetting (2-tab demo shortcut)"
                description="When off, recruiter submissions wait in the SuperHire Vetting Queue before employers can see them."
              />
              <Divider tone="subtle" />
              <div className={s.rowBetween}>
                <div className={s.stackXs}>
                  <span className={`${s.primaryText} text-style-label-2`}>
                    Vetting SLA target
                  </span>
                  <span className={`${s.secondaryText} text-style-caption`}>
                    Flag submissions awaiting internal review past this threshold
                  </span>
                </div>
                <Tag variant="neutral" size="sm">
                  {settings.vettingSlaHours}h
                </Tag>
              </div>
            </div>
          </Card.Body>
        </Card>
      </div>

      <section className={s.section} aria-label="Admin audit log">
        <div className={s.sectionHeader}>
          <div className={s.stackXs}>
            <h2 className={s.sectionTitle}>Immutable admin audit log</h2>
            <p className={`${s.secondaryText} text-style-caption`}>
              Every vetting decision, plan override, escalation resolution, and proxy action
            </p>
          </div>
        </div>
        <Table
          columns={columns}
          data={auditLog}
          getRowKey={(a) => a.id}
          ariaLabel="Admin audit log table"
          emptyState={
            <EmptyState
              title="No audit events yet"
              description="Admin actions across portals will be recorded here."
            />
          }
        />
      </section>
    </div>
  );
}
