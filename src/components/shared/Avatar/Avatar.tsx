import { forwardRef } from "react";
import type { AvatarProps, AvatarVariant } from "./Avatar.types";
import s from "./Avatar.module.css";

const AVATAR_VARIANTS: AvatarVariant[] = [
  "brand",
  "info",
  "neutral",
  "success",
  "warning",
  "danger",
];

/** Deterministically maps a name or ID to one of the Avatar color variants. */
export function getAvatarVariant(seed: string): AvatarVariant {
  const normalized = seed.trim().toLowerCase();
  let hash = 0;
  for (let i = 0; i < normalized.length; i += 1) {
    hash = (hash * 31 + normalized.charCodeAt(i)) >>> 0;
  }
  return AVATAR_VARIANTS[hash % AVATAR_VARIANTS.length];
}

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
