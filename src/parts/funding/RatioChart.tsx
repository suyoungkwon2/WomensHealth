"use client";

import type { CSSProperties } from "react";
import { CONDITIONS, type Category } from "./data/conditions";
import { DISPLAY_NAME } from "./data/coinLayout";
import styles from "./RatioChart.module.css";

/**
 * Figma "chart 3 - ratio by condition": the same 74 conditions in the same order as the coin chart
 * (largest funding first), one circle per condition, y = funding ratio.
 *
 * The y axis is linear and starts at 0 on purpose. A log axis would squeeze the conditions that get
 * far more than the benchmark (HIV/AIDS 17.8×, Hepatitis C 15.8×) next to each other and stretch the
 * ones below it, which understates how lopsided the funding is.
 * Coordinates follow the Figma frame (1732 × 880); the viewBox crops the empty margins.
 */
const BASE = 650; // y of ratio 0
const TOP = 130; // y of ratio MAX
const MAX = 18;
const LEFT = 56;
const RIGHT = 1692;
const COL0 = 75; // x of the first column
const PITCH = 22; // distance between columns (same as the coin chart)
const R = 7.7; // circle radius

const y = (ratio: number) => BASE - (ratio / MAX) * (BASE - TOP);
const Y1 = y(1);

const ROWS = [...CONDITIONS]
  .sort((a, b) => b.funding2019MillionUSD - a.funding2019MillionUSD)
  .map((c, i) => ({
    name: DISPLAY_NAME[c.condition] ?? c.condition,
    category: c.category,
    ratio: c.ratio2019,
    x: COL0 + PITCH * i,
  }));

const FILL_CLASS: Record<Category, string> = {
  "female-dominant": styles.fd,
  "female-semidominant": styles.fs,
  "male-dominant": styles.md,
  "male-semidominant": styles.ms,
  "gender-neutral": styles.gn,
};

const LEGEND: { cat: Category; label: string }[] = [
  { cat: "female-dominant", label: "Female-dominant" },
  { cat: "female-semidominant", label: "Female-semidominant" },
  { cat: "male-dominant", label: "Male-dominant" },
  { cat: "male-semidominant", label: "Male-semidominant" },
  { cat: "gender-neutral", label: "Gender-neutral" },
];
// x of each legend entry (swatch), spaced by hand so the text never collides
const LEGEND_X = [24, 212, 412, 570, 746];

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
      viewBox="14 14 1704 900"
      role="img"
      aria-label={ARIA}
      aria-hidden={!active}
      data-on={active ? true : undefined}
    >
      {/* band for ratios below the benchmark */}
      <rect className={styles.band} x={LEFT} y={Y1} width={RIGHT - LEFT} height={BASE - Y1} />

      {ticks.map((v) => {
        const ty = y(v);
        return (
          <g key={v}>
            <line className={v === 0 ? styles.axis : styles.grid} x1={LEFT} x2={RIGHT} y1={ty} y2={ty} />
            <text className={styles.tick} x={48} y={ty + (v === 0 ? 8 : 0)} dy="0.35em" textAnchor="end">
              {v}
            </text>
          </g>
        );
      })}

      {/* benchmark = 1 */}
      <line className={styles.benchmark} x1={LEFT} x2={RIGHT} y1={Y1} y2={Y1} />
      <text className={styles.tickStrong} x={48} y={Y1 - 4} dy="0.35em" textAnchor="end">
        1
      </text>
      <text className={styles.benchmarkLabel} x={RIGHT} y={Y1 - 10} textAnchor="end">
        Study benchmark = 1
      </text>

      {/* disease names, reading upward and ending at the axis */}
      {ROWS.map((r) => (
        <text
          key={r.name}
          className={styles.name}
          transform={`rotate(-90 ${r.x} ${BASE + 14})`}
          x={r.x}
          y={BASE + 14}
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
              transform: `translate(${r.x}px, ${active ? y(r.ratio) : Y1}px)`,
              transitionDelay: `${active ? i * 12 : 0}ms`,
            } as CSSProperties
          }
        />
      ))}

      {/* legend and notes */}
      <text className={styles.legendTitle} x={24} y={30}>
        2019 · Funding ratio · 74 Diseases
      </text>
      {LEGEND.map((l, i) => (
        <g key={l.cat}>
          <circle className={`${styles.legendDot} ${FILL_CLASS[l.cat]}`} cx={LEGEND_X[i] + 7} cy={56} r={6} />
          <text className={styles.legendText} x={LEGEND_X[i] + 20} y={61}>
            {l.label}
          </text>
        </g>
      ))}
      <rect className={styles.legendBand} x={934} y={50} width={15} height={12} />
      <text className={styles.legendText} x={956} y={61}>
        Below the benchmark (ratio &lt; 1)
      </text>

      <text className={styles.note} x={LEFT} y={96}>
        Funding ratio = 2019 reported funding ÷ the study’s burden-based estimate · linear scale from 0
      </text>
      <text className={styles.note} x={LEFT} y={114}>
        A ratio of 1 means funding matches the benchmark; 2 means twice the benchmark. The benchmark is a model estimate, not an official funding requirement.
      </text>
    </svg>
  );
}
