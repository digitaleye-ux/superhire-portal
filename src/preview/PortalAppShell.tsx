import { useEffect } from "react";
import {
  approveSuperHireVetting,
  resetDemoMarketplace,
  type PortalMode,
} from "@/store";
import { EmployerShellPreview } from "./EmployerShellPreview";
import { InternalShellPreview } from "./InternalShellPreview";
import { RecruiterShellPreview } from "./RecruiterShellPreview";

function resolvePortalMode(): PortalMode {
  if (typeof window !== "undefined") {
    const path = window.location.pathname.toLowerCase();
    if (path.startsWith("/internal")) return "internal";
    if (path.startsWith("/employer")) return "employer";
    if (path.startsWith("/recruiter")) return "recruiter";
    const p = new URLSearchParams(window.location.search).get("portal");
    if (p === "internal" || p === "employer" || p === "recruiter") return p;
  }
  return "recruiter";
}

export function PortalAppShell() {
  const portal = resolvePortalMode();

  useEffect(() => {
    if (typeof window !== "undefined" && import.meta.env.DEV) {
      const win = window as Window & {
        __superhireApproveVetting?: (candidateId?: number) => number;
        __superhireResetDemo?: () => void;
      };
      win.__superhireApproveVetting = approveSuperHireVetting;
      win.__superhireResetDemo = resetDemoMarketplace;
    }
  }, []);

  if (portal === "internal") return <InternalShellPreview />;
  return portal === "employer" ? (
    <EmployerShellPreview />
  ) : (
    <RecruiterShellPreview />
  );
}

export default PortalAppShell;
