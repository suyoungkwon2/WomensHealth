"use client";

import type { CSSProperties } from "react";
import { CONDITIONS, type Category } from "./data/conditions";
import { CHART1, DISPLAY_NAME, VIEW } from "./data/coinLayout";
import styles from "./RatioChart.module.css";

/**
 * Figma "chart 3 - ratio by condition": the same 74 conditions in the same order as the coin chart
 * (largest funding first), one circle per condition, y = funding ratio.
 *
 * It deliberately shares the coin chart's coordinate system (same viewBox, columns, legend position,
 * type sizes and margins), so both charts look the same on the stage. Only the y axis and the data
 * marks differ: circles instead of coins, ratio instead of dollars.
 *
 * The y axis is linear and starts at 0 on purpose. A log axis would squeeze the conditions that get
 * far more than the benchmark (HIV/AIDS 17.8×, Hepatitis C 15.8×) next to each other and stretch the
 * ones below it, which understates how lopsided the funding is. The baseline sits lower than the coin
 * chart's (y = 550 instead of 500) to make the axis taller; the name labels hang below it as usual.
 */
const BASE = 550; // y of ratio 0
const TOP = 120; // y of ratio MAX
const MAX = 18;
const R = 7.7; // circle radius (a small coin is 17 wide; columns are 18.6 apart)
const COLUMN_W = (CHART1.right - CHART1.left) / CONDITIONS.length;

const y = (ratio: number) => BASE - (ratio / MAX) * (BASE - TOP);
const Y1 = y(1);

const ROWS = [...CONDITIONS]
  .sort((a, b) => b.funding2019MillionUSD - a.funding2019MillionUSD)
  .map((c, i) => ({
    name: DISPLAY_NAME[c.condition] ?? c.condition,
    category: c.category,
    ratio: c.ratio2019,
    x: CHART1.left + (i + 0.5) * COLUMN_W,
  }));

const FILL_CLASS: Record<Category, string> = {
  "female-dominant": styles.fd,
  "female-semidominant": styles.fs,
  "male-dominant": styles.md,
  "male-semidominant": styles.ms,
  "gender-neutral": styles.gn,
};

// Legend like the coin chart's: title at (22, 28), swatches on the row at y = 52, text 6 units lower.
const LEGEND: { cat: Category; label: string; x: number }[] = [
  { cat: "female-dominant", label: "Female-dominant", x: 38 },
  { cat: "female-semidominant", label: "Female-semidominant", x: 203 },
  { cat: "male-dominant", label: "Male-dominant", x: 398 },
  { cat: "male-semidominant", label: "Male-semidominant", x: 547 },
  { cat: "gender-neutral", label: "Gender-neutral", x: 726 },
];

const BELOW = ROWS.filter((r) => r.ratio < 1).length;
const HIGHEST = ROWS.reduce((a, b) => (b.ratio > a.ratio ? b : a));
const LOWEST = ROWS.reduce((a, b) => (b.ratio < a.ratio ? b : a));
const ARIA = `Dot chart of the funding ratio of ${ROWS.length} conditions, in the same order as the coin chart. A ratio of 1 means funding matches the study's burden-based benchmark. ${BELOW} conditions are below 1. ${HIGHEST.name} is highest at ${HIGHEST.ratio.toFixed(1)} and ${LOWEST.name} is lowest at ${LOWEST.ratio.toFixed(2)}.`;

/** Circles start on the benchmark line and slide to their own ratio when the chart becomes active. */
export function RatioChart({ active }: { active: boolean }) {
  const ticks = Array.from({ length: MAX / 2 + 1 }, (_, k) => k * 2);

  return (
    <svg
      className={styles.svg}
      viewBox={`0 0 ${VIEW.w} ${VIEW.h}`}
      preserveAspectRatio="xMidYMid meet"
      role="img"
      aria-label={ARIA}
      aria-hidden={!active}
      data-on={active ? true : undefined}
    >
      {/* band for ratios below the benchmark */}
      <rect className={styles.band} x={CHART1.left} y={Y1} width={CHART1.right - CHART1.left} height={BASE - Y1} />

      {ticks.map((v) => {
        const ty = y(v);
        return (
          <g key={v}>
            <line className={v === 0 ? styles.axis : styles.grid} x1={CHART1.left} x2={CHART1.right} y1={ty} y2={ty} />
            <text className={styles.tick} x={CHART1.left - 10} y={ty + (v === 0 ? 7 : 0)} dy="0.35em" textAnchor="end">
              {v}
            </text>
          </g>
        );
      })}

      {/* benchmark = 1 */}
      <line className={styles.benchmark} x1={CHART1.left} x2={CHART1.right} y1={Y1} y2={Y1} />
      <text className={styles.tickStrong} x={CHART1.left - 10} y={Y1 - 3} dy="0.35em" textAnchor="end">
        1
      </text>
      <text className={styles.benchmarkLabel} x={CHART1.right} y={Y1 - 9} textAnchor="end">
        Study benchmark = 1
      </text>

      {/* disease names: same size and placement as the coin chart, reading upward and ending at the axis */}
      {ROWS.map((r) => (
        <text
          key={r.name}
          className={styles.name}
          transform={`rotate(-90 ${r.x} ${BASE + 10})`}
          x={r.x}
          y={BASE + 10}
          dy="0.35em"
          textAnchor="end"
        >
          {r.name}
        </text>
      ))}

      {/* circles (drawn after the names so nothing hides them) */}
      {ROWS.map((r, i) => (
        <circle
          key={r.name}
          className={`${styles.dot} ${FILL_CLASS[r.category]}`}
          cx={0}
          cy={0}
          r={R}
          style={
            {
              transform: `translate(${r.x.toFixed(2)}px, ${(active ? y(r.ratio) : Y1).toFixed(2)}px)`,
              transitionDelay: `${active ? i * 12 : 0}ms`,
            } as CSSProperties
          }
        />
      ))}

      {/* legend */}
      <text className={styles.legendTitle} x={22} y={28}>
        2019 · Funding ratio · 74 Diseases
      </text>
      {LEGEND.map((l) => (
        <g key={l.cat}>
          <circle className={`${styles.legendDot} ${FILL_CLASS[l.cat]}`} cx={l.x} cy={52} r={6.5} />
          <text className={styles.legendText} x={l.x + 18} y={58}>
            {l.label}
          </text>
        </g>
      ))}
      <rect className={styles.legendBand} x={869} y={46} width={16} height={13} />
      <text className={styles.legendText} x={893} y={58}>
        Below the benchmark (ratio &lt; 1)
      </text>
    </svg>
  );
}
