import { cloneElement, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import type { CSSProperties, MouseEvent as ReactMouseEvent } from "react";
import { createPortal } from "react-dom";
import { useFocusTrap } from "../useFocusTrap";
import type { PopoverPlacement, PopoverProps } from "./Popover.types";
import styles from "./Popover.module.css";

const OFFSET = 8;

function computePosition(
  triggerRect: DOMRect,
  panelRect: DOMRect,
  placement: PopoverPlacement
): { top: number; left: number } {
  const isTop = placement.startsWith("top");
  const isEnd = placement.endsWith("end");

  let top = isTop ? triggerRect.top - panelRect.height - OFFSET : triggerRect.bottom + OFFSET;
  let left = isEnd ? triggerRect.right - panelRect.width : triggerRect.left;

  const vw = window.innerWidth;
  const vh = window.innerHeight;

  if (!isTop && top + panelRect.height > vh - OFFSET && triggerRect.top > panelRect.height + OFFSET) {
    top = triggerRect.top - panelRect.height - OFFSET;
  } else if (isTop && top < OFFSET && vh - triggerRect.bottom > panelRect.height + OFFSET) {
    top = triggerRect.bottom + OFFSET;
  }

  left = Math.max(OFFSET, Math.min(left, vw - panelRect.width - OFFSET));
  top = Math.max(OFFSET, Math.min(top, vh - panelRect.height - OFFSET));

  return { top, left };
}

export function Popover({
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  trigger,
  placement = "bottom-start",
  ariaLabel,
  closeOnEscape = true,
  closeOnOutsideClick = true,
  className,
  children,
}: PopoverProps) {
  const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen);
  const isOpen = controlledOpen ?? uncontrolledOpen;
  const popoverId = useId();
  const triggerWrapRef = useRef<HTMLSpanElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const [coords, setCoords] = useState<{ top: number; left: number }>({ top: 0, left: 0 });

  useFocusTrap(panelRef, isOpen);

  const setOpen = (next: boolean) => {
    if (controlledOpen === undefined) {
      setUncontrolledOpen(next);
    }
    onOpenChange?.(next);
  };

  useLayoutEffect(() => {
    if (!isOpen || !triggerWrapRef.current || !panelRef.current) return;
    const update = () => {
      if (!triggerWrapRef.current || !panelRef.current) return;
      setCoords(
        computePosition(
          triggerWrapRef.current.getBoundingClientRect(),
          panelRef.current.getBoundingClientRect(),
          placement
        )
      );
    };
    update();
    window.addEventListener("resize", update);
    window.addEventListener("scroll", update, true);
    return () => {
      window.removeEventListener("resize", update);
      window.removeEventListener("scroll", update, true);
    };
  }, [isOpen, placement]);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (closeOnEscape && event.key === "Escape") {
        event.stopPropagation();
        setOpen(false);
      }
    };

    const handlePointerDown = (event: MouseEvent) => {
      if (!closeOnOutsideClick) return;
      const target = event.target as Node;
      if (
        panelRef.current?.contains(target) ||
        triggerWrapRef.current?.contains(target)
      ) {
        return;
      }
      setOpen(false);
    };

    window.addEventListener("keydown", handleKeyDown);
    document.addEventListener("mousedown", handlePointerDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("mousedown", handlePointerDown);
    };
  }, [isOpen, closeOnEscape, closeOnOutsideClick]);

  const triggerProps = trigger.props as {
    onClick?: (event: ReactMouseEvent) => void;
    disabled?: boolean;
  };

  const enhancedTrigger = cloneElement(trigger, {
    "aria-haspopup": "dialog",
    "aria-expanded": isOpen,
    "aria-controls": isOpen ? popoverId : undefined,
    onClick: (event: ReactMouseEvent) => {
      triggerProps.onClick?.(event);
      if (!triggerProps.disabled) {
        setOpen(!isOpen);
      }
    },
  });

  const panelStyle: CSSProperties = {
    top: `${coords.top}px`,
    left: `${coords.left}px`,
  };

  const panel = isOpen ? (
    <div
      ref={panelRef}
      id={popoverId}
      role="dialog"
      aria-label={ariaLabel}
      tabIndex={-1}
      style={panelStyle}
      className={[styles.panel, className].filter(Boolean).join(" ")}
    >
      {children}
    </div>
  ) : null;

  return (
    <>
      <span ref={triggerWrapRef} className={styles.triggerWrap}>
        {enhancedTrigger}
      </span>
      {panel && typeof document !== "undefined" ? createPortal(panel, document.body) : panel}
    </>
  );
}

export default Popover;
