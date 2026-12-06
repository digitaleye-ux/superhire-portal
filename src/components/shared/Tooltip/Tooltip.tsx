import { useId, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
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
  const [coords, setCoords] = useState<{ left: number; top: number; bottom: number } | null>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const tooltipId = useId();
  const isOpen = controlledOpen ?? uncontrolledOpen;

  useLayoutEffect(() => {
    if (!isOpen) {
      setCoords(null);
      return;
    }

    const updatePosition = () => {
      const el = wrapperRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      setCoords({
        left: rect.left + rect.width / 2,
        top: rect.top,
        bottom: rect.bottom,
      });
    };

    updatePosition();
    window.addEventListener("scroll", updatePosition, true);
    window.addEventListener("resize", updatePosition);
    return () => {
      window.removeEventListener("scroll", updatePosition, true);
      window.removeEventListener("resize", updatePosition);
    };
  }, [isOpen]);

  const tooltipClasses = [
    s.tooltip,
    "text-style-caption",
    placement === "bottom" ? s.placementBottom : s.placementTop,
    variant === "light" ? s.variantLight : s.variantDark,
    isOpen && coords ? s.open : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div
      ref={wrapperRef}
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
      {isOpen &&
        coords &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            id={tooltipId}
            role="tooltip"
            className={tooltipClasses}
            style={{
              left: coords.left,
              top: placement === "top" ? coords.top - 8 : coords.bottom + 8,
            }}
          >
            {content}
            <span className={s.arrow} aria-hidden="true" />
          </div>,
          document.body
        )}
    </div>
  );
}

export default Tooltip;
