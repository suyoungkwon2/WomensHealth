"use client";

import type { CSSProperties } from "react";
import type { Category } from "./data/conditions";
import {
  CHART1,
  CHART2,
  LAYOUT,
  PITCH,
  SCROLL_AWAY,
  SMALL,
  UNIT_PER_BILLION,
  VIEW,
  formatMoney,
  type Block,
  type CoinSize,
} from "./data/coinLayout";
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

export function CoinChart({ stage, visible, gap = false }: { stage: CoinStage; visible: boolean; gap?: boolean }) {
  const grid1 = Array.from({ length: CHART1.maxBillion + 1 }, (_, k) => k);
  const grid2 = Array.from({ length: CHART2.maxBillion / 2 + 1 }, (_, k) => k * 2);
  const on = (cond: boolean) => (cond ? true : undefined);
  const female = LAYOUT.totals.find((t) => t.group === "female")!;
  const male = LAYOUT.totals.find((t) => t.group === "male")!;
  const gapBillions = ((female.funding - male.funding) / 1000).toFixed(1); // "0.6"
  const gapX = male.x + 100; // where the bracket stands, to the right of the male pile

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
      <g>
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
        <Swatch x={38} y={150} className={styles.cGray} />
        <text className={styles.legendText} x={56} y={156}>1 coin = $100 million</text>
      </g>

      <g className={styles.show} data-on={on(stage >= 2)}>
        <text className={styles.legendTitle} x={22} y={120}>2019 · USD · 74 Diseases by sex dominance</text>
        <Swatch x={38} y={150} className={styles.cGray} />
        <text className={styles.legendText} x={56} y={156}>1 coin = $100 million</text>
        <Swatch x={262} y={150} className={styles.cFemale} />
        <text className={styles.legendText} x={280} y={156}>Female-dominant</text>
        <Swatch x={432} y={150} className={styles.cFemaleLight} />
        <text className={styles.legendText} x={450} y={156}>Female-semidominant</text>
        <Swatch x={622} y={150} className={styles.cMale} />
        <text className={styles.legendText} x={640} y={156}>Male-dominant</text>
        <Swatch x={762} y={150} className={styles.cMaleLight} />
        <text className={styles.legendText} x={780} y={156}>Male-semidominant</text>
        <Swatch x={942} y={150} className={styles.cGray} />
        <text className={styles.legendText} x={960} y={156}>Gender-neutral</text>
      </g>
      </g>

      {/* Chart 2's totals and legend appear only after the coins have landed, on top of everything */}
      <g className={styles.late}>
        {LAYOUT.totals.map((t) => (
          <g key={t.group}>
            <text className={styles.colName} x={t.x} y={CHART2.base + 32} textAnchor="middle">
              {t.group === "female" ? "Female-dominant + semidominant" : "Male-dominant + semidominant"}
            </text>
            <text className={styles.colSub} x={t.x} y={CHART2.base + 54} textAnchor="middle">
              {t.count} conditions
            </text>
            <text className={styles.total} x={t.x} y={t.topY - 26} textAnchor="middle">
              {formatMoney(t.funding)}
            </text>
          </g>
        ))}

        <g>
          <text className={styles.chartTitle} x={22} y={88}>Total funding for women’s and men’s diseases</text>
          <text className={styles.legendTitle} x={22} y={120}>2019 · USD · Sum of reported category funding</text>
          <Swatch x={38} y={150} className={styles.cGray} />
          <text className={styles.legendText} x={56} y={156}>1 coin = $100 million</text>
          <Swatch x={262} y={150} className={styles.cFemale} />
          <text className={styles.legendText} x={280} y={156}>Female-dominant</text>
          <Swatch x={432} y={150} className={styles.cFemaleLight} />
          <text className={styles.legendText} x={450} y={156}>Female-semidominant</text>
          <Swatch x={622} y={150} className={styles.cMale} />
          <text className={styles.legendText} x={640} y={156}>Male-dominant</text>
          <Swatch x={762} y={150} className={styles.cMaleLight} />
          <text className={styles.legendText} x={780} y={156}>Male-semidominant</text>
        </g>
      </g>
      {/* Annotation for step 03-3: how much more the female pile holds than the male pile */}
      <g className={styles.show} data-on={on(gap)}>
        <line className={styles.gapGuide} x1={female.x + 16} x2={gapX + 12} y1={female.topY} y2={female.topY} />
        <line className={styles.gapGuide} x1={male.x + 16} x2={gapX + 12} y1={male.topY} y2={male.topY} />
        <path
          className={styles.gapBracket}
          d={`M ${gapX - 5} ${female.topY} H ${gapX + 5} M ${gapX} ${female.topY} V ${male.topY} M ${gapX - 5} ${male.topY} H ${gapX + 5}`}
        />
        <text className={styles.gapValue} x={gapX + 22} y={(female.topY + male.topY) / 2} dy="0.35em">
          +${gapBillions}B
        </text>
        <text className={styles.gapText} x={gapX + 22} y={(female.topY + male.topY) / 2 + 28}>
          more for conditions that mostly affect women
        </text>
      </g>
    </svg>
  );
}
