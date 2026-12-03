import { useEffect, useRef } from "react";
import type { PillNavProps } from "./PillNav.types";
import s from "./PillNav.module.css";

export function PillNav({
  items,
  activeId,
  onSelect,
  size = "sm",
  bordered = true,
  autoScrollActive = true,
  ariaLabel = "Section navigation",
  className,
}: PillNavProps) {
  const pillRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  useEffect(() => {
    if (!autoScrollActive) return;
    const activeBtn = pillRefs.current[activeId];
    if (activeBtn) {
      activeBtn.scrollIntoView({
        behavior: "smooth",
        block: "nearest",
        inline: "center",
      });
    }
  }, [activeId, autoScrollActive]);

  const enabledItems = items.filter((item) => !item.disabled);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>, id: string) => {
    const idx = enabledItems.findIndex((item) => item.id === id);
    if (idx === -1) return;

    let nextIdx: number | null = null;
    if (e.key === "ArrowRight") {
      nextIdx = (idx + 1) % enabledItems.length;
    } else if (e.key === "ArrowLeft") {
      nextIdx = (idx - 1 + enabledItems.length) % enabledItems.length;
    } else if (e.key === "Home") {
      nextIdx = 0;
    } else if (e.key === "End") {
      nextIdx = enabledItems.length - 1;
    }

    if (nextIdx !== null) {
      e.preventDefault();
      const target = enabledItems[nextIdx];
      pillRefs.current[target.id]?.focus();
      onSelect(target.id);
    }
  };

  return (
    <nav
      className={[
        s.nav,
        size === "md" ? s.md : s.sm,
        bordered ? s.bordered : "",
        className ?? "",
      ]
        .filter(Boolean)
        .join(" ")}
      aria-label={ariaLabel}
    >
      {items.map((item) => {
        const isActive = activeId === item.id;
        return (
          <button
            key={item.id}
            ref={(el) => {
              pillRefs.current[item.id] = el;
            }}
            type="button"
            disabled={item.disabled}
            className={[
              s.pill,
              "text-style-label-2",
              isActive ? s.pillActive : "",
            ]
              .filter(Boolean)
              .join(" ")}
            aria-current={isActive ? "location" : undefined}
            onClick={() => onSelect(item.id)}
            onKeyDown={(e) => handleKeyDown(e, item.id)}
          >
            {item.icon && (
              <span className={s.icon} aria-hidden="true">
                {item.icon}
              </span>
            )}
            <span>{item.label}</span>
            {item.badge !== undefined && (
              <span className={`${s.badge} text-style-label-3`}>
                {item.badge}
              </span>
            )}
          </button>
        );
      })}
    </nav>
  );
}

export default PillNav;
