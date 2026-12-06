import { useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { Button } from "@/components/shared/Button";
import { Checkbox } from "@/components/shared/Checkbox";
import { SegmentedControl } from "@/components/shared/SegmentedControl";
import { Tab } from "@/components/shared/Tab";
import { Tag } from "@/components/shared/Tag";
import { toast } from "@/components/shared/Toast";
import s from "./RecruiterSettings.module.css";

type SettingsTab = "payout" | "profile" | "notifications";

export function RecruiterSettings() {
  const [tab, setTab] = useState<SettingsTab>("payout");
  const [payoutMethod, setPayoutMethod] = useState<"bank" | "upi">("bank");

  // Profile state
  const [fullName, setFullName] = useState("Aisha Khan");
  const [email] = useState("aisha.khan@superhire.ai");
  const [phone, setPhone] = useState("+91 98450 61834");
  const [recruiterType, setRecruiterType] = useState("Independent Recruiter");

  // Bank / UPI state
  const [accountHolder, setAccountHolder] = useState("Aisha Khan");
  const [accountNumber, setAccountNumber] = useState("50100482910432");
  const [ifsc, setIfsc] = useState("HDFC0001204");
  const [bankName, setBankName] = useState("HDFC Bank");
  const [upiId, setUpiId] = useState("aishakhan@okhdfcbank");

  // Tax state
  const [pan, setPan] = useState("ABCDE1234F");
  const [gstin, setGstin] = useState("");

  // Notification preferences
  const [notifyShortlist, setNotifyShortlist] = useState(true);
  const [notifyInterview, setNotifyInterview] = useState(true);
  const [notifyPayout, setNotifyPayout] = useState(true);
  const [notifyPriority, setNotifyPriority] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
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
        <Tag variant="success" size="md">
          <span style={{ display: "inline-flex", alignItems: "center", gap: "4px" }}>
            <CheckCircle2 size={12} aria-hidden="true" />
            KYC Verified
          </span>
        </Tag>
      </header>

      <div className={s.tabs} role="tablist" aria-label="Settings sections">
        <Tab label="Payout & Tax" active={tab === "payout"} onClick={() => setTab("payout")} />
        <Tab label="Profile" active={tab === "profile"} onClick={() => setTab("profile")} />
        <Tab label="Notifications" active={tab === "notifications"} onClick={() => setTab("notifications")} />
      </div>

      {tab === "payout" && (
        <>
          <section className={s.card}>
            <div className={s.cardHeader}>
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
            </div>

            {payoutMethod === "bank" ? (
              <div className={s.grid}>
                <div className={s.field}>
                  <label className={`${s.label} text-style-label-2`} htmlFor="set-holder">
                    Account holder name
                  </label>
                  <input
                    id="set-holder"
                    className={s.input}
                    value={accountHolder}
                    onChange={(e) => setAccountHolder(e.target.value)}
                  />
                </div>
                <div className={s.field}>
                  <label className={`${s.label} text-style-label-2`} htmlFor="set-bank">
                    Bank name
                  </label>
                  <input
                    id="set-bank"
                    className={s.input}
                    value={bankName}
                    onChange={(e) => setBankName(e.target.value)}
                  />
                </div>
                <div className={s.field}>
                  <label className={`${s.label} text-style-label-2`} htmlFor="set-acc">
                    Account number
                  </label>
                  <input
                    id="set-acc"
                    className={`${s.input} ${s.inputMono}`}
                    value={accountNumber}
                    onChange={(e) => setAccountNumber(e.target.value)}
                  />
                </div>
                <div className={s.field}>
                  <label className={`${s.label} text-style-label-2`} htmlFor="set-ifsc">
                    IFSC code
                  </label>
                  <input
                    id="set-ifsc"
                    className={`${s.input} ${s.inputMono}`}
                    value={ifsc}
                    onChange={(e) => setIfsc(e.target.value.toUpperCase())}
                  />
                </div>
              </div>
            ) : (
              <div className={s.grid}>
                <div className={`${s.field} ${s.full}`}>
                  <label className={`${s.label} text-style-label-2`} htmlFor="set-upi">
                    Verified UPI ID
                  </label>
                  <input
                    id="set-upi"
                    className={s.input}
                    value={upiId}
                    onChange={(e) => setUpiId(e.target.value)}
                    placeholder="name@bank"
                  />
                </div>
              </div>
            )}
          </section>

          <section className={s.card}>
            <div className={s.cardHeader}>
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
            </div>

            <div className={s.grid}>
              <div className={s.field}>
                <label className={`${s.label} text-style-label-2`} htmlFor="set-pan">
                  PAN number
                </label>
                <input
                  id="set-pan"
                  className={`${s.input} ${s.inputMono}`}
                  value={pan}
                  onChange={(e) => setPan(e.target.value.toUpperCase())}
                  maxLength={10}
                />
              </div>
              <div className={s.field}>
                <label className={`${s.label} text-style-label-2`} htmlFor="set-gst">
                  GSTIN (optional)
                </label>
                <input
                  id="set-gst"
                  className={`${s.input} ${s.inputMono}`}
                  value={gstin}
                  onChange={(e) => setGstin(e.target.value.toUpperCase())}
                  placeholder="29ABCDE1234F1Z5"
                  maxLength={15}
                />
              </div>
            </div>
          </section>
        </>
      )}

      {tab === "profile" && (
        <section className={s.card}>
          <div className={s.cardTitleGroup}>
            <h2 className={`${s.cardTitle} text-style-heading-4`}>
              Recruiter profile
            </h2>
            <p className={`${s.cardDesc} text-style-caption`}>
              Contact details used for employer escalations and payout updates.
            </p>
          </div>
          <div className={s.grid}>
            <div className={s.field}>
              <label className={`${s.label} text-style-label-2`} htmlFor="set-name">
                Full name
              </label>
              <input
                id="set-name"
                className={s.input}
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
              />
            </div>
            <div className={s.field}>
              <label className={`${s.label} text-style-label-2`} htmlFor="set-email">
                Account email
              </label>
              <input id="set-email" className={s.input} value={email} disabled />
            </div>
            <div className={s.field}>
              <label className={`${s.label} text-style-label-2`} htmlFor="set-phone">
                Phone number
              </label>
              <input
                id="set-phone"
                className={`${s.input} ${s.inputMono}`}
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>
            <div className={s.field}>
              <label className={`${s.label} text-style-label-2`} htmlFor="set-type">
                Partner type
              </label>
              <select
                id="set-type"
                className={s.select}
                value={recruiterType}
                onChange={(e) => setRecruiterType(e.target.value)}
              >
                <option value="Independent Recruiter">Independent Recruiter</option>
                <option value="Boutique Agency">Boutique Agency</option>
                <option value="Staffing Partner">Staffing Partner</option>
              </select>
            </div>
          </div>
        </section>
      )}

      {tab === "notifications" && (
        <section className={s.card}>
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
              <Checkbox
                label="Candidate shortlisted by employer"
                checked={notifyShortlist}
                onChange={(e) => setNotifyShortlist(e.target.checked)}
              />
              <p className={`${s.checkDesc} text-style-caption`}>
                Notifies you immediately when a shortlist triggers a commission.
              </p>
            </div>
            <div className={s.checkRow}>
              <Checkbox
                label="Interview & offer updates"
                checked={notifyInterview}
                onChange={(e) => setNotifyInterview(e.target.checked)}
              />
              <p className={`${s.checkDesc} text-style-caption`}>
                Alerts when a candidate moves rounds, goes on hold, or receives an offer.
              </p>
            </div>
            <div className={s.checkRow}>
              <Checkbox
                label="Payouts & disbursements"
                checked={notifyPayout}
                onChange={(e) => setNotifyPayout(e.target.checked)}
              />
              <p className={`${s.checkDesc} text-style-caption`}>
                Confirmation when monthly or shortlist payouts settle to your account.
              </p>
            </div>
            <div className={s.checkRow}>
              <Checkbox
                label="New Priority roles"
                checked={notifyPriority}
                onChange={(e) => setNotifyPriority(e.target.checked)}
              />
              <p className={`${s.checkDesc} text-style-caption`}>
                Daily digest of urgent openings matching your claimed domains.
              </p>
            </div>
          </div>
        </section>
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
