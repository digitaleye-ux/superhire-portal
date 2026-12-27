import type { Meta, StoryObj } from "@storybook/react-vite";

const meta: Meta = {
  title: "Foundations/Tokens",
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
