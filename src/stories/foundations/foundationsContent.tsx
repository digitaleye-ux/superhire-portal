import type { StoryObj } from "@storybook/react-vite";
import {
  Icon,
  AlertCircleIcon,
  AlertTriangleIcon,
  ArrowLeftIcon,
  ArrowLeftRightIcon,
  ArrowRightIcon,
  ArrowUpRightIcon,
  BanIcon,
  BookmarkXIcon,
  BriefcaseBusinessIcon,
  CheckCircle2Icon,
  CheckIcon,
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ChevronUpIcon,
  CircleCheckBigIcon,
  CopyIcon,
  DownloadIcon,
  EditIcon,
  ExternalLinkIcon,
  EyeIcon,
  FileIcon,
  FileTextIcon,
  FolderGit2Icon,
  GraduationCapIcon,
  HandCoinsIcon,
  IndianRupeeIcon,
  InfoIcon,
  Link2Icon,
  LinkIcon,
  LinkedinIcon,
  LogOutIcon,
  MailIcon,
  MapPinIcon,
  MoreVerticalIcon,
  PauseIcon,
  PlayIcon,
  PlusIcon,
  ReceiptTextIcon,
  RotateCcwIcon,
  SearchIcon,
  ShieldCheckIcon,
  SparklesIcon,
  SquarePenIcon,
  UploadIcon,
  UserIcon,
  UsersIcon,
  UsersRoundIcon,
  XCircleIcon,
} from "@/components/shared/Icon";
import type { IconBaseProps } from "@/components/shared/Icon";
import type { ComponentType } from "react";


import tokensManifest from "@/docs/tokensManifest.json";

type Token = { name: string; value: string; tier: string; group: string; resolved: string };
const ALL_TOKENS = (tokensManifest as { tokens: Token[] }).tokens;

const byName = (name: string): Token | undefined => ALL_TOKENS.find((t) => t.name === name);
const inGroup = (group: string): Token[] => ALL_TOKENS.filter((t) => t.group === group);

// The six core primitive ramps, sourced from the manifest by group.
// `label` is the conceptual role shown to designers; `group` is the manifest key.
const RAMPS: { label: string; prefix: string; group: string }[] = [
  { label: "Primary — Electric Violet", prefix: "brand", group: "Color: Brand (Electric Violet)" },
  { label: "Neutral", prefix: "neutral", group: "Color: Neutrals & Shades" },
  { label: "Success", prefix: "success", group: "Color: Success" },
  { label: "Warning", prefix: "warning", group: "Color: Warning" },
  { label: "Error", prefix: "danger", group: "Color: Danger" },
  { label: "Info", prefix: "info", group: "Color: Info" },
];

// Primitive ramp steps for a given family (excludes base white/black and alphas).
function rampTokens(prefix: string, group: string): Token[] {
  return inGroup(group).filter((t) => new RegExp(`^--primitive-color-${prefix}-\\d+$`).test(t.name));
}

const BASE_TOKENS = ["--primitive-color-white", "--primitive-color-black"]
  .map(byName)
  .filter(Boolean) as Token[];
const ALPHA_TOKENS = inGroup("Color: Alpha Channels");

const SEMANTIC_GROUPS: { title: string; group: string }[] = [
  { title: "Surfaces (--color-bg-*)", group: "Backgrounds & Surfaces" },
  { title: "Foreground (--color-fg-*)", group: "Foregrounds (Text & Icons)" },
  { title: "Borders (--color-border-*)", group: "Borders & Dividers" },
  { title: "Actions (--color-action-*)", group: "Interactive Actions" },
];

/** A single color chip: swatch over a checkerboard, with label and token + value. */
function Swatch({ token, label }: { token: Token; label?: string }) {
  const value = token.resolved || token.value;
  return (
    <div
      style={{
        border: "var(--border-width-thin) solid var(--color-border-default)",
        borderRadius: "var(--radius-md)",
        overflow: "hidden",
        background: "var(--color-bg-surface)",
      }}
    >
      <div
        style={{
          height: "var(--space-12)",
          backgroundImage:
            "linear-gradient(45deg, var(--color-bg-muted) 25%, transparent 25%), linear-gradient(-45deg, var(--color-bg-muted) 25%, transparent 25%), linear-gradient(45deg, transparent 75%, var(--color-bg-muted) 75%), linear-gradient(-45deg, transparent 75%, var(--color-bg-muted) 75%)",
          backgroundSize: "12px 12px",
          backgroundPosition: "0 0, 0 6px, 6px -6px, -6px 0",
        }}
      >
        <div style={{ height: "100%", backgroundColor: `var(${token.name})` }} />
      </div>
      <div style={{ padding: "var(--space-2) var(--space-3)" }}>
        {label && (
          <div className="text-style-label-3" style={{ color: "var(--color-fg-primary)" }}>
            {label}
          </div>
        )}
        <div className="text-style-mono" style={{ color: "var(--color-fg-tertiary)", wordBreak: "break-all" }}>
          {token.name}
        </div>
        {value && (
          <div className="text-style-mono" style={{ color: "var(--color-fg-tertiary)" }}>
            {value}
          </div>
        )}
      </div>
    </div>
  );
}

function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <h3 className="text-style-heading-4" style={{ color: "var(--color-fg-primary)", margin: "var(--space-6) 0 var(--space-2)" }}>
      {children}
    </h3>
  );
}

const rampGrid: React.CSSProperties = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fill, minmax(150px, 1fr))",
  gap: "var(--space-3)",
};

export const ColorPalette: StoryObj = {
  name: "Color Palette",
  render: () => (
    <div>
      <h2 className="text-style-heading-2" style={{ color: "var(--color-fg-primary)", marginBottom: "var(--space-1)" }}>
        Color Ramps
      </h2>
      <p className="text-style-body-2" style={{ color: "var(--color-fg-secondary)", marginTop: 0 }}>
        Six core ramps (50 lightest → 900 darkest). These are private primitives — reference them through the semantic
        tokens below, never with <code>--primitive-*</code> directly.
      </p>

      {RAMPS.map((ramp) => (
        <div key={ramp.prefix}>
          <SectionTitle>
            {ramp.label} <span style={{ color: "var(--color-fg-tertiary)" }}>({ramp.prefix})</span>
          </SectionTitle>
          <div style={rampGrid}>
            {rampTokens(ramp.prefix, ramp.group).map((t) => (
              <Swatch key={t.name} token={t} label={t.name.split("-").pop()} />
            ))}
          </div>
        </div>
      ))}

      <SectionTitle>Base &amp; Alpha Scrims</SectionTitle>
      <div style={rampGrid}>
        {BASE_TOKENS.map((t) => (
          <Swatch key={t.name} token={t} label={t.name.includes("white") ? "White" : "Black"} />
        ))}
        {ALPHA_TOKENS.map((t) => (
          <Swatch key={t.name} token={t} />
        ))}
      </div>

      <h2 className="text-style-heading-2" style={{ color: "var(--color-fg-primary)", margin: "var(--space-10) 0 var(--space-1)" }}>
        Semantic Tokens
      </h2>
      <p className="text-style-body-2" style={{ color: "var(--color-fg-secondary)", marginTop: 0 }}>
        Use these in component and feature CSS. Each resolves to a primitive from the ramps above.
      </p>

      {SEMANTIC_GROUPS.map((group) => (
        <div key={group.title}>
          <SectionTitle>{group.title}</SectionTitle>
          <div style={rampGrid}>
            {inGroup(group.group).map((t) => (
              <Swatch key={t.name} token={t} />
            ))}
          </div>
        </div>
      ))}
    </div>
  ),
};

const TYPE_STYLES = [
  "text-style-display",
  "text-style-heading-1",
  "text-style-heading-2",
  "text-style-heading-3",
  "text-style-heading-4",
  "text-style-body-1",
  "text-style-body-2",
  "text-style-label-1",
  "text-style-label-2",
  "text-style-label-3",
  "text-style-caption",
  "text-style-overline",
  "text-style-mono",
];

export const Typography: StoryObj = {
  render: () => (
    <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-3)" }}>
      {TYPE_STYLES.map((cls) => (
        <div
          key={cls}
          style={{
            display: "flex",
            alignItems: "baseline",
            gap: "var(--space-6)",
            paddingBottom: "var(--space-2)",
            borderBottom: "var(--border-width-thin) solid var(--color-border-subtle)",
          }}
        >
          <code className="text-style-mono" style={{ minWidth: "200px", color: "var(--color-fg-tertiary)" }}>
            .{cls}
          </code>
          <span className={cls} style={{ color: "var(--color-fg-primary)" }}>
            SuperHire Portal — 1,24,500
          </span>
        </div>
      ))}
    </div>
  ),
};

const SPACES = ["--space-1", "--space-2", "--space-3", "--space-4", "--space-5", "--space-6", "--space-8", "--space-10", "--space-12", "--space-16"];

export const Spacing: StoryObj = {
  render: () => (
    <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-3)" }}>
      {SPACES.map((tok) => (
        <div key={tok} style={{ display: "flex", alignItems: "center", gap: "var(--space-4)" }}>
          <code className="text-style-mono" style={{ minWidth: "100px", color: "var(--color-fg-tertiary)" }}>
            {tok}
          </code>
          <div
            style={{
              width: `var(${tok})`,
              height: "var(--space-4)",
              background: "var(--color-bg-brand)",
              borderRadius: "var(--radius-xs)",
            }}
          />
        </div>
      ))}
    </div>
  ),
};

// Semantic corner-radius tokens (--radius-*) with their resolved primitive values.
const RADII: { token: string; value: string }[] = [
  { token: "--radius-none", value: "0px" },
  { token: "--radius-xs", value: "2px" },
  { token: "--radius-sm", value: "4px" },
  { token: "--radius-md", value: "8px" },
  { token: "--radius-lg", value: "12px" },
  { token: "--radius-xl", value: "16px" },
  { token: "--radius-full", value: "9999px" },
];

export const Radius: StoryObj = {
  name: "Border Radius",
  render: () => (
    <div>
      <h2 className="text-style-heading-2" style={{ color: "var(--color-fg-primary)", marginBottom: "var(--space-1)" }}>
        Border Radius
      </h2>
      <p className="text-style-body-2" style={{ color: "var(--color-fg-secondary)", marginTop: 0 }}>
        Seven corner-radius tokens. Component tokens (e.g. <code>--button-radius</code>, <code>--input-radius</code>)
        alias these. Use <code>--radius-full</code> for pills and circular controls.
      </p>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))",
          gap: "var(--space-4)",
          marginTop: "var(--space-4)",
        }}
      >
        {RADII.map(({ token, value }) => (
          <div key={token} style={{ display: "flex", flexDirection: "column", gap: "var(--space-2)" }}>
            <div
              style={{
                height: "var(--space-16)",
                background: "var(--color-bg-brand-subtle)",
                border: "var(--border-width-thin) solid var(--color-border-brand)",
                borderRadius: `var(${token})`,
              }}
            />
            <div>
              <div className="text-style-mono" style={{ color: "var(--color-fg-primary)" }}>
                {token}
              </div>
              <div className="text-style-mono" style={{ color: "var(--color-fg-tertiary)" }}>
                {value}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  ),
};

// Layered elevation (shadow) tokens. Focus halos are listed separately.
const ELEVATIONS: { token: string; label: string }[] = [
  { token: "--shadow-xs", label: "Hairline / resting cards" },
  { token: "--shadow-sm", label: "Raised surface" },
  { token: "--shadow-md", label: "Menus, popovers, dropdowns" },
  { token: "--shadow-lg", label: "Modals, floating panels" },
  { token: "--shadow-drawer", label: "Side drawer (offset left)" },
];

const FOCUS_HALOS: { token: string; label: string }[] = [
  { token: "--shadow-focus-brand", label: "Brand focus ring" },
  { token: "--shadow-focus-danger", label: "Danger focus ring" },
];

export const Elevation: StoryObj = {
  name: "Elevation",
  render: () => (
    <div>
      <h2 className="text-style-heading-2" style={{ color: "var(--color-fg-primary)", marginBottom: "var(--space-1)" }}>
        Elevation
      </h2>
      <p className="text-style-body-2" style={{ color: "var(--color-fg-secondary)", marginTop: 0 }}>
        Layered shadow tokens, from a hairline resting state up to floating overlays. Pick elevation by stacking
        context, not by size alone.
      </p>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))",
          gap: "var(--space-8)",
          margin: "var(--space-8) 0 var(--space-10)",
        }}
      >
        {ELEVATIONS.map(({ token, label }) => (
          <div key={token} style={{ display: "flex", flexDirection: "column", gap: "var(--space-3)" }}>
            <div
              style={{
                height: "var(--space-20, 80px)",
                minHeight: "80px",
                background: "var(--color-bg-surface)",
                borderRadius: "var(--radius-md)",
                boxShadow: `var(${token})`,
              }}
            />
            <div>
              <div className="text-style-label-3" style={{ color: "var(--color-fg-primary)" }}>
                {label}
              </div>
              <div className="text-style-mono" style={{ color: "var(--color-fg-tertiary)" }}>
                {token}
              </div>
            </div>
          </div>
        ))}
      </div>

      <SectionTitle>Focus Halos</SectionTitle>
      <p className="text-style-body-2" style={{ color: "var(--color-fg-secondary)", marginTop: 0 }}>
        Not elevations. These <code>box-shadow</code> rings signal <code>:focus-visible</code> and validation state on
        interactive controls.
      </p>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))",
          gap: "var(--space-8)",
          marginTop: "var(--space-4)",
        }}
      >
        {FOCUS_HALOS.map(({ token, label }) => (
          <div key={token} style={{ display: "flex", flexDirection: "column", gap: "var(--space-3)" }}>
            <div
              style={{
                height: "var(--space-16)",
                minHeight: "56px",
                margin: "var(--space-1)",
                background: "var(--color-bg-surface)",
                border: "var(--border-width-thin) solid var(--color-border-default)",
                borderRadius: "var(--radius-md)",
                boxShadow: `var(${token})`,
              }}
            />
            <div>
              <div className="text-style-label-3" style={{ color: "var(--color-fg-primary)" }}>
                {label}
              </div>
              <div className="text-style-mono" style={{ color: "var(--color-fg-tertiary)" }}>
                {token}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  ),
};

// Icons currently used across the SuperHire app (named exports referenced in
// src/, intersected with the real Icon exports). Keep this list in sync with
// actual usage rather than the full registry.
const USED_ICONS: { label: string; Component: ComponentType<IconBaseProps> }[] = [
  { label: "AlertCircleIcon", Component: AlertCircleIcon },
  { label: "AlertTriangleIcon", Component: AlertTriangleIcon },
  { label: "ArrowLeftIcon", Component: ArrowLeftIcon },
  { label: "ArrowLeftRightIcon", Component: ArrowLeftRightIcon },
  { label: "ArrowRightIcon", Component: ArrowRightIcon },
  { label: "ArrowUpRightIcon", Component: ArrowUpRightIcon },
  { label: "BanIcon", Component: BanIcon },
  { label: "BookmarkXIcon", Component: BookmarkXIcon },
  { label: "BriefcaseBusinessIcon", Component: BriefcaseBusinessIcon },
  { label: "CheckCircle2Icon", Component: CheckCircle2Icon },
  { label: "CheckIcon", Component: CheckIcon },
  { label: "ChevronDownIcon", Component: ChevronDownIcon },
  { label: "ChevronLeftIcon", Component: ChevronLeftIcon },
  { label: "ChevronRightIcon", Component: ChevronRightIcon },
  { label: "ChevronUpIcon", Component: ChevronUpIcon },
  { label: "CircleCheckBigIcon", Component: CircleCheckBigIcon },
  { label: "CopyIcon", Component: CopyIcon },
  { label: "DownloadIcon", Component: DownloadIcon },
  { label: "EditIcon", Component: EditIcon },
  { label: "ExternalLinkIcon", Component: ExternalLinkIcon },
  { label: "EyeIcon", Component: EyeIcon },
  { label: "FileIcon", Component: FileIcon },
  { label: "FileTextIcon", Component: FileTextIcon },
  { label: "FolderGit2Icon", Component: FolderGit2Icon },
  { label: "GraduationCapIcon", Component: GraduationCapIcon },
  { label: "HandCoinsIcon", Component: HandCoinsIcon },
  { label: "IndianRupeeIcon", Component: IndianRupeeIcon },
  { label: "InfoIcon", Component: InfoIcon },
  { label: "Link2Icon", Component: Link2Icon },
  { label: "LinkIcon", Component: LinkIcon },
  { label: "LinkedinIcon", Component: LinkedinIcon },
  { label: "LogOutIcon", Component: LogOutIcon },
  { label: "MailIcon", Component: MailIcon },
  { label: "MapPinIcon", Component: MapPinIcon },
  { label: "MoreVerticalIcon", Component: MoreVerticalIcon },
  { label: "PauseIcon", Component: PauseIcon },
  { label: "PlayIcon", Component: PlayIcon },
  { label: "PlusIcon", Component: PlusIcon },
  { label: "ReceiptTextIcon", Component: ReceiptTextIcon },
  { label: "RotateCcwIcon", Component: RotateCcwIcon },
  { label: "SearchIcon", Component: SearchIcon },
  { label: "ShieldCheckIcon", Component: ShieldCheckIcon },
  { label: "SparklesIcon", Component: SparklesIcon },
  { label: "SquarePenIcon", Component: SquarePenIcon },
  { label: "UploadIcon", Component: UploadIcon },
  { label: "UserIcon", Component: UserIcon },
  { label: "UsersIcon", Component: UsersIcon },
  { label: "UsersRoundIcon", Component: UsersRoundIcon },
  { label: "XCircleIcon", Component: XCircleIcon },
];

// --icon-size-* tokens mapped to their resolved pixel values.
const ICON_SIZES: { token: "xs" | "sm" | "md" | "lg"; cssVar: string; px: string }[] = [
  { token: "xs", cssVar: "--icon-size-xs", px: "12px" },
  { token: "sm", cssVar: "--icon-size-sm", px: "16px" },
  { token: "md", cssVar: "--icon-size-md", px: "20px" },
  { token: "lg", cssVar: "--icon-size-lg", px: "24px" },
];

export const Icons: StoryObj = {
  name: "Icons",
  render: () => (
    <div>
      <h2 className="text-style-heading-2" style={{ color: "var(--color-fg-primary)", marginBottom: "var(--space-1)" }}>
        Icons
      </h2>
      <p className="text-style-body-2" style={{ color: "var(--color-fg-secondary)", marginTop: 0 }}>
        The shared <code>Icon</code> component. The gallery below shows the icons currently used in the SuperHire app,
        each rendered via its named export (e.g. <code>&lt;SearchIcon /&gt;</code>). Icons inherit color from{" "}
        <code>currentColor</code> and size from the four <code>--icon-size-*</code> tokens.
      </p>

      <SectionTitle>Sizes</SectionTitle>
      <p className="text-style-body-2" style={{ color: "var(--color-fg-secondary)", marginTop: 0 }}>
        Four size tokens. Pass the token (<code>size="sm"</code>) rather than a raw pixel number so icons stay aligned
        with text and controls.
      </p>
      <div style={{ display: "flex", gap: "var(--space-8)", alignItems: "flex-end", marginTop: "var(--space-4)", color: "var(--color-fg-primary)" }}>
        {ICON_SIZES.map(({ token, cssVar, px }) => (
          <div key={token} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "var(--space-3)" }}>
            <Icon name="search" size={token} />
            <div style={{ textAlign: "center" }}>
              <div className="text-style-label-3" style={{ color: "var(--color-fg-primary)" }}>
                {token}
              </div>
              <div className="text-style-mono" style={{ color: "var(--color-fg-tertiary)" }}>
                {cssVar}
              </div>
              <div className="text-style-mono" style={{ color: "var(--color-fg-tertiary)" }}>
                {px}
              </div>
            </div>
          </div>
        ))}
      </div>

      <SectionTitle>Registry</SectionTitle>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(120px, 1fr))",
          gap: "var(--space-3)",
          marginTop: "var(--space-2)",
          color: "var(--color-fg-primary)",
        }}
      >
        {USED_ICONS.map(({ label, Component }) => (
          <div
            key={label}
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: "var(--space-2)",
              padding: "var(--space-3)",
              border: "var(--border-width-thin) solid var(--color-border-subtle)",
              borderRadius: "var(--radius-md)",
            }}
          >
            <Component size="md" />
            <code className="text-style-mono" style={{ color: "var(--color-fg-tertiary)", textAlign: "center", wordBreak: "break-word" }}>
              {label}
            </code>
          </div>
        ))}
      </div>
    </div>
  ),
};

const MOTION_DURATIONS: { token: string; ms: number; use: string; bg: string; bd: string; fg: string }[] = [
  { token: "--motion-stagger", ms: 40, use: "List item stagger delay", bg: "#F5F3FF", bd: "#C4B5FD", fg: "#6D28D9" },
  { token: "--motion-press", ms: 80, use: "Button / icon press down", bg: "#F5F3FF", bd: "#C4B5FD", fg: "#6D28D9" },
  { token: "--motion-indicator-out", ms: 100, use: "Tab / pill indicator exit", bg: "#EFF6FF", bd: "#BFDBFE", fg: "#1D4ED8" },
  { token: "--motion-hover-in", ms: 120, use: "Hover state enter", bg: "#EFF6FF", bd: "#BFDBFE", fg: "#1D4ED8" },
  { token: "--motion-release", ms: 150, use: "Press release rebound", bg: "#EFF6FF", bd: "#BFDBFE", fg: "#1D4ED8" },
  { token: "--motion-overlay-exit", ms: 150, use: "Modal / tooltip exit", bg: "#EFF6FF", bd: "#BFDBFE", fg: "#1D4ED8" },
  { token: "--motion-swap", ms: 150, use: "Label / content crossfade", bg: "#EFF6FF", bd: "#BFDBFE", fg: "#1D4ED8" },
  { token: "--motion-list-exit", ms: 150, use: "List row exit", bg: "#EFF6FF", bd: "#BFDBFE", fg: "#1D4ED8" },
  { token: "--motion-indicator-in", ms: 150, use: "Active indicator enter", bg: "#EFF6FF", bd: "#BFDBFE", fg: "#1D4ED8" },
  { token: "--motion-hover-out", ms: 200, use: "Hover state settle", bg: "#ECFDF5", bd: "#A7F3D0", fg: "#047857" },
  { token: "--motion-list-collapse", ms: 200, use: "Collapsed row height", bg: "#ECFDF5", bd: "#A7F3D0", fg: "#047857" },
  { token: "--motion-overlay-enter", ms: 250, use: "Modal / popover enter", bg: "#ECFDF5", bd: "#A7F3D0", fg: "#047857" },
  { token: "--motion-sheet-exit", ms: 250, use: "Drawer / sheet close", bg: "#ECFDF5", bd: "#A7F3D0", fg: "#047857" },
  { token: "--motion-toast-exit", ms: 250, use: "Toast dismiss", bg: "#ECFDF5", bd: "#A7F3D0", fg: "#047857" },
  { token: "--motion-swap-icon", ms: 250, use: "Icon swap transition", bg: "#ECFDF5", bd: "#A7F3D0", fg: "#047857" },
  { token: "--motion-slide", ms: 250, use: "Segmented thumb slide", bg: "#ECFDF5", bd: "#A7F3D0", fg: "#047857" },
  { token: "--motion-collapse", ms: 250, use: "Accordion / panel expand", bg: "#ECFDF5", bd: "#A7F3D0", fg: "#047857" },
  { token: "--motion-list-enter", ms: 250, use: "New list row enter", bg: "#ECFDF5", bd: "#A7F3D0", fg: "#047857" },
  { token: "--motion-feedback-delay", ms: 300, use: "Spinner / loading delay", bg: "#FFFBEB", bd: "#FDE68A", fg: "#B45309" },
  { token: "--motion-toast-enter", ms: 350, use: "Toast slide-in", bg: "#FFFBEB", bd: "#FDE68A", fg: "#B45309" },
  { token: "--motion-sheet-enter", ms: 400, use: "Drawer / sheet open", bg: "#FFFBEB", bd: "#FDE68A", fg: "#B45309" },
  { token: "--motion-feedback-min", ms: 500, use: "Min loading display time", bg: "#FEF2F2", bd: "#FECACA", fg: "#B91C1C" },
  { token: "--motion-rolling-dur", ms: 560, use: "RollingNumber digit roll", bg: "#FEF2F2", bd: "#FECACA", fg: "#B91C1C" },
];

const MOTION_CURVES: { token: string; expr: string; desc: string; points: [number, number, number, number] }[] = [
  { token: "--motion-ease", expr: "cubic-bezier(0.22, 1, 0.36, 1)", desc: "Default enter & hover settle (also aliased by --motion-ease-exit).", points: [0.22, 1, 0.36, 1] },
  { token: "--motion-ease-swap", expr: "ease-in-out", desc: "Symmetric crossfade when swapping labels, badges, or icons.", points: [0.42, 0, 0.58, 1] },
  { token: "--motion-ease-pop", expr: "cubic-bezier(0.34, 1.36, 0.64, 1)", desc: "Subtle overshoot for celebratory confirmation and pop feedback.", points: [0.34, 1.36, 0.64, 1] },
  { token: "--motion-ease-drawer", expr: "cubic-bezier(0.32, 0.72, 0, 1)", desc: "Weighted deceleration tuned for side drawers and sheets.", points: [0.32, 0.72, 0, 1] },
];

const MOTION_TRANSFORMS: { token: string; value: string; use: string }[] = [
  { token: "--motion-press-scale", value: "0.97", use: "Active press scale on buttons and cards" },
  { token: "--motion-press-scale-icon", value: "0.95", use: "Active press scale on compact icon buttons" },
  { token: "--motion-scale-large", value: "0.96", use: "Enter/exit scale for large modals" },
  { token: "--motion-scale-medium", value: "0.97", use: "Enter/exit scale for popovers & menus" },
  { token: "--motion-scale-small", value: "0.98", use: "Enter/exit scale for compact tooltips" },
  { token: "--motion-distance-enter", value: "var(--primitive-space-1)", use: "Subtle 4px vertical lift on enter" },
  { token: "--motion-blur-swap", value: "var(--primitive-space-0-5)", use: "Soft 2px blur during label/content swaps" },
  { token: "--motion-rolling-distance", value: "0.72em", use: "Digit travel offset in RollingNumber" },
  { token: "--motion-rolling-blur", value: "0.015em", use: "Motion blur during RollingNumber spin" },
];

const REDUCED_MOTION_OVERRIDES: { token: string; normal: string; reduced: string }[] = [
  { token: "--motion-press-scale", normal: "0.97", reduced: "1 (no scale jump)" },
  { token: "--motion-press-scale-icon", normal: "0.95", reduced: "1 (no scale jump)" },
  { token: "--motion-distance-enter", normal: "var(--primitive-space-1)", reduced: "0px (fade only)" },
  { token: "--motion-blur-swap", normal: "var(--primitive-space-0-5)", reduced: "0px (instant crisp swap)" },
  { token: "--motion-rolling-distance", normal: "0.72em", reduced: "0px (no vertical slide)" },
  { token: "--motion-rolling-blur", normal: "0.015em", reduced: "0px (sharp digits)" },
  { token: "--motion-ease-pop", normal: "cubic-bezier(0.34, 1.36, 0.64, 1)", reduced: "var(--motion-ease) (no bounce)" },
];

export const Motion: StoryObj = {
  name: "Motion",
  render: () => (
    <div style={{ maxWidth: 980 }}>
      <h2 className="text-style-heading-2" style={{ color: "var(--color-fg-primary)", marginBottom: "var(--space-1)" }}>
        Motion
      </h2>
      <p className="text-style-body-2" style={{ color: "var(--color-fg-secondary)", marginTop: 0 }}>
        Consistent timing, easing, and physical cues defined in <code>src/tokens/global.css</code>. Matches the Figma{" "}
        <strong>Motion</strong> foundation page (33 tokens + <code>prefers-reduced-motion</code> override).
      </p>

      <SectionTitle>Duration Scale (0–600ms)</SectionTitle>
      <div
        style={{
          border: "var(--border-width-thin) solid var(--color-border-subtle)",
          borderRadius: "var(--radius-lg)",
          overflow: "hidden",
          marginTop: "var(--space-2)",
        }}
      >
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "210px 1fr 220px",
            gap: "var(--space-4)",
            padding: "var(--space-3) var(--space-4)",
            background: "var(--color-bg-subtle)",
            borderBottom: "var(--border-width-thin) solid var(--color-border-subtle)",
          }}
        >
          <span className="text-style-label-3" style={{ color: "var(--color-fg-tertiary)" }}>TOKEN</span>
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            {[0, 100, 200, 300, 400, 500, 600].map((tick) => (
              <span key={tick} className="text-style-mono" style={{ fontSize: 10, color: "var(--color-fg-tertiary)" }}>
                {tick}ms
              </span>
            ))}
          </div>
          <span className="text-style-label-3" style={{ color: "var(--color-fg-tertiary)" }}>TYPICAL USE</span>
        </div>
        {MOTION_DURATIONS.map(({ token, ms, use, bg, bd, fg }) => (
          <div
            key={token}
            style={{
              display: "grid",
              gridTemplateColumns: "210px 1fr 220px",
              gap: "var(--space-4)",
              alignItems: "center",
              padding: "var(--space-2) var(--space-4)",
              borderBottom: "var(--border-width-thin) solid var(--color-border-subtle)",
              background: "var(--color-bg-surface)",
            }}
          >
            <code className="text-style-mono" style={{ fontSize: 11, color: "var(--color-fg-primary)" }}>
              {token}
            </code>
            <div style={{ position: "relative", height: 22, display: "flex", alignItems: "center" }}>
              <div
                style={{
                  height: 20,
                  width: `${Math.max(9, (ms / 600) * 100)}%`,
                  background: bg,
                  border: `1px solid ${bd}`,
                  color: fg,
                  borderRadius: 5,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 10,
                  fontWeight: 600,
                }}
              >
                {ms}ms
              </div>
            </div>
            <span className="text-style-body-2" style={{ fontSize: 12, color: "var(--color-fg-secondary)" }}>
              {use}
            </span>
          </div>
        ))}
      </div>

      <SectionTitle>Easing Curves</SectionTitle>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(380px, 1fr))",
          gap: "var(--space-4)",
          marginTop: "var(--space-2)",
        }}
      >
        {MOTION_CURVES.map(({ token, expr, desc, points: [x1, y1, x2, y2] }) => {
          const pad = 16;
          const span = 68;
          const cx1 = pad + span * x1;
          const cy1 = Math.max(4, Math.min(96, pad + span * (1 - y1)));
          const cx2 = pad + span * x2;
          const cy2 = Math.max(4, Math.min(96, pad + span * (1 - y2)));
          return (
            <div
              key={token}
              style={{
                display: "flex",
                gap: "var(--space-4)",
                alignItems: "center",
                padding: "var(--space-4)",
                border: "var(--border-width-thin) solid var(--color-border-subtle)",
                borderRadius: "var(--radius-lg)",
                background: "var(--color-bg-subtle)",
              }}
            >
              <svg
                width={100}
                height={100}
                viewBox="0 0 100 100"
                aria-hidden="true"
                style={{
                  flexShrink: 0,
                  background: "var(--color-bg-surface)",
                  border: "var(--border-width-thin) solid var(--color-border-subtle)",
                  borderRadius: "var(--radius-md)",
                }}
              >
                <line x1={pad} y1={pad + span} x2={pad + span} y2={pad} stroke="#CBD5E1" strokeWidth="1" strokeDasharray="3 3" />
                <path
                  d={`M ${pad} ${pad + span} C ${cx1.toFixed(1)} ${cy1.toFixed(1)} ${cx2.toFixed(1)} ${cy2.toFixed(1)} ${pad + span} ${pad}`}
                  fill="none"
                  stroke="#6D28D9"
                  strokeWidth="2.5"
                />
              </svg>
              <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                <code className="text-style-mono" style={{ fontSize: 13, fontWeight: 600, color: "#6D28D9" }}>
                  {token}
                </code>
                <code className="text-style-mono" style={{ fontSize: 11, color: "var(--color-fg-primary)" }}>
                  {expr}
                </code>
                <span className="text-style-body-2" style={{ fontSize: 12, color: "var(--color-fg-secondary)" }}>
                  {desc}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      <SectionTitle>Scale, Distance &amp; Blur</SectionTitle>
      <div style={{ border: "var(--border-width-thin) solid var(--color-border-subtle)", borderRadius: "var(--radius-lg)", overflow: "hidden", marginTop: "var(--space-2)" }}>
        {MOTION_TRANSFORMS.map(({ token, value, use }) => (
          <div
            key={token}
            style={{
              display: "grid",
              gridTemplateColumns: "240px 220px 1fr",
              gap: "var(--space-4)",
              padding: "var(--space-2) var(--space-4)",
              borderBottom: "var(--border-width-thin) solid var(--color-border-subtle)",
              background: "var(--color-bg-surface)",
              fontSize: 12,
            }}
          >
            <code className="text-style-mono" style={{ color: "#6D28D9" }}>{token}</code>
            <code className="text-style-mono" style={{ color: "var(--color-fg-primary)" }}>{value}</code>
            <span style={{ color: "var(--color-fg-secondary)" }}>{use}</span>
          </div>
        ))}
      </div>

      <SectionTitle>Prefers Reduced Motion</SectionTitle>
      <div style={{ border: "var(--border-width-thin) solid var(--color-border-subtle)", borderRadius: "var(--radius-lg)", overflow: "hidden", marginTop: "var(--space-2)" }}>
        {REDUCED_MOTION_OVERRIDES.map(({ token, normal, reduced }) => (
          <div
            key={token}
            style={{
              display: "grid",
              gridTemplateColumns: "240px 260px 1fr",
              gap: "var(--space-4)",
              padding: "var(--space-2) var(--space-4)",
              borderBottom: "var(--border-width-thin) solid var(--color-border-subtle)",
              background: "var(--color-bg-surface)",
              fontSize: 12,
            }}
          >
            <code className="text-style-mono" style={{ color: "#6D28D9" }}>{token}</code>
            <code className="text-style-mono" style={{ color: "var(--color-fg-secondary)" }}>{normal}</code>
            <span style={{ color: "var(--color-fg-primary)", fontWeight: 500 }}>{reduced}</span>
          </div>
        ))}
      </div>
    </div>
  ),
};
