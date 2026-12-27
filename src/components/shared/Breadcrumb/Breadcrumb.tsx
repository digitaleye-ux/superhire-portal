import { forwardRef } from "react";
import { ChevronRightIcon } from "@/components/shared/Icon";
import type { BreadcrumbItem, BreadcrumbProps } from "./Breadcrumb.types";
import styles from "./Breadcrumb.module.css";

type RenderedEntry = BreadcrumbItem | { id: string; isEllipsis: true };

function collapseItems(items: BreadcrumbItem[], maxItems?: number): RenderedEntry[] {
  if (!maxItems || maxItems < 3 || items.length <= maxItems) {
    return items;
  }
  const head = items.slice(0, 1);
  const tailCount = maxItems - 2;
  const tail = items.slice(items.length - tailCount);
  return [...head, { id: "__ellipsis__", isEllipsis: true }, ...tail];
}

export const Breadcrumb = forwardRef<HTMLElement, BreadcrumbProps>(function Breadcrumb(
  {
    items,
    separator,
    maxItems,
    ariaLabel = "Breadcrumb",
    className,
    ...rest
  },
  ref
) {
  const rendered = collapseItems(items, maxItems);
  const sepNode = separator ?? <ChevronRightIcon size="xs" />;

  return (
    <nav
      ref={ref}
      aria-label={ariaLabel}
      className={className}
      {...rest}
    >
      <ol className={styles.list}>
        {rendered.map((entry, idx) => {
          const isLast = idx === rendered.length - 1;
          return (
            <li key={entry.id} className={styles.item}>
              {"isEllipsis" in entry ? (
                <span className={`${styles.ellipsis} text-style-label-3`} aria-hidden="true">
                  …
                </span>
              ) : isLast ? (
                <span
                  aria-current="page"
                  className={`${styles.current} text-style-label-3`}
                >
                  {entry.icon}
                  {entry.label}
                </span>
              ) : entry.disabled ? (
                <span
                  aria-disabled="true"
                  className={`${styles.disabled} text-style-label-3`}
                >
                  {entry.icon}
                  {entry.label}
                </span>
              ) : entry.href ? (
                <a
                  href={entry.href}
                  onClick={entry.onClick}
                  className={`${styles.link} text-style-label-3`}
                >
                  {entry.icon}
                  {entry.label}
                </a>
              ) : (
                <button
                  type="button"
                  onClick={entry.onClick}
                  className={`${styles.link} text-style-label-3`}
                >
                  {entry.icon}
                  {entry.label}
                </button>
              )}
              {!isLast && (
                <span className={styles.separator} aria-hidden="true">
                  {sepNode}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
});

export default Breadcrumb;
