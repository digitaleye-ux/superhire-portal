import { useState } from "react";
import { Badge } from "@/components/shared/Badge";
import { Button } from "@/components/shared/Button";
import { Card } from "@/components/shared/Card";
import { Dropdown } from "@/components/shared/Dropdown";
import { CheckCircle2Icon } from "@/components/shared/Icon";
import { Input } from "@/components/shared/Input";
import { SegmentedControl } from "@/components/shared/SegmentedControl";
import { Switch } from "@/components/shared/Switch";
import { Tab, TabList } from "@/components/shared/Tab";
import { Tag } from "@/components/shared/Tag";
import { toast } from "@/components/shared/Toast";
import type { RecruiterSettingsState } from "@/store";
import s from "./RecruiterSettings.module.css";

type SettingsTab = "payout" | "profile" | "notifications";

const RECRUITER_TYPE_OPTIONS = [
  { value: "Independent Recruiter", label: "Independent Recruiter" },
  { value: "Boutique Agency", label: "Boutique Agency" },
  { value: "Staffing Partner", label: "Staffing Partner" },
];

export interface RecruiterSettingsProps {
  initialSettings?: RecruiterSettingsState;
  onSaveSettings?: (updates: Partial<RecruiterSettingsState>) => void;
}

export function RecruiterSettings({
  initialSettings,
  onSaveSettings,
}: RecruiterSettingsProps = {}) {
  const [tab, setTab] = useState<SettingsTab>("payout");
  const [payoutMethod, setPayoutMethod] = useState<"bank" | "upi">(
    initialSettings?.payoutMethod ?? "bank"
  );

  const [fullName, setFullName] = useState(initialSettings?.fullName ?? "Aisha Khan");
  const [email] = useState(initialSettings?.email ?? "aisha.khan@superhire.ai");
  const [phone, setPhone] = useState(initialSettings?.phone ?? "+91 98450 61834");
  const [recruiterType, setRecruiterType] = useState(
    initialSettings?.recruiterType ?? "Independent Recruiter"
  );

  const [accountHolder, setAccountHolder] = useState(
    initialSettings?.accountHolder ?? "Aisha Khan"
  );
  const [accountNumber, setAccountNumber] = useState(
    initialSettings?.accountNumber ?? "50100482910432"
  );
  const [ifsc, setIfsc] = useState(initialSettings?.ifsc ?? "HDFC0001204");
  const [bankName, setBankName] = useState(initialSettings?.bankName ?? "HDFC Bank");
  const [upiId, setUpiId] = useState(initialSettings?.upiId ?? "aishakhan@okhdfcbank");

  const [pan, setPan] = useState(initialSettings?.pan ?? "ABCDE1234F");
  const [gstin, setGstin] = useState(initialSettings?.gstin ?? "");

  const [notifyShortlist, setNotifyShortlist] = useState(
    initialSettings?.notifyShortlist ?? true
  );
  const [notifyInterview, setNotifyInterview] = useState(
    initialSettings?.notifyInterview ?? true
  );
  const [notifyPayout, setNotifyPayout] = useState(
    initialSettings?.notifyPayout ?? true
  );
  const [notifyPriority, setNotifyPriority] = useState(
    initialSettings?.notifyPriority ?? false
  );

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveSettings?.({
      payoutMethod,
      fullName,
      phone,
      recruiterType,
      accountHolder,
      accountNumber,
      ifsc,
      bankName,
      upiId,
      pan,
      gstin,
      notifyShortlist,
      notifyInterview,
      notifyPayout,
      notifyPriority,
    });
    toast.success("Settings saved", {
      description:
        tab === "payout"
          ? "Payout and tax details updated for upcoming disbursements."
          : tab === "profile"
            ? "Recruiter profile details updated."
            : "Notification preferences updated.",
    });
  };

  return (
    <form className={s.page} onSubmit={handleSave}>
      <header className={s.header}>
        <div className={s.titleGroup}>
          <h1 className={`${s.title} text-style-heading-3`}>Settings</h1>
          <p className={`${s.subtitle} text-style-body-2`}>
            Manage your recruiter profile, payout bank & tax details, and alerts.
          </p>
        </div>
        <Badge variant="success" size="md">
          <CheckCircle2Icon size="xs" />
          KYC Verified
        </Badge>
      </header>

      <TabList className={s.tabs} ariaLabel="Settings sections">
        <Tab label="Payout & Tax" active={tab === "payout"} onClick={() => setTab("payout")} />
        <Tab label="Profile" active={tab === "profile"} onClick={() => setTab("profile")} />
        <Tab label="Notifications" active={tab === "notifications"} onClick={() => setTab("notifications")} />
      </TabList>

      {tab === "payout" && (
        <>
          <Card padding="lg">
            <Card.Header>
              <div className={s.cardTitleGroup}>
                <h2 className={`${s.cardTitle} text-style-heading-4`}>
                  Payout method
                </h2>
                <p className={`${s.cardDesc} text-style-caption`}>
                  Shortlist and closure commissions are disbursed to this account.
                </p>
              </div>
              <SegmentedControl
                size="sm"
                value={payoutMethod}
                onChange={(v) => setPayoutMethod(v as "bank" | "upi")}
                options={[
                  { value: "bank", label: "Bank Transfer" },
                  { value: "upi", label: "UPI" },
                ]}
              />
            </Card.Header>

            {payoutMethod === "bank" ? (
              <div className={s.grid}>
                <Input
                  id="set-holder"
                  size="md"
                  label="Account holder name"
                  value={accountHolder}
                  onChange={(e) => setAccountHolder(e.target.value)}
                />
                <Input
                  id="set-bank"
                  size="md"
                  label="Bank name"
                  value={bankName}
                  onChange={(e) => setBankName(e.target.value)}
                />
                <Input
                  id="set-acc"
                  size="md"
                  mono
                  label="Account number"
                  value={accountNumber}
                  onChange={(e) => setAccountNumber(e.target.value)}
                />
                <Input
                  id="set-ifsc"
                  size="md"
                  mono
                  label="IFSC code"
                  value={ifsc}
                  onChange={(e) => setIfsc(e.target.value.toUpperCase())}
                />
              </div>
            ) : (
              <div className={s.grid}>
                <div className={s.full}>
                  <Input
                    id="set-upi"
                    size="md"
                    label="Verified UPI ID"
                    value={upiId}
                    onChange={(e) => setUpiId(e.target.value)}
                    placeholder="name@bank"
                  />
                </div>
              </div>
            )}
          </Card>

          <Card padding="lg">
            <Card.Header>
              <div className={s.cardTitleGroup}>
                <h2 className={`${s.cardTitle} text-style-heading-4`}>
                  Tax & compliance
                </h2>
                <p className={`${s.cardDesc} text-style-caption`}>
                  Used for Form 16A and TDS calculation (10% under Section 194J).
                </p>
              </div>
              <Tag variant="neutral" size="md">
                10% TDS
              </Tag>
            </Card.Header>

            <div className={s.grid}>
              <Input
                id="set-pan"
                size="md"
                mono
                label="PAN number"
                value={pan}
                onChange={(e) => setPan(e.target.value.toUpperCase())}
                maxLength={10}
              />
              <Input
                id="set-gst"
                size="md"
                mono
                optional
                label="GSTIN"
                value={gstin}
                onChange={(e) => setGstin(e.target.value.toUpperCase())}
                placeholder="29ABCDE1234F1Z5"
                maxLength={15}
              />
            </div>
          </Card>
        </>
      )}

      {tab === "profile" && (
        <Card padding="lg">
          <div className={s.cardTitleGroup}>
            <h2 className={`${s.cardTitle} text-style-heading-4`}>
              Recruiter profile
            </h2>
            <p className={`${s.cardDesc} text-style-caption`}>
              Contact details used for employer escalations and payout updates.
            </p>
          </div>
          <div className={s.grid}>
            <Input
              id="set-name"
              size="md"
              label="Full name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
            />
            <Input
              id="set-email"
              size="md"
              label="Account email"
              value={email}
              disabled
            />
            <Input
              id="set-phone"
              size="md"
              mono
              label="Phone number"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
            <div className={s.field}>
              <span className={`${s.fieldLabel} text-style-label-2`}>
                Partner type
              </span>
              <Dropdown
                variant="form"
                size="md"
                fullWidth
                label="Partner type"
                options={RECRUITER_TYPE_OPTIONS}
                selected={[recruiterType]}
                multiple={false}
                singleShowsValue
                onChange={(vals) => {
                  if (vals[0]) setRecruiterType(vals[0]);
                }}
              />
            </div>
          </div>
        </Card>
      )}

      {tab === "notifications" && (
        <Card padding="lg">
          <div className={s.cardTitleGroup}>
            <h2 className={`${s.cardTitle} text-style-heading-4`}>
              Alert preferences
            </h2>
            <p className={`${s.cardDesc} text-style-caption`}>
              Choose which updates trigger email and in-app notifications.
            </p>
          </div>
          <div className={s.checkList}>
            <div className={s.checkRow}>
              <Switch
                label="Candidate shortlisted by employer"
                description="Notifies you immediately when a shortlist triggers a commission."
                checked={notifyShortlist}
                onCheckedChange={setNotifyShortlist}
              />
            </div>
            <div className={s.checkRow}>
              <Switch
                label="Interview & offer updates"
                description="Alerts when a candidate moves rounds, goes on hold, or receives an offer."
                checked={notifyInterview}
                onCheckedChange={setNotifyInterview}
              />
            </div>
            <div className={s.checkRow}>
              <Switch
                label="Payouts & disbursements"
                description="Confirmation when monthly or shortlist payouts settle to your account."
                checked={notifyPayout}
                onCheckedChange={setNotifyPayout}
              />
            </div>
            <div className={s.checkRow}>
              <Switch
                label="New Priority roles"
                description="Daily digest of urgent openings matching your claimed domains."
                checked={notifyPriority}
                onCheckedChange={setNotifyPriority}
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
    </form>
  );
}

export default RecruiterSettings;
