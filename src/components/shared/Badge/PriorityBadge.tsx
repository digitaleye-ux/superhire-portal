import type { ReactNode } from "react";
import { InfoIcon } from "@/components/shared/Icon";
import { Tooltip, type TooltipPlacement } from "@/components/shared/Tooltip";
import s from "./Badge.module.css";

export function SuperHireMark({ className }: { className?: string }) {
  return (
    <svg
      width="10"
      height="12"
      viewBox="0 0 32 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M14.7663 23.0647V3.69908C14.7663 3.2936 14.058 3.18994 13.8756 3.56873L3.36455 25.4034C3.22846 25.6861 3.55973 25.97 3.92544 25.8841L14.4365 23.415C14.6321 23.3691 14.7663 23.2265 14.7663 23.0647Z"
        fill="currentColor"
      />
      <path
        d="M16.9004 16.9353V36.3009C16.9004 36.7064 17.6087 36.8101 17.791 36.4313L28.3021 14.5965C28.4382 14.3139 28.1069 14.03 27.7412 14.1159L17.2301 16.585C17.0345 16.6309 16.9004 16.7735 16.9004 16.9353Z"
        fill="currentColor"
      />
    </svg>
  );
}

export interface PriorityBadgeProps {
  size?: "sm" | "md";
  trailing?: ReactNode;
  tooltip?: string;
  placement?: TooltipPlacement;
  className?: string;
}

export function PriorityBadge({
  size = "md",
  trailing,
  tooltip,
  placement = "top",
  className,
}: PriorityBadgeProps) {
  const pill = (
    <span
      className={[s.badge, s[size], s.priority, className]
        .filter(Boolean)
        .join(" ")}
    >
      <SuperHireMark className={s.priorityMark} />
      <span>Priority</span>
      {trailing ?? (tooltip ? <InfoIcon size="xs" /> : null)}
    </span>
  );

  if (!tooltip) return pill;
  return (
    <Tooltip content={tooltip} placement={placement}>
      {pill}
    </Tooltip>
  );
}
