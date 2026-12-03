import {
  AlertCircle,
  AlertTriangle,
  Bell,
  CheckCircle2,
  Info,
} from "lucide-react";
import { Button } from "@/components/shared/Button";
import { XIcon } from "@/components/shared/Icon";
import { IconButton } from "@/components/shared/IconButton";
import {
  ToastBorderTrace,
  ToastSpinner,
  Toaster,
  toast,
} from "@/components/shared/Toast/Toast";
import toastStyles from "@/components/shared/Toast/Toast.module.css";
import s from "./toast-showcase.module.css";

interface ToastSpec {
  id: string;
  label: string;
  variantClass?: string;
  icon: JSX.Element;
  title: string;
  description: string;
  hasAction?: boolean;
  hasCancel?: boolean;
  hasClose?: boolean;
  trigger: () => void;
}

const SPECS: ToastSpec[] = [
  {
    id: "default",
    label: "Default",
    icon: <Bell size={20} />,
    title: "Profile copied",
    description: "Candidate link copied to clipboard.",
    hasClose: true,
    trigger: () =>
      toast("Profile copied", {
        description: "Candidate link copied to clipboard.",
        icon: (
          <>
            <ToastBorderTrace />
            <Bell size={20} />
          </>
        ),
      }),
  },
  {
    id: "success",
    label: "Success",
    variantClass: toastStyles.success,
    icon: <CheckCircle2 size={20} />,
    title: "Earnings report downloaded",
    description: "14 commission records exported to CSV.",
    trigger: () =>
      toast.success("Earnings report downloaded", {
        description: "14 commission records exported to CSV.",
      }),
  },
  {
    id: "error",
    label: "Error",
    variantClass: toastStyles.error,
    icon: <AlertCircle size={20} />,
    title: "Failed to submit candidate",
    description: "Check must-have requirements and try again.",
    hasAction: true,
    trigger: () =>
      toast.error("Failed to submit candidate", {
        description: "Check must-have requirements and try again.",
        action: { label: "Retry", onClick: () => {} },
      }),
  },
  {
    id: "warning",
    label: "Warning",
    variantClass: toastStyles.warning,
    icon: <AlertTriangle size={20} />,
    title: "Candidate withdrawn",
    description: "Rohan Mehta's application was withdrawn.",
    hasCancel: true,
    trigger: () =>
      toast.warning("Candidate withdrawn", {
        description: "Rohan Mehta's application was withdrawn.",
        cancel: { label: "Undo", onClick: () => {} },
      }),
  },
  {
    id: "info",
    label: "Info",
    variantClass: toastStyles.info,
    icon: <Info size={20} />,
    title: "Role claimed",
    description: "Backend Engineer at Groww added to Claimed.",
    hasAction: true,
    trigger: () =>
      toast.info("Role claimed", {
        description: "Backend Engineer at Groww added to Claimed.",
        action: { label: "View", onClick: () => {} },
      }),
  },
  {
    id: "loading",
    label: "Loading",
    variantClass: toastStyles.loading,
    icon: <ToastSpinner />,
    title: "Parsing resume…",
    description: "Extracting experience, skills, and education.",
    trigger: () =>
      toast.loading("Parsing resume…", {
        description: "Extracting experience, skills, and education.",
      }),
  },
];

export default function ToastShowcase() {
  const triggerAll = () => {
    toast.dismiss();
    SPECS.forEach((spec) => spec.trigger());
  };

  return (
    <div className={s.page}>
      <Toaster visibleToasts={6} duration={5000} />

      <div className={s.wrap}>
        <header className={s.header}>
          <div>
            <h1 className={`${s.title} text-style-heading-3`}>Toast variants</h1>
            <p className={`${s.subtitle} text-style-body-2`}>
              All 6 semantic toast variants using Bolt design tokens.
            </p>
          </div>
          <div className={s.headerActions}>
            <Button variant="secondary" size="sm" onClick={() => toast.dismiss()}>
              Dismiss all
            </Button>
            <Button variant="primary" size="sm" onClick={triggerAll}>
              Trigger all live
            </Button>
          </div>
        </header>

        <div className={s.grid}>
          {SPECS.map((spec) => (
            <div key={spec.id} className={s.cell}>
              <div className={s.cellHead}>
                <span className={`${s.cellLabel} text-style-label-2`}>
                  {spec.label}
                </span>
                <Button variant="tertiary" size="xs" onClick={spec.trigger}>
                  Trigger live
                </Button>
              </div>

              <div
                className={[toastStyles.toast, spec.variantClass]
                  .filter(Boolean)
                  .join(" ")}
                role="status"
              >
                {spec.id !== "loading" && <ToastBorderTrace />}
                <span className={toastStyles.icon} aria-hidden="true">
                  {spec.icon}
                </span>
                <div className={toastStyles.content}>
                  <div className={toastStyles.title}>{spec.title}</div>
                  <div className={`${toastStyles.description} text-style-body-2`}>
                    {spec.description}
                  </div>
                </div>
                {spec.hasCancel && (
                  <button type="button" className={toastStyles.cancelButton}>
                    Undo
                  </button>
                )}
                {spec.hasAction && (
                  <button type="button" className={toastStyles.actionButton}>
                    {spec.id === "error" ? "Retry" : "View"}
                  </button>
                )}
                {!spec.hasAction && !spec.hasCancel && (
                  <IconButton
                    icon={<XIcon size="sm" />}
                    size="xs"
                    ariaLabel="Close"
                    className={toastStyles.closeButton}
                  />
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
