import { useEffect, useState } from "react";
import type { JobDetailCompany } from "@/components/recruiter/JobDetail";
import { Badge } from "@/components/shared/Badge";
import { Button } from "@/components/shared/Button";
import { Card } from "@/components/shared/Card";
import { CheckCircle2Icon } from "@/components/shared/Icon";
import { Input } from "@/components/shared/Input";
import { PageHeader } from "@/components/shared/PageHeader";
import { Switch } from "@/components/shared/Switch";
import { Tab } from "@/components/shared/Tab";
import { Textarea } from "@/components/shared/Textarea";
import { toast } from "@/components/shared/Toast";
import {
  EMPLOYER_ROLE_LABEL,
  type EmployerBillingProfile,
  type EmployerMember,
  type EmployerNotificationSettings,
  type EmployerPermissions,
} from "@/store";
import s from "./EmployerSettings.module.css";

type EmployerSettingsTab = "company" | "billing" | "notifications";

export interface EmployerSettingsProps {
  companyName: string;
  activeMember: EmployerMember;
  permissions: EmployerPermissions;
  teamNameById: Record<string, string>;
  companyProfile: JobDetailCompany;
  billingProfile: EmployerBillingProfile;
  notificationSettings: EmployerNotificationSettings;
  contact: { name: string; role: string; email: string };
  onSaveCompanyProfile: (updates: Partial<JobDetailCompany>) => void;
  onSaveSettings: (
    billing: Partial<EmployerBillingProfile>,
    notifications: Partial<EmployerNotificationSettings>,
    contact?: { name?: string; role?: string }
  ) => void;
}

export function EmployerSettings({
  companyName,
  activeMember,
  permissions,
  teamNameById: _teamNameById,
  companyProfile,
  billingProfile,
  notificationSettings,
  contact,
  onSaveCompanyProfile,
  onSaveSettings,
}: EmployerSettingsProps) {
  const [tab, setTab] = useState<EmployerSettingsTab>(
    permissions.canManageCompanySettings ? "company" : "notifications"
  );

  useEffect(() => {
    if (!permissions.canManageCompanySettings && tab !== "notifications") {
      setTab("notifications");
    }
  }, [permissions.canManageCompanySettings, tab]);

  const [domain, setDomain] = useState(companyProfile.domain);
  const [headquarters, setHeadquarters] = useState(companyProfile.headquarters ?? "");
  const [employees, setEmployees] = useState(companyProfile.employees);
  const [website, setWebsite] = useState(companyProfile.website ?? "");
  const [valuation, setValuation] = useState(companyProfile.valuation ?? "");
  const [about, setAbout] = useState(companyProfile.about);
  const [cultureText, setCultureText] = useState(
    (companyProfile.culture ?? []).join("\n")
  );
  const [perksText, setPerksText] = useState(companyProfile.perks.join("\n"));

  const [legalEntityName, setLegalEntityName] = useState(billingProfile.legalEntityName);
  const [gstin, setGstin] = useState(billingProfile.gstin);
  const [billingEmail, setBillingEmail] = useState(billingProfile.billingEmail);
  const [billingAddress, setBillingAddress] = useState(billingProfile.billingAddress);

  const [contactName, setContactName] = useState(contact.name);
  const [contactRole, setContactRole] = useState(contact.role);
  const [notifyNewVetted, setNotifyNewVetted] = useState(
    notificationSettings.notifyNewVetted
  );
  const [notifyRetentionDue, setNotifyRetentionDue] = useState(
    notificationSettings.notifyRetentionDue
  );
  const [notifyInvoiceIssued, setNotifyInvoiceIssued] = useState(
    notificationSettings.notifyInvoiceIssued
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (tab === "company") {
      onSaveCompanyProfile({
        domain,
        headquarters,
        employees,
        website,
        valuation: valuation.trim() || undefined,
        about,
        culture: cultureText
          .split("\n")
          .map((l) => l.trim())
          .filter(Boolean),
        perks: perksText
          .split("\n")
          .map((l) => l.trim())
          .filter(Boolean),
      });
      toast.success("Company profile updated", {
        description: `Recruiters now see updated ${companyName} details on all roles.`,
      });
    } else if (tab === "billing") {
      onSaveSettings({ legalEntityName, gstin, billingEmail, billingAddress }, {});
      toast.success("Billing & GST details saved");
    } else {
      onSaveSettings(
        {},
        { notifyNewVetted, notifyRetentionDue, notifyInvoiceIssued },
        { name: contactName, role: contactRole }
      );
      toast.success("Team & alert preferences saved");
    }
  };

  return (
    <form className={s.page} onSubmit={handleSubmit}>
      <PageHeader
        title={permissions.canManageCompanySettings ? "Settings" : "Account & Alerts"}
        actions={
          <Badge variant="success" size="md">
            <CheckCircle2Icon size="xs" />
            {EMPLOYER_ROLE_LABEL[activeMember.role]}
          </Badge>
        }
      />

      <div className={s.body}>

      <div className={s.tabs} role="tablist" aria-label="Employer settings sections">
        {permissions.canManageCompanySettings && (
          <>
            <Tab
              label="Company Profile"
              active={tab === "company"}
              onClick={() => setTab("company")}
            />
            <Tab
              label="Billing & GST"
              active={tab === "billing"}
              onClick={() => setTab("billing")}
            />
          </>
        )}
        <Tab
          label="Alerts & Preferences"
          active={tab === "notifications"}
          onClick={() => setTab("notifications")}
        />
      </div>

      {tab === "company" && permissions.canManageCompanySettings && (
        <Card padding="lg">
          <div className={s.cardTitleGroup}>
            <h2 className={`${s.cardTitle} text-style-heading-4`}>
              Public employer profile
            </h2>
            <p className={`${s.cardDesc} text-style-caption`}>
              Synced live to the Company tab on every {companyName} role in the Recruiter Portal.
            </p>
          </div>
          <div className={s.grid} style={{ marginTop: "var(--space-4)" }}>
            <Input
              id="emp-set-domain"
              label="Industry / Domain"
              value={domain}
              onChange={(e) => setDomain(e.target.value)}
            />
            <Input
              id="emp-set-hq"
              label="Headquarters"
              value={headquarters}
              onChange={(e) => setHeadquarters(e.target.value)}
            />
            <Input
              id="emp-set-emp"
              label="Company size"
              value={employees}
              onChange={(e) => setEmployees(e.target.value)}
            />
            <Input
              id="emp-set-web"
              label="Website"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
            />
            <div className={s.full}>
              <Input
                id="emp-set-valuation"
                label="Valuation / Stage"
                placeholder="e.g. Public (NASDAQ: GOOGL) or Series C · $1.2B"
                value={valuation}
                onChange={(e) => setValuation(e.target.value)}
              />
            </div>
            <div className={s.full}>
              <Textarea
                id="emp-set-about"
                label="About company"
                rows={3}
                value={about}
                onChange={(e) => setAbout(e.target.value)}
              />
            </div>
            <div className={s.full}>
              <Textarea
                id="emp-set-culture"
                label="Company culture (one per line)"
                placeholder="One culture highlight per line"
                rows={3}
                value={cultureText}
                onChange={(e) => setCultureText(e.target.value)}
              />
            </div>
            <div className={s.full}>
              <Textarea
                id="emp-set-perks"
                label="Perks & benefits (one per line)"
                rows={3}
                value={perksText}
                onChange={(e) => setPerksText(e.target.value)}
              />
            </div>
          </div>
        </Card>
      )}

      {tab === "billing" && permissions.canManageCompanySettings && (
        <Card padding="lg">
          <div className={s.cardTitleGroup}>
            <h2 className={`${s.cardTitle} text-style-heading-4`}>
              Billing entity & GST
            </h2>
            <p className={`${s.cardDesc} text-style-caption`}>
              Used for monthly consolidated SuperHire tax invoices.
            </p>
          </div>
          <div className={s.grid} style={{ marginTop: "var(--space-4)" }}>
            <Input
              id="emp-bill-entity"
              label="Legal entity name"
              value={legalEntityName}
              onChange={(e) => setLegalEntityName(e.target.value)}
            />
            <Input
              id="emp-bill-gstin"
              label="GSTIN"
              mono
              value={gstin}
              onChange={(e) => setGstin(e.target.value.toUpperCase())}
            />
            <Input
              id="emp-bill-email"
              label="Accounts payable email"
              value={billingEmail}
              onChange={(e) => setBillingEmail(e.target.value)}
            />
            <div className={s.full}>
              <Textarea
                id="emp-bill-addr"
                label="Registered billing address"
                rows={2}
                value={billingAddress}
                onChange={(e) => setBillingAddress(e.target.value)}
              />
            </div>
          </div>
        </Card>
      )}

      {tab === "notifications" && (
        <Card padding="lg">
          <div className={s.cardTitleGroup}>
            <h2 className={`${s.cardTitle} text-style-heading-4`}>
              Hiring manager & alerts
            </h2>
            <p className={`${s.cardDesc} text-style-caption`}>
              Configure who receives SuperHire-vetted candidate and invoice alerts.
            </p>
          </div>
          <div className={s.grid} style={{ marginTop: "var(--space-4)" }}>
            <Input
              id="emp-team-name"
              label="Primary contact name"
              value={contactName}
              onChange={(e) => setContactName(e.target.value)}
            />
            <Input
              id="emp-team-role"
              label="Title"
              value={contactRole}
              onChange={(e) => setContactRole(e.target.value)}
            />
          </div>
          <div className={s.switchList} style={{ marginTop: "var(--space-5)" }}>
            <div className={s.switchRow}>
              <div className={s.switchInfo}>
                <span className={`${s.switchLabel} text-style-body-2`}>
                  New SuperHire-vetted candidates
                </span>
                <span className={`${s.switchDesc} text-style-caption`}>
                  Notify when a candidate clears SuperHire vetting and enters your review queue.
                </span>
              </div>
              <Switch
                checked={notifyNewVetted}
                onCheckedChange={(checked) => setNotifyNewVetted(checked)}
                aria-label="New SuperHire-vetted candidates"
              />
            </div>
            <div className={s.switchRow}>
              <div className={s.switchInfo}>
                <span className={`${s.switchLabel} text-style-body-2`}>
                  30-day retention reminders
                </span>
                <span className={`${s.switchDesc} text-style-caption`}>
                  Notify when a closure hire approaches the 30-day retention milestone.
                </span>
              </div>
              <Switch
                checked={notifyRetentionDue}
                onCheckedChange={(checked) => setNotifyRetentionDue(checked)}
                aria-label="30-day retention reminders"
              />
            </div>
            <div className={s.switchRow}>
              <div className={s.switchInfo}>
                <span className={`${s.switchLabel} text-style-body-2`}>
                  Monthly GST invoice issued
                </span>
                <span className={`${s.switchDesc} text-style-caption`}>
                  Send consolidated tax invoice PDF to {billingEmail}.
                </span>
              </div>
              <Switch
                checked={notifyInvoiceIssued}
                onCheckedChange={(checked) => setNotifyInvoiceIssued(checked)}
                aria-label="Monthly GST invoice issued"
              />
            </div>
          </div>
        </Card>
      )}

      <div className={s.footer}>
        <Button type="submit" variant="primary" size="md">
          Save changes
        </Button>
      </div>
      </div>
    </form>
  );
}

export default EmployerSettings;
