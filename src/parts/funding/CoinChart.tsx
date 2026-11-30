"use client";

import type { CSSProperties } from "react";
import {
  CHART1,
  CHART2,
  COIN_RX_UNITS,
  COIN_RY_UNITS,
  LAYOUT,
  UNIT_PER_BILLION,
  VIEW,
  formatMoney,
  type Coin,
} from "./data/coinLayout";
import styles from "./CoinChart.module.css";

/**
 * 1 = every condition as a gray coin stack (chart 1)
 * 2 = coins take their sex-dominance color (chart 1b)
 * 3 = colored coins fall into one female and one male stack (chart 2); gray coins fade out
 */
export type CoinStage = 1 | 2 | 3;

const RX = COIN_RX_UNITS;
const RY = COIN_RY_UNITS;

const ARIA: Record<CoinStage, string> = {
  1: "Coin stacks showing 2019 NIH funding for 74 conditions, sorted from highest to lowest. One coin is 100 million US dollars. Cancer is highest at 6.5 billion dollars.",
  2: "The same coin stacks colored by how strongly each condition affects women or men: female-dominant, female-semidominant, male-dominant, male-semidominant, or gender-neutral.",
  3: "Two coin stacks: conditions that mostly affect women total 10.8 billion dollars across 26 conditions, and conditions that mostly affect men total 10.2 billion dollars across 16 conditions.",
};

function coinStyle(c: Coin, stage: CoinStage): CSSProperties {
  const p = stage === 3 && c.group !== "neutral" ? c.p2 : c.p1;
  return {
    transform: `translate(${p.x.toFixed(2)}px, ${p.y.toFixed(2)}px) scale(${p.sx.toFixed(3)}, 1)`,
    // Bottom coins land first; upper coins follow.
    ["--fall" as string]: `${Math.min(c.rank * 7, 900)}ms`,
  };
}

function CoinShape({ t }: { t: number }) {
  return (
    <>
      <path className={styles.side} d={`M ${-RX} 0 L ${-RX} ${t} A ${RX} ${RY} 0 0 0 ${RX} ${t} L ${RX} 0 Z`} />
      <ellipse className={styles.top} cx={0} cy={0} rx={RX} ry={RY} />
    </>
  );
}

/** Small static coin used in legends. */
function Swatch({ x, y, kind }: { x: number; y: number; kind: string }) {
  return (
    <g className={`${styles.swatch} ${styles[`sw_${kind}`]}`} transform={`translate(${x} ${y})`}>
      <CoinShape t={4} />
    </g>
  );
}

export function CoinChart({ stage, visible }: { stage: CoinStage; visible: boolean }) {
  const grid1 = Array.from({ length: CHART1.maxBillion + 1 }, (_, k) => k);
  const grid2 = Array.from({ length: CHART2.maxBillion / 2 + 1 }, (_, k) => k * 2);

  return (
    <svg
      className={styles.chart}
      data-stage={stage}
      data-visible={visible || undefined}
      viewBox={`0 0 ${VIEW.w} ${VIEW.h}`}
      preserveAspectRatio="xMidYMid meet"
      role="img"
      aria-label={ARIA[stage]}
      aria-hidden={!visible}
    >
      {/* Axes: chart 1 / 1b */}
      <g className={styles.fade1}>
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
      <g className={styles.fade2}>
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

      {/* Coins */}
      <g>
        {LAYOUT.coins.map((c) => (
          <g key={c.id} className={styles.coin} data-cat={c.category} data-group={c.group} style={coinStyle(c, stage)}>
            <CoinShape t={c.thickness} />
          </g>
        ))}
      </g>

      {/* Labels: chart 1 / 1b */}
      <g className={`${styles.fade1} ${styles.columnLabels}`}>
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
      <g className={styles.fade2}>
        {LAYOUT.totals.map((t) => (
          <g key={t.group}>
            <text className={styles.total} x={t.x} y={t.topY - 16} textAnchor="middle">
              {formatMoney(t.funding)}
            </text>
            <text className={styles.colName} x={t.x} y={CHART2.base + 28} textAnchor="middle">
              {t.group === "female" ? "Female-dominant + semidominant" : "Male-dominant + semidominant"}
            </text>
            <text className={styles.colSub} x={t.x} y={CHART2.base + 48} textAnchor="middle">
              {t.count} conditions
            </text>
          </g>
        ))}
      </g>

      {/* Legends */}
      <g className={styles.legend1}>
        <text className={styles.legendTitle} x={22} y={26}>2019 · USD · 74 Diseases</text>
        <Swatch x={30} y={48} kind="neutral" />
        <text className={styles.legendText} x={46} y={48} dy="0.35em">1 coin = $100 million</text>
      </g>

      <g className={styles.legend2}>
        <text className={styles.legendTitle} x={22} y={26}>2019 · USD · 74 Diseases by sex dominance</text>
        <Swatch x={30} y={48} kind="neutral" />
        <text className={styles.legendText} x={46} y={48} dy="0.35em">1 coin = $100 million</text>
        <Swatch x={212} y={48} kind="fd" />
        <text className={styles.legendText} x={228} y={48} dy="0.35em">Female-dominant</text>
        <Swatch x={352} y={48} kind="fs" />
        <text className={styles.legendText} x={368} y={48} dy="0.35em">Female-semidominant</text>
        <Swatch x={512} y={48} kind="md" />
        <text className={styles.legendText} x={528} y={48} dy="0.35em">Male-dominant</text>
        <Swatch x={632} y={48} kind="ms" />
        <text className={styles.legendText} x={648} y={48} dy="0.35em">Male-semidominant</text>
        <Swatch x={802} y={48} kind="neutral" />
        <text className={styles.legendText} x={818} y={48} dy="0.35em">Gender-neutral</text>
      </g>

      <g className={styles.legend3}>
        <text className={styles.legendTitle} x={22} y={26}>2019 · USD · Sum of reported category funding</text>
        <Swatch x={30} y={48} kind="neutral" />
        <text className={styles.legendText} x={46} y={48} dy="0.35em">1 coin = $100 million</text>
        <Swatch x={212} y={48} kind="fd" />
        <text className={styles.legendText} x={228} y={48} dy="0.35em">Female-dominant &amp; -semidominant</text>
        <Swatch x={452} y={48} kind="md" />
        <text className={styles.legendText} x={468} y={48} dy="0.35em">Male-dominant &amp; -semidominant</text>
      </g>
    </svg>
  );
}
