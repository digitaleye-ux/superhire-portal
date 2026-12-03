import { forwardRef } from "react";
import type { AvatarProps } from "./Avatar.types";
import s from "./Avatar.module.css";

function deriveInitials(name?: string): string {
  if (!name) return "";
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export const Avatar = forwardRef<HTMLSpanElement, AvatarProps>(
  function Avatar(
    {
      initials,
      name,
      size = "md",
      variant = "brand",
      tone = "subtle",
      shape = "circle",
      className,
      "aria-hidden": ariaHidden,
      ...rest
    },
    ref,
  ) {
    const label = initials?.trim() || deriveInitials(name);

    return (
      <span
        ref={ref}
        aria-hidden={ariaHidden ?? (rest["aria-label"] ? undefined : true)}
        className={[
          s.avatar,
          s[`size-${size}`],
          s[`variant-${variant}`],
          s[`tone-${tone}`],
          s[`shape-${shape}`],
          className,
        ]
          .filter(Boolean)
          .join(" ")}
        {...rest}
      >
        {label}
      </span>
    );
  },
);

export default Avatar;
