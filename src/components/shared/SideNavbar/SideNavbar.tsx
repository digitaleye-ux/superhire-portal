import { useEffect, useRef, useState } from "react";
import { BellIcon } from "@/components/shared/Icon";
import { Avatar } from "@/components/shared/Avatar";
import { LinkButton } from "@/components/shared/LinkButton";
import { NavItem } from "@/components/shared/NavItem";
import type { NavEntry, SideNavbarProps } from "./SideNavbar.types";
import styles from "./SideNavbar.module.css";

/**
 * Vertical side navigation rail — Figma node 361:24862.
 * 80px wide, full height, white with a right border. A top nav group and a
 * bottom footer group are pushed apart; an optional user avatar sits at the
 * very bottom. Data-driven so each portal can supply its own items.
 */
export function SideNavbar({
  logo,
  logoLabel = "Home",
  onLogoClick,
  items,
  footerItems = [],
  activeId,
  onSelect,
  updates,
  user,
  className,
}: SideNavbarProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [updatesOpen, setUpdatesOpen] = useState(false);
  const userWrapRef = useRef<HTMLDivElement>(null);
  const userBtnRef = useRef<HTMLButtonElement>(null);
  const updatesWrapRef = useRef<HTMLDivElement>(null);
  const hasMenu = Boolean(user?.menuItems?.length || user?.email);

  const unreadCount = updates
    ? updates.items.filter((u) => u.unread).length
    : 0;
  const visibleUpdates = updates ? updates.items : [];

  useEffect(() => {
    if (!menuOpen) return;
    const onDown = (e: PointerEvent) => {
      if (userWrapRef.current && !userWrapRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenuOpen(false);
        userBtnRef.current?.focus();
      }
    };
    document.addEventListener("pointerdown", onDown);
    window.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      window.removeEventListener("keydown", onKey);
    };
  }, [menuOpen]);

  useEffect(() => {
    if (!updatesOpen) return;
    const onDown = (e: PointerEvent) => {
      if (
        updatesWrapRef.current &&
        !updatesWrapRef.current.contains(e.target as Node)
      ) {
        setUpdatesOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setUpdatesOpen(false);
        const trigger = updatesWrapRef.current?.querySelector("button");
        trigger?.focus();
      }
    };
    document.addEventListener("pointerdown", onDown);
    window.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      window.removeEventListener("keydown", onKey);
    };
  }, [updatesOpen]);

  const renderItem = (entry: NavEntry) => (
    <div key={entry.id} className={styles.itemWrap}>
      <NavItem
        label={entry.label}
        icon={entry.icon}
        href={entry.href}
        active={entry.id === activeId}
        onClick={() => onSelect?.(entry.id)}
      />
    </div>
  );

  return (
    <nav
      className={[styles.navbar, className].filter(Boolean).join(" ")}
      aria-label="Primary"
    >
      <div className={styles.top}>
        <button
          type="button"
          className={styles.logoTile}
          onClick={onLogoClick}
          aria-label={logoLabel}
        >
          <img className={styles.logo} src={logo} alt="" aria-hidden="true" />
        </button>

        <div className={styles.group}>{items.map(renderItem)}</div>
      </div>

      <div className={styles.footer}>
        {footerItems.length > 0 && (
          <div className={styles.group}>{footerItems.map(renderItem)}</div>
        )}

        {updates && (
          <div className={styles.updatesWrap} ref={updatesWrapRef}>
            <NavItem
              label={updates.label || "Updates"}
              icon={BellIcon}
              open={updatesOpen}
              badge={unreadCount > 0}
              hasPopup="dialog"
              onClick={() => {
                setMenuOpen(false);
                setUpdatesOpen((prev) => !prev);
              }}
            />

            {updatesOpen && (
              <div
                className={[
                  styles.updatesPopover,
                  !user ? styles.updatesPopoverFlush : "",
                ]
                  .filter(Boolean)
                  .join(" ")}
                role="dialog"
                aria-label={updates.label || "Updates"}
              >
                <div className={styles.updatesHeader}>
                  <span className={`${styles.updatesTitle} text-style-body-1`}>
                    {updates.label || "Updates"}
                  </span>
                  {unreadCount > 0 && updates.onMarkAllRead && (
                    <LinkButton
                      variant="neutral"
                      size="sm"
                      underline="hover"
                      onClick={() => updates.onMarkAllRead?.()}
                    >
                      Mark all read
                    </LinkButton>
                  )}
                </div>

                <div className={styles.updatesList}>
                  {visibleUpdates.length === 0 ? (
                    <div className={styles.updatesEmpty}>
                      <span className="text-style-body-2">No updates yet</span>
                    </div>
                  ) : (
                    visibleUpdates.map((item) => {
                      const ItemIcon = item.icon;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          className={[
                            styles.updateRow,
                            item.unread ? styles.updateRowUnread : "",
                          ]
                            .filter(Boolean)
                            .join(" ")}
                          onClick={() => {
                            setUpdatesOpen(false);
                            item.onClick?.();
                          }}
                        >
                          {(item.avatarUrl || item.initials || ItemIcon) && (
                            item.initials && !item.avatarUrl ? (
                              <Avatar
                                initials={item.initials}
                                size="sm"
                                variant={item.avatarVariant ?? "brand"}
                              />
                            ) : (
                              <span
                                className={[
                                  styles.updateAnchor,
                                  item.avatarUrl
                                    ? styles.updateAnchorImage
                                    : item.iconTone === "success"
                                      ? styles.updateAnchorSuccess
                                      : "",
                                ]
                                  .filter(Boolean)
                                  .join(" ")}
                                aria-hidden="true"
                              >
                                {item.avatarUrl ? (
                                  <img src={item.avatarUrl} alt="" className={styles.updateAvatarImg} />
                                ) : ItemIcon ? (
                                  <ItemIcon size={15} />
                                ) : null}
                              </span>
                            )
                          )}
                          <span className={styles.updateBody}>
                            <span className={styles.updateTopRow}>
                              <span className={`${styles.updateTitle} text-style-label-2`}>
                                {item.title}
                              </span>
                              <span className={styles.updateTimeGroup}>
                                <span className={`${styles.updateTime} text-style-label-3`}>
                                  {item.time}
                                </span>
                                {item.unread && (
                                  <span className={styles.updateUnreadDot} aria-label="Unread" />
                                )}
                              </span>
                            </span>
                            {item.description && (
                              <span className={`${styles.updateDesc} text-style-label-3`}>
                                {item.description}
                              </span>
                            )}
                          </span>
                        </button>
                      );
                    })
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {user && (
          <div className={styles.userWrap} ref={userWrapRef}>
            <button
              ref={userBtnRef}
              type="button"
              className={styles.userTile}
              onClick={() => {
                setUpdatesOpen(false);
                if (hasMenu) setMenuOpen((prev) => !prev);
                user.onClick?.();
              }}
              aria-label={user.name}
              aria-expanded={hasMenu ? menuOpen : undefined}
              aria-haspopup={hasMenu ? "menu" : undefined}
            >
              <img
                className={styles.avatar}
                src={user.avatarUrl}
                alt={user.name}
              />
            </button>

            {hasMenu && menuOpen && (
              <div
                className={styles.userMenu}
                role="menu"
                aria-label={`${user.name} account menu`}
              >
                <div className={styles.userMenuHeader}>
                  <span className={`${styles.userMenuCaption} text-style-label-3`}>
                    Signed in as
                  </span>
                  <span className={`${styles.userMenuEmail} text-style-label-2`}>
                    {user.email || user.name}
                  </span>
                </div>

                {user.menuItems && user.menuItems.length > 0 && (
                  <div className={styles.userMenuList}>
                    {user.menuItems.map((item) => {
                      const ItemIcon = item.icon;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          role="menuitem"
                          className={[
                            styles.userMenuItem,
                            item.tone === "danger" ? styles.userMenuItemDanger : "",
                          ]
                            .filter(Boolean)
                            .join(" ")}
                          onClick={() => {
                            setMenuOpen(false);
                            item.onClick?.();
                          }}
                        >
                          {ItemIcon && (
                            <ItemIcon size={16} className={styles.userMenuIcon} />
                          )}
                          <span className="text-style-label-2">{item.label}</span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </nav>
  );
}

export default SideNavbar;
