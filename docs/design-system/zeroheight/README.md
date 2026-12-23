# Bolt Design System — Zeroheight Sync Guide & Page Map

This folder prepares the **entire Bolt Design System** for **Zeroheight GitHub Code Repo Sync** on the Free plan (`https://ashik.zeroheight.com/styleguide/s/146530`).

---

## Step 1: Push Design System Docs to GitHub

Stage and commit only the design system documentation and tokens (if not already committed):

```bash
git add DESIGN.md docs/DESIGN_SYSTEM_FOUNDATIONS.md docs/design-system/ src/tokens/
git commit -m "docs: add complete Bolt Design System docs and Zeroheight sync package"
git push origin main
```

---

## Step 2: Connect GitHub in Zeroheight

1. Open **Code repos** in Zeroheight: `https://ashik.zeroheight.com/resources/code`
2. Click **Connect your repos** → select **GitHub** → authorize `digitaleye-ux/superhire-portal` (branch `main`).
3. To import all **1,035 design tokens** natively:
   - Go to **Tokens** in Zeroheight → **Import** → select `docs/design-system/zeroheight/tokens.json` (W3C DTCG format: `162` primitives, `230` global semantics, `643` component semantics).

---

## Step 3: Link Pages 1:1 in Zeroheight

On each page in Zeroheight, click **`/`** → **Markdown** → select the linked file from `digitaleye-ux/superhire-portal`.

### Welcome
| Zeroheight Page | Markdown File in Repo |
| :--- | :--- |
| **Principles** | `docs/design-system/zeroheight/principles.md` |
| **Getting started** | `docs/design-system/zeroheight/getting-started.md` |

### Foundations
| Zeroheight Page | Markdown File in Repo |
| :--- | :--- |
| **Color** | `docs/design-system/zeroheight/color.md` *(keep your existing Neutral swatches above the Markdown block)* |
| **Typography** | `docs/design-system/typography.md` |
| **Spacing** | `docs/design-system/zeroheight/spacing-and-layout.md` |
| **Tokens** | `docs/design-system/tokens-global.md` + `docs/design-system/tokens-components.md` *(plus native Tokens block from `tokens.json`)* |
| **Foundations Manifest (optional)** | `docs/DESIGN_SYSTEM_FOUNDATIONS.md` |
| **Component Inventory (optional)** | `docs/design-system/component-inventory-and-prioritization.md` |

### Components (Flat A–Z — 44 Pages)

| # | Zeroheight Page Name | Markdown File in Repo |
| :--- | :--- | :--- |
| 1 | `ActionMenu` | `docs/design-system/components/ActionMenu.md` |
| 2 | `Alert` | `docs/design-system/components/Alert.md` |
| 3 | `Avatar` | `docs/design-system/components/Avatar.md` |
| 4 | `Badge` | `docs/design-system/components/Badge.md` |
| 5 | `BarChart` | `docs/design-system/components/BarChart.md` |
| 6 | `Breadcrumb` | `docs/design-system/components/Breadcrumb.md` |
| 7 | `Button` | `docs/design-system/components/Button.md` |
| 8 | `Card` | `docs/design-system/components/Card.md` |
| 9 | `Checkbox` | `docs/design-system/components/Checkbox.md` |
| 10 | `ConfirmDialog` | `docs/design-system/components/ConfirmDialog.md` |
| 11 | `Divider` | `docs/design-system/components/Divider.md` |
| 12 | `DonutChart` | `docs/design-system/components/DonutChart.md` |
| 13 | `Drawer` | `docs/design-system/components/Drawer.md` |
| 14 | `Dropdown` | `docs/design-system/components/Dropdown.md` |
| 15 | `EmptyState` | `docs/design-system/components/EmptyState.md` |
| 16 | `FileUpload` | `docs/design-system/components/FileUpload.md` |
| 17 | `Icon` | `docs/design-system/components/Icon.md` |
| 18 | `IconButton` | `docs/design-system/components/IconButton.md` |
| 19 | `Input` | `docs/design-system/components/Input.md` |
| 20 | `KpiCard` | `docs/design-system/components/KpiCard.md` |
| 21 | `LinkButton` | `docs/design-system/components/LinkButton.md` |
| 22 | `Milestone` | `docs/design-system/components/Milestone.md` |
| 23 | `Modal` | `docs/design-system/components/Modal.md` |
| 24 | `NavItem` | `docs/design-system/components/NavItem.md` |
| 25 | `PageHeader` | `docs/design-system/components/PageHeader.md` |
| 26 | `Pagination` | `docs/design-system/components/Pagination.md` |
| 27 | `PillNav` | `docs/design-system/components/PillNav.md` |
| 28 | `PipelineFunnel` | `docs/design-system/components/PipelineFunnel.md` |
| 29 | `Popover` | `docs/design-system/components/Popover.md` |
| 30 | `ProgressBar` | `docs/design-system/components/ProgressBar.md` |
| 31 | `Radio` | `docs/design-system/components/Radio.md` |
| 32 | `RollingNumber` | `docs/design-system/components/RollingNumber.md` |
| 33 | `SearchInput` | `docs/design-system/components/SearchInput.md` |
| 34 | `SegmentedControl` | `docs/design-system/components/SegmentedControl.md` |
| 35 | `SideNavbar` | `docs/design-system/components/SideNavbar.md` |
| 36 | `Skeleton` | `docs/design-system/components/Skeleton.md` |
| 37 | `Spinner` | `docs/design-system/components/Spinner.md` |
| 38 | `Switch` | `docs/design-system/components/Switch.md` |
| 39 | `Tab` | `docs/design-system/components/Tab.md` |
| 40 | `Table` | `docs/design-system/components/Table.md` |
| 41 | `Tag` | `docs/design-system/components/Tag.md` |
| 42 | `Textarea` | `docs/design-system/components/Textarea.md` |
| 43 | `Toast` | `docs/design-system/components/Toast.md` |
| 44 | `Tooltip` | `docs/design-system/components/Tooltip.md` |

---

## Step 4: Quick Cleanup on the 2 Existing Draft Pages

Since we started authoring `Principles` and `Getting started` directly in the browser before switching to GitHub Markdown sync:
1. On **Principles** and **Getting started**, press `Cmd+A` → `Delete` inside the editor body.
2. Insert a **Markdown** block linked to `principles.md` and `getting-started.md` respectively.
3. On **Cover page**, remove the default Zeroheight onboarding checklist items below the saved hero subtitle.
