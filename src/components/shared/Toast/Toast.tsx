import type { CSSProperties } from "react";
import { Toaster as SonnerToaster, toast as sonnerToast } from "sonner";
import type { ExternalToast } from "sonner";
import {
  AlertCircleIcon,
  AlertTriangleIcon,
  CheckCircle2Icon,
  InfoIcon,
  XIcon,
} from "@/components/shared/Icon";
import type { AppToasterProps } from "./Toast.types";
import s from "./Toast.module.css";

export function ToastBorderTrace() {
  return (
    <svg className={s.borderTrace} aria-hidden="true">
      <rect className={s.borderTraceRect} pathLength={100} />
    </svg>
  );
}

export function ToastSpinner() {
  return (
    <svg
      className={s.spinnerSvg}
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden="true"
    >
      <circle
        className={s.spinnerTrack}
        cx="10"
        cy="10"
        r="7"
        stroke="currentColor"
        strokeWidth="2"
      />
      <circle
        className={s.spinnerArc}
        cx="10"
        cy="10"
        r="7"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

/**
 * Design-system Toast container wrapping Sonner with Bolt tokens,
 * semantic icon tiles, and unified surface/border/elevation styles.
 */
export function Toaster({
  position = "top-right",
  duration = 4000,
  gap = 8,
  expand = false,
  visibleToasts = 6,
  closeButton = true,
  icons,
  style,
  toastOptions,
  ...rest
}: AppToasterProps) {
  return (
    <SonnerToaster
      position={position}
      duration={duration}
      gap={gap}
      expand={expand}
      visibleToasts={visibleToasts}
      closeButton={closeButton}
      style={{
        "--width": "420px",
        ...style,
      } as CSSProperties}
      icons={{
        success: (
          <>
            <ToastBorderTrace />
            <CheckCircle2Icon size="md" />
          </>
        ),
        error: (
          <>
            <ToastBorderTrace />
            <AlertCircleIcon size="md" />
          </>
        ),
        warning: (
          <>
            <ToastBorderTrace />
            <AlertTriangleIcon size="md" />
          </>
        ),
        info: (
          <>
            <ToastBorderTrace />
            <InfoIcon size="md" />
          </>
        ),
        loading: <ToastSpinner />,
        close: <XIcon size="sm" />,
        ...icons,
      }}
      toastOptions={{
        ...toastOptions,
        unstyled: true,
        style: {
          "--toast-duration": `${duration}ms`,
          ...toastOptions?.style,
        } as CSSProperties,
        classNames: {
          toast: s.toast,
          title: s.title,
          description: `${s.description} text-style-body-2`,
          content: s.content,
          icon: s.icon,
          success: s.success,
          error: s.error,
          warning: s.warning,
          info: s.info,
          loading: s.loading,
          actionButton: s.actionButton,
          cancelButton: s.cancelButton,
          closeButton: s.closeButton,
          ...toastOptions?.classNames,
        },
      }}
      {...rest}
    />
  );
}

const withDurationStyle = (data?: ExternalToast): ExternalToast | undefined => {
  if (!data?.duration || typeof data.duration !== "number") return data;
  return {
    ...data,
    style: {
      "--toast-duration": `${data.duration}ms`,
      ...data.style,
    } as CSSProperties,
  };
};

type ToastFn = typeof sonnerToast;

export const toast: ToastFn = Object.assign(
  ((message, data) => {
    const nextData = withDurationStyle(data);
    return sonnerToast(message, {
      ...nextData,
      icon: (
        <>
          <ToastBorderTrace />
          {nextData?.icon}
        </>
      ),
    });
  }) as ToastFn,
  sonnerToast,
  {
    success: ((message, data) =>
      sonnerToast.success(message, withDurationStyle(data))) as ToastFn["success"],
    error: ((message, data) =>
      sonnerToast.error(message, withDurationStyle(data))) as ToastFn["error"],
    warning: ((message, data) =>
      sonnerToast.warning(message, withDurationStyle(data))) as ToastFn["warning"],
    info: ((message, data) =>
      sonnerToast.info(message, withDurationStyle(data))) as ToastFn["info"],
  },
);

export default Toaster;
