import type { ComponentType, ReactNode } from "react";
import type { AvatarVariant } from "@/components/shared/Avatar";

export interface NavEntry {
  /** Unique key for the item. */
  id: string;
  /** Label shown under the icon. */
  label: string;
  /** Lucide icon component, icon name, ReactNode, or asset URL. */
  icon: string | ReactNode | ComponentType<any>;
  /** Optional href for the item. */
  href?: string;
}

export interface SideNavbarUserMenuItem {
  /** Unique key for the menu item. */
  id: string;
  /** Visible item label. */
  label: string;
  /** Optional leading icon component (rendered at 16px). */
  icon?: ComponentType<any>;
  /** Visual tone: "default" | "danger". */
  tone?: "default" | "danger";
  /** Click handler for the menu item. */
  onClick?: () => void;
}

export interface SideNavbarUser {
  /** Avatar image URL. */
  avatarUrl: string;
  /** Accessible name for the avatar (e.g. the user's name). */
  name: string;
  /** Optional email shown in the "Signed in as" header of the user menu. */
  email?: string;
  /** Optional menu items shown in a popover when the avatar is clicked. */
  menuItems?: SideNavbarUserMenuItem[];
  /** Optional click handler for the avatar tile. */
  onClick?: () => void;
}

export interface SideNavbarUpdateItem {
  /** Unique key for the update item. */
  id: string;
  /** Primary update summary. */
  title: string;
  /** Secondary context (e.g. role and company). */
  description?: string;
  /** Relative timestamp label (e.g. "12m ago"). */
  time: string;
  /** Whether this update is unread. */
  unread?: boolean;
  /** Optional leading icon component (rendered at 16px). */
  icon?: ComponentType<any>;
  /** Visual palette for the leading icon circle ("brand" | "success"). */
  iconTone?: "brand" | "success";
  /** Optional initials shown in a compact leading circle (e.g. "RM"). */
  initials?: string;
  /** Semantic color variant for the initials avatar. */
  avatarVariant?: AvatarVariant;
  /** Optional image/favicon URL shown as a compact leading anchor. */
  avatarUrl?: string;
  /** Click handler when the update row is selected. */
  onClick?: () => void;
}

export interface SideNavbarUpdates {
  /** Label shown on the rail tile (defaults to "Updates"). */
  label?: string;
  /** List of updates rendered inside the popover. */
  items: SideNavbarUpdateItem[];
  /** Called when the user clicks "Mark all read". */
  onMarkAllRead?: () => void;
}

export interface SideNavbarProps {
  /** Imported SVG asset URL for the brand logo. */
  logo: string;
  /** Accessible label for the logo (defaults to "Home"). */
  logoLabel?: string;
  /** Optional click handler for the logo tile. */
  onLogoClick?: () => void;
  /** Primary navigation items (top group). */
  items: NavEntry[];
  /** Secondary navigation items (bottom group, above the user avatar). */
  footerItems?: NavEntry[];
  /** The id of the currently active item. */
  activeId?: string;
  /** Called when a nav item is selected, with its id. */
  onSelect?: (id: string) => void;
  /** Optional updates popover configuration rendered above the user avatar. */
  updates?: SideNavbarUpdates;
  /** Optional user shown at the very bottom. */
  user?: SideNavbarUser;
  className?: string;
}
