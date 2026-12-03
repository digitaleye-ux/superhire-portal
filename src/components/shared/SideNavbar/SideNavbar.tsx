import { useEffect, useRef, useState } from "react";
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
  user,
  className,
}: SideNavbarProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const userWrapRef = useRef<HTMLDivElement>(null);
  const userBtnRef = useRef<HTMLButtonElement>(null);
  const hasMenu = Boolean(user?.menuItems?.length || user?.email);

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

  const renderItem = (entry: NavEntry) => (
    <NavItem
      key={entry.id}
      label={entry.label}
      icon={entry.icon}
      href={entry.href}
      active={entry.id === activeId}
      onClick={() => onSelect?.(entry.id)}
    />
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

        {user && (
          <div className={styles.userWrap} ref={userWrapRef}>
            <button
              ref={userBtnRef}
              type="button"
              className={styles.userTile}
              onClick={() => {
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
