import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { Toaster } from "@/components/shared/Toast";
import "./index.css";
import PortalAppShell from "./preview/PortalAppShell";

const root = createRoot(document.getElementById("root")!);
const app = (
  <StrictMode>
    <PortalAppShell />
    <Toaster />
  </StrictMode>
);

// >>> PROTO switchers (dev-only; delete with src/proto/) >>>
const params = new URLSearchParams(location.search);
// Cover-reel isolated slide harness (filmed by cover-reel/reel.mjs).
const proto = params.get("proto");
if (import.meta.env.DEV && params.get("walkthrough")) {
  import("./proto/walkthrough").then(({ default: Walkthrough }) => root.render(<Walkthrough />));
} else if (import.meta.env.DEV && params.get("ereel")) {
  // Employer cover-reel slide harness (filmed by employer-cover-reel/reel.mjs).
  import("./proto/employer-cover-reel/EmployerReel").then(({ default: Reel }) => root.render(<Reel />));
} else if (import.meta.env.DEV && params.get("reel")) {
  import("./proto/cover-reel/ReelSlides").then(({ default: Reel }) => root.render(<Reel />));
} else if (import.meta.env.DEV && proto === "form") {
  import("./proto/submit-form").then(({ default: Proto }) => root.render(<Proto />));
} else if (
  import.meta.env.DEV &&
  (proto === "track" || proto === "candidate" || proto === "candidates")
) {
  import("./proto/candidate-cards").then(({ default: Proto }) => root.render(<Proto />));
} else if (import.meta.env.DEV && proto === "panel") {
  import("./proto/candidate-panel").then(({ default: Proto }) => root.render(<Proto />));
} else if (
  import.meta.env.DEV &&
  (proto === "add-role" || proto === "another-role" || proto === "role")
) {
  import("./proto/add-another-role").then(({ default: Proto }) => root.render(<Proto />));
} else if (import.meta.env.DEV && proto === "role-header") {
  import("./proto/add-role-header").then(({ default: Proto }) => root.render(<Proto />));
} else if (import.meta.env.DEV && proto === "progress-bar") {
  import("./proto/horizontal-progress").then(({ default: Proto }) => root.render(<Proto />));
} else if (
  import.meta.env.DEV &&
  (proto === "actions" || proto === "action" || proto === "action-required")
) {
  import("./proto/actions-required").then(({ default: Proto }) => root.render(<Proto />));
} else if (
  import.meta.env.DEV &&
  (proto === "cards" || proto === "card" || proto === "card-showcase")
) {
  import("./proto/card-showcase").then(({ default: Proto }) => root.render(<Proto />));
} else if (
  import.meta.env.DEV &&
  (proto === "milestone" || proto === "milestones")
) {
  import("./proto/milestone-showcase").then(({ default: Proto }) => root.render(<Proto />));
} else if (
  import.meta.env.DEV &&
  (proto === "toast" || proto === "toasts")
) {
  import("./proto/toast-showcase").then(({ default: Proto }) => root.render(<Proto />));
} else if (
  import.meta.env.DEV &&
  (proto === "tooltip" || proto === "tooltips")
) {
  import("./proto/tooltip-showcase").then(({ default: Proto }) => root.render(<Proto />));
} else if (
  import.meta.env.DEV &&
  (proto === "stage" || proto === "shortlist" || proto === "shortlist-decision")
) {
  import("./proto/shortlist-decision").then(({ default: Proto }) => root.render(<Proto />));
} else if (
  import.meta.env.DEV &&
  (proto === "plan" || proto === "employer-plan")
) {
  import("./proto/employer-plan").then(({ default: Proto }) => root.render(<Proto />));
} else if (import.meta.env.DEV && proto === "ds-cover") {
  import("./proto/ds-cover/DsCover").then(({ default: DsCover }) => root.render(<DsCover />));
} else {
  root.render(app);
}
// <<< PROTO switchers <<<
