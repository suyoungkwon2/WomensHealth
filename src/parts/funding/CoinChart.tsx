"use client";

import type { CSSProperties } from "react";
import {
  CHART1,
  CHART2,
  COIN_RX,
  COIN_RY,
  LAYOUT,
  STACK_SCALE,
  UNIT_PER_BILLION,
  VIEW,
  formatMoney,
  type Block,
} from "./data/coinLayout";
import styles from "./CoinChart.module.css";

/**
 * 1 = every condition as a gray coin stack (chart 1)
 * 2 = coins take their sex-dominance color (chart 1b)
 * 3 = female-dominant conditions fall into the female stack (gray coins fade out)
 * 4 = female-semidominant conditions land on top of them
 * 5 = male-dominant conditions fall into the male stack
 * 6 = male-semidominant conditions land on top of them (chart 2 complete)
 */
export type CoinStage = 1 | 2 | 3 | 4 | 5 | 6;

const ARIA: Record<CoinStage, string> = {
  1: "Coin stacks showing 2019 NIH funding for 74 conditions, sorted from highest to lowest. One coin is 100 million US dollars. Cancer is highest at 6.5 billion dollars.",
  2: "The same coin stacks colored by how strongly each condition affects women or men: female-dominant, female-semidominant, male-dominant, male-semidominant, or gender-neutral.",
  3: "Female-dominant conditions gather into one stack of coins.",
  4: "Female-semidominant conditions are added on top. Together, the 26 conditions that mostly affect women total 10.8 billion dollars.",
  5: "Male-dominant conditions gather into a second stack of coins.",
  6: "Male-semidominant conditions are added on top. Together, the 16 conditions that mostly affect men total 10.2 billion dollars.",
};

function blockStyle(b: Block, stage: CoinStage): CSSProperties {
  const fallen = stage >= b.fallStage;
  // From stage 3 the chart uses chart 2's axis, so blocks that haven't moved yet drop down
  // with it and keep standing on $0 (their heights stay readable against the axis).
  const p = fallen ? b.p2 : stage >= 3 ? { x: b.p1.x, y: CHART2.base } : b.p1;
  return {
    transform: `translate(${p.x.toFixed(2)}px, ${p.y.toFixed(2)}px)`,
    // Faces grow by the same factor in both directions, so coins keep their round shape.
    ["--s" as string]: fallen ? STACK_SCALE : 1,
    // Blocks of one category land one after another.
    ["--fall" as string]: fallen ? `${Math.min(b.order * 45, 900)}ms` : "0ms",
  };
}

/** One coin: bottom rim, side wall, top face. Local origin = center of the top face. */
function Coin({ y, t }: { y: number; t: number }) {
  return (
    <g transform={`translate(0 ${y})`}>
      <ellipse className={`${styles.face} ${styles.side}`} cx={0} cy={t} rx={COIN_RX} ry={COIN_RY} />
      <rect className={`${styles.wall} ${styles.side}`} x={-COIN_RX} y={0} width={COIN_RX * 2} height={t} />
      <ellipse className={`${styles.face} ${styles.top}`} cx={0} cy={0} rx={COIN_RX} ry={COIN_RY} />
    </g>
  );
}

/** Small static coin used in legends. */
function Swatch({ x, y, kind }: { x: number; y: number; kind: string }) {
  return (
    <g className={`${styles.swatch} ${styles[`sw_${kind}`]}`} transform={`translate(${x} ${y})`}>
      <ellipse className={styles.side} cx={0} cy={4} rx={COIN_RX} ry={COIN_RY} />
      <rect className={styles.side} x={-COIN_RX} y={0} width={COIN_RX * 2} height={4} />
      <ellipse className={styles.top} cx={0} cy={0} rx={COIN_RX} ry={COIN_RY} />
    </g>
  );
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

      {/* Blocks of coins, one per condition */}
      <g>
        {LAYOUT.blocks.map((b) => {
          let h = 0;
          return (
            <g
              key={b.id}
              className={styles.block}
              data-cat={b.category}
              data-group={b.group}
              style={blockStyle(b, stage)}
            >
              {b.thicknesses.map((t, k) => {
                h += t;
                return <Coin key={k} y={-h} t={t} />;
              })}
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

      {/* Labels: chart 2 (each stack is labeled once both of its layers have landed) */}
      {LAYOUT.totals.map((t) => {
        const done = t.group === "female" ? stage >= 4 : stage >= 6;
        const started = t.group === "female" ? stage >= 3 : stage >= 5;
        return (
          <g key={t.group}>
            <g className={styles.show} data-on={on(started)}>
              <text className={styles.colName} x={t.x} y={CHART2.base + 30} textAnchor="middle">
                {t.group === "female" ? "Female-dominant + semidominant" : "Male-dominant + semidominant"}
              </text>
              <text className={styles.colSub} x={t.x} y={CHART2.base + 52} textAnchor="middle">
                {t.count} conditions
              </text>
            </g>
            <g className={styles.show} data-on={on(done)}>
              <text className={styles.total} x={t.x} y={t.topY - 22} textAnchor="middle">
                {formatMoney(t.funding)}
              </text>
            </g>
          </g>
        );
      })}

      {/* Legends */}
      <g className={styles.show} data-on={on(stage === 1)}>
        <text className={styles.legendTitle} x={22} y={26}>2019 · USD · 74 Diseases</text>
        <Swatch x={30} y={52} kind="neutral" />
        <text className={styles.legendText} x={46} y={52} dy="0.35em">1 coin = $100 million</text>
      </g>

      <g className={styles.show} data-on={on(stage === 2)}>
        <text className={styles.legendTitle} x={22} y={26}>2019 · USD · 74 Diseases by sex dominance</text>
        <Swatch x={30} y={52} kind="neutral" />
        <text className={styles.legendText} x={46} y={52} dy="0.35em">1 coin = $100 million</text>
        <Swatch x={222} y={52} kind="fd" />
        <text className={styles.legendText} x={238} y={52} dy="0.35em">Female-dominant</text>
        <Swatch x={372} y={52} kind="fs" />
        <text className={styles.legendText} x={388} y={52} dy="0.35em">Female-semidominant</text>
        <Swatch x={542} y={52} kind="md" />
        <text className={styles.legendText} x={558} y={52} dy="0.35em">Male-dominant</text>
        <Swatch x={672} y={52} kind="ms" />
        <text className={styles.legendText} x={688} y={52} dy="0.35em">Male-semidominant</text>
        <Swatch x={842} y={52} kind="neutral" />
        <text className={styles.legendText} x={858} y={52} dy="0.35em">Gender-neutral</text>
      </g>

      <g className={styles.show} data-on={on(stage >= 3)}>
        <text className={styles.legendTitle} x={22} y={26}>2019 · USD · Sum of reported category funding</text>
        <Swatch x={30} y={52} kind="neutral" />
        <text className={styles.legendText} x={46} y={52} dy="0.35em">1 coin = $100 million</text>
        <Swatch x={222} y={52} kind="fd" />
        <text className={styles.legendText} x={238} y={52} dy="0.35em">Female-dominant</text>
        <Swatch x={372} y={52} kind="fs" />
        <text className={styles.legendText} x={388} y={52} dy="0.35em">Female-semidominant</text>
        <Swatch x={542} y={52} kind="md" />
        <text className={styles.legendText} x={558} y={52} dy="0.35em">Male-dominant</text>
        <Swatch x={672} y={52} kind="ms" />
        <text className={styles.legendText} x={688} y={52} dy="0.35em">Male-semidominant</text>
      </g>
    </svg>
  );
}
