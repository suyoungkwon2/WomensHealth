"use client";

import type { CSSProperties } from "react";
import { CONDITIONS, type Category } from "./data/conditions";
import { CHART1, DISPLAY_NAME, PLOT_TOP, VIEW } from "./data/coinLayout";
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
 * ones below it, which understates how lopsided the funding is. The baseline (y = 550) is the same as
 * the coin chart's first stages, so the name labels of both charts end at the same height.
 *
 * Three views, switched by the story step:
 *   "all"   all 74 conditions
 *   "focus" gender-neutral conditions fade out, the 42 colored ones spread over the full width
 *   "zoom"  zoomed in on Migraine and Endometriosis: the y axis is re-scaled to 0 – 1.2 and the
 *           x axis stretched, so the distance to the benchmark can be read off the new axis
 */
const BASE = CHART1.base; // y of ratio 0 (same baseline as the coin chart's first stages)
const TOP = PLOT_TOP; // y of ratio MAX
const MAX = 18;
const R = 7.7; // circle radius (a small coin is 17 wide; columns are 18.6 apart)
const COLUMN_W = (CHART1.right - CHART1.left) / CONDITIONS.length;

const y = (ratio: number) => BASE - (ratio / MAX) * (BASE - TOP);
const Y1 = y(1);

export type RatioView = "all" | "focus" | "zoom";

const SORTED = [...CONDITIONS].sort((a, b) => b.funding2019MillionUSD - a.funding2019MillionUSD);
const COLORED_COUNT = SORTED.filter((c) => c.category !== "gender-neutral").length; // 42
const FOCUS_W = (CHART1.right - CHART1.left) / COLORED_COUNT;
let colorIndex = 0;
const ROWS = SORTED.map((c, i) => {
  const colored = c.category !== "gender-neutral";
  return {
    name: DISPLAY_NAME[c.condition] ?? c.condition,
    category: c.category,
    ratio: c.ratio2019,
    colored,
    /** x in the full chart (74 columns, same as the coin chart) */
    x: CHART1.left + (i + 0.5) * COLUMN_W,
    /** x in the focused chart: only the colored conditions, spread over the whole width */
    xFocus: colored ? CHART1.left + (colorIndex++ + 0.5) * FOCUS_W : CHART1.left + (i + 0.5) * COLUMN_W,
  };
});

// ---- zoom view (step 03-8): Migraine and Endometriosis ----
const HIGHLIGHT = ["Migraine", "Endometriosis"];
const ZOOM_PER_RATIO = (BASE - TOP) / 1.2; // px per ratio unit once zoomed: ratio 1.2 is at the top of the plot
const ZOOM_KX = 3.2; // horizontal stretch of the columns
const ZOOM_CENTER_X = 560; // where the two highlighted columns end up (left of the right-hand text card)
const yZoom = (ratio: number) => BASE - ratio * ZOOM_PER_RATIO;
const highlightRows = ROWS.filter((r) => HIGHLIGHT.includes(r.name));
const zoomFx = highlightRows.reduce((s, r) => s + r.xFocus, 0) / highlightRows.length;
const xZoom = (xFocus: number) => ZOOM_CENTER_X + (xFocus - zoomFx) * ZOOM_KX;
const ZOOM_TICKS = [0.2, 0.4, 0.6, 0.8, 1.2];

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

const summary = (rows: typeof ROWS, scope: string) => {
  const below = rows.filter((r) => r.ratio < 1).length;
  const highest = rows.reduce((a, b) => (b.ratio > a.ratio ? b : a));
  const lowest = rows.reduce((a, b) => (b.ratio < a.ratio ? b : a));
  return `Dot chart of the funding ratio of ${rows.length} ${scope}. A ratio of 1 means funding matches the study's burden-based benchmark. ${below} are below 1. ${highest.name} is highest at ${highest.ratio.toFixed(1)} and ${lowest.name} is lowest at ${lowest.ratio.toFixed(2)}.`;
};
const ARIA = summary(ROWS, "conditions, in the same order as the coin chart");
const ARIA_FOCUS = summary(
  ROWS.filter((r) => r.colored),
  "conditions that mostly affect women or men (gender-neutral conditions are left out)",
);
const ARIA_ZOOM = `Zoomed in on the lowest ratios, on an axis from 0 to 1.2. ${highlightRows
  .map((r) => `${r.name} is funded at ${Math.round(r.ratio * 100)}% of its burden-based benchmark`)
  .join(". ")}.`;

/**
 * Circles start on the benchmark line and slide to their own ratio when the chart becomes active.
 * `view` then changes what is shown (see above); every change is a CSS transition.
 */
export function RatioChart({ active, view = "all" }: { active: boolean; view?: RatioView }) {
  const focus = view !== "all";
  const zoom = view === "zoom";
  const ticks = Array.from({ length: MAX / 2 }, (_, k) => (k + 1) * 2); // 2 … 18 (0 is drawn separately)
  const off = (cond: boolean) => (cond ? true : undefined);

  return (
    <svg
      className={styles.svg}
      viewBox={`0 0 ${VIEW.w} ${VIEW.h}`}
      preserveAspectRatio="xMidYMid meet"
      role="img"
      aria-label={zoom ? ARIA_ZOOM : focus ? ARIA_FOCUS : ARIA}
      aria-hidden={!active}
      data-on={active ? true : undefined}
    >
      <defs>
        {/* keep marks inside the plot while zooming: nothing above the axis, nothing left of the y axis */}
        <clipPath id="ratio-clip-plot">
          <rect x={CHART1.left} y={TOP - 12} width={CHART1.right - CHART1.left} height={BASE + 30 - (TOP - 12)} />
        </clipPath>
        <clipPath id="ratio-clip-names">
          <rect x={CHART1.left} y={BASE} width={CHART1.right - CHART1.left} height={VIEW.h - BASE} />
        </clipPath>
      </defs>

      {/* band for ratios below the benchmark; scaled from the baseline when zooming */}
      <rect
        className={styles.band}
        x={CHART1.left}
        y={Y1}
        width={CHART1.right - CHART1.left}
        height={BASE - Y1}
        style={{ transformOrigin: `0px ${BASE}px`, transform: `scaleY(${zoom ? ZOOM_PER_RATIO / (BASE - Y1) : 1})` }}
      />

      {/* baseline and its label stay put */}
      <line className={styles.axis} x1={CHART1.left} x2={CHART1.right} y1={BASE} y2={BASE} />
      <text className={styles.tick} x={CHART1.left - 10} y={BASE + 7} dy="0.35em" textAnchor="end">
        0
      </text>

      {/* axis 2 … 18 (full view) */}
      <g className={styles.swap} data-off={off(zoom)}>
        {ticks.map((v) => {
          const ty = y(v);
          return (
            <g key={v}>
              <line className={styles.grid} x1={CHART1.left} x2={CHART1.right} y1={ty} y2={ty} />
              <text className={styles.tick} x={CHART1.left - 10} y={ty} dy="0.35em" textAnchor="end">
                {v}
              </text>
            </g>
          );
        })}
      </g>

      {/* axis 0.2 … 1.2 (zoom) */}
      <g className={styles.swap} data-off={off(!zoom)}>
        {ZOOM_TICKS.map((v) => {
          const ty = yZoom(v);
          return (
            <g key={v}>
              <line className={styles.grid} x1={CHART1.left} x2={CHART1.right} y1={ty} y2={ty} />
              <text className={styles.tick} x={CHART1.left - 10} y={ty} dy="0.35em" textAnchor="end">
                {v}
              </text>
            </g>
          );
        })}
      </g>

      {/* benchmark = 1 (moves up to its zoomed position) */}
      <g className={styles.moveY} style={{ transform: `translateY(${zoom ? yZoom(1) - Y1 : 0}px)` }}>
        <line className={styles.benchmark} x1={CHART1.left} x2={CHART1.right} y1={Y1} y2={Y1} />
        <text className={styles.tickStrong} x={CHART1.left - 10} y={Y1 - 3} dy="0.35em" textAnchor="end">
          1
        </text>
        {/* at the right end normally; at the left end when zoomed (the text card covers the right) */}
        <text className={`${styles.benchmarkLabel} ${styles.swap}`} x={CHART1.right} y={Y1 - 9} textAnchor="end" data-off={off(zoom)}>
          Study benchmark = 1
        </text>
        <text className={`${styles.benchmarkLabel} ${styles.swap}`} x={CHART1.left + 12} y={Y1 - 9} data-off={off(!zoom)}>
          Study benchmark = 1
        </text>
      </g>

      {/* disease names: same size and placement as the coin chart, reading upward and ending at the axis */}
      <g clipPath="url(#ratio-clip-names)">
      {ROWS.map((r) => (
        <text
          key={r.name}
          className={styles.name}
          x={0}
          y={0}
          dy="0.35em"
          textAnchor="end"
          style={
            {
              transform: `translate(${(zoom ? xZoom(r.xFocus) : focus ? r.xFocus : r.x).toFixed(2)}px, ${BASE + 10}px) rotate(-90deg) scale(${zoom ? 1.1 : 1})`,
              opacity: focus && !r.colored ? 0 : 1,
              ["--td" as string]: view === "focus" ? "250ms" : "0ms",
            } as CSSProperties
          }
        >
          {r.name}
        </text>
      ))}
      </g>

      {/* gap markers for the highlighted conditions: from the circle up to the benchmark */}
      <g className={styles.swap} data-off={off(!zoom)} style={{ transitionDelay: zoom ? "0.7s" : "0s" }}>
        {highlightRows.map((r) => {
          const x = xZoom(r.xFocus);
          const yDot = yZoom(r.ratio);
          const yBench = yZoom(1);
          return (
            <g key={r.name}>
              <line className={styles.gapLine} x1={x} x2={x} y1={yDot - 16} y2={yBench + 4} />
              <text className={styles.annName} x={x + 14} y={(yDot + yBench) / 2 - 6}>
                {r.name}
              </text>
              <text className={styles.annValue} x={x + 14} y={(yDot + yBench) / 2 + 16}>
                {Math.round(r.ratio * 100)}% of its benchmark
              </text>
            </g>
          );
        })}
      </g>

      {/* circles (drawn after the names so nothing hides them) */}
      <g clipPath="url(#ratio-clip-plot)">
      {ROWS.map((r, i) => {
        const hi = HIGHLIGHT.includes(r.name);
        const cx = zoom ? xZoom(r.xFocus) : focus ? r.xFocus : r.x;
        const cy = zoom ? yZoom(r.ratio) : active ? y(r.ratio) : Y1;
        const scale = zoom ? (hi ? 2.1 : 1.6) : focus && r.colored ? 1.25 : 1;
        return (
          <circle
            key={r.name}
            className={`${styles.dot} ${FILL_CLASS[r.category]} ${zoom && hi ? styles.dotHi : ""}`}
            cx={0}
            cy={0}
            r={R}
            style={
              {
                transform: `translate(${cx.toFixed(2)}px, ${cy.toFixed(2)}px) scale(${scale})`,
                opacity: focus && !r.colored ? 0 : zoom && !hi ? 0.5 : 1,
                // entrance: stagger left to right; focusing: gender-neutral fade first, the rest move after
                ["--td" as string]: view === "focus" ? "250ms" : view === "all" && active ? `${i * 12}ms` : "0ms",
              } as CSSProperties
            }
          />
        );
      })}
      </g>

      {/* chart title, then the legend like the coin chart's */}
      <text className={styles.chartTitle} x={22} y={88}>
        Does funding match each disease’s burden?
      </text>
      <text className={styles.legendTitle} x={22} y={120} data-off={off(view !== "all")}>
        2019 · Funding ratio · 74 Diseases
      </text>
      <text className={styles.legendTitle} x={22} y={120} data-off={off(view !== "focus")}>
        2019 · Funding ratio · 42 female- and male-category diseases
      </text>
      <text className={styles.legendTitle} x={22} y={120} data-off={off(!zoom)}>
        2019 · Funding ratio · zoomed in on ratios from 0 to 1.2
      </text>
      {LEGEND.map((l) => (
        <g key={l.cat} className={styles.swap} data-off={off(focus && l.cat === "gender-neutral")}>
          <circle className={`${styles.legendDot} ${FILL_CLASS[l.cat]}`} cx={l.x} cy={150} r={6.5} />
          <text className={styles.legendText} x={l.x + 18} y={156}>
            {l.label}
          </text>
        </g>
      ))}
      {/* the "below the benchmark" entry moves left to close the gap left by the gender-neutral entry */}
      <g className={styles.shift} style={{ transform: focus ? "translateX(-143px)" : "none" }}>
        <rect className={styles.legendBand} x={869} y={144} width={16} height={13} />
        <text className={styles.legendText} x={893} y={156}>
          Below the benchmark (ratio &lt; 1)
        </text>
      </g>
    </svg>
  );
}
