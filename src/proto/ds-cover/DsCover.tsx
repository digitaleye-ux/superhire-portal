/* Dev-only Bolt Design System bento-grid cover harness.
 * Renders real Bolt components from src/components/shared/ inside a 1080×680
 * stage matching cover-reel/cover-reel.mp4 (scaled 3× to 3240×2040 for export).
 * Route: /?proto=ds-cover&bg=mesh-indigo
 *
 * When filmed by ds-cover/film.mjs, window.__dsState drives every frame
 * deterministically (zero CSS transition drift). When opened standalone in a
 * browser, it rests cleanly on the approved poster frame.
 */
import { useEffect, useState, type CSSProperties } from "react";
import s from "./DsCover.module.css";

import { Button } from "@/components/shared/Button";
import { Switch } from "@/components/shared/Switch";
import { Checkbox } from "@/components/shared/Checkbox";
import { Radio } from "@/components/shared/Radio";
import { SegmentedControl } from "@/components/shared/SegmentedControl";
import { Pagination } from "@/components/shared/Pagination";
import { Badge, PriorityBadge } from "@/components/shared/Badge";
import { Tag } from "@/components/shared/Tag";
import { Avatar } from "@/components/shared/Avatar";
import { Input } from "@/components/shared/Input";
import { SearchIcon } from "@/components/shared/Icon";
import { DonutChart } from "@/components/shared/DonutChart";
import { ProgressBar } from "@/components/shared/ProgressBar";

const VIOLET_RAMP = [
  { step: "50", color: "var(--primitive-color-brand-50)" },
  { step: "100", color: "var(--primitive-color-brand-100)" },
  { step: "200", color: "var(--primitive-color-brand-200)" },
  { step: "300", color: "var(--primitive-color-brand-300)" },
  { step: "400", color: "var(--primitive-color-brand-400)" },
  { step: "500", color: "var(--primitive-color-brand-500)" },
  { step: "600", color: "var(--color-bg-brand)" },
  { step: "700", color: "var(--color-action-primary-bg-hover)" },
  { step: "800", color: "var(--color-action-primary-bg-active)" },
  { step: "900", color: "var(--primitive-color-brand-900)" },
];

const SEMANTIC_PALETTES = [
  {
    label: "Success",
    swatches: [
      "var(--primitive-color-success-100)",
      "var(--primitive-color-success-300)",
      "var(--primitive-color-success-500)",
      "var(--primitive-color-success-700)",
    ],
  },
  {
    label: "Warning",
    swatches: [
      "var(--primitive-color-warning-100)",
      "var(--primitive-color-warning-300)",
      "var(--primitive-color-warning-500)",
      "var(--primitive-color-warning-700)",
    ],
  },
  {
    label: "Danger",
    swatches: [
      "var(--primitive-color-danger-100)",
      "var(--primitive-color-danger-300)",
      "var(--primitive-color-danger-500)",
      "var(--primitive-color-danger-700)",
    ],
  },
  {
    label: "Info",
    swatches: [
      "var(--primitive-color-info-100)",
      "var(--primitive-color-info-300)",
      "var(--primitive-color-info-500)",
      "var(--primitive-color-info-700)",
    ],
  },
  {
    label: "Neutral",
    swatches: [
      "var(--primitive-color-neutral-100)",
      "var(--primitive-color-neutral-300)",
      "var(--primitive-color-neutral-500)",
      "var(--primitive-color-neutral-700)",
    ],
  },
];

const TOKEN_BREAKDOWN = [
  {
    label: "Component",
    value: 643,
    detail: "Tier 3 semantics",
    color: "var(--color-bg-success)",
  },
  {
    label: "Global",
    value: 230,
    detail: "Tier 2 semantics",
    color: "var(--color-fg-success-accent)",
  },
  {
    label: "Primitive",
    value: 162,
    detail: "Tier 1 raw scale",
    color: "var(--color-border-success-subtle)",
  },
];

const TYPE_SCALE = [
  { role: "Display", size: "32/40", sample: "SuperHire", weight: 700, px: 19, upper: false },
  { role: "Title", size: "20/28", sample: "Role claimed", weight: 600, px: 15.5, upper: false },
  { role: "Body", size: "14/20", sample: "Profile vetted", weight: 400, px: 13, upper: false },
  { role: "Overline", size: "11/16", sample: "TOTAL EARNINGS", weight: 600, px: 10.5, upper: true },
  { role: "Caption", size: "12/16", sample: "₹32–48 L", weight: 500, px: 11.5, upper: false },
];

const BG_MAP: Record<string, string | undefined> = {
  "mesh-indigo": s.bgMeshIndigo,
  "mesh-ocean-violet": s.bgMeshOceanViolet,
  "mesh-sunset": s.bgMeshSunset,
  "mesh-dark": s.bgMeshDark,
  "mesh-grid": s.bgMeshGrid,
  "mesh-blue": s.bgMeshBlue,
  "mesh-meadow": s.bgMeshMeadow,
  "mesh-lagoon": s.bgMeshLagoon,
  "mesh-iris": s.bgMeshIris,
  "mesh-aurora": s.bgMeshAurora,
};

export interface DsCoverFrameState {
  /** Per-tile entrance progress 0..1 (length 6: A, B, C, D, E, F) */
  tiles?: number[];
  /** Whole-stage opacity (for clean loop reset fade) */
  stageOpacity?: number;
  /** Subtle Ken Burns camera scale */
  stageScale?: number;
  /** Counter roll progress 0..1 */
  countProgress?: number;
  /** Active swatch step ("50".."900") */
  activeSwatch?: string;
  /** Donut clockwise sweep 0..1 */
  donutSweep?: number;
  /** Progress bar fill 0..100 */
  progress?: number;
  /** Controls state */
  tab?: string;
  switchOn?: boolean;
  checked?: boolean;
  radioOn?: boolean;
  page?: number;
  /** Search input value */
  query?: string;
}

function useDsFrameState(): DsCoverFrameState | undefined {
  const [, force] = useState(0);
  useEffect(() => {
    (window as unknown as { __dsRender?: () => void }).__dsRender = () =>
      force((n) => n + 1);
    return () => {
      delete (window as unknown as { __dsRender?: () => void }).__dsRender;
    };
  }, []);
  return (window as unknown as { __dsState?: DsCoverFrameState }).__dsState;
}

function tileStyle(progress = 1): CSSProperties {
  const t = Math.min(1, Math.max(0, progress));
  const y = (1 - t) * 18;
  return {
    opacity: t,
    transform: t < 1 ? `translate3d(0, ${y.toFixed(2)}px, 0) scale(${(0.985 + 0.015 * t).toFixed(4)})` : undefined,
  };
}

export default function DsCover() {
  const params = new URLSearchParams(location.search);
  const bg = params.get("bg") ?? "mesh-blue";
  const bgClass = BG_MAP[bg] ?? s.bgMeshBlue;

  const frame = useDsFrameState();

  const [tab, setTab] = useState("components");
  const [strictAA, setStrictAA] = useState(true);
  const [checked, setChecked] = useState(true);
  const [radioOn, setRadioOn] = useState(true);
  const [activeSwatch, setActiveSwatch] = useState("600");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(2);

  // Use deterministic frame state when driven by film.mjs; otherwise interactive.
  const effTiles = frame?.tiles ?? [1, 1, 1, 1, 1, 1];
  const effStageOpacity = frame?.stageOpacity ?? 1;
  const effStageScale = frame?.stageScale ?? 1;
  const effSwatch = frame?.activeSwatch ?? activeSwatch;
  const effDonutSweep = frame?.donutSweep ?? 1;
  const effProgress = frame?.progress ?? 100;
  const effTab = frame?.tab ?? tab;
  const effSwitch = frame?.switchOn ?? strictAA;
  const effChecked = frame?.checked ?? checked;
  const effRadio = frame?.radioOn ?? radioOn;
  const effPage = frame?.page ?? page;
  const effQuery = frame?.query ?? query;

  const tokenCountDisplay = "1,035";
  const compCountDisplay = "44";
  const donutTotalDisplay = Math.round(1035 * effDonutSweep);

  return (
    <div className={`${s.ground} ${bgClass}`}>
      <main
        className={s.stage}
        id="ds-cover-stage"
        aria-label="Bolt Design System Cover"
        style={{
          opacity: effStageOpacity,
          transform: effStageScale !== 1 ? `scale(${effStageScale.toFixed(4)})` : undefined,
        }}
      >
        {/* A — Hero Identity */}
        <section className={`${s.tile} ${s.tileHero}`} style={tileStyle(effTiles[0])}>
          <div className={s.heroTop}>
            <Badge variant="neutral" size="sm">
              React + Tokens
            </Badge>
          </div>
          <div className={s.heroCopy}>
            <h1 className={s.heroTitle}>Bolt Design System</h1>
            <p className={s.heroSub}>Tokens, components &amp; rules powering SuperHire</p>
          </div>
          <div className={s.heroStats}>
            <div className={s.statPill}>
              <span className={s.statValue}>{tokenCountDisplay}</span>
              <span className={s.statLabel}>tokens</span>
            </div>
            <div className={s.statPill}>
              <span className={s.statValue}>{compCountDisplay}</span>
              <span className={s.statLabel}>components</span>
            </div>
            <div className={s.statPill}>
              <span className={s.statValue}>WCAG AA</span>
              <span className={s.statLabel}>contrast</span>
            </div>
          </div>
        </section>

        {/* B — Color Tokens */}
        <section className={`${s.tile} ${s.tileColor}`} style={tileStyle(effTiles[1])}>
          <div className={s.tileHeader}>
            <span className={s.tileLabel}>Color tokens</span>
          </div>
          <div className={s.swatchRow} role="list" aria-label="Electric Violet ramp">
            {VIOLET_RAMP.map((sw) => {
              const isSelected = sw.step === effSwatch;
              return (
                <button
                  key={sw.step}
                  type="button"
                  data-target={`swatch-${sw.step}`}
                  className={`${s.swatch} ${isSelected ? s.swatchActive : ""}`}
                  style={{ background: sw.color }}
                  onClick={() => setActiveSwatch(sw.step)}
                  aria-label={`Brand ${sw.step}`}
                >
                  <span
                    className={`${s.swatchStep} ${Number(sw.step) >= 500 ? s.swatchStepLight : ""}`}
                  >
                    {sw.step}
                  </span>
                </button>
              );
            })}
          </div>
          <div className={s.semanticPalettes}>
            {SEMANTIC_PALETTES.map((pal) => (
              <div key={pal.label} className={s.semanticPaletteGroup}>
                <div className={s.miniSwatchStrip}>
                  {pal.swatches.map((color, idx) => (
                    <span
                      key={idx}
                      className={s.miniSwatch}
                      style={{ background: color }}
                    />
                  ))}
                </div>
                <span className={s.semanticPaletteLabel}>{pal.label}</span>
              </div>
            ))}
          </div>
        </section>

        {/* C — Typography */}
        <section className={`${s.tile} ${s.tileType}`} style={tileStyle(effTiles[2])}>
          <div className={s.tileHeader}>
            <span className={s.tileLabel}>Typography</span>
          </div>
          <div className={s.specimenWrap}>
            <div className={s.specimenGlyph}>Aa</div>
            <div className={s.specimenMeta}>
              <span className={s.specimenName}>Inter Variable</span>
              <span className={s.specimenWeights}>400 · 500 · 600 · 700</span>
            </div>
          </div>
          <div className={s.typeScaleList}>
            {TYPE_SCALE.map((row) => (
              <div key={row.role} className={s.typeRow}>
                <div className={s.typeLeft}>
                  <span className={s.typeRole}>{row.role}</span>
                  <span className={s.typeMeta}>{row.size}</span>
                </div>
                <span
                  className={`${s.typeSample} ${row.upper ? s.typeSampleOverline : ""}`}
                  style={{ fontSize: `${row.px}px`, fontWeight: row.weight }}
                >
                  {row.sample}
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* D — Interactive Controls */}
        <section className={`${s.tile} ${s.tileControls}`} style={tileStyle(effTiles[3])}>
          <div className={s.tileHeader}>
            <span className={s.tileLabel}>Controls</span>
          </div>
          <div className={s.controlRow} data-target="ctrl-segmented">
            <SegmentedControl
              size="sm"
              fullWidth
              value={effTab}
              onChange={setTab}
              ariaLabel="Design system section"
              options={[
                { value: "tokens", label: "Tokens" },
                { value: "components", label: "Components" },
                { value: "docs", label: "Docs" },
              ]}
            />
          </div>
          <div className={s.controlActions}>
            <div className={s.buttonPair}>
              <Button variant="primary" size="sm">
                Publish
              </Button>
              <Button variant="secondary" size="sm">
                Preview
              </Button>
            </div>
            <div className={s.switchWrap}>
              <span data-target="ctrl-switch" className={s.inlineTarget}>
                <Switch
                  size="sm"
                  checked={effSwitch}
                  onCheckedChange={setStrictAA}
                  aria-label="Toggle switch"
                />
              </span>
              <span data-target="ctrl-checkbox" className={s.inlineTarget}>
                <Checkbox
                  label=""
                  checked={effChecked}
                  onChange={(e) => setChecked(e.target.checked)}
                  aria-label="Verified checkbox"
                />
              </span>
              <span data-target="ctrl-radio" className={s.inlineTarget}>
                <Radio
                  label=""
                  checked={effRadio}
                  onChange={() => setRadioOn((v) => !v)}
                  aria-label="Selected radio"
                />
              </span>
            </div>
          </div>
          <div className={s.paginationWrap} data-target="ctrl-pagination">
            <Pagination
              compact
              page={effPage}
              pageSize={20}
              totalItems={44}
              onPageChange={setPage}
            />
          </div>
        </section>

        {/* E — Data Viz & Progress */}
        <section className={`${s.tile} ${s.tileViz}`} style={tileStyle(effTiles[4])}>
          <div className={s.tileHeader}>
            <span className={s.tileLabel}>Token architecture</span>
          </div>
          <div className={s.donutWrap}>
            <DonutChart
              title="Token architecture breakdown"
              data={TOKEN_BREAKDOWN}
              size={172}
              thickness={20}
              totalOverline="Total tokens"
              formatValue={(n) => n.toLocaleString("en-US")}
              legend={false}
              sweep={effDonutSweep}
              totalValueOverride={donutTotalDisplay}
            />
          </div>
          <div className={s.tierLegend}>
            {TOKEN_BREAKDOWN.map((item) => (
              <div key={item.label} className={s.tierRow}>
                <span className={s.tierName}>
                  <span className={s.tierDot} style={{ background: item.color }} />
                  {item.label}
                </span>
                <span className={s.tierCount}>{item.value}</span>
              </div>
            ))}
          </div>
          <div className={s.progressWrap}>
            <ProgressBar
              size="sm"
              variant="success"
              value={effProgress}
              label="WCAG token audit"
              showValue
            />
          </div>
        </section>

        {/* F — Input, Badges & Tags */}
        <section className={`${s.tile} ${s.tileStatus}`} style={tileStyle(effTiles[5])}>
          <div className={s.tileHeader}>
            <span className={s.tileLabel}>Inputs, badges &amp; tags</span>
          </div>

          <Input
            size="sm"
            value={effQuery}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search components…"
            aria-label="Search components"
            leadingIcon={<SearchIcon size="xs" />}
          />

          <div className={s.badgeRow}>
            <PriorityBadge size="sm" tooltip="High-priority role" />
            <Badge variant="info" size="sm" count={1}>
              Interview
            </Badge>
            <Badge variant="warning" size="sm" count={1}>
              On hold
            </Badge>
          </div>

          <div className={s.tagAvatarRow}>
            <div className={s.tagRow}>
              <Tag variant="neutral" size="sm">
                React
              </Tag>
              <Tag variant="neutral" size="sm">
                TypeScript
              </Tag>
              <Tag variant="neutral" size="sm">
                Figma
              </Tag>
            </div>
            <div className={s.avatarStack} aria-label="Status avatars">
              <Avatar initials="ER" size="sm" variant="danger" tone="subtle" />
              <Avatar initials="IN" size="sm" variant="info" tone="subtle" />
              <Avatar initials="WN" size="sm" variant="warning" tone="subtle" />
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
