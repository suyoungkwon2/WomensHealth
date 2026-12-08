"use client";

import type { CSSProperties } from "react";
import type { Category } from "./data/conditions";
import {
  CHART1,
  CHART2,
  LAYOUT,
  PILES,
  PITCH,
  SCROLL_AWAY,
  SMALL,
  UNIT_PER_BILLION,
  VIEW,
  formatMoney,
  type Block,
  type CoinSize,
} from "./data/coinLayout";
import { legendRow } from "./data/legend";
import styles from "./CoinChart.module.css";

/**
 * 1 = every condition as a gray coin stack (chart 1)
 * 2 = coins take their sex-dominance color (chart 1b)
 * 3 = the colored stacks drop into one female and one male pile (chart 2). This stage is scrubbed by
 *     scroll: the parent sets the CSS variable --p (0 → 1) and everything below is computed from it.
 */
export type CoinStage = 1 | 2 | 3;

const ARIA: Record<CoinStage, string> = {
  1: "Coin stacks showing 2019 NIH funding for 74 conditions, sorted from highest to lowest. One coin is 100 million US dollars. Cancer is highest at 6.5 billion dollars.",
  2: "The same coin stacks colored by how strongly each condition affects women or men: female-dominant, female-semidominant, male-dominant, male-semidominant, or gender-neutral.",
  3: "The colored stacks drop into two piles. The 26 conditions that mostly affect women total 10.8 billion dollars; the 16 that mostly affect men total 10.2 billion dollars. Semidominant conditions sit on top of dominant ones.",
};

const PALETTE: Record<Category, string> = {
  "gender-neutral": styles.cGray,
  "female-dominant": styles.cFemale,
  "female-semidominant": styles.cFemaleLight,
  "male-dominant": styles.cMale,
  "male-semidominant": styles.cMaleLight,
};

/**
 * One coin, drawn like the Figma "Coin" component: side wall, ridges on the rim, thin charcoal
 * outline, and a lighter top face. Origin = center of the top face; `t` = thickness.
 * Colors come from CSS variables set by the palette class on a parent (see the CSS module).
 */
function CoinShape({ size, t }: { size: CoinSize; t: number }) {
  const { rx, ry, step, ridge } = size;
  const wall = `M ${-rx} 0 V ${t} A ${rx} ${ry} 0 0 0 ${rx} ${t} V 0 A ${rx} ${ry} 0 0 1 ${-rx} 0 Z`;
  let ridges = "";
  if (t > 1) {
    const n = Math.floor((2 * rx - step) / step);
    for (let i = 0; i < n; i++) {
      const x = -rx + step * (i + 1);
      const top = ry * Math.sqrt(1 - (x / rx) ** 2) + 0.6; // start just under the front edge of the top face
      ridges += `M ${x} ${top.toFixed(2)} V ${(top + t - 1).toFixed(2)} `;
    }
  }
  return (
    <>
      <path className={styles.wall} d={wall} />
      {ridges && <path className={styles.ridges} d={ridges} strokeWidth={ridge} />}
      <ellipse className={styles.face} cx={0} cy={0} rx={rx} ry={ry} />
    </>
  );
}

const ID_COIN = "funding-coin";

/** Shared full-thickness coin; every full coin is a <use> of it. */
function Defs() {
  return (
    <defs>
      <g id={ID_COIN}>
        <CoinShape size={SMALL} t={PITCH} />
      </g>
    </defs>
  );
}

/** y of every coin's top face, bottom to top (negative = above the block's base). */
function topFaceYs(thicknesses: number[]): number[] {
  const ys: number[] = [];
  let h = 0;
  for (const t of thicknesses) {
    h += t;
    ys.push(-h);
  }
  return ys;
}

/** A column of coins for one block, bottom to top. Local origin = bottom-center of the block. */
function Coins({ block, className, ramp = false }: { block: Block; className: string; ramp?: boolean }) {
  const tops = topFaceYs(block.thicknesses);
  return (
    <>
      {block.thicknesses.map((t, k) => {
        const y = tops[k];
        // Gray coins (the layer that is visible while chart 1 builds up) fade in one by one, see CSS.
        const cls = ramp ? `${className} ${styles.coinItem}` : className;
        const idx = { ["--k" as string]: k } as CSSProperties;
        if (t >= PITCH) {
          return <use key={k} href={`#${ID_COIN}`} y={y} className={cls} style={idx} />;
        }
        // The last coin is thinner when funding isn't a whole number of $100M coins.
        // (the outer group carries the CSS transform used while building up, the inner one the position)
        return (
          <g key={k} className={cls} style={idx}>
            <g transform={`translate(0 ${y})`}>
              <CoinShape size={SMALL} t={t} />
            </g>
          </g>
        );
      })}
    </>
  );
}

function Swatch({ x, y, className }: { x: number; y: number; className: string }) {
  return <use href={`#${ID_COIN}`} x={x} y={y} className={className} />;
}

type LegendItem = { label: string; className: string };
const UNIT: LegendItem = { label: "1 coin = $100 million", className: styles.cGray };
const CATEGORIES: LegendItem[] = [
  { label: "Female-dominant", className: styles.cFemale },
  { label: "Female-semidominant", className: styles.cFemaleLight },
  { label: "Male-dominant", className: styles.cMale },
  { label: "Male-semidominant", className: styles.cMaleLight },
];
const LEGEND_1 = [UNIT];
const LEGEND_1B = [UNIT, ...CATEGORIES, { label: "Gender-neutral", className: styles.cGray }];
const LEGEND_2 = [UNIT, ...CATEGORIES];

/** One row of coin swatches with their labels (swatch row at y = 150, text baseline 156). */
function Legend({ items }: { items: LegendItem[] }) {
  const pos = legendRow(items.map((i) => i.label));
  return (
    <>
      {items.map((item, i) => (
        <g key={item.label}>
          <Swatch x={pos[i].x} y={150} className={item.className} />
          <text className={styles.legendText} x={pos[i].tx} y={156}>
            {item.label}
          </text>
        </g>
      ))}
    </>
  );
}

// ---- step 03-3: the camera zooms in on the tops of the two piles, and the difference sits between them ----
const FEMALE = LAYOUT.totals.find((t) => t.group === "female")!;
const MALE = LAYOUT.totals.find((t) => t.group === "male")!;
const GAP_BILLIONS = ((FEMALE.funding - MALE.funding) / 1000).toFixed(1); // "0.6"
const MID_X = (FEMALE.x + MALE.x) / 2; // the middle between the two piles
const MID_Y = (FEMALE.topY + MALE.topY) / 2;
/** One dashed line at the top of each pile; the difference is the area between them. */
const GAP_LEVELS = [FEMALE.topY, MALE.topY];
const GAP_PAD = 14; // the dashed lines stop this far from the piles // halfway between the two pile tops
const CAMERA_ZOOM = 2.4;
const CAMERA_TARGET = { x: MID_X, y: 300 }; // where that middle ends up on screen (upper part, clear of the text card)
const CAMERA = `translate(${CAMERA_TARGET.x - CAMERA_ZOOM * MID_X}px, ${CAMERA_TARGET.y - CAMERA_ZOOM * MID_Y}px) scale(${CAMERA_ZOOM})`;

export function CoinChart({ stage, visible, gap = false }: { stage: CoinStage; visible: boolean; gap?: boolean }) {
  const grid1 = Array.from({ length: CHART1.maxBillion + 1 }, (_, k) => k);
  const grid2 = Array.from({ length: CHART2.maxBillion / 2 + 1 }, (_, k) => k * 2);
  const on = (cond: boolean) => (cond ? true : undefined);
  return (
    <svg
      className={styles.chart}
      data-stage={stage}
      data-visible={on(visible)}
      viewBox={`0 0 ${VIEW.w} ${VIEW.h}`}
      preserveAspectRatio="xMidYMid meet"
      role="img"
      aria-label={ARIA[stage]}
      aria-hidden={!visible}
      style={{ ["--D" as string]: SCROLL_AWAY } as CSSProperties}
    >
      <Defs />

      {/* Chart 1 / 1b furniture scrolls up and away with the reader (see CoinChart.module.css) */}
      <g className={styles.early}>
      <g>
        {grid1.map((k) => {
          const y = CHART1.base - k * UNIT_PER_BILLION;
          return (
            <g key={k}>
              <line className={k === 0 ? styles.axis : styles.grid} x1={CHART1.left} x2={CHART1.right} y1={y} y2={y} />
              <text className={styles.tick} x={CHART1.left - 10} y={y} dy="0.35em" textAnchor="end">
                {k === 0 ? "$0" : `$${k}B`}
              </text>
            </g>
          );
        })}
      </g>

      </g>

      {/* Chart 2's axis sits behind the coins, so gridlines never cross a coin. It appears after they land. */}
      <g className={styles.late}>
      <g className={styles.show} data-on={on(!gap)}>
        {grid2.map((k) => {
          const y = CHART2.base - k * UNIT_PER_BILLION;
          return (
            <g key={k}>
              <line className={k === 0 ? styles.axis : styles.grid} x1={CHART2.left} x2={CHART2.right} y1={y} y2={y} />
              <text className={styles.tick} x={CHART2.left - 10} y={y} dy="0.35em" textAnchor="end">
                {k === 0 ? "$0" : `$${k}B`}
              </text>
            </g>
          );
        })}
      </g>
      </g>

      {/* Blocks of coins, one per condition. They ride up with chart 1 until their `start`, then each
          colored block falls onto its pile (see CoinChart.module.css); the numbers are CSS variables. */}
      <g className={styles.camera} style={{ transform: gap ? CAMERA : "none" }}>
      <g>
        {LAYOUT.blocks.map((b) => {
          const colored = b.group !== "neutral";
          const vars = {
            ["--x0" as string]: b.p1.x.toFixed(2),
            ["--y0" as string]: b.p1.y.toFixed(2),
            ["--x1" as string]: b.p2.x.toFixed(2),
            ["--y1" as string]: b.p2.y.toFixed(2),
            ["--s" as string]: b.start.toFixed(4),
            ["--w" as string]: b.span.toFixed(4),
          } as CSSProperties;
          return (
            <g key={b.id} className={styles.block} data-group={b.group} style={vars}>
              <g className={styles.pos}>
                {/* Gray coins, with the colored version fading in at stage 2. Coins keep their size while they fly and stack. */}
                <g className={styles.small}>
                  <Coins block={b} className={PALETTE["gender-neutral"]} ramp />
                  {colored && <Coins block={b} className={`${PALETTE[b.category]} ${styles.tint}`} />}
                </g>
              </g>
            </g>
          );
        })}
      </g>

      {/* Chart 2's finished piles: clean coins of one thickness, which replace the landed blocks (see PILES) */}
      <g className={styles.pile}>
        {PILES.map((pile) => {
          let h = 0;
          return (
            <g key={pile.group} transform={`translate(${pile.x} ${CHART2.base})`}>
              {pile.coins.map((c, k) => {
                h += c.t;
                return c.t >= PITCH ? (
                  <use key={k} href={`#${ID_COIN}`} x={c.dx} y={-h} className={PALETTE[c.category]} />
                ) : (
                  <g key={k} transform={`translate(${c.dx} ${-h})`} className={PALETTE[c.category]}>
                    <CoinShape size={SMALL} t={c.t} />
                  </g>
                );
              })}
            </g>
          );
        })}
      </g>

      {/* Step 03-3: a dashed line at the top of each pile. Drawn before the amounts, whose white outline then
          keeps the lines from cutting through the numbers. */}
      <g className={styles.show} data-on={on(gap)}>
        {GAP_LEVELS.map((y) => (
          <line key={y} className={styles.gapLevel} x1={FEMALE.x + GAP_PAD} x2={MALE.x - GAP_PAD} y1={y} y2={y} />
        ))}
      </g>

      {/* The amounts above the piles (they appear after the coins have landed) */}
      <g className={styles.late}>
        {LAYOUT.totals.map((t) => (
          <text key={t.group} className={styles.total} x={t.x} y={t.topY - 26} textAnchor="middle">
            {formatMoney(t.funding)}
          </text>
        ))}
      </g>

      {/* Step 03-3: how much more the female pile holds than the male pile. A dashed line marks the top of each
          pile and the difference sits in the area between them. */}
      <g className={styles.show} data-on={on(gap)}>
        <text className={styles.gapValue} x={MID_X} y={MID_Y} dy="0.35em" textAnchor="middle">
          +${GAP_BILLIONS}B
        </text>
        <text className={styles.gapText} x={MID_X} y={MALE.topY + 30} textAnchor="middle">
          more for conditions that mostly affect women
        </text>
      </g>
      </g>

      {/* Labels: chart 1 / 1b */}
      <g className={styles.early}>
      <g className={styles.columnLabels}>
        {LAYOUT.columns.map((c) => (
          <g key={c.condition}>
            <text
              className={styles.valueLabel}
              transform={`rotate(-90 ${c.x} ${c.topY - 6})`}
              x={c.x}
              y={c.topY - 6}
              dy="0.35em"
            >
              {formatMoney(c.funding)}
            </text>
            <text
              className={styles.nameLabel}
              transform={`rotate(-90 ${c.x} ${CHART1.base + 10})`}
              x={c.x}
              y={CHART1.base + 10}
              dy="0.35em"
              textAnchor="end"
            >
              {c.condition}
            </text>
          </g>
        ))}
      </g>

      {/* One title for chart 1 and 1b (same chart, only the colors change); the subtitle and legend below it change */}
      <text className={styles.chartTitle} x={22} y={88}>
        Funding amount of each disease
      </text>

      {/* Legend of chart 1 / 1b */}
      <g className={styles.show} data-on={on(stage === 1)}>
        <text className={styles.legendTitle} x={22} y={120}>2019 · USD · 74 Diseases</text>
        <Legend items={LEGEND_1} />
      </g>

      <g className={styles.show} data-on={on(stage >= 2)}>
        <text className={styles.legendTitle} x={22} y={120}>2019 · USD · 74 Diseases by sex dominance</text>
        <Legend items={LEGEND_1B} />
      </g>
      </g>

      {/* Chart 2's totals and legend appear only after the coins have landed, on top of everything */}
      <g className={styles.late}>
      <g className={styles.show} data-on={on(!gap)}>
        {LAYOUT.totals.map((t) => (
          <g key={t.group}>
            <text className={styles.colName} x={t.x} y={CHART2.base + 34} textAnchor="middle">
              {t.group === "female" ? "Female-dominant + semidominant" : "Male-dominant + semidominant"}
            </text>
            <text className={styles.colSub} x={t.x} y={CHART2.base + 60} textAnchor="middle">
              {t.count} conditions
            </text>
          </g>
        ))}

        <g>
          <text className={styles.chartTitle} x={22} y={88}>Total funding for women’s and men’s diseases</text>
          <text className={styles.legendTitle} x={22} y={120}>2019 · USD · Sum of reported category funding</text>
          <Legend items={LEGEND_2} />
        </g>
      </g>
      </g>
    </svg>
  );
}
