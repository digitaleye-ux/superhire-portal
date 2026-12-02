import { useId, useState } from "react";
import type { TooltipProps } from "./Tooltip.types";
import s from "./Tooltip.module.css";

export function Tooltip({
  content,
  open: controlledOpen,
  placement = "top",
  variant = "dark",
  children,
  className = "",
  style,
}: TooltipProps) {
  const [uncontrolledOpen, setUncontrolledOpen] = useState(false);
  const tooltipId = useId();
  const isOpen = controlledOpen ?? uncontrolledOpen;

  const tooltipClasses = [
    s.tooltip,
    placement === "bottom" ? s.placementBottom : s.placementTop,
    variant === "light" ? s.variantLight : s.variantDark,
    isOpen ? s.open : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div
      className={`${s.wrapper} ${className}`}
      style={style}
      onMouseEnter={
        controlledOpen === undefined ? () => setUncontrolledOpen(true) : undefined
      }
      onMouseLeave={
        controlledOpen === undefined ? () => setUncontrolledOpen(false) : undefined
      }
      onFocus={
        controlledOpen === undefined ? () => setUncontrolledOpen(true) : undefined
      }
      onBlur={
        controlledOpen === undefined ? () => setUncontrolledOpen(false) : undefined
      }
      aria-describedby={isOpen ? tooltipId : undefined}
    >
      {children}
      <div id={tooltipId} role="tooltip" className={tooltipClasses}>
        {content}
        <span className={s.arrow} aria-hidden="true" />
      </div>
    </div>
  );
}

export default Tooltip;
