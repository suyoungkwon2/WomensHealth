"use client";

import type { CSSProperties } from "react";
import type { Category } from "./data/conditions";
import {
  CHART1,
  CHART2,
  HOVER,
  LARGE,
  LAYOUT,
  PITCH,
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
 * 3 / 4 / 5 = the colored stacks fly over, grow, and drop onto the female and male stacks.
 *     Each step moves one third of every stack (bottom first), so both stacks grow together
 *     and the semidominant (lighter) blocks end up on top. Gray coins fade out at stage 3.
 */
export type CoinStage = 1 | 2 | 3 | 4 | 5;

const ARIA: Record<CoinStage, string> = {
  1: "Coin stacks showing 2019 NIH funding for 74 conditions, sorted from highest to lowest. One coin is 100 million US dollars. Cancer is highest at 6.5 billion dollars.",
  2: "The same coin stacks colored by how strongly each condition affects women or men: female-dominant, female-semidominant, male-dominant, male-semidominant, or gender-neutral.",
  3: "The colored stacks start to drop into two piles, one for conditions that mostly affect women and one for conditions that mostly affect men.",
  4: "More stacks drop onto the two piles.",
  5: "The two piles are complete. The 26 conditions that mostly affect women total 10.8 billion dollars; the 16 that mostly affect men total 10.2 billion dollars.",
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

const ID_SMALL = "funding-coin-small";
const ID_LARGE = "funding-coin-large";

/** Shared full-thickness coins; every full coin is a <use> of one of these. */
function Defs() {
  return (
    <defs>
      <g id={ID_SMALL}>
        <CoinShape size={SMALL} t={PITCH} />
      </g>
      <g id={ID_LARGE}>
        <CoinShape size={LARGE} t={PITCH} />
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
function Coins({ block, size, className }: { block: Block; size: "small" | "large"; className: string }) {
  const tops = topFaceYs(block.thicknesses);
  return (
    <>
      {block.thicknesses.map((t, k) => {
        const y = tops[k];
        if (t >= PITCH) {
          return <use key={k} href={size === "small" ? `#${ID_SMALL}` : `#${ID_LARGE}`} y={y} className={className} />;
        }
        // The last coin is thinner when funding isn't a whole number of $100M coins.
        return (
          <g key={k} transform={`translate(0 ${y})`} className={className}>
            <CoinShape size={size === "small" ? SMALL : LARGE} t={t} />
          </g>
        );
      })}
    </>
  );
}

function Swatch({ x, y, className }: { x: number; y: number; className: string }) {
  return <use href={`#${ID_SMALL}`} x={x} y={y} className={className} />;
}

function px(n: number) {
  return `${n.toFixed(2)}px`;
}

export function CoinChart({ stage, visible }: { stage: CoinStage; visible: boolean }) {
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
    >
      <Defs />

      {/* Axes: chart 1 / 1b */}
      <g className={styles.show} data-on={on(stage < 3)}>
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

      {/* Axes: chart 2 */}
      <g className={styles.show} data-on={on(stage >= 3)}>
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

      {/* Blocks of coins, one per condition. Three nested groups move independently:
          x (glide), y1 (lift to the hover height), y2 (the drop). */}
      <g>
        {LAYOUT.blocks.map((b) => {
          const colored = b.group !== "neutral";
          const fallen = stage >= b.fallStage;
          // From stage 3 the chart uses chart 2's axis, so blocks that haven't moved yet go down with
          // it and keep standing on $0 (their heights stay readable against the axis).
          const groundY = stage >= 3 ? CHART2.base : CHART1.base;
          const x = fallen ? b.p2.x : b.p1.x;
          const y1 = fallen ? b.p2.y - HOVER : groundY;
          const y2 = fallen ? HOVER : 0;

          const wait = b.order * 130; // blocks of one batch land one after another
          const glide = fallen ? wait : 0; // glide + lift start first when falling …
          const drop = fallen ? wait + 900 : 0; // … and the drop comes after them
          const growDelay = fallen ? wait + 100 : 0;

          const delay = (ms: number): CSSProperties => ({ transitionDelay: `${ms}ms` });
          return (
            <g
              key={b.id}
              className={styles.bx}
              data-group={b.group}
              style={{ transform: `translateX(${px(x)})`, ...delay(glide) }}
            >
              <g className={styles.by1} style={{ transform: `translateY(${px(y1)})`, ...delay(glide) }}>
                <g className={styles.by2} style={{ transform: `translateY(${px(y2)})`, ...delay(drop) }}>
                  {/* Small coins: gray, with the colored version fading in at stage 2 */}
                  <g className={styles.small} data-fallen={on(fallen && colored)} style={delay(growDelay)}>
                    <Coins block={b} size="small" className={PALETTE["gender-neutral"]} />
                    {colored && <Coins block={b} size="small" className={`${PALETTE[b.category]} ${styles.tint}`} />}
                  </g>
                  {/* Large coins replace them while the block is in the air */}
                  {colored && (
                    <g className={styles.large} data-fallen={on(fallen)} style={delay(growDelay)}>
                      <Coins block={b} size="large" className={PALETTE[b.category]} />
                    </g>
                  )}
                </g>
              </g>
            </g>
          );
        })}
      </g>

      {/* Labels: chart 1 / 1b */}
      <g className={`${styles.show} ${styles.columnLabels}`} data-on={on(stage < 3)}>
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

      {/* Labels: chart 2 */}
      {LAYOUT.totals.map((t) => (
        <g key={t.group}>
          <g className={styles.show} data-on={on(stage >= 3)}>
            <text className={styles.colName} x={t.x} y={CHART2.base + 32} textAnchor="middle">
              {t.group === "female" ? "Female-dominant + semidominant" : "Male-dominant + semidominant"}
            </text>
            <text className={styles.colSub} x={t.x} y={CHART2.base + 54} textAnchor="middle">
              {t.count} conditions
            </text>
          </g>
          <g className={styles.show} data-on={on(stage >= 5)}>
            <text className={styles.total} x={t.x} y={t.topY - 26} textAnchor="middle">
              {formatMoney(t.funding)}
            </text>
          </g>
        </g>
      ))}

      {/* Legends */}
      <g className={styles.show} data-on={on(stage === 1)}>
        <text className={styles.legendTitle} x={22} y={28}>2019 · USD · 74 Diseases</text>
        <Swatch x={38} y={52} className={styles.cGray} />
        <text className={styles.legendText} x={56} y={58} >1 coin = $100 million</text>
      </g>

      <g className={styles.show} data-on={on(stage === 2)}>
        <text className={styles.legendTitle} x={22} y={28}>2019 · USD · 74 Diseases by sex dominance</text>
        <Swatch x={38} y={52} className={styles.cGray} />
        <text className={styles.legendText} x={56} y={58}>1 coin = $100 million</text>
        <Swatch x={262} y={52} className={styles.cFemale} />
        <text className={styles.legendText} x={280} y={58}>Female-dominant</text>
        <Swatch x={432} y={52} className={styles.cFemaleLight} />
        <text className={styles.legendText} x={450} y={58}>Female-semidominant</text>
        <Swatch x={622} y={52} className={styles.cMale} />
        <text className={styles.legendText} x={640} y={58}>Male-dominant</text>
        <Swatch x={762} y={52} className={styles.cMaleLight} />
        <text className={styles.legendText} x={780} y={58}>Male-semidominant</text>
        <Swatch x={942} y={52} className={styles.cGray} />
        <text className={styles.legendText} x={960} y={58}>Gender-neutral</text>
      </g>

      <g className={styles.show} data-on={on(stage >= 3)}>
        <text className={styles.legendTitle} x={22} y={28}>2019 · USD · Sum of reported category funding</text>
        <Swatch x={38} y={52} className={styles.cGray} />
        <text className={styles.legendText} x={56} y={58}>1 coin = $100 million</text>
        <Swatch x={262} y={52} className={styles.cFemale} />
        <text className={styles.legendText} x={280} y={58}>Female-dominant</text>
        <Swatch x={432} y={52} className={styles.cFemaleLight} />
        <text className={styles.legendText} x={450} y={58}>Female-semidominant</text>
        <Swatch x={622} y={52} className={styles.cMale} />
        <text className={styles.legendText} x={640} y={58}>Male-dominant</text>
        <Swatch x={762} y={52} className={styles.cMaleLight} />
        <text className={styles.legendText} x={780} y={58}>Male-semidominant</text>
      </g>
    </svg>
  );
}
