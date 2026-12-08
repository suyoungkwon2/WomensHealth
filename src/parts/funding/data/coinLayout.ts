import { CONDITIONS, type Category } from "./conditions";

/**
 * Layout for the coin chart (Figma: "chart 1 - funding amount", "chart 1b - …by category",
 * "chart 2 - funding amount"). All numbers are in SVG user units of a fixed viewBox.
 *
 * 1 coin = $100 million, and one coin is 5 units thick (Figma "Coin": "Stack coins 5px apart").
 * A stack's height is therefore exactly proportional to funding: the last coin of a stack is
 * thinner by the leftover fraction (never thinner than 1 unit, so tiny conditions stay visible).
 * Both charts share the same vertical scale and start at zero.
 *
 * Each condition is one rigid "block" of coins. In chart 2 the block flies over the chart and drops onto the stack of its group.
 */
export const VIEW = { w: 1480, h: 876 } as const;
export const COIN_MILLIONS = 100;
export const PITCH = 5; // thickness of one coin = $100M
export const UNIT_PER_BILLION = (PITCH * 1000) / COIN_MILLIONS; // 50 units per $1B

/**
 * Vertical rhythm shared by every chart on the stage (units of the 1480 × 876 viewBox, shown at ~0.9):
 *   title baseline 88, subtitle 120, legend row 150 (text baseline 156), first gridline PLOT_TOP = 192,
 *   and the last label ends at about 850. Gaps title → subtitle → legend → plot are all about 30px, the
 *   top padding is about 64px. Every chart keeps its header and its bottom labels in the same places,
 *   so the space above and below the graphics is the same from chart to chart.
 * Chart 1's axis therefore runs to $9B (the data stops at $6.5B) and chart 2's to $12B: the baseline is
 * what moves, and the plot always starts right under the header.
 */
export const PLOT_TOP = 192;
export const CHART1 = { left: 80, right: 1460, base: 642, maxBillion: 9 } as const; // 9B = 450 tall
export const CHART2 = { left: 80, right: 1460, base: 792, maxBillion: 12 } as const; // 12B = 600 tall

/**
 * Coin geometry copied from the Figma "Coin" component.
 * The small coin (17 × 11.12, 5 thick) is used everywhere: it keeps its size when the stacks drop into piles.
 * `step` is the spacing of the ridges on the rim, `ridge` their stroke width.
 */
export type CoinSize = { rx: number; ry: number; step: number; ridge: number };
export const SMALL: CoinSize = { rx: 8, ry: 2.56, step: 3, ridge: 0.6 };

/**
 * Chart 2 is scrubbed by scroll: progress p runs 0 → 1 over one tall scroll step.
 * Chart 1 (axes, labels, legend and every coin that has not fallen yet) scrolls up and away by
 * SCROLL_AWAY units as p goes 0 → 1. Each colored block lets go of it at its own moment
 * (`start`) and falls straight down onto its pile, which stands at a fixed place on the stage.
 *   MOVE_START … MOVE_END   blocks let go, bottom of each stack first (female and male in parallel)
 *   AXES_IN … 1             axes, totals and legend of chart 2 fade in after the coins have landed
 */
export const SCROLL_AWAY = 1000;
export const MOTION = { moveStart: 0.1, moveEnd: 0.88, flight: 0.45, axesIn: 0.9 } as const;

export type Group = "female" | "male" | "neutral";

export function groupOf(category: Category): Group {
  if (category.startsWith("female")) return "female";
  if (category.startsWith("male")) return "male";
  return "neutral";
}

export type Block = {
  id: string;
  category: Category;
  group: Group;
  /** Coin thicknesses, bottom to top. */
  thicknesses: number[];
  /** Total height of the stack (sum of the thicknesses). */
  height: number;
  /** Block origin = bottom-center of the block, in chart 1 and in chart 2. */
  p1: { x: number; y: number };
  p2: { x: number; y: number };
  /** Scroll progress (0–1) at which this block starts moving, and how much progress its flight takes. */
  start: number;
  span: number;
};

export type Column = { condition: string; funding: number; x: number; topY: number };
export type Total = { group: Exclude<Group, "neutral">; funding: number; count: number; x: number; topY: number };

const COLUMN_W = (CHART1.right - CHART1.left) / CONDITIONS.length;
const STACK_X: Record<Exclude<Group, "neutral">, number> = { female: 520, male: 960 };

/** Shorter axis labels (same as the Figma charts) for names that would overflow the chart. */
export const DISPLAY_NAME: Record<string, string> = {
  "Perinatal period—Conditions Originating in Perinatal period": "Perinatal period conditions",
};

/** Deterministic wobble so the stacks look hand-piled instead of machine-perfect. */
const wobble = (i: number) => {
  const v = Math.sin(i * 12.9898) * 43758.5453;
  return (v - Math.floor(v) - 0.5) * 2.4; // -1.2 … +1.2
};

function build() {
  const byFunding = [...CONDITIONS].sort((a, b) => b.funding2019MillionUSD - a.funding2019MillionUSD);

  const x1Of = new Map<string, number>();
  byFunding.forEach((c, col) => x1Of.set(c.condition, CHART1.left + (col + 0.5) * COLUMN_W));

  // Stack order inside a group: dominant conditions at the bottom, semidominant on top.
  const stackRank = (cat: Category) =>
    (["gender-neutral", "female-dominant", "female-semidominant", "male-dominant", "male-semidominant"] as const).indexOf(cat);
  // Paint order = stack order (bottom first), so upper blocks cover lower ones in chart 2.
  const ordered = [...byFunding].sort((a, b) => stackRank(a.category) - stackRank(b.category));

  // Rank of each condition inside its group's stack, and the number of blocks per group.
  const groupSize = { female: 0, male: 0 };
  const rankOf = new Map<string, number>();
  ordered.forEach((c) => {
    const g = groupOf(c.category);
    if (g !== "neutral") rankOf.set(c.condition, groupSize[g]++);
  });

  const fill = { female: 0, male: 0 };
  const count = { female: 0, male: 0 };
  const sum = { female: 0, male: 0 };
  const columns: Column[] = [];

  const blocks: Block[] = ordered.map((c, i) => {
    const group = groupOf(c.category);
    const full = Math.floor(c.funding2019MillionUSD / COIN_MILLIONS);
    const frac = c.funding2019MillionUSD / COIN_MILLIONS - full;
    const thicknesses = Array.from({ length: full }, () => PITCH);
    if (frac > 0) thicknesses.push(Math.max(frac * PITCH, 1));
    const height = thicknesses.reduce((a, b) => a + b, 0);

    const x1 = x1Of.get(c.condition)!;
    const block: Block = {
      id: `b${i}`,
      category: c.category,
      group,
      thicknesses,
      height,
      p1: { x: x1, y: CHART1.base },
      p2: { x: x1, y: CHART1.base },
      start: 2, // gray coins never move; they fade out
      span: 1,
    };

    if (group !== "neutral") {
      // Blocks leave one after another, bottom of the stack first; female and male stacks run in parallel.
      const rank = rankOf.get(c.condition)!;
      const r = groupSize[group] > 1 ? rank / (groupSize[group] - 1) : 0;
      block.span = MOTION.flight;
      block.start = MOTION.moveStart + r * (MOTION.moveEnd - MOTION.moveStart - MOTION.flight);
      block.p2 = { x: STACK_X[group] + wobble(i), y: CHART2.base - fill[group] };
      fill[group] += height;
      count[group] += 1;
      sum[group] += c.funding2019MillionUSD;
    }

    columns.push({
      condition: DISPLAY_NAME[c.condition] ?? c.condition,
      funding: c.funding2019MillionUSD,
      x: x1,
      topY: CHART1.base - height,
    });
    return block;
  });

  const totals: Total[] = (["female", "male"] as const).map((g) => ({
    group: g,
    funding: sum[g],
    count: count[g],
    x: STACK_X[g],
    // exact pile height (the clean pile in PILES), not the landed blocks, whose thin coins are at least 1 unit
    topY: CHART2.base - (sum[g] / COIN_MILLIONS) * PITCH,
  }));

  return { blocks, columns, totals };
}

export const LAYOUT = build();

/**
 * Chart 2's two piles, redrawn with coins of one thickness once the blocks have landed.
 * The landed blocks keep each condition's leftover as a thin coin, so a pile of 26 blocks has many thin
 * slivers whose outlines add up to dark bands. The finished pile therefore swaps to clean coins: every coin
 * is a full $100M coin except the very top one, which holds the leftover, so the pile height stays exact.
 * Dominant conditions are at the bottom and semidominant ones on top, as with the blocks; the boundary
 * between the two colors is rounded to the nearest whole coin.
 */
export type PileCoin = { category: Category; t: number; dx: number };
export type Pile = { group: Exclude<Group, "neutral">; x: number; coins: PileCoin[] };

function buildPiles(): Pile[] {
  return (["female", "male"] as const).map((g) => {
    const sumOf = (cat: Category) =>
      CONDITIONS.filter((c) => c.category === cat).reduce((a, c) => a + c.funding2019MillionUSD, 0) / COIN_MILLIONS;
    const dominant = sumOf(`${g}-dominant` as Category);
    const total = dominant + sumOf(`${g}-semidominant` as Category);
    const full = Math.floor(total);
    const frac = total - full;
    const split = Math.round(dominant);
    const coins: PileCoin[] = [];
    const n = full + (frac > 0 ? 1 : 0);
    for (let k = 0; k < n; k++) {
      const t = k < full ? PITCH : Math.max(frac * PITCH, 1);
      coins.push({
        category: (k < split ? `${g}-dominant` : `${g}-semidominant`) as Category,
        t,
        // rounded, so the server and the browser print the same number (Math.sin may differ in the last digits)
        dx: Math.round(wobble(k + (g === "male" ? 500 : 0)) * 60) / 100,
      });
    }
    return { group: g, x: STACK_X[g], coins };
  });
}

export const PILES = buildPiles();

/** Number of coins in the tallest stack (Cancer); chart 1's build-up adds one coin per step, up to this. */
export const MAX_COINS = Math.max(...LAYOUT.blocks.map((b) => b.thicknesses.length));

/** "$6.5B" for billions, "$897M" for millions. */
export function formatMoney(millions: number): string {
  return millions >= 1000 ? `$${(millions / 1000).toFixed(1)}B` : `$${Math.round(millions)}M`;
}
