import { useState } from "react";
import { Info } from "lucide-react";
import { SegmentedControl } from "@/components/shared/SegmentedControl";
import { Tag } from "@/components/shared/Tag";
import type { TagVariant } from "@/components/shared/Tag";
import { Tooltip } from "@/components/shared/Tooltip";
import type { TooltipPlacement } from "@/components/shared/Tooltip";
import s from "./tooltip-showcase.module.css";

interface TagSample {
  id: string;
  label: string;
  variant: TagVariant;
  tintClass: string;
  tooltip: string;
}

const SAMPLES: TagSample[] = [
  {
    id: "priority",
    label: "Priority",
    variant: "brand",
    tintClass: s.tintedBrand,
    tooltip: "Employer is hiring urgently for this role.",
  },
  {
    id: "just-in",
    label: "Just In",
    variant: "info",
    tintClass: s.tintedInfo,
    tooltip: "Recently added role.",
  },
  {
    id: "paused",
    label: "Paused",
    variant: "warning",
    tintClass: s.tintedWarning,
    tooltip: "Hiring is temporarily on hold.",
  },
  {
    id: "closed",
    label: "Closed",
    variant: "danger",
    tintClass: s.tintedDanger,
    tooltip: "Not accepting new submissions.",
  },
];

function TintedTooltip({
  content,
  tintClass,
  placement,
  open,
  children,
}: {
  content: string;
  tintClass: string;
  placement: TooltipPlacement;
  open?: boolean;
  children: React.ReactNode;
}) {
  const [hovered, setHovered] = useState(false);
  const isOpen = open ?? hovered;

  return (
    <span
      className={s.anchor}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setHovered(true)}
      onBlur={() => setHovered(false)}
    >
      {children}
      <span
        role="tooltip"
        className={[
          s.tintedTip,
          "text-style-caption",
          tintClass,
          placement === "bottom" ? s.tintedBottom : s.tintedTop,
          isOpen ? s.tintedOpen : "",
        ].join(" ")}
      >
        {content}
      </span>
    </span>
  );
}

export default function TooltipShowcase() {
  const [placement, setPlacement] = useState<TooltipPlacement>("top");
  const [mode, setMode] = useState<"interactive" | "pinned">("interactive");

  const forcedOpen = mode === "pinned" ? true : undefined;

  return (
    <main className={s.page}>
      <header className={s.header}>
        <div className={s.titleGroup}>
          <h1 className={`${s.title} text-style-heading-3`}>Tooltip Versions</h1>
          <p className={`${s.subtitle} text-style-body-2`}>
            Comparing dark contrast, light elevated, and status-tinted tooltips with{" "}
            <code>text-style-caption</code>.
          </p>
        </div>

        <div className={s.controls}>
          <SegmentedControl
            size="sm"
            value={placement}
            onChange={(v) => setPlacement(v as TooltipPlacement)}
            options={[
              { value: "top", label: "Top" },
              { value: "bottom", label: "Bottom" },
            ]}
          />
          <SegmentedControl
            size="sm"
            value={mode}
            onChange={(v) => setMode(v as "interactive" | "pinned")}
            options={[
              { value: "interactive", label: "Hover" },
              { value: "pinned", label: "Show all" },
            ]}
          />
        </div>
      </header>

      <section className={s.grid}>
        {/* Version 1: Dark Contrast */}
        <article className={s.card}>
          <div className={s.cardHead}>
            <h2 className={`${s.cardTitle} text-style-heading-4`}>
              1. Dark Contrast (Default)
            </h2>
            <p className={`${s.cardDesc} text-style-caption`}>
              High contrast over busy cards. Token: <code>--semantics-text-primary</code>.
            </p>
          </div>
          <div className={s.demoList}>
            {SAMPLES.map((item) => (
              <div key={item.id} className={s.demoRow}>
                <span className={`${s.rowLabel} text-style-label-2`}>{item.label}</span>
                <Tooltip
                  content={item.tooltip}
                  placement={placement}
                  variant="dark"
                  open={forcedOpen}
                >
                  <Tag variant={item.variant} size="md">
                    <span className={s.tagContent}>
                      <span>{item.label}</span>
                      <Info size={12} strokeWidth={2} aria-hidden="true" />
                    </span>
                  </Tag>
                </Tooltip>
              </div>
            ))}
            <div className={s.demoRow}>
              <span className={`${s.rowLabel} text-style-label-2`}>Commission</span>
              <Tooltip
                content="Paid when candidate joins and completes 1 month."
                placement={placement}
                variant="dark"
                open={forcedOpen}
              >
                <span className={`${s.infoTrigger} text-style-label-2`} tabIndex={0}>
                  <span>per closure</span>
                  <Info size={13} strokeWidth={2} aria-hidden="true" />
                </span>
              </Tooltip>
            </div>
          </div>
        </article>

        {/* Version 2: Light Elevated */}
        <article className={s.card}>
          <div className={s.cardHead}>
            <h2 className={`${s.cardTitle} text-style-heading-4`}>
              2. Light Elevated
            </h2>
            <p className={`${s.cardDesc} text-style-caption`}>
              Softer surface matching dropdowns. Token: <code>--semantics-surface-primary</code>.
            </p>
          </div>
          <div className={s.demoList}>
            {SAMPLES.map((item) => (
              <div key={item.id} className={s.demoRow}>
                <span className={`${s.rowLabel} text-style-label-2`}>{item.label}</span>
                <Tooltip
                  content={item.tooltip}
                  placement={placement}
                  variant="light"
                  open={forcedOpen}
                >
                  <Tag variant={item.variant} size="md">
                    <span className={s.tagContent}>
                      <span>{item.label}</span>
                      <Info size={12} strokeWidth={2} aria-hidden="true" />
                    </span>
                  </Tag>
                </Tooltip>
              </div>
            ))}
            <div className={s.demoRow}>
              <span className={`${s.rowLabel} text-style-label-2`}>Commission</span>
              <Tooltip
                content="Paid when employer shortlists candidate."
                placement={placement}
                variant="light"
                open={forcedOpen}
              >
                <span className={`${s.infoTrigger} text-style-label-2`} tabIndex={0}>
                  <span>per shortlist</span>
                  <Info size={13} strokeWidth={2} aria-hidden="true" />
                </span>
              </Tooltip>
            </div>
          </div>
        </article>

        {/* Version 3: Status-Tinted */}
        <article className={s.card}>
          <div className={s.cardHead}>
            <h2 className={`${s.cardTitle} text-style-heading-4`}>
              3. Status-Tinted
            </h2>
            <p className={`${s.cardDesc} text-style-caption`}>
              Matches the tag’s semantic tint without a caret arrow.
            </p>
          </div>
          <div className={s.demoList}>
            {SAMPLES.map((item) => (
              <div key={item.id} className={s.demoRow}>
                <span className={`${s.rowLabel} text-style-label-2`}>{item.label}</span>
                <TintedTooltip
                  content={item.tooltip}
                  tintClass={item.tintClass}
                  placement={placement}
                  open={forcedOpen}
                >
                  <Tag variant={item.variant} size="md">
                    <span className={s.tagContent}>
                      <span>{item.label}</span>
                      <Info size={12} strokeWidth={2} aria-hidden="true" />
                    </span>
                  </Tag>
                </TintedTooltip>
              </div>
            ))}
            <div className={s.demoRow}>
              <span className={`${s.rowLabel} text-style-label-2`}>Commission</span>
              <TintedTooltip
                content="Paid when candidate joins and completes 1 month."
                tintClass={s.tintedBrand}
                placement={placement}
                open={forcedOpen}
              >
                <span className={`${s.infoTrigger} text-style-label-2`} tabIndex={0}>
                  <span>per closure</span>
                  <Info size={13} strokeWidth={2} aria-hidden="true" />
                </span>
              </TintedTooltip>
            </div>
          </div>
        </article>
      </section>
    </main>
  );
}
