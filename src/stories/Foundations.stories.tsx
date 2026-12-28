import type { Meta, StoryObj } from "@storybook/react-vite";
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

const meta: Meta = {
  title: "Foundations/Tokens",
  tags: ["!autodocs"],
  parameters: {
    layout: "padded",
  },
};

export default meta;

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
